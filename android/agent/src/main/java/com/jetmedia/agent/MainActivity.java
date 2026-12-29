package com.jetmedia.agent;

import android.Manifest;
import android.app.Activity;
import android.app.ActivityManager;
import android.app.AlertDialog;
import android.app.ApplicationExitInfo;
import android.content.Context;
import android.app.admin.DevicePolicyManager;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.app.PendingIntent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.wifi.ScanResult;
import android.net.wifi.WifiConfiguration;
import android.net.wifi.WifiInfo;
import android.net.wifi.WifiManager;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.os.StatFs;
import android.os.SystemClock;
import android.os.UserManager;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.text.InputType;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.FrameLayout;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.MessageDigest;
import java.net.ConnectException;
import java.net.HttpURLConnection;
import java.net.NoRouteToHostException;
import java.net.SocketTimeoutException;
import java.net.UnknownHostException;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import javax.net.ssl.SSLException;

/**
 * Киоск: блокирует планшет (если агент — владелец устройства) и показывает веб-страницу.
 * Конфиг приходит от provision.ps1: am start ... --es config <base64 JSON>.
 * Сервисное меню: 7 быстрых касаний в самом левом верхнем углу (квадрат 36 dp) → PIN.
 */
public class MainActivity extends Activity {
    private static final String[] RESTRICTIONS = {
            UserManager.DISALLOW_FACTORY_RESET, UserManager.DISALLOW_SAFE_BOOT, UserManager.DISALLOW_ADD_USER };
    private static final String[] HIDDEN_APPS = {
            "com.android.vending", "com.google.android.youtube", "com.android.chrome" };

    private static final String DEFAULT_SERVER = "https://api.jetmedia.dev";
    private static final String DEFAULT_APK =
            "https://github.com/ph001player1-lab/JetMediaRestaurant/releases/download/agent-latest/jet-agent.apk";
    // опрос сервера — раз в 15 с; сервер не ответил — через 5 с (обрыв замечаем и чиним быстрее)
    private static final long POLL_MS = 15000, FAST_POLL_MS = 5000, TICK_MS = 5000;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private final Runnable retryLoad = this::load;
    private final List<BroadcastReceiver> receivers = new java.util.ArrayList<>();
    private ConnectivityManager.NetworkCallback netCallback;
    private long lastServerOk = System.currentTimeMillis();
    private boolean showingOffline, resumed, ttsReady;
    private volatile boolean polling, fastPoll;
    private volatile long lastPollEnd;
    private TextToSpeech tts;
    private DevicePolicyManager dpm;
    private ComponentName admin;
    private SharedPreferences prefs;
    private WebView web;
    private int taps;
    private long lastTap;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        // Любая ошибка в коде — не окно «Приложение остановлено», а тихий перезапуск через 2 секунды
        Thread.setDefaultUncaughtExceptionHandler((thread, e) -> {
            Watchdog.note(this, "приложение упало: " + String.valueOf(e).replace('\n', ' ') + " — перезапущено");
            Watchdog.restartSoon(this);
            android.os.Process.killProcess(android.os.Process.myPid());
            System.exit(10);
        });
        dpm = (DevicePolicyManager) getSystemService(DEVICE_POLICY_SERVICE);
        admin = new ComponentName(this, AdminReceiver.class);
        prefs = getSharedPreferences("jet", MODE_PRIVATE);
        readConfig(getIntent());
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        keepWifiAwake();

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new WebViewClient() {
            // Страница не загрузилась (нет сети при включении) — показываем заглушку и пробуем снова через 10 секунд
            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (!request.isForMainFrame()) return;
                showingOffline = true;
                view.loadDataWithBaseURL(null, offlinePage(), "text/html", "utf-8", null);
                handler.removeCallbacks(retryLoad);
                handler.postDelayed(retryLoad, 10000);
            }

            // Движок страницы упал или его выгрузили из-за памяти — перезапускаем приложение целиком
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                Watchdog.note(MainActivity.this, detail.didCrash() ? "страница (WebView) упала — перезапущено"
                        : "системе не хватило памяти для страницы — перезапущено");
                Watchdog.restartSoon(MainActivity.this);
                android.os.Process.killProcess(android.os.Process.myPid());
                return true;
            }
        });

        // Голос ИИ-персонажа: страница вызывает JetAgent.speak(...), по окончании фразы — jetSpeechDone()
        tts = new TextToSpeech(this, status -> ttsReady = status == TextToSpeech.SUCCESS);
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) { speechDone(); }
            @Override public void onError(String id) { speechDone(); }
        });
        web.addJavascriptInterface(new SpeechBridge(), "JetAgent");

        View corner = new View(this);
        corner.setOnClickListener(v -> onCornerTap());
        FrameLayout root = new FrameLayout(this);
        root.addView(web);
        // Маленький квадрат в самом углу: рядом, у края экрана, — кнопка стола («О системе»), касания по ней не перехватываем
        int cornerPx = Math.round(36 * getResources().getDisplayMetrics().density);
        root.addView(corner, new FrameLayout.LayoutParams(cornerPx, cornerPx, Gravity.TOP | Gravity.START));
        setContentView(root);

        if (isOwner()) applyPolicies();
        listenShutdown();
        collectEvents();
        Watchdog.schedule(this, 60_000);
        load();
        schedulePoll();
        // выключенные «липкой» сетью — снова в выборе; держать начнём после первого ответа сервера
        if (isOwner()) io.execute(() -> { migrateOpen(); migrateKnown(); release(); });
        // Сеть появилась, а на экране заглушка «Нет связи» — сразу загружаем страницу, не ждём повтора
        netCallback = new ConnectivityManager.NetworkCallback() {
            @Override
            public void onAvailable(Network network) {
                handler.postDelayed(() -> { if (showingOffline) load(); }, 2000);
            }
        };
        ((ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).registerDefaultNetworkCallback(netCallback);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (readConfig(intent)) load();
    }

    @Override
    protected void onResume() {
        super.onResume();
        resumed = true;
        Watchdog.beat(this);
        Watchdog.pause(this, 0);
        hideBars();
        lockTask();
    }

    // Режим киоска. Если окно ещё не на переднем плане (включился экран, сверху системное окно),
    // Android бросает «Invalid task, not in foreground» — не падаем, а повторяем, когда окно получит фокус
    private void lockTask() {
        if (!isOwner()) return;
        if (getSystemService(ActivityManager.class).getLockTaskModeState() != ActivityManager.LOCK_TASK_MODE_NONE) return;
        try {
            startLockTask();
        } catch (IllegalArgumentException | IllegalStateException e) {
            // повторим в onWindowFocusChanged
        }
    }

    @Override
    protected void onPause() {
        resumed = false;
        super.onPause();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            hideBars();
            lockTask();
        } else {
            // поверх стола открылось системное окно — скорее всего, меню питания
            handler.postDelayed(() -> { if (resumed && !hasWindowFocus() && screenOn()) powerMenu(); }, 400);
        }
    }

    // Кнопку питания держат: Android уже показал меню питания, но через 8–10 секунд погасит планшет без предупреждения.
    // Успеваем сказать серверу — тогда выключение долгим нажатием он не примет за поломку. Если планшет никто
    // не выключил (меню закрыли, это было другое окно), отметка ни на что не влияет
    private long menuSaidAt;

    private void powerMenu() {
        long now = android.os.SystemClock.elapsedRealtime();
        if (menuSaidAt != 0 && now - menuSaidAt < 5000) return;
        menuSaidAt = now;
        int level = batteryLevel();
        new Thread(() -> sayBye("menu", level)).start();
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
    }

    @Override
    protected void onDestroy() {
        // Android пересоздал окно — прежнее больше не опрашивает сервер и не забирает команды у нового
        handler.removeCallbacksAndMessages(null);
        try {
            for (BroadcastReceiver r : receivers) unregisterReceiver(r);
            if (netCallback != null) ((ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).unregisterNetworkCallback(netCallback);
        } catch (Exception ignored) { }
        io.shutdown();
        if (tts != null) tts.shutdown();
        if (wifiLock != null) wifiLock.release();
        if (wifiLockFast != null) wifiLockFast.release();
        super.onDestroy();
    }

    // Планшет выключают кнопкой (или садится аккумулятор) — успеваем сказать серверу: это не обрыв связи,
    // тревоги в Telegram не будет, а по включениям и выключениям сервер узнаёт часы работы ресторана
    private void listenShutdown() {
        BroadcastReceiver r = new BroadcastReceiver() {
            @Override
            public void onReceive(Context c, Intent i) {
                int level = batteryLevel();
                Thread t = new Thread(() -> sayBye(level >= 0 && level <= 5 ? "battery" : "shutdown", level));
                t.start();
                try { t.join(3000); } catch (InterruptedException ignored) { }
            }
        };
        listen(r, new IntentFilter(Intent.ACTION_SHUTDOWN));

        // Экран погасили кнопкой — планшет засыпает: сразу говорим серверу «выключен» (без тревоги).
        // Экран включили — сразу на связь, не ждём очередного опроса; это не обрыв, а пробуждение
        BroadcastReceiver screen = new BroadcastReceiver() {
            @Override
            public void onReceive(Context c, Intent i) {
                if (Intent.ACTION_SCREEN_OFF.equals(i.getAction())) {
                    getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "jet:bye").acquire(6000);
                    int level = batteryLevel();
                    new Thread(() -> sayBye("screen", level)).start();
                } else {
                    Watchdog.beat(MainActivity.this); // проснулись и отвечаем — сторож не примет сон за зависание
                    io.execute(MainActivity.this::woke);
                    for (long d : new long[] { 500, 4000, 9000 }) handler.postDelayed(() -> io.execute(MainActivity.this::pollServer), d);
                }
            }
        };
        IntentFilter sf = new IntentFilter(Intent.ACTION_SCREEN_OFF);
        sf.addAction(Intent.ACTION_SCREEN_ON);
        listen(screen, sf);

        listen(new BroadcastReceiver() {
            @Override
            public void onReceive(Context c, Intent i) {
                if ("globalactions".equals(i.getStringExtra("reason"))) powerMenu();
            }
        }, new IntentFilter(Intent.ACTION_CLOSE_SYSTEM_DIALOGS));

        // Android сам говорит, что точка не приняла пароль, — отличаем «сменили пароль» от «роутер перезагружается»
        listen(new BroadcastReceiver() {
            @Override
            public void onReceive(Context c, Intent i) {
                if (i.getIntExtra(WifiManager.EXTRA_SUPPLICANT_ERROR, 0) == WifiManager.ERROR_AUTHENTICATING) wrongPassAt = System.currentTimeMillis();
            }
        }, new IntentFilter(WifiManager.SUPPLICANT_STATE_CHANGED_ACTION));
    }

    // Проснулись: сон — не обрыв. Проверка другой сети, пока спали, стояла — начинаем её время заново
    private void woke() {
        long now = System.currentTimeMillis();
        lastServerOk = now; everOk = false; outageStart = 0; outageFails = 0; step = 0;
        if (trialId != -1) { trialStart = now; trialUntil = now + TRIAL_MS; }
        if (mainTrialBack != -1) { mainTrialUntil = now + MAIN_TRIAL_MS; lastSwitchAt = now; }
    }

    private void listen(BroadcastReceiver r, IntentFilter f) {
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(r, f, Context.RECEIVER_EXPORTED);
        else registerReceiver(r, f);
        receivers.add(r);
    }

    private boolean screenOn() {
        try { return getSystemService(PowerManager.class).isInteractive(); } catch (Exception e) { return true; }
    }

    private int batteryLevel() {
        Intent battery = registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        if (battery == null) return -1;
        return battery.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) * 100 / Math.max(1, battery.getIntExtra(BatteryManager.EXTRA_SCALE, 100));
    }

    private void sayBye(String reason, int level) {
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(server() + "/api/device/bye").openConnection();
            c.setConnectTimeout(2500);
            c.setReadTimeout(2500);
            c.setDoOutput(true);
            c.setRequestProperty("Content-Type", "application/json");
            c.getOutputStream().write(new JSONObject().put("id", deviceId()).put("key", prefs.getString("enroll", ""))
                    .put("reason", reason).put("battery", level).toString().getBytes(StandardCharsets.UTF_8));
            c.getResponseCode();
        } catch (Exception ignored) {
            // не успели — сервер решит по часам работы, тревожить ли
        }
    }

    private void speechDone() {
        runOnUiThread(() -> web.evaluateJavascript("window.jetSpeechDone && jetSpeechDone()", null));
    }

    private class SpeechBridge {
        // Страница стола: гость трогает экран или в корзине есть блюда — обновление агента подождёт
        @JavascriptInterface
        public void activity(int cartItems) {
            lastGuestActivity = System.currentTimeMillis();
            guestCart = cartItems;
        }

        @JavascriptInterface
        public void speak(String text, String lang, double pitch, double rate) {
            say(text, lang, "", pitch, rate);
        }

        // Голос персонажа выбирается в портале по имени (например, мужской ru-ru-x-…); нет такого — голос языка по умолчанию
        @JavascriptInterface
        public void speakWith(String text, String lang, double pitch, double rate, String voice) {
            say(text, lang, voice, pitch, rate);
        }

        @JavascriptInterface
        public void stop() {
            tts.stop();
        }
    }

    private void say(String text, String lang, String voiceName, double pitch, double rate) {
        Voice voice = null;
        try {
            for (Voice v : tts.getVoices()) if (v.getName().equals(voiceName)) voice = v;
        } catch (Exception ignored) { }
        if (voice != null) tts.setVoice(voice);
        else tts.setLanguage(Locale.forLanguageTag(lang));
        tts.setPitch((float) pitch);
        tts.setSpeechRate((float) rate);
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "jet");
    }

    // Голоса синтеза для языков гостя — сервер показывает их в портале для выбора голоса персонажа
    private JSONArray voiceList() {
        JSONArray out = new JSONArray();
        if (!ttsReady) return out;
        try {
            for (Voice v : tts.getVoices()) {
                String l = v.getLocale().getLanguage();
                if (l.equals("en") || l.equals("ru") || l.equals("th") || l.equals("zh")) out.put(v.getName());
            }
        } catch (Exception ignored) { }
        return out;
    }

    private boolean isOwner() {
        return dpm.isDeviceOwnerApp(getPackageName());
    }

    private boolean readConfig(Intent intent) {
        String b64 = intent == null ? null : intent.getStringExtra("config");
        if (b64 == null) return false;
        try {
            JSONObject c = new JSONObject(new String(Base64.decode(b64, Base64.DEFAULT), StandardCharsets.UTF_8));
            SharedPreferences.Editor e = prefs.edit();
            for (Iterator<String> it = c.keys(); it.hasNext(); ) {
                String key = it.next();
                if (key.equals("wifi")) continue;
                e.putString(key, c.optString(key));
            }
            // сети «для всех планшетов» из админки, которые взял загрузчик: сохраним сразу, без связи с сервером
            JSONObject w = c.optJSONObject("wifi");
            if (w != null && w.optJSONArray("nets") != null && w.optJSONArray("nets").length() > 0) {
                e.putString("wifiCfg", w.toString()).putString("wifiV", "prov").putString("wifiIdxMap", "{}").putBoolean("wifiNew", true);
            }
            e.apply();
            return true;
        } catch (Exception ex) {
            return false;
        }
    }

    private void load() {
        showingOffline = false;
        handler.removeCallbacks(retryLoad);
        String url = prefs.getString("url", "");
        if (url.isEmpty()) web.loadDataWithBaseURL(null, statusPage(), "text/html", "utf-8", null);
        else web.loadUrl(url);
    }

    private String statusPage() {
        return "<html><body style='margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;"
                + "justify-content:center;background:#111;color:#eee;font-family:sans-serif'>"
                + "<h1>JET MEDIA</h1><p>Агент " + BuildConfig.VERSION_NAME + "</p>"
                + "<p>Владелец устройства: " + (isOwner() ? "да" : "НЕТ") + "</p>"
                + "<p>Сервер: " + server() + "</p><p>ID: " + deviceId() + "</p></body></html>";
    }

    private String offlinePage() {
        return "<html><body style='margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;"
                + "justify-content:center;text-align:center;background:#1f1a17;color:#fff;font-family:sans-serif;font-size:22px;line-height:1.6'>"
                + "<h1>📶</h1><p>Нет связи — восстанавливаем подключение<br>No connection — reconnecting<br>"
                + "ไม่มีการเชื่อมต่อ — กำลังเชื่อมต่อใหม่<br>网络中断——正在重新连接</p>"
                + "<p style='opacity:.7'>Пожалуйста, позовите официанта жестом · Please wave to the waiter</p></body></html>";
    }

    private String server() { return server(prefs); }

    private String deviceId() { return deviceId(this, prefs); }

    static String server(SharedPreferences prefs) {
        String s = prefs.getString("server", "");
        return s.isEmpty() ? DEFAULT_SERVER : s;
    }

    // Серийный номер передаёт provision.ps1; если его нет — ANDROID_ID
    static String deviceId(Context c, SharedPreferences prefs) {
        String id = prefs.getString("serial", "");
        return id.isEmpty() ? Settings.Secure.getString(c.getContentResolver(), Settings.Secure.ANDROID_ID) : id;
    }

    // Что случилось до этого запуска: записи сторожа и причины завершения из Android 11+.
    // Уходят на сервер со следующим опросом, сервер пишет администратору в Telegram.
    private void collectEvents() {
        try {
            JSONArray events = new JSONArray(prefs.getString("events", "[]"));
            File note = new File(getFilesDir(), "note");
            if (note.exists()) {
                for (String line : new String(Files.readAllBytes(note.toPath()), StandardCharsets.UTF_8).split("\n")) {
                    if (!line.isEmpty()) events.put(line);
                }
                note.delete();
            }
            if (Build.VERSION.SDK_INT >= 30) {
                long seen = prefs.getLong("exitSeen", 0);
                for (ApplicationExitInfo x : getSystemService(ActivityManager.class).getHistoricalProcessExitReasons(null, 0, 5)) {
                    String why = exitReason(x.getReason());
                    if (why == null || x.getTimestamp() <= seen || !getPackageName().equals(x.getProcessName())) continue;
                    events.put(why + (x.getDescription() != null ? ": " + x.getDescription() : ""));
                }
                prefs.edit().putLong("exitSeen", System.currentTimeMillis()).apply();
            }
            prefs.edit().putString("events", events.toString()).apply();
        } catch (Exception ignored) { }
    }

    private static String exitReason(int reason) {
        switch (reason) {
            case ApplicationExitInfo.REASON_ANR: return "приложение зависло (ANR)";
            case ApplicationExitInfo.REASON_CRASH: return "приложение упало";
            case ApplicationExitInfo.REASON_CRASH_NATIVE: return "приложение упало (native)";
            case ApplicationExitInfo.REASON_LOW_MEMORY: return "системе не хватило памяти — приложение выгружено";
            case ApplicationExitInfo.REASON_INITIALIZATION_FAILURE: return "ошибка запуска приложения";
            case ApplicationExitInfo.REASON_EXCESSIVE_RESOURCE_USAGE: return "приложение перегрузило планшет";
            default: return null;
        }
    }

    // Каждые 5 с — отметка для сторожа; опрос сервера (телеметрия, команды) — раз в 15 с, а когда сервер не ответил —
    // через 5 с. Опросы не наслаиваются: следующий — только после окончания предыдущего
    private void schedulePoll() {
        if (resumed) Watchdog.beat(this); // отметка для сторожа: киоск на экране и главный поток жив
        long now = SystemClock.elapsedRealtime();
        if (!polling && now - lastPollEnd >= (fastPoll ? FAST_POLL_MS : POLL_MS)) {
            polling = true;
            io.execute(() -> {
                try { pollServer(); } finally { lastPollEnd = SystemClock.elapsedRealtime(); polling = false; }
            });
        }
        handler.postDelayed(this::schedulePoll, TICK_MS);
    }

    private void pollServer() {
        boolean ok = false, reached = false;
        String err = "";
        // во время обрыва ждём ответа меньше — проверяем чаще; на служебной сети (раздача с телефона) связь слабая — терпим дольше
        final int to = isHelp(curSsid()) ? 15000 : fastPoll ? 6000 : 10000;
        try {
            JSONObject t = new JSONObject();
            WifiInfo wifiInfo = wifi().getConnectionInfo();
            if (wifiInfo != null && wifiInfo.getNetworkId() != -1) {
                t.put("wifi", wifiInfo.getSSID().replace("\"", "")).put("rssi", wifiInfo.getRssi())
                        .put("bssid", String.valueOf(wifiInfo.getBSSID())).put("freq", wifiInfo.getFrequency())
                        .put("link", wifiInfo.getLinkSpeed());
            }
            Intent battery = registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            if (battery != null) {
                int scale = Math.max(1, battery.getIntExtra(BatteryManager.EXTRA_SCALE, 100));
                t.put("battery", battery.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) * 100 / scale);
                t.put("charging", battery.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0);
            }
            t.put("version", BuildConfig.VERSION_NAME).put("model", Build.MODEL)
                    .put("android", Build.VERSION.RELEASE).put("owner", isOwner())
                    .put("uptime", SystemClock.elapsedRealtime()).put("allowOpen", prefs.getBoolean("allowOpen", false))
                    .put("screen", screenOn()).put("freeMb", freeMb())
                    .put("wifiV", prefs.getString("wifiV", "")).put("authFail", authFail == null ? JSONObject.NULL : authFail).put("nets", netsTelemetry())
                    .put("backup", backupId != -1 && curId() == backupId
                            ? new JSONObject().put("ssid", curSsid()).put("since", backupSince).put("help", isHelp(curSsid())) : JSONObject.NULL)
                    .put("url", prefs.getString("url", "")).put("voices", voiceList())
                    .put("hold", holdTelemetry())
                    // какой PIN сервисного меню у планшета (первые 8 знаков отпечатка) — портал показывает, кто уже получил новый
                    .put("pin", prefs.getString("pinHash", "").length() >= 8 ? prefs.getString("pinHash", "").substring(0, 8) : "");
            String events = prefs.getString("events", "[]");
            noteSsid(t.optString("wifi", ""));
            String netlog = prefs.getString("netlog", "[]");
            JSONObject body = new JSONObject().put("id", deviceId()).put("key", prefs.getString("enroll", ""))
                    .put("telemetry", t).put("events", new JSONArray(events)).put("netlog", new JSONArray(netlog));
            // обрыв, который сейчас заканчивается (2+ неудачных опроса подряд): причина, сеть, сигнал, что делали.
            // Сеть ещё не поднялась после включения планшета — это не обрыв
            if (outageStart != 0 && outageFails >= 2 && everOk) body.put("outage", outageJson());
            String scan = prefs.getString("scan", "");
            if (!scan.isEmpty()) body.put("scan", new JSONObject(scan));
            String upd = prefs.getString("upd", "");
            if (!upd.isEmpty()) body.put("update", new JSONObject(upd));

            HttpURLConnection c = (HttpURLConnection) new URL(server() + "/api/device/poll").openConnection();
            c.setConnectTimeout(to);
            c.setReadTimeout(to);
            c.setDoOutput(true);
            c.setRequestProperty("Content-Type", "application/json");
            c.getOutputStream().write(body.toString().getBytes(StandardCharsets.UTF_8));
            int code = c.getResponseCode();
            reached = true; // сервер ответил — сеть в порядке, даже если ответ — ошибка
            if (code != 200) throw new java.io.IOException("HTTP " + code);
            JSONObject resp = new JSONObject(read(c.getInputStream()));
            ok = true; // сервер ответил — связь есть, что бы ни думал Android
            if (netlog.equals(prefs.getString("netlog", "[]"))) prefs.edit().remove("netlog").apply();
            if (!scan.isEmpty() && scan.equals(prefs.getString("scan", ""))) prefs.edit().remove("scan").apply();
            if (!upd.isEmpty() && upd.equals(prefs.getString("upd", ""))) prefs.edit().remove("upd").apply();
            // сеть ресторана из админки (имя, пароль, новый пароль) — приходит, когда изменилась
            JSONObject wcfg = resp.optJSONObject("wifi");
            if (wcfg != null && !wcfg.optString("v").equals(prefs.getString("wifiV", ""))) {
                prefs.edit().putString("wifiCfg", wcfg.toString()).putString("wifiV", wcfg.optString("v")).putString("wifiIdxMap", "{}")
                        .putBoolean("wifiNew", true).apply();
            }
            // свой ключ планшета (кнопка «Подготовить остальные» в портале) — тем, кого настроили без ключа: с ним приходят пароли Wi-Fi
            String key = resp.optString("key");
            if (key.length() >= 16 && !key.equals(prefs.getString("enroll", ""))) prefs.edit().putString("enroll", key).commit();
            // разрешены ли чужие открытые сети как запасные (включается в админке, по умолчанию — нет)
            prefs.edit().putBoolean("allowOpen", resp.optBoolean("allowOpenWifi", false)).apply();
            JSONArray commands = resp.optJSONArray("commands");
            // PIN сервисного меню из админки: храним только отпечаток sha256(соль + PIN)
            JSONObject pin = resp.optJSONObject("pin");
            if (pin != null && pin.optString("hash").length() == 64 && !pin.optString("hash").equals(prefs.getString("pinHash", ""))) {
                prefs.edit().putString("pinSalt", pin.optString("salt")).putString("pinHash", pin.optString("hash")).apply();
            }
            if (events.equals(prefs.getString("events", "[]"))) prefs.edit().remove("events").apply();
            for (int i = 0; commands != null && i < commands.length(); i++) {
                JSONObject cmd = commands.getJSONObject(i);
                runOnUiThread(() -> execute(cmd));
            }
        } catch (Exception e) {
            err = reached ? "сервер ответил ошибкой (" + e.getMessage() + ")" : describe(e, to);
        }
        network(ok, reached, err);
    }

    private WifiManager wifi() {
        return (WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE);
    }

    // ---------- Связь: восстановление по шагам
    // Связь пропала = наш сервер не отвечает (отметка Android «нет интернета» не в счёт). Тогда по шагам:
    //   2 неудачных опроса (8 с) — переподключиться к той же сети; минута — выключить и включить Wi-Fi (роутер заново выдаст адрес —
    //   помогает, когда адреса заняты гостями); 3 мин — другая сеть рядом: сохранённая, а чужая открытая — только если
    //   разрешено в админке. Запасную сеть сначала проверяем: наш сервер должен ответить за 40 с, иначе уходим и час
    //   её не пробуем, свою из админки — 10 минут (у сетей кафе и отелей бывает страница входа без интернета). Других сетей нет — повторяем
    //   переподключение и выкл/вкл Wi-Fi каждые 3 минуты.
    // Служебная сеть (раздача с телефона, имя и пароль — из портала) — с полутора минут без связи ищем её каждые 30 с.
    // На проверенной запасной сети стоим минимум 25 минут (без «пинг-понга»), на служебной — 5, потом пробуем основную: не ответила
    // за минуту — назад на запасную. Сеть, добавленную людьми, не удаляем никогда; каждое действие — в журнал.
    // шаг 1 — через 8 с после первого неудачного опроса (и второй неудачный), шаг 2 — минута без связи
    private static final long STEP1_MS = 8_000, STEP2_MS = 60_000, STEP3_MS = 180_000, STEP_GAP_MS = 30_000;
    private static final long TRIAL_MS = 40_000, MAIN_TRIAL_MS = 60_000, JOIN_MS = 35_000, BACKUP_STAY_MS = 25 * 60_000, BAN_MS = 60 * 60_000;
    private static final long HELP_AFTER_MS = 90_000, HELP_SCAN_MS = 30_000, HELP_TRIAL_MS = 60_000, HELP_STAY_MS = 5 * 60_000, HELP_BAN_MS = 2 * 60_000;
    private static final long WEAK_OK_MS = 5 * 60_000; // столько без связи — пробуем и очень слабые сети
    private long lastHelpScan;
    private final java.util.Set<String> otherPass = new java.util.HashSet<>(); // сети, где после неудачи уже пробуем второй пароль
    private WifiManager.WifiLock wifiLock, wifiLockFast;
    private int step, outageFails, trialId = -1, backupId = -1, mainTrialBack = -1, trialLevel;
    private boolean everOk; // сервер хоть раз ответил после запуска — до этого сеть просто поднимается после включения
    private JSONObject authFail; // сеть из админки видна, но не пускает (похоже, сменили пароль)
    private String pickInfo = "";
    private long lastStepAt, outageStart, trialUntil, backupSince, mainTrialUntil;
    private boolean trialOurs;
    private String outageErr = "", outageLastErr = "", outageSteps = "", trialSsid = "";
    private JSONObject outageWifi, outageProbe;
    private long lastFailStat;
    private final Map<String, Long> banned = new HashMap<>();

    private static final class Candidate {
        int id, level;
        final String ssid;
        final boolean ours;
        Candidate(int id, String ssid, int level, boolean ours) { this.id = id; this.ssid = ssid; this.level = level; this.ours = ours; }
    }

    // Wi-Fi не засыпает, пока киоск на экране: энергосбережение Wi-Fi на дешёвых планшетах рвёт связь
    private void keepWifiAwake() {
        try {
            WifiManager wm = wifi();
            wifiLock = wm.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "jet:kiosk");
            wifiLock.setReferenceCounted(false);
            wifiLock.acquire();
            if (Build.VERSION.SDK_INT >= 29) {
                wifiLockFast = wm.createWifiLock(WifiManager.WIFI_MODE_FULL_LOW_LATENCY, "jet:kiosk-fast");
                wifiLockFast.setReferenceCounted(false);
                wifiLockFast.acquire();
            }
        } catch (Exception ignored) {
            // нет разрешения — работаем как раньше
        }
    }

    private static String describe(Exception e) { return describe(e, 0); }

    // Почему не дошли до сервера; соединение не установилось и «соединились, но ответа нет» — разные причины
    private static String describe(Exception e, int timeoutMs) {
        if (e instanceof UnknownHostException) return "не находится адрес сервера (DNS)";
        if (e instanceof SocketTimeoutException) {
            String in = timeoutMs > 0 ? " за " + timeoutMs / 1000 + " с" : "";
            return String.valueOf(e.getMessage()).toLowerCase(Locale.ROOT).contains("connect") ? "не соединился с сервером" + in : "сервер не ответил" + in;
        }
        if (e instanceof ConnectException || e instanceof NoRouteToHostException) return "нет пути до сервера";
        if (e instanceof SSLException) return "соединение подменено (страница входа сети?)";
        return e.getClass().getSimpleName();
    }

    private String curSsid() {
        try {
            WifiInfo i = wifi().getConnectionInfo();
            if (i == null || i.getNetworkId() == -1) return "";
            String s = i.getSSID().replace("\"", "");
            return s.startsWith("<unknown") ? "" : s;
        } catch (Exception e) {
            return "";
        }
    }

    // Подключены и адрес получен — значит, пароль подошёл, даже если интернета нет
    private boolean hasAddress() {
        try {
            WifiInfo i = wifi().getConnectionInfo();
            return i != null && i.getNetworkId() != -1 && i.getIpAddress() != 0;
        } catch (Exception e) {
            return false;
        }
    }

    private int curId() {
        try {
            WifiInfo i = wifi().getConnectionInfo();
            return i == null ? -1 : i.getNetworkId();
        } catch (Exception e) {
            return -1;
        }
    }

    // Состояние Wi-Fi в момент обрыва — по нему видно причину: нет сети, нет адреса, слабый сигнал, другая точка доступа
    private JSONObject wifiState() {
        JSONObject w = new JSONObject();
        try {
            WifiManager wm = wifi();
            w.put("on", wm.isWifiEnabled());
            WifiInfo i = wm.getConnectionInfo();
            boolean conn = i != null && i.getNetworkId() != -1;
            w.put("connected", conn);
            if (conn) {
                w.put("ssid", i.getSSID().replace("\"", "")).put("bssid", String.valueOf(i.getBSSID()))
                        .put("rssi", i.getRssi()).put("freq", i.getFrequency()).put("link", i.getLinkSpeed())
                        .put("ip", i.getIpAddress() != 0);
            }
            ConnectivityManager cm = getSystemService(ConnectivityManager.class);
            NetworkCapabilities nc = cm.getNetworkCapabilities(cm.getActiveNetwork());
            w.put("internet", nc != null && nc.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED));
        } catch (Exception ignored) { }
        return w;
    }

    private JSONObject outageJson() throws Exception {
        return new JSONObject().put("start", outageStart).put("dur", System.currentTimeMillis() - outageStart)
                .put("fails", outageFails).put("err", outageErr).put("lastErr", outageLastErr)
                .put("wifi", outageWifi == null ? new JSONObject() : outageWifi).put("steps", outageSteps)
                .put("probe", outageProbe == null ? JSONObject.NULL : outageProbe);
    }

    // Списки имён сетей в памяти планшета: openAdded — открытые, которые добавил сам агент; wifiDrop — удалены в админке,
    // но ещё не забыты. Помним имена, а не номера: после перезагрузки Android может раздать номера заново
    private java.util.Set<String> names(String key) {
        java.util.Set<String> out = new java.util.LinkedHashSet<>();
        try {
            JSONArray a = new JSONArray(prefs.getString(key, "[]"));
            for (int i = 0; i < a.length(); i++) out.add(a.getString(i));
        } catch (Exception ignored) { }
        return out;
    }

    private void keep(String key, java.util.Set<String> names) {
        if (names.isEmpty()) prefs.edit().remove(key).apply();
        else prefs.edit().putString(key, new JSONArray(names).toString()).apply();
    }

    private static String nameOf(WifiConfiguration w) { return String.valueOf(w.SSID).replace("\"", ""); }

    private boolean isOurs(WifiConfiguration w) { return names("openAdded").contains(nameOf(w)) && adminNet(nameOf(w)) == null; }

    private boolean isOurs(int id) {
        List<WifiConfiguration> saved = id == -1 ? null : wifi().getConfiguredNetworks();
        if (saved != null) for (WifiConfiguration w : saved) if (w.networkId == id) return isOurs(w);
        return false;
    }

    // До 0.1.21 агент помнил свои открытые сети по номерам — один раз переводим в имена
    private void migrateOpen() {
        String old = prefs.getString("addedOpen", "");
        List<WifiConfiguration> saved = old.isEmpty() ? null : wifi().getConfiguredNetworks();
        java.util.Set<String> added = names("openAdded");
        if (saved != null) for (WifiConfiguration w : saved) {
            if (("," + old + ",").contains("," + w.networkId + ",") && w.allowedKeyManagement.get(WifiConfiguration.KeyMgmt.NONE)) added.add(nameOf(w));
        }
        keep("openAdded", added);
        prefs.edit().remove("addedOpen").apply();
    }

    // Убрать запасные открытые сети, которые добавил сам агент (кроме той, на которой стоим)
    private void dropBackups() {
        WifiManager wm = wifi();
        int cur = curId();
        java.util.Set<String> stay = new java.util.LinkedHashSet<>();
        List<WifiConfiguration> saved = wm.getConfiguredNetworks();
        if (saved != null) for (WifiConfiguration w : saved) {
            if (!isOurs(w)) continue;
            if (w.networkId == cur) stay.add(nameOf(w)); else wm.removeNetwork(w.networkId);
        }
        keep("openAdded", stay);
    }

    // ---------- «Липкая» сеть. Пока сервер отвечает, держимся текущей сети: остальные сохранённые сети выключаем для
    // Android — сам он с одной сети ресторана на другую не перескакивает (раньше — до 24 раз в день, каждый раз несколько
    // секунд без связи; чаще всего в часы пик, когда сеть загружена гостями). Уходим только сами: пропала связь с сервером
    // (тогда сети снова включаем — выбирают Android и шаги восстановления), устойчиво слабый сигнал, частые обрывы,
    // основная сеть из админки или сеть 5 ГГц рядом, когда стоим на 2,4 ГГц (steer). Перезапуск агента — всё включаем
    private static final long HOLD_EVERY_MS = 5 * 60_000, WEAK_MS = 2 * 60_000;
    private static final int FAR_DB = 20; // другая сеть сильнее на столько — «намного сильнее»
    private long lastHoldAt, weakSince, farSince;
    private boolean holdRefusedNoted;

    private void hold(long now) {
        if (!isOwner() || trialId != -1 || mainTrialBack != -1) return;
        WifiManager wm = wifi();
        int cur = curId();
        if (cur == -1) return;
        boolean moved = cur != prefs.getInt("holdId", -1);
        if (!moved && now - lastHoldAt < HOLD_EVERY_MS) return; // раз в 5 минут — вдруг сети из админки снова включили
        lastHoldAt = now;
        restoreNets();
        List<WifiConfiguration> saved = wm.getConfiguredNetworks();
        if (saved == null) return;
        java.util.Set<String> off = new java.util.LinkedHashSet<>();
        int refused = 0;
        for (WifiConfiguration w : saved) {
            if (w.networkId == cur) continue;
            if (wm.disableNetwork(w.networkId)) off.add(String.valueOf(w.networkId)); else refused++;
        }
        String ssid = curSsid();
        prefs.edit().putString("holdOff", String.join(",", off)).putInt("holdId", cur).putString("holdSsid", ssid)
                .putLong("holdSince", moved ? now : prefs.getLong("holdSince", now)).apply();
        if (!off.isEmpty() && !ssid.equals(prefs.getString("holdLogged", ""))) {
            prefs.edit().putString("holdLogged", ssid).apply();
            netLog(ssid, ssid, "держусь сети «" + ssid + "»: сам Android на другие сети (" + off.size()
                    + ") не переходит; ухожу, только если пропадёт связь или сигнал станет слабым");
        }
        if (refused > 0 && !holdRefusedNoted) {
            holdRefusedNoted = true;
            netLog(ssid, ssid, "держаться сети «" + ssid + "»: Android не дал выключить другие сети (" + refused + ") — он может переключаться сам");
        }
    }

    // Перейти на сеть и не дать Android уйти с неё, пока идёт проверка (до минуты). enableNetwork(id, true) остальные сети
    // не отключает, хотя и обещает: не подключился с первого раза — Android сразу идёт на другую, а подключился —
    // может вернуться на прежнюю, если она сильнее (docs/AVIATION.md, разбор 20). Поэтому отключаем их сами, и до запроса:
    // отключить сеть, с которой уходим, после него — оборвать и новое подключение. Проверка кончилась — release()
    private void connectOnly(int id) {
        WifiManager wm = wifi();
        List<WifiConfiguration> saved = wm.getConfiguredNetworks();
        goingTo = "";
        if (saved != null) for (WifiConfiguration w : saved) {
            if (w.networkId != id) wm.disableNetwork(w.networkId); else goingTo = nameOf(w);
        }
        onlyOne = true;
        wm.enableNetwork(id, true);
    }

    private boolean onlyOne; // остальные сети отключены на время проверки

    // Своя сеть — из админки, служебная или та, через которую сервер уже отвечал. Остальные сохранённые — чужие (розетка, лампа,
    // сеть соседей): в обрыв Android садился на них и терял время, хотя интернета там нет (docs/AVIATION.md, разбор 21).
    // Сами на чужую не ходим, пока нет другого выхода (tryBackup), но и не удаляем: вдруг её записал человек
    private boolean isKnown(String ssid) { return adminNet(ssid) != null || isHelp(ssid) || names("okNets").contains(ssid); }

    // Сервер ответил через эту сеть — теперь она своя
    private void nowKnown(String ssid) {
        if (ssid.isEmpty() || ssid.equals(lastKnown)) return;
        java.util.Set<String> ok = names("okNets"), left = new java.util.LinkedHashSet<>();
        List<WifiConfiguration> saved = wifi().getConfiguredNetworks();
        if (saved == null) {
            left.addAll(ok); // Android не дал список — ничего не забываем
        } else {
            for (WifiConfiguration w : saved) if (ok.contains(nameOf(w))) left.add(nameOf(w)); // забытые сети не копим
        }
        left.add(ssid);
        if (!left.equals(ok)) keep("okNets", left);
        lastKnown = ssid;
    }

    private String lastKnown = "";

    // До 0.1.28 свои сети не запоминали — один раз берём из статистики те, через которые сервер отвечал
    private void migrateKnown() {
        if (prefs.contains("okNets")) return;
        java.util.Set<String> ok = new java.util.LinkedHashSet<>();
        for (java.util.Iterator<String> it = stats().keys(); it.hasNext(); ) {
            String ssid = it.next();
            JSONArray h = stats().optJSONObject(ssid) == null ? null : stats().optJSONObject(ssid).optJSONArray("h");
            for (int i = 0; h != null && i < h.length(); i++) if (h.optJSONArray(i) != null && h.optJSONArray(i).optInt(1) > 0) ok.add(ssid);
        }
        keep("okNets", ok);
    }

    // Снова пустить Android к своим сохранённым сетям (обрыв связи, перезапуск агента, конец проверки другой сети)
    private void release() {
        onlyOne = false;
        WifiManager wm = wifi();
        List<WifiConfiguration> saved = wm.getConfiguredNetworks();
        boolean known = false;
        if (saved != null) for (WifiConfiguration w : saved) known |= isKnown(nameOf(w));
        // чужие не включаем, но и не выключаем: вдруг человек как раз подключает планшет к новой сети
        if (saved != null) for (WifiConfiguration w : saved) if (!known || isKnown(nameOf(w))) wm.enableNetwork(w.networkId, false);
        prefs.edit().remove("holdOff").remove("holdSsid").remove("holdId").remove("holdSince").apply();
        lastHoldAt = 0;
    }

    private Object holdTelemetry() {
        try {
            String ssid = prefs.getString("holdSsid", "");
            if (ssid.isEmpty()) return JSONObject.NULL;
            String off = prefs.getString("holdOff", "");
            return new JSONObject().put("ssid", ssid).put("since", prefs.getLong("holdSince", 0)).put("off", off.isEmpty() ? 0 : off.split(",").length);
        } catch (Exception e) {
            return JSONObject.NULL;
        }
    }

    private void network(boolean ok, boolean reached, String err) {
        try {
            long now = System.currentTimeMillis();
            WifiManager wm = wifi();
            if (isOwner() && !wm.isWifiEnabled()) {
                wm.setWifiEnabled(true);
                netLog("", "", "Wi-Fi был выключен — включил");
            }
            recordStat(ok, now);
            if (hasAddress()) joined(curSsid());
            // Без связи новые пароли пишем не сразу: сеть, скорее всего, ещё поднимается со старым, рабочим паролем
            if (prefs.getBoolean("wifiNew", false) && isOwner() && screenOn() && trialId == -1 && mainTrialBack == -1
                    && (ok || now - lastServerOk >= STEP2_MS || "prov".equals(prefs.getString("wifiV", "")))) {
                try { applyAdminCfg(now, ok); } finally { prefs.edit().remove("wifiNew").apply(); }
            }
            if (ok && isOwner()) dropRemoved();
            int cur = curId();
            if (ok) {
                boolean counted = everOk && outageFails >= 2 && outageWifi != null; // обрыв (не подъём сети после включения)
                lastServerOk = now;
                everOk = true;
                nowKnown(curSsid());
                fastPoll = false;
                if (counted) recordOutage(outageWifi.optString("ssid"), outageStart); // — на счёт той сети
                String main = primarySsid();
                if (counted || !okSsid.equals(curSsid())) { okSsid = curSsid(); okSince = now; }
                else if (now - okSince >= 60 * 60_000) switchFails.remove(okSsid); // час без обрывов — снова доверяем этой сети
                outageStart = 0;
                outageFails = 0;
                outageSteps = "";
                step = 0;
                if (trialId != -1) {
                    if (cur == trialId) {
                        netLog(curSsid(), curSsid(), "запасная сеть: сервер отвечает — остаюсь на ней");
                        if (trialOurs) { backupId = trialId; backupSince = now; }
                        // ушли с основной, потому что на ней нет связи, — не возвращаемся на неё в ту же минуту
                        if (!main.isEmpty() && !main.equals(curSsid())) banSwitch(main, now);
                    }
                    trialId = -1;
                }
                if (mainTrialBack != -1) {
                    boolean on = curSsid().equals(switchTarget);
                    if (!on && now < mainTrialUntil) return; // Android ещё переключается — ждём до конца минуты
                    boolean wasBackup = isOurs(mainTrialBack);
                    mainTrialBack = -1;
                    if (!on) goingTo = "";
                    if (on) {
                        if (wasBackup) { backupId = -1; dropBackups(); }
                        netLog(curSsid(), curSsid(), "«" + switchTarget + "»: сервер отвечает — остаюсь" + (wasBackup ? ", запасные убрал" : ""));
                    } else if (wasBackup) {
                        netLog(curSsid(), curSsid(), "к «" + switchTarget + "» не подключился — остался на запасной «" + curSsid() + "»" + nextTry(switchTarget, now));
                    } else {
                        netLog(curSsid(), curSsid(), "к «" + switchTarget + "» не подключился — Android вернул на «" + curSsid() + "», "
                                + banText(banSwitch(switchTarget, now)) + " её не пробую");
                        rewrite(switchTarget);
                    }
                } else if (backupId == -1 && isOurs(cur)) {
                    backupId = cur; // агент перезапустился, стоя на запасной сети
                    backupSince = now;
                } else if (backupId != -1 && cur != -1 && cur != backupId) {
                    backupId = -1; // Android сам перешёл на другую сеть, и она работает
                    dropBackups();
                } else if (backupId != -1 && cur == backupId && now - backupSince >= stayMs() && isOwner()) {
                    Candidate back = pick(false, true);
                    if (back == null) {
                        backupSince = now; // основной сети рядом не видно — ещё столько же на запасной
                    } else {
                        switchTo(back.ssid, back.id, now, "запасная сеть — пробую вернуться на «" + back.ssid + "»");
                    }
                }
                // на раздаче с телефона опрашиваем чаще: забрать новый пароль и быстрее освободить место следующему планшету
                fastPoll = backupId != -1 && curId() == backupId && isHelp(curSsid());
                if (onlyOne && trialId == -1 && mainTrialBack == -1) release(); // проверка кончилась; лишние тут же выключит hold
                steer(now);
                hold(now);
                return;
            }

            if (!screenOn()) { // планшет спит — сеть и не должна работать
                if (onlyOne) release(); // проверять некому — пусть Android сам выбирает сеть
                outageStart = 0;
                outageFails = 0;
                step = 0;
                lastServerOk = now;
                return;
            }
            if (outageStart == 0) {
                outageStart = now;
                outageErr = err;
                outageWifi = wifiState();
                outageProbe = reached ? null : probe(); // где рвётся: точка Wi-Fi, интернет ресторана или путь до сервера
            }
            fastPoll = true;
            outageFails++;
            outageLastErr = err;
            if (!isOwner()) return;
            if (trialId != -1) {
                String why = trialProblem(err);
                // страницу входа Android распознаёт сам — тогда не ждём 40 с
                if (now < trialUntil && !why.startsWith("страница входа")) return; // сеть подключается и получает адрес — ждём
                JSONObject an = adminNet(trialSsid);
                boolean noJoin = why.startsWith("не подключилась"), help = isHelp(trialSsid);
                if (an != null && noJoin) {
                    long[] f = joinFails.get(trialSsid);
                    if (f == null) { f = new long[] { 0, now }; joinFails.put(trialSsid, f); }
                    f[0]++;
                    // первый раз — записываем пароль из админки заново (его могли сменить, пока планшет стоял на этой сети) и повторяем
                    if (f[0] == 1 && again(writeNet(an, idxOf(trialSsid)), now, "к сети «" + trialSsid + "» не подключился — записал пароль из админки заново, пробую ещё раз")) return;
                    // есть «новый пароль» — пробуем и его
                    if (idxOf(trialSsid) == 0 && !an.optString("pass2").isEmpty()
                            && again(writeNet(an, 1), now, "сеть «" + trialSsid + "» не пускает — пробую новый пароль из админки")) return;
                    if (idxOf(trialSsid) == 1) writeNet(an, 0); // и новый не подошёл — возвращаем прежний
                    // Тревога — только когда Android прямо сказал «пароль не принят» или сеть с хорошим сигналом не пускает
                    // дольше 10 минут: роутер, который перезагружается, тоже видно, но не пускает
                    boolean sure = wrongPassAt >= trialStart;
                    if (trialLevel >= -75 && (sure || now - f[1] >= 10 * 60_000)) {
                        authBad.put(trialSsid, now);
                        if (authFail == null || !trialSsid.equals(authFail.optString("ssid"))) {
                            try { authFail = new JSONObject().put("ssid", trialSsid).put("at", now).put("level", trialLevel).put("sure", sure); } catch (Exception ignored) { }
                        }
                        netLog("", "", "сеть «" + trialSsid + "» видна (" + trialLevel + " dBm), но не пускает — "
                                + (sure ? "пароль не принят, похоже, его сменили" : "проверьте пароль и роутер") + "; снова попробую через час");
                    }
                }
                // свою сеть пробуем снова через 10 минут, служебную — через 2: телефон могли занять другие планшеты
                long rest = help ? HELP_BAN_MS : an != null ? 10 * 60_000 : BAN_MS;
                banned.put(trialSsid, now + rest);
                if (trialOurs) {
                    wm.removeNetwork(trialId);
                    java.util.Set<String> added = names("openAdded");
                    added.remove(trialSsid);
                    keep("openAdded", added);
                }
                goingTo = "";
                netLog(noJoin ? "" : trialSsid, "", (help ? "служебная" : "запасная") + " сеть «" + trialSsid + "» (сигнал " + trialLevel + " dBm): " + why
                        + (help && noJoin ? (wrongPassAt >= trialStart ? ", пароль раздачи не подошёл" : ", возможно, телефон занят другими планшетами") : "")
                        + " — ушёл, " + banText(rest) + " её не пробую");
                if (!trialOurs && !isKnown(trialSsid)) wm.disableNetwork(trialId); // чужая не помогла — не оставаться на ней до утра
                trialId = -1;
                release();
                wm.reconnect();
                lastStepAt = now;
                return;
            }
            if (mainTrialBack != -1) {
                // за 35 с так и не подключился (это две попытки) — не ждём минуту: на прежней сети связь была
                boolean joined = curSsid().equals(switchTarget);
                if (now < mainTrialUntil && (joined || now - lastSwitchAt < JOIN_MS)) return;
                String fail = "«" + switchTarget + "» " + (joined ? "не дала связи за минуту" : "не пустила за " + (now - lastSwitchAt) / 1000 + " с");
                if (isOurs(mainTrialBack)) {
                    backupId = mainTrialBack;
                    backupSince = now;
                    netLog(curSsid(), "", fail + " — вернулся на запасную" + nextTry(switchTarget, now));
                } else {
                    netLog(curSsid(), "", fail + " — вернулся обратно, " + banText(banSwitch(switchTarget, now)) + " её не пробую");
                    if (!curSsid().equals(switchTarget)) rewrite(switchTarget);
                }
                connectOnly(mainTrialBack);
                mainTrialBack = -1;
                lastStepAt = now;
                return;
            }
            if (reached) return; // сервер ответил ошибкой — Wi-Fi тут ни при чём
            long down = now - lastServerOk;
            String did;
            // раздачу с телефона включают на несколько минут — ищем её чаще, чем идут остальные шаги
            if (step >= 2 && down >= HELP_AFTER_MS && now - lastHelpScan >= HELP_SCAN_MS && (did = tryHelp(now)) != null) {
                lastStepAt = now;
                outageSteps += (outageSteps.isEmpty() ? "" : "; ") + did + " на " + fmtDown(down);
                return;
            }
            if (step > 0 && now - lastStepAt < STEP_GAP_MS) return; // новый обрыв — первый шаг сразу, без паузы
            // нет связи: Android снова может подключиться к любой сохранённой сети (после восстановления — снова держимся)
            if (step == 0 && outageFails >= 2 && now - outageStart >= STEP1_MS) release();
            if (step == 0 && outageFails >= 2 && now - outageStart >= STEP1_MS) did = reconnect(down);
            else if (step == 1 && down >= STEP2_MS) did = toggle(down);
            else if (step >= 2 && down >= STEP3_MS * (step - 1)) {
                restoreNets();
                did = tryBackup(now);
                if (did == null && step == 2) netLog(curSsid(), curSsid(), "запасной сети нет: " + pickInfo);
                if (did == null) did = step % 2 == 0 ? reconnect(down) : toggle(down);
            } else return;
            step++;
            lastStepAt = System.currentTimeMillis();
            outageSteps += (outageSteps.isEmpty() ? "" : "; ") + did + " на " + fmtDown(down);
        } catch (Exception ignored) {
            // нет прав или Wi-Fi выключен политикой — попробуем на следующем опросе
        }
    }

    private static String fmtDown(long ms) {
        long s = ms / 1000;
        return s < 60 ? s + " с" : (s / 60) + " мин" + (s % 60 >= 30 ? " 30 с" : "");
    }

    // Переподключиться к той же сети (просто reconnect() у подключённого Wi-Fi ничего не делает)
    private String reconnect(long down) {
        WifiManager wm = wifi();
        String ssid = curSsid();
        wm.disconnect();
        SystemClock.sleep(1000);
        wm.reconnect();
        netLog(ssid, ssid, "нет связи с сервером " + fmtDown(down) + " — переподключился к сети");
        return "переподключение";
    }

    // Выключить и включить Wi-Fi: заново подключиться и получить адрес у роутера
    private String toggle(long down) {
        WifiManager wm = wifi();
        String ssid = curSsid();
        boolean off = wm.setWifiEnabled(false);
        SystemClock.sleep(3000);
        boolean on = wm.setWifiEnabled(true);
        for (int i = 0; i < 3 && !wm.isWifiEnabled(); i++) {
            SystemClock.sleep(1000);
            on = wm.setWifiEnabled(true);
        }
        netLog(ssid, ssid, "нет связи с сервером " + fmtDown(down) + " — выключил и включил Wi-Fi" + (off && on ? "" : " (Android не дал)"));
        return "Wi-Fi выкл/вкл";
    }

    // ---------- Где рвётся связь: один раз в начале обрыва — отвечает ли роутер (шлюз сети) и есть ли интернет
    // (страница проверки Google). Роутер молчит — точка Wi-Fi не пропускает данные к планшету; роутер отвечает, интернета
    // нет — пропал интернет ресторана; всё есть — не отвечает только путь до нашего сервера
    private JSONObject probe() {
        JSONObject p = new JSONObject();
        long t0 = System.currentTimeMillis();
        try {
            int gw = wifi().getDhcpInfo().gateway;
            if (gw != 0) {
                String ip = (gw & 0xff) + "." + ((gw >> 8) & 0xff) + "." + ((gw >> 16) & 0xff) + "." + ((gw >>> 24) & 0xff);
                p.put("gw", reach(ip, 53, 2000) || reach(ip, 80, 1500));
            }
            p.put("net", internetCheck());
            p.put("ms", System.currentTimeMillis() - t0);
        } catch (Exception ignored) { }
        return p;
    }

    // Роутер на связи: соединение с ним установилось или он сам отказал (тоже ответ); молчание — не на связи
    private static boolean reach(String ip, int port, int ms) {
        try (java.net.Socket s = new java.net.Socket()) {
            s.connect(new java.net.InetSocketAddress(ip, port), ms);
            return true;
        } catch (ConnectException e) {
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    // Интернет есть: страница проверки Google ответила «204». Другой ответ — сеть подменяет страницы (страница входа)
    private static Object internetCheck() {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL("http://connectivitycheck.gstatic.com/generate_204").openConnection();
            c.setConnectTimeout(3000);
            c.setReadTimeout(3000);
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false);
            return c.getResponseCode() == 204 ? (Object) Boolean.TRUE : "portal";
        } catch (Exception e) {
            return Boolean.FALSE;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    // ---------- Служебная сеть: пароль Wi-Fi сменили без предупреждения, и планшету не через что получить новый. Тогда кто-то
    // в ресторане на несколько минут включает на телефоне раздачу с именем и паролем из портала. Планшет выходит через неё,
    // забирает новый пароль и сразу возвращается на сеть ресторана. Пока связь есть, эту сеть не трогаем и Android о ней не знает.
    // Имя сравниваем без регистра и лишних пробелов: на телефоне его набирают руками («JM», «Jm»)
    private static String plain(String s) {
        return s == null ? "" : s.replace('\u00a0', ' ').replaceAll("[\u2018\u2019\u02bc`\u00b4]", "'").replaceAll("\\s+", " ").trim().toLowerCase(Locale.ROOT);
    }

    private JSONObject helpNet(String ssid) {
        JSONObject c = ssid == null || ssid.isEmpty() ? null : adminCfg();
        JSONArray l = c == null ? null : c.optJSONArray("help");
        if (l == null) return null;
        for (int i = 0; i < l.length(); i++) {
            JSONObject n = l.optJSONObject(i);
            if (n != null && !n.optString("ssid").isEmpty() && plain(ssid).equals(plain(n.optString("ssid")))) return adminNet(ssid) == null ? n : null;
        }
        return null;
    }

    private boolean isHelp(String ssid) { return helpNet(ssid) != null; }

    private String tryHelp(long now) {
        lastHelpScan = now;
        WifiManager wm = wifi();
        String from = curSsid();
        ScanResult best = null;
        for (ScanResult s : wm.getScanResults()) {
            Long ban = banned.get(s.SSID);
            if (!isHelp(s.SSID) || s.SSID.equals(from) || (ban != null && ban > now)) continue;
            if (best == null || s.level > best.level) best = s;
        }
        if (best == null) { wm.startScan(); return null; } // список обновится к следующей проверке
        String pass = helpNet(best.SSID).optString("pass");
        List<WifiConfiguration> saved = wm.getConfiguredNetworks();
        if (saved != null) for (WifiConfiguration w : saved) if (nameOf(w).equals(best.SSID)) wm.removeNetwork(w.networkId);
        WifiConfiguration conf = new WifiConfiguration();
        conf.SSID = "\"" + best.SSID + "\"";
        setKey(conf, best.capabilities.matches(".*(WEP|PSK|EAP|SAE).*") ? pass : ""); // раздачу включили без пароля — тоже подходит
        int id = wm.addNetwork(conf);
        if (id == -1) return null;
        java.util.Set<String> added = names("openAdded");
        added.add(best.SSID);
        keep("openAdded", added);
        connectOnly(id);
        trialId = id;
        trialSsid = best.SSID;
        trialOurs = true;
        trialStart = now;
        trialUntil = now + HELP_TRIAL_MS;
        trialLevel = best.level;
        netLog(from, best.SSID, "нет связи с сервером " + fmtDown(now - lastServerOk) + " → служебная сеть с телефона, сигнал " + best.level + " dBm: иду за новым паролем");
        return "служебная сеть «" + best.SSID + "»";
    }

    private long stayMs() { return isHelp(curSsid()) ? HELP_STAY_MS : BACKUP_STAY_MS; }

    // С запасной сети не смогли вернуться на сеть ресторана. Есть второй пароль («пароль» / «новый пароль») — через 20 с пробуем его;
    // оба не подошли — 10 минут эту сеть не трогаем и сразу берёмся за следующую из списка
    private String nextTry(String ssid, long now) {
        backupSince = now - stayMs() + 20_000;
        JSONObject an = adminNet(ssid);
        if (an != null && !an.optString("pass2").isEmpty() && otherPass.add(ssid)) {
            writeNet(an, 1 - idxOf(ssid));
            return ", попробую другой пароль из админки";
        }
        banned.put(ssid, now + 10 * 60_000);
        return ", 10 мин её не пробую";
    }

    // Другая сеть рядом: сохранённая, или чужая открытая (если разрешено в админке). Подключаемся на проверку
    private String tryBackup(long now) {
        Candidate c = pick(prefs.getBoolean("allowOpen", false), false);
        if (c == null) return null;
        WifiManager wm = wifi();
        String from = curSsid();
        boolean open = c.id == -1;
        if (open) {
            WifiConfiguration conf = new WifiConfiguration();
            conf.SSID = "\"" + c.ssid + "\"";
            conf.allowedKeyManagement.set(WifiConfiguration.KeyMgmt.NONE);
            c.id = wm.addNetwork(conf);
            if (c.id == -1) return null;
            java.util.Set<String> added = names("openAdded");
            added.add(c.ssid);
            keep("openAdded", added);
        }
        connectOnly(c.id);
        trialId = c.id;
        trialSsid = c.ssid;
        trialOurs = open || c.ours;
        trialStart = now;
        trialUntil = now + TRIAL_MS;
        trialLevel = c.level;
        netLog(from, c.ssid, "нет связи с сервером " + fmtDown(now - lastServerOk) + " → "
                + (trialOurs ? "открытая сеть (разрешено в админке)" : isKnown(c.ssid) ? "сохранённая сеть" : "чужая сохранённая сеть, других нет") + ", сигнал " + c.level + " dBm, проверяю, отвечает ли сервер");
        return "запасная сеть «" + c.ssid + "»";
    }

    // Порядок при обрыве: основная из админки, другие свои, чужие сохранённые, открытые
    private int rank(Candidate c) {
        return (c.ours ? 3 : c.ssid.equals(primarySsid()) ? 0 : isKnown(c.ssid) ? 1 : 2) + (c.level < -85 ? 4 : 0);
    }

    // Лучшая сеть рядом (кроме текущей и тех, что не прошли проверку за последний час). mainOnly — только
    // свои (уйти с запасной, которая работает, на чужую — потерять связь), иначе сначала сохранённые, потом открытые; среди равных — по силе сигнала
    private Candidate pick(boolean allowOpen, boolean mainOnly) {
        WifiManager wm = wifi();
        wm.startScan();
        String current = String.valueOf(wm.getConnectionInfo().getSSID());
        List<WifiConfiguration> saved = wm.getConfiguredNetworks();
        long now = System.currentTimeMillis();
        Candidate best = null;
        int seen = 0, open = 0, bannedN = 0, bestOpen = -200;
        int floor = now - lastServerOk >= WEAK_OK_MS ? -95 : -85; // давно без связи — годится и очень слабый сигнал
        for (ScanResult s : wm.getScanResults()) {
            if (s.SSID == null || s.SSID.isEmpty()) continue;
            String q = "\"" + s.SSID + "\"";
            Long ban = banned.get(s.SSID);
            boolean isOpen = !s.capabilities.matches(".*(WEP|PSK|EAP|SAE|OWE).*");
            if (!q.equals(current)) {
                seen++;
                if (isOpen) { open++; bestOpen = Math.max(bestOpen, s.level); }
                if (ban != null && ban > now) bannedN++;
            }
            if (s.level < floor) continue; // слишком слабый сигнал — не меняем шило на мыло
            if (isHelp(s.SSID)) continue; // служебную сеть ищет tryHelp
            if (q.equals(current) || (ban != null && ban > now)) continue;
            Candidate c = null;
            if (noPass(s.SSID, now)) continue; // пароль не подходит — час не тратим на неё время
            if (saved != null) for (WifiConfiguration w : saved) {
                if (q.equals(w.SSID)) { c = new Candidate(w.networkId, s.SSID, s.level, isOurs(w)); break; }
            }
            if (c == null && allowOpen && !mainOnly && !s.capabilities.matches(".*(WEP|PSK|EAP|SAE|OWE).*")) c = new Candidate(-1, s.SSID, s.level, true);
            if (c == null || (mainOnly && (c.ours || !isKnown(c.ssid)))) continue;
            boolean better = best == null || rank(c) < rank(best) || (rank(c) == rank(best) && c.level > best.level);
            if (better) best = c;
        }
        pickInfo = "рядом других сетей " + seen + ", открытых " + open
                + (open > 0 ? ", самая сильная открытая " + bestOpen + " dBm" + (bestOpen < floor ? " (слишком слабая)" : "") : "")
                + (bannedN > 0 ? ", не прошли проверку за последний час: " + bannedN : "")
                + (allowOpen ? "" : "; открытые сети запрещены в админке");
        return best;
    }

    // ---------- Сети из админки: для всех планшетов, ресторана и этого планшета — сервер присылает итоговый список.
    // Сохраняем их сами (в сервисное меню лезть не нужно); удалённые в админке — забываем (ту, через которую сейчас
    // есть связь, — когда перейдём на другую). «Основная» — держимся её, когда она видна. Основной нет — выбираем сами:
    // переходим на другую сеть из списка, только если она явно лучше по сигналу и стабильности (последние часы).
    // Пароль сменили: есть «новый пароль» — пробуем его; нет — «не пускает» (сервер напишет в Telegram), а связь держим
    // через открытую сеть рядом, пока в админке не впишут новый пароль — он придёт через неё
    private static final long AUTH_BAD_MS = 60 * 60_000, SWITCH_BAN_MS = 20 * 60_000, BAN_MAX_MS = 2 * 3_600_000L;
    private final Map<String, Long> authBad = new HashMap<>(), switchBan = new HashMap<>();
    private final Map<String, long[]> joinFails = new HashMap<>(); // сеть → сколько раз подряд не подключилась и с какого времени
    private volatile long wrongPassAt; // когда Android последний раз сказал «пароль не принят»
    private long trialStart, okSince;
    private String okSsid = ""; // на какой сети стоим без обрывов с okSince
    private final Map<String, Integer> switchFails = new HashMap<>(); // сколько раз подряд переход на сеть не удался
    private long lastSteer, lastSwitchAt, lastScanAt, lastStatsSave;
    private String switchTarget = "";
    private JSONObject stats;

    private JSONObject adminCfg() {
        try {
            String s = prefs.getString("wifiCfg", "");
            return s.isEmpty() ? null : new JSONObject(s);
        } catch (Exception e) {
            return null;
        }
    }

    // Список сетей; старый формат (одна сеть ssid / pass / pass2) — как список из одной
    private JSONArray adminNets() {
        JSONObject c = adminCfg();
        if (c == null) return new JSONArray();
        JSONArray nets = c.optJSONArray("nets");
        if (nets != null) return nets;
        JSONArray one = new JSONArray();
        try { if (!c.optString("ssid").isEmpty()) one.put(new JSONObject().put("ssid", c.optString("ssid")).put("pass", c.optString("pass")).put("pass2", c.optString("pass2"))); } catch (Exception ignored) { }
        return one;
    }

    private JSONObject adminNet(String ssid) {
        JSONArray nets = adminNets();
        for (int i = 0; i < nets.length(); i++) if (ssid.equals(nets.optJSONObject(i).optString("ssid"))) return nets.optJSONObject(i);
        return null;
    }

    private String primarySsid() {
        JSONObject c = adminCfg();
        return c == null ? "" : c.optString("primary");
    }

    private WifiConfiguration findConf(String ssid) {
        List<WifiConfiguration> saved = wifi().getConfiguredNetworks();
        if (saved != null) for (WifiConfiguration w : saved) if (("\"" + ssid + "\"").equals(w.SSID) && !isOurs(w)) return w;
        return null;
    }

    private static void setKey(WifiConfiguration c, String pass) {
        c.allowedKeyManagement.clear();
        if (pass.isEmpty()) {
            c.allowedKeyManagement.set(WifiConfiguration.KeyMgmt.NONE);
        } else {
            c.allowedKeyManagement.set(WifiConfiguration.KeyMgmt.WPA_PSK);
            c.preSharedKey = "\"" + pass + "\"";
        }
    }

    // Каким паролем записана сеть: 0 — «пароль», 1 — «новый пароль»
    private int idxOf(String ssid) {
        try { return new JSONObject(prefs.getString("wifiIdxMap", "{}")).optInt(ssid, 0); } catch (Exception e) { return 0; }
    }

    // Записать сеть из админки с паролем номер idx. Возвращает id сети или -1. Старую запись никогда не удаляем, пока нет
    // новой: Android отдаёт нам её копию с другой настройкой MAC-адреса и по такой копии не даёт ни изменить сеть, ни
    // добавить, а удалить — даёт; раньше сеть так и пропадала (docs/AVIATION.md, разбор 19). Поэтому сначала пишем
    // с чистого листа — ту же сеть Android обновит на месте; не вышло — по копии; не вышло и так — остаётся старая запись
    private int writeNet(JSONObject n, int idx) {
        WifiManager wm = wifi();
        String ssid = n.optString("ssid"), pass = n.optString(idx == 0 ? "pass" : "pass2");
        WifiConfiguration old = findConf(ssid), c = new WifiConfiguration();
        c.SSID = "\"" + ssid + "\"";
        setKey(c, pass);
        int id = wm.addNetwork(c);
        if (id == -1 && old != null) {
            setKey(old, pass);
            id = wm.updateNetwork(old);
        }
        if (id == -1) {
            if (writeFailed.add(ssid)) netLog(curSsid(), curSsid(), "Android не дал записать сеть «" + ssid + "»" + (old == null ? "" : " — осталась прежняя запись"));
            return -1;
        }
        writeFailed.remove(ssid);
        // защита сети изменилась (была открытой, стала с паролем) — Android завёл вторую запись, прежняя больше не нужна
        if (old != null && old.networkId != id && old.networkId != curId()) wm.removeNetwork(old.networkId);
        wm.enableNetwork(id, false);
        try { prefs.edit().putString("wifiIdxMap", new JSONObject(prefs.getString("wifiIdxMap", "{}")).put(ssid, idx).toString()).apply(); } catch (Exception ignored) { }
        return id;
    }

    private final java.util.Set<String> writeFailed = new java.util.HashSet<>();

    // Сеть есть в админке, а на планшете её записи нет (пропала, стёрли руками) — записываем снова. Без записи агент
    // не может на неё перейти, даже если она рядом и сильная. true — что-то записали
    private boolean restoreNets() {
        JSONArray nets = adminNets();
        boolean any = false;
        for (int i = 0; i < nets.length(); i++) {
            JSONObject n = nets.optJSONObject(i);
            String ssid = n == null ? "" : n.optString("ssid");
            if (ssid.isEmpty() || findConf(ssid) != null || writeNet(n, idxOf(ssid)) == -1) continue;
            any = true;
            netLog(curSsid(), curSsid(), "сети «" + ssid + "» не было среди сохранённых — записал заново");
        }
        return any;
    }

    // Пароль этой сети не подошёл меньше часа назад — пока не пробуем
    private boolean noPass(String ssid, long now) {
        Long at = authBad.get(ssid);
        return at != null && now - at < AUTH_BAD_MS;
    }

    // Подключились к сети и получили адрес — пароль верный, все подозрения снимаем
    private void joined(String ssid) {
        if (ssid.isEmpty()) return;
        joinFails.remove(ssid);
        authBad.remove(ssid);
        if (authFail != null && ssid.equals(authFail.optString("ssid"))) authFail = null;
    }

    // Ещё одна попытка с той же сетью (после записи пароля заново)
    private boolean again(int id, long now, String why) {
        if (id == -1) return false;
        connectOnly(id);
        trialId = id;
        trialStart = now;
        trialUntil = now + TRIAL_MS;
        netLog("", trialSsid, why);
        return true;
    }

    // К сети из админки не подключились — записываем её пароль заново к следующей попытке
    private void rewrite(String ssid) {
        JSONObject an = adminNet(ssid);
        if (an != null) writeNet(an, idxOf(ssid));
    }

    // Не возвращаться на сеть, которая подвела: 20 минут, потом 40, 80 и 2 часа
    private long banSwitch(String ssid, long now) {
        Integer n = switchFails.get(ssid);
        switchFails.put(ssid, n == null ? 1 : n + 1);
        long ms = Math.min(BAN_MAX_MS, SWITCH_BAN_MS << Math.min(3, n == null ? 0 : n));
        switchBan.put(ssid, now + ms);
        return ms;
    }

    // Забыть сети, удалённые в админке, — только когда связь есть через другую сеть: иначе планшет остался бы без Wi-Fi.
    // Вернули сеть в админку — не забываем. Список переживает перезапуск
    private void dropRemoved() {
        java.util.Set<String> drop = names("wifiDrop"), left = new java.util.LinkedHashSet<>();
        String cur = curSsid();
        if (drop.isEmpty() || cur.isEmpty()) return;
        for (String ssid : drop) {
            if (adminNet(ssid) != null) continue;
            if (ssid.equals(cur)) left.add(ssid); else forget(ssid);
        }
        if (left.size() != drop.size()) keep("wifiDrop", left);
    }

    private void forget(String ssid) {
        WifiConfiguration c = findConf(ssid);
        if (c != null) wifi().removeNetwork(c.networkId);
    }

    // Новые данные из админки: сохранить сети, забыть удалённые; стоим на запасной открытой — сразу пробуем сеть из списка
    private void applyAdminCfg(long now, boolean ok) {
        JSONArray nets = adminNets();
        String cur = curSsid();
        java.util.Set<String> want = new java.util.LinkedHashSet<>();
        for (int i = 0; i < nets.length(); i++) {
            JSONObject n = nets.optJSONObject(i);
            String ssid = n.optString("ssid");
            if (ssid.isEmpty()) continue;
            want.add(ssid);
            banned.remove(ssid);
            if (cur.equals(ssid) && ok) continue; // подключены и связь есть — текущий пароль годится, ничего не трогаем
            // пришли за паролем на служебную сеть — значит, прежний не подошёл: вписан «новый пароль» — начинаем с него
            writeNet(n, isHelp(cur) && !n.optString("pass2").isEmpty() ? 1 : 0);
        }
        java.util.Set<String> drop = names("wifiDrop");
        drop.addAll(names("adminSsids"));
        drop.removeAll(want);
        keep("wifiDrop", drop); // забудет их dropRemoved, когда связь будет через другую сеть
        keep("adminSsids", want);
        lastHoldAt = 0; // записанные сети Android снова видит — «липкая» выключит их сразу, а не через 5 минут
        authBad.clear();
        otherPass.clear();
        joinFails.clear();
        switchFails.clear();
        switchBan.clear();
        boolean hadFail = authFail != null;
        authFail = null;
        String primary = primarySsid();
        netLog(cur, cur, (hadFail ? "новые данные Wi-Fi из админки (пароль обновлён): " : "сети из админки: ")
                + (want.isEmpty() ? "нет" : String.join(", ", want)) + (primary.isEmpty() ? ", основной нет — выбираю сам" : ", основная «" + primary + "»"));
        if (backupId != -1 && curId() == backupId) {
            Candidate c = pick(false, true);
            if (c != null) switchTo(c.ssid, c.id, now, "сеть «" + c.ssid + "» из админки рядом — ухожу с запасной");
            else backupSince = now - stayMs() + 20_000; // пока не видно — посмотрим ещё раз через 20 с
        }
    }

    private static String banText(long ms) { return ms >= 3_600_000L ? ms / 3_600_000L + " ч" : ms / 60_000 + " мин"; }

    // Переход на другую сеть с проверкой: минута, чтобы сервер ответил, иначе назад и пока её не пробуем (banSwitch)
    private void switchTo(String ssid, int id, long now, String why) {
        mainTrialBack = curId();
        mainTrialUntil = now + MAIN_TRIAL_MS;
        lastSwitchAt = now;
        switchTarget = ssid;
        netLog(curSsid(), ssid, why);
        connectOnly(id);
    }

    // Раз в минуту, пока связь есть: держимся основной; без основной — переходим, только если другая сеть явно лучше:
    // на текущей 2 обрыва Wi-Fi за 30 минут (пропажа интернета в ресторане — только с 4-го раза: на соседней сети обычно
    // тот же интернет) или сигнал хуже -75 dBm дольше 2 минут (а там сильнее на 10 dB и не слабее -70), или стоим на
    // 2,4 ГГц, а рядом сеть из админки на 5 ГГц с хорошим сигналом (от -67 dBm), или другая сеть намного сильнее (на 20 dB),
    // а здесь сигнал слабее -70 либо были обрывы за час. Другая сеть должна быть спокойной (quiet): судим по последним часам,
    // а не по суткам — иначе после перегруженного вечера планшет весь следующий день стоял бы на слабом усилителе.
    // Текущую сеть удалили в админке — уходим на любую другую из списка (от -72 dBm). Чаще раза в 20 минут сами не переходим
    private void steer(long now) {
        if (!isOwner() || !screenOn() || trialId != -1 || mainTrialBack != -1 || now - lastSteer < 60_000) return;
        lastSteer = now;
        JSONArray nets = adminNets();
        if (nets.length() == 0) return;
        int curId = curId();
        if (backupId != -1 && curId == backupId) return; // на запасной открытой — возвратом занимается своя проверка
        WifiManager wm = wifi();
        if (now - lastScanAt > 120_000) { wm.startScan(); lastScanAt = now; }
        Map<String, Integer> vis = new HashMap<>(), vis5 = new HashMap<>();
        for (ScanResult r : wm.getScanResults()) {
            if (r.SSID == null || adminNet(r.SSID) == null) continue;
            Integer was = vis.get(r.SSID);
            if (was == null || r.level > was) vis.put(r.SSID, r.level);
            if (r.frequency >= 4000) { Integer w5 = vis5.get(r.SSID); if (w5 == null || r.level > w5) vis5.put(r.SSID, r.level); }
        }
        String cur = curSsid(), primary = primarySsid();
        WifiInfo info = wm.getConnectionInfo();
        int rssi = info == null ? -100 : info.getRssi();
        boolean on24 = info != null && info.getFrequency() > 0 && info.getFrequency() < 3000;
        weakSince = rssi < -75 ? (weakSince == 0 ? now : weakSince) : 0;
        int strongest = -200; // самая сильная из других сетей; стоим на 5 ГГц — сравниваем только с 5 ГГц (2,4 всегда «громче»)
        for (Map.Entry<String, Integer> e : (on24 ? vis : vis5).entrySet()) if (!e.getKey().equals(cur)) strongest = Math.max(strongest, e.getValue());
        farSince = rssi < -65 && strongest >= -65 && strongest >= rssi + FAR_DB ? (farSince == 0 ? now : farSince) : 0;
        boolean removed = names("wifiDrop").contains(cur);
        if (!primary.isEmpty() && !removed) {
            Integer lv = vis.get(primary);
            Long ban = switchBan.get(primary);
            if (cur.equals(primary) || lv == null || lv < -72 || (ban != null && ban > now) || noPass(primary, now) || now - lastSwitchAt < 5 * 60_000) return;
            WifiConfiguration c = findConf(primary);
            if (c != null) switchTo(primary, c.networkId, now, "основная сеть «" + primary + "» видна (сигнал " + lv + " dBm) — перехожу на неё");
            return;
        }
        if (now - lastSwitchAt < 20 * 60_000) return;
        int out30 = outages(cur, now - 30 * 60_000), wifi30 = count(cur, "w", now - 30 * 60_000);
        boolean weak = weakSince != 0 && now - weakSince >= WEAK_MS;
        boolean often = wifi30 >= 2 || out30 >= 4, bad = often || weak || removed;
        boolean far = !bad && farSince != 0 && now - farSince >= WEAK_MS && (rssi < -70 || outages(cur, now - 60 * 60_000) > 0);
        // стоим на 2,4 ГГц, а у этой же сети точки на 5 ГГц нет или она далеко — нет ли рядом сети из админки на 5 ГГц
        Integer own5 = vis5.get(cur);
        boolean want5 = !bad && !far && on24 && (own5 == null || own5 < -67);
        if (!bad && !far && !want5) return; // текущая сеть в порядке
        String best = null;
        int bestLv = -200, bestAvail = -1;
        for (Map.Entry<String, Integer> e : (want5 || (far && !on24) ? vis5 : vis).entrySet()) {
            String ssid = e.getKey();
            int lv = e.getValue(), av = avail(ssid);
            Long ban = switchBan.get(ssid);
            if (ssid.equals(cur) || (ban != null && ban > now) || noPass(ssid, now)) continue;
            if (removed) { if (lv < -72) continue; }
            else if (!quiet(ssid, now)) continue;
            if (!removed) if (far ? lv < -65 || lv < rssi + FAR_DB : want5 ? lv < -67 : (lv < -70 || (weak && lv < rssi + 10) || (!weak && lv < rssi + 10 && lv < -65))) continue;
            if (best == null || av > bestAvail || (av == bestAvail && lv > bestLv)) { best = ssid; bestLv = lv; bestAvail = av; }
        }
        if (best == null) return;
        WifiConfiguration c = findConf(best);
        String why = want5 ? "на «" + cur + "» 2,4 ГГц, рядом «" + best + "» на 5 ГГц"
                : removed ? "сеть «" + cur + "» удалили в админке"
                : far ? "на «" + cur + "» сигнал " + rssi + " dBm, «" + best + "» намного сильнее"
                : "на «" + cur + "» " + (often ? "обрывов за 30 мин: " + out30 : "слабый сигнал " + rssi + " dBm больше 2 мин");
        if (c != null) switchTo(best, c.networkId, now, why + " — пробую «" + best + "» (сигнал " + bestLv + " dBm"
                + (bestAvail >= 0 ? ", на связи " + bestAvail + " %" : "") + ")");
    }

    // ---------- Счёт сетей за сутки (по часам): удачные и неудачные опросы при включённом экране, обрывы, сигнал
    private JSONObject stats() {
        if (stats == null) {
            try { stats = new JSONObject(prefs.getString("netStats", "{}")); } catch (Exception e) { stats = new JSONObject(); }
        }
        return stats;
    }

    private JSONObject statOf(String ssid) throws Exception {
        JSONObject x = stats().optJSONObject(ssid);
        if (x == null) { x = new JSONObject().put("h", new JSONArray()).put("o", new JSONArray()).put("r", 0); stats().put(ssid, x); }
        return x;
    }

    private void recordStat(boolean ok, long now) {
        try {
            if (!screenOn()) return;
            // во время обрыва опрос идёт каждые 5 с — неудачи считаем не чаще раза в 15 с, как и удачные опросы
            if (!ok) { if (now - lastFailStat < 14_000) return; lastFailStat = now; }
            String ssid = curSsid();
            if (ssid.isEmpty()) return;
            JSONObject x = statOf(ssid);
            long hour = now / 3_600_000L;
            JSONArray h = x.getJSONArray("h"), keep = new JSONArray();
            JSONArray last = null;
            for (int i = 0; i < h.length(); i++) {
                JSONArray b = h.getJSONArray(i);
                if (b.getLong(0) < hour - 23) continue;
                keep.put(b);
                if (b.getLong(0) == hour) last = b;
            }
            if (last == null) { last = new JSONArray().put(hour).put(0).put(0); keep.put(last); }
            last.put(ok ? 1 : 2, last.getInt(ok ? 1 : 2) + 1);
            x.put("h", keep);
            WifiInfo info = wifi().getConnectionInfo();
            if (info != null && info.getRssi() > -127) {
                double r = x.optDouble("r", 0);
                x.put("r", r == 0 ? info.getRssi() : r * 0.9 + info.getRssi() * 0.1);
            }
            if (now - lastStatsSave > 5 * 60_000) { lastStatsSave = now; prefs.edit().putString("netStats", stats().toString()).apply(); }
        } catch (Exception ignored) { }
    }

    // Обрыв — на счёт сети: «o» — все её обрывы, «w» — только по вине Wi-Fi (роутер не ответил). Проверка идёт уже после
    // сбоя, поэтому короткое зависание Wi-Fi выглядит как «роутер и интернет отвечают» — тоже считаем, но в «o»
    // (сеть меняем с 4-го раза за полчаса). Сервер ответил ошибкой — сеть ни при чём, не считаем
    private void recordOutage(String ssid, long at) {
        try {
            if (ssid == null || ssid.isEmpty() || outageProbe == null) return;
            boolean gw = outageProbe.optBoolean("gw", false);
            for (String key : gw ? new String[] { "o" } : new String[] { "o", "w" }) {
                JSONArray o = statOf(ssid).optJSONArray(key), day = new JSONArray();
                for (int i = 0; o != null && i < o.length(); i++) if (o.getLong(i) > at - 24 * 3_600_000L) day.put(o.getLong(i));
                day.put(at);
                statOf(ssid).put(key, day);
            }
            prefs.edit().putString("netStats", stats().toString()).apply();
        } catch (Exception ignored) { }
    }

    // Сеть, на которую думаем перейти, сейчас спокойна: час без обрывов, а за три часа — не больше одного (вечером роутер
    // перегружен — не возвращаемся на него каждый час). Если недавно на ней стояли — почти все опросы были удачными
    private boolean quiet(String ssid, long now) {
        int av = avail(ssid, 2);
        return outages(ssid, now - 3_600_000L) == 0 && outages(ssid, now - 3 * 3_600_000L) <= 1 && (av < 0 || av >= 95);
    }

    // Доля удачных опросов за сутки, % (-1 — истории нет)
    private int avail(String ssid) { return avail(ssid, 24); }

    private int avail(String ssid, int hours) {
        JSONObject x = stats().optJSONObject(ssid);
        if (x == null) return -1;
        long hourNow = System.currentTimeMillis() / 3_600_000L, ok = 0, all = 0;
        JSONArray h = x.optJSONArray("h");
        for (int i = 0; h != null && i < h.length(); i++) {
            JSONArray b = h.optJSONArray(i);
            if (b == null || b.optLong(0) <= hourNow - hours) continue;
            ok += b.optInt(1);
            all += b.optInt(1) + b.optInt(2);
        }
        return all < 20 ? -1 : (int) (ok * 100 / all);
    }

    private int outages(String ssid, long since) { return count(ssid, "o", since); }

    private int count(String ssid, String key, long since) {
        JSONObject x = stats().optJSONObject(ssid);
        JSONArray o = x == null ? null : x.optJSONArray(key);
        int n = 0;
        for (int i = 0; o != null && i < o.length(); i++) if (o.optLong(i) > since) n++;
        return n;
    }

    // Для админки: как работают сети из списка (и текущая) на этом планшете
    private JSONArray netsTelemetry() {
        JSONArray out = new JSONArray();
        try {
            java.util.Set<String> names = new java.util.LinkedHashSet<>();
            JSONArray nets = adminNets();
            for (int i = 0; i < nets.length(); i++) names.add(nets.optJSONObject(i).optString("ssid"));
            if (!curSsid().isEmpty()) names.add(curSsid());
            long day = System.currentTimeMillis() - 24 * 3_600_000L;
            for (String ssid : names) {
                JSONObject x = stats().optJSONObject(ssid);
                int a = avail(ssid);
                out.put(new JSONObject().put("ssid", ssid).put("avail", a < 0 ? JSONObject.NULL : a).put("out24", outages(ssid, day))
                        .put("rssi", x == null || x.optDouble("r", 0) == 0 ? JSONObject.NULL : (int) Math.round(x.optDouble("r"))));
            }
        } catch (Exception ignored) { }
        return out;
    }

    // Почему запасная сеть не подошла: не подключилась, не дала адрес, страница входа, нет интернета
    private String trialProblem(String err) {
        try {
            WifiInfo i = wifi().getConnectionInfo();
            if (i == null || i.getNetworkId() != trialId) return "не подключилась (Android не соединился с ней)";
            if (i.getIpAddress() == 0) return "не выдала адрес";
            NetworkCapabilities nc = wifiCaps();
            if (nc != null && nc.hasCapability(NetworkCapabilities.NET_CAPABILITY_CAPTIVE_PORTAL)) return "страница входа — без логина в браузере интернета нет";
            if (err.contains("подменено")) return "страница входа — соединение подменено";
            if (err.contains("DNS")) return "нет интернета (адрес сервера не находится)";
            return "интернет не отвечает (" + err + ")";
        } catch (Exception e) {
            return "сервер не ответил";
        }
    }

    private NetworkCapabilities wifiCaps() {
        ConnectivityManager cm = getSystemService(ConnectivityManager.class);
        for (Network n : cm.getAllNetworks()) {
            NetworkCapabilities nc = cm.getNetworkCapabilities(n);
            if (nc != null && nc.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) return nc;
        }
        return null;
    }

    // «Сети рядом» из портала: что видит планшет — название, сигнал, частота, открыта ли, сохранена ли
    private void scanNow() {
        try {
            WifiManager wm = wifi();
            wm.startScan();
            SystemClock.sleep(4000);
            String current = curSsid();
            List<WifiConfiguration> saved = wm.getConfiguredNetworks();
            Map<String, ScanResult> best = new HashMap<>();
            for (ScanResult s : wm.getScanResults()) {
                if (s.SSID == null || s.SSID.isEmpty()) continue;
                ScanResult b = best.get(s.SSID);
                if (b == null || s.level > b.level) best.put(s.SSID, s);
            }
            List<ScanResult> list = new java.util.ArrayList<>(best.values());
            list.sort((a, b) -> b.level - a.level);
            JSONArray out = new JSONArray();
            for (ScanResult s : list) {
                if (out.length() >= 40) break;
                boolean isSaved = false;
                if (saved != null) for (WifiConfiguration w : saved) if (("\"" + s.SSID + "\"").equals(w.SSID)) isSaved = true;
                out.put(new JSONObject().put("ssid", s.SSID).put("level", s.level).put("freq", s.frequency)
                        .put("open", !s.capabilities.matches(".*(WEP|PSK|EAP|SAE|OWE).*")).put("saved", isSaved)
                        .put("current", s.SSID.equals(current)));
            }
            prefs.edit().putString("scan", new JSONObject().put("at", System.currentTimeMillis()).put("list", out).toString()).apply();
        } catch (Exception ignored) { }
        pollServer(); // отправить сразу, не ждать следующего опроса
    }

    // Журнал смен сети: уходит на сервер с ближайшим опросом, портал показывает его у устройства
    private String goingTo = ""; // куда агент сам переводит планшет

    // Смена сети, которую сделал сам Android (не агент), — тоже в журнал. lastSsid — где планшет был на самом деле:
    // сеть, которую только пробовали, сюда не попадает (docs/AVIATION.md, разбор 23)
    private void noteSsid(String ssidNow) {
        String ssidWas = prefs.getString("lastSsid", "");
        if (ssidNow.isEmpty() || ssidNow.equals(ssidWas)) return;
        if (!ssidWas.isEmpty() && !ssidNow.equals(goingTo)) netLog(ssidWas, ssidNow, "переключился сам Android");
        goingTo = "";
        prefs.edit().putString("lastSsid", ssidNow).apply();
    }

    private void netLog(String from, String to, String why) {
        try {
            JSONArray log = new JSONArray(prefs.getString("netlog", "[]"));
            log.put(new JSONObject().put("at", System.currentTimeMillis()).put("from", from).put("to", to).put("why", why));
            while (log.length() > 20) log.remove(0);
            prefs.edit().putString("netlog", log.toString()).apply();
        } catch (Exception ignored) {
            // журнал не важнее связи
        }
    }

    private void execute(JSONObject cmd) {
        switch (cmd.optString("type")) {
            case "url":
                prefs.edit().putString("url", cmd.optString("url")).apply();
                load();
                break;
            case "reload":
                load();
                break;
            case "scan":
                io.execute(this::scanNow);
                break;
            case "reboot":
                if (isOwner()) dpm.reboot(admin);
                break;
            case "update":
                if (!updScheduled) io.execute(() -> installUpdate(cmd.optString("url", DEFAULT_APK)));
                break;
            case "say": // «Прослушать» в портале: фраза выбранным голосом
                say(cmd.optString("text"), cmd.optString("lang", "en-US"), cmd.optString("voice"), cmd.optDouble("pitch", 1), cmd.optDouble("rate", 1));
                break;
        }
    }

    // Тихая установка новой версии агента: владельцу устройства подтверждение не нужно.
    // Скачиваем во временный файл (до 3 попыток), проверяем место и версию внутри файла. Итог — установлено,
    // уже последняя или ошибка с причиной — уходит на сервер: портал показывает, сервер повторяет команду
    private volatile long lastGuestActivity;
    private volatile int guestCart;
    private volatile boolean updScheduled;
    private long updWaitSince;

    // Гость пользуется планшетом (корзина не пуста или касался экрана последние 2 минуты) — установка перезапустит
    // приложение и прервёт его. Ждём, но не дольше 30 минут
    private boolean guestBusy() {
        return guestCart > 0 || System.currentTimeMillis() - lastGuestActivity < 120_000;
    }

    private void installUpdate(String apkUrl) {
        long nowMs = System.currentTimeMillis();
        if (guestBusy()) {
            if (updWaitSince == 0) updWaitSince = nowMs;
            if (nowMs - updWaitSince < 30 * 60_000) {
                updResult(this, "waiting", "жду, пока гость закончит с планшетом (корзина или касания)");
                updScheduled = true;
                handler.postDelayed(() -> { updScheduled = false; io.execute(() -> installUpdate(apkUrl)); }, 30_000);
                return;
            }
        }
        updWaitSince = 0;
        File apk = new File(getCacheDir(), "agent.apk");
        try {
            long free = freeMb();
            if (free >= 0 && free < 60) { updResult(this, "fail", "мало памяти на планшете: свободно " + free + " МБ"); return; }
            String err = null;
            for (int i = 1; i <= 3; i++) {
                try { download(apkUrl, apk); err = null; break; }
                catch (Exception e) { err = describe(e); SystemClock.sleep(5000L * i); }
            }
            if (err != null) { updResult(this, "fail", "не скачалось за 3 попытки: " + err); return; }
            PackageInfo info = getPackageManager().getPackageArchiveInfo(apk.getPath(), 0);
            if (info == null) { updResult(this, "fail", "скачанный файл повреждён"); return; }
            if (!getPackageName().equals(info.packageName)) { updResult(this, "fail", "скачано другое приложение: " + info.packageName); return; }
            if (code(info) <= BuildConfig.VERSION_CODE) { updResult(this, "latest", "уже последняя версия " + BuildConfig.VERSION_NAME); return; }
            PackageInstaller installer = getPackageManager().getPackageInstaller();
            int id = installer.createSession(new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL));
            PackageInstaller.Session session = installer.openSession(id);
            try (InputStream in = new java.io.FileInputStream(apk); OutputStream out = session.openWrite("agent.apk", 0, apk.length())) {
                byte[] buf = new byte[65536];
                for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
                session.fsync(out);
            }
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            Intent done = new Intent(this, UpdateReceiver.class);
            updResult(this, "installing", "устанавливаю " + info.versionName);
            session.commit(PendingIntent.getBroadcast(this, id, done, flags).getIntentSender());
            session.close();
        } catch (Exception e) {
            updResult(this, "fail", "установка не началась: " + e.getClass().getSimpleName() + (e.getMessage() != null ? " " + e.getMessage() : ""));
        } finally {
            if (!apk.delete()) apk.deleteOnExit();
        }
    }

    private static long code(PackageInfo p) {
        return Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode;
    }

    private static void download(String url, File to) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        int status = c.getResponseCode();
        if (status != 200) throw new java.io.IOException("HTTP " + status);
        long want = c.getContentLengthLong(), got = 0;
        try (InputStream in = c.getInputStream(); OutputStream out = new java.io.FileOutputStream(to)) {
            byte[] buf = new byte[65536];
            for (int n; (n = in.read(buf)) > 0; ) { out.write(buf, 0, n); got += n; }
        }
        if (want > 0 && got != want) throw new java.io.IOException("файл недокачан: " + got + " из " + want + " байт");
    }

    // Итог обновления — серверу с ближайшим опросом
    static void updResult(Context c, String status, String msg) {
        try {
            c.getSharedPreferences("jet", MODE_PRIVATE).edit().putString("upd", new JSONObject()
                    .put("at", System.currentTimeMillis()).put("status", status).put("msg", msg).toString()).apply();
        } catch (Exception ignored) { }
    }

    private long freeMb() {
        try { return new StatFs(getFilesDir().getPath()).getAvailableBytes() / 1048576; } catch (Exception e) { return -1; }
    }

    private static String read(InputStream in) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
        return out.toString("UTF-8");
    }

    private void applyPolicies() {
        dpm.setLockTaskPackages(admin, new String[] { getPackageName() });
        IntentFilter home = new IntentFilter(Intent.ACTION_MAIN);
        home.addCategory(Intent.CATEGORY_HOME);
        home.addCategory(Intent.CATEGORY_DEFAULT);
        dpm.addPersistentPreferredActivity(admin, home, new ComponentName(this, MainActivity.class));
        dpm.setStatusBarDisabled(admin, true);
        dpm.setKeyguardDisabled(admin, true);
        dpm.setPermissionPolicy(admin, DevicePolicyManager.PERMISSION_POLICY_AUTO_GRANT);
        dpm.setGlobalSetting(admin, Settings.Global.STAY_ON_WHILE_PLUGGED_IN, "7");
        for (String r : RESTRICTIONS) dpm.addUserRestriction(admin, r);
        setAppsHidden(true);
        // Для выбора Wi-Fi нужны список сетей и имя текущей — это требует доступа к геолокации
        dpm.setPermissionGrantState(admin, getPackageName(), Manifest.permission.ACCESS_FINE_LOCATION,
                DevicePolicyManager.PERMISSION_GRANT_STATE_GRANTED);
        if (Build.VERSION.SDK_INT >= 30) dpm.setLocationEnabled(admin, true);
    }

    // Chrome не прячем, если он и есть движок WebView на этой прошивке
    private void setAppsHidden(boolean hidden) {
        PackageInfo webview = WebView.getCurrentWebViewPackage();
        for (String app : HIDDEN_APPS) {
            if (webview != null && app.equals(webview.packageName)) continue;
            try { dpm.setApplicationHidden(admin, app, hidden); } catch (Exception ignored) { }
        }
    }

    private void hideBars() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    private void onCornerTap() {
        long now = SystemClock.uptimeMillis();
        taps = now - lastTap < 1000 ? taps + 1 : 1;
        lastTap = now;
        if (taps >= 7) {
            taps = 0;
            askPin();
        }
    }

    private void askPin() {
        EditText pin = new EditText(this);
        pin.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_VARIATION_PASSWORD);
        new AlertDialog.Builder(this).setTitle("Сервис: PIN").setView(pin)
                .setPositiveButton("OK", (d, w) -> {
                    if (pinOk(pin.getText().toString())) serviceMenu();
                })
                .show();
    }

    // PIN из админки (отпечаток с сервера), а пока его не меняли — заданный при подготовке планшета (по умолчанию 1234)
    private boolean pinOk(String entered) {
        String hash = prefs.getString("pinHash", "");
        if (hash.isEmpty()) return entered.equals(prefs.getString("pin", "1234"));
        try {
            byte[] d = MessageDigest.getInstance("SHA-256").digest((prefs.getString("pinSalt", "") + entered).getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte x : d) hex.append(String.format("%02x", x));
            return hex.toString().equals(hash);
        } catch (Exception e) {
            return false;
        }
    }

    private void serviceMenu() {
        String[] items = { "Открыть настройки", "Перезагрузить страницу", "Снять владельца устройства" };
        new AlertDialog.Builder(this).setTitle("JET MEDIA — сервис").setItems(items, (d, which) -> {
            if (which == 0) {
                Watchdog.pause(this, 15); // сторож не вернёт киоск, пока техник в настройках
                stopLockTask();
                startActivity(new Intent(Settings.ACTION_SETTINGS));
            } else if (which == 1) {
                load();
            } else {
                removeOwner();
            }
        }).show();
    }

    // Возвращает планшет в обычный режим без сброса к заводским
    private void removeOwner() {
        stopLockTask();
        dpm.clearPackagePersistentPreferredActivities(admin, getPackageName());
        dpm.setStatusBarDisabled(admin, false);
        dpm.setKeyguardDisabled(admin, false);
        for (String r : RESTRICTIONS) dpm.clearUserRestriction(admin, r);
        setAppsHidden(false);
        dpm.clearDeviceOwnerApp(getPackageName());
        finish();
    }
}
