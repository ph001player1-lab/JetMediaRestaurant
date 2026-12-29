import com.jetmedia.agent.MainActivity;
import android.net.wifi.*; import android.content.SharedPreferences;
import java.lang.reflect.*; import java.util.*; import org.json.*; import sim.T;
/** Обычные сбои Wi-Fi: сети из портала, смена пароля, замолчавший роутер, ошибки сервера (разборы 5 и 16) */
public class Network {
    static class Prefs implements SharedPreferences {
        Map<String, Object> m = new HashMap<>();
        public Map<String, ?> getAll() { return m; } public String getString(String k, String d) { Object o = m.get(k); return o == null ? d : (String) o; } public Set<String> getStringSet(String k, Set<String> d) { return d; }
        public int getInt(String k, int d) { Object o = m.get(k); return o == null ? d : (Integer) o; } public long getLong(String k, long d) { Object o = m.get(k); return o == null ? d : (Long) o; } public float getFloat(String k, float d) { return d; }
        public boolean getBoolean(String k, boolean d) { Object o = m.get(k); return o == null ? d : (Boolean) o; } public boolean contains(String k) { return m.containsKey(k); }
        public Editor edit() { return new Editor() { public Editor putString(String k, String v) { m.put(k, v); return this; } public Editor putStringSet(String k, Set<String> v) { return this; } public Editor putInt(String k, int v) { m.put(k, v); return this; } public Editor putLong(String k, long v) { m.put(k, v); return this; } public Editor putFloat(String k, float v) { return this; } public Editor putBoolean(String k, boolean v) { m.put(k, v); return this; } public Editor remove(String k) { m.remove(k); return this; } public Editor clear() { m.clear(); return this; } public boolean commit() { return true; } public void apply() { } }; }
        public void registerOnSharedPreferenceChangeListener(OnSharedPreferenceChangeListener l) { } public void unregisterOnSharedPreferenceChangeListener(OnSharedPreferenceChangeListener l) { }
    }
    static Prefs prefs; static MainActivity a; static WifiManager wm; static long nextPoll, offline, okAt; static boolean http500, last; static List<String> log = new ArrayList<>(); static int alarms; static String lastAuth = ""; static int cfgN;
    static Field f(String n) { try { Field f = MainActivity.class.getDeclaredField(n); f.setAccessible(true); return f; } catch (NoSuchFieldException e) { return null; } }
    static Object get(String n) { try { return f(n).get(a); } catch (Exception e) { throw new RuntimeException(e); } }
    static void set(String n, Object v) { try { Field f = f(n); if (f != null) f.set(a, v); } catch (Exception e) { throw new RuntimeException(e); } }
    static boolean call(String n, Class<?>[] t, Object... v) { try { Method m = MainActivity.class.getDeclaredMethod(n, t); m.setAccessible(true); m.invoke(a, v); return true; } catch (NoSuchMethodException e) { return false; } catch (Exception e) { throw new RuntimeException(e); } }
    static void boot() { a = new MainActivity(); set("prefs", prefs); set("dpm", new android.app.admin.DevicePolicyManager()); set("lastServerOk", T.now);
        call("migrateOpen", new Class<?>[0]); call("migrateKnown", new Class<?>[0]); if (!call("release", new Class<?>[0])) call("release", new Class<?>[] { String.class }, (Object) null); nextPoll = T.now + 3000; }
    static void fresh() { T.screen = true; T.wm = wm = new WifiManager(); prefs = new Prefs(); log.clear(); alarms = 0; lastAuth = ""; http500 = false; offline = 0; boot(); }
    static T.AP ap(String s, String p, int l, int fr) { T.AP x = new T.AP(s, p, l, fr); wm.air.add(x); return x; }
    /** Сервер прислал новый список сетей (как в pollServer) */
    static void cfg(String primary, String... nets) { JSONArray l = new JSONArray(); for (String n : nets) { String[] p = n.split("/", -1); l.put(new JSONObject().put("ssid", p[0]).put("pass", p[1]).put("pass2", p.length > 2 ? p[2] : "")); }
        prefs.edit().putString("wifiCfg", new JSONObject().put("v", "c" + ++cfgN).put("nets", l).put("primary", primary).toString()).putString("wifiV", "c" + cfgN).putString("wifiIdxMap", "{}").putBoolean("wifiNew", true).apply(); set("restCfgNew", true); }
    static void run(double min) { long end = T.now + (long) (min * 60000);
        while (T.now < end) { T.now += 1000; wm.tick(); if (wm.wrongAt == T.now && f("wrongPassAt") != null) set("wrongPassAt", T.now); if (!last) offline += 1000;
            if (T.now < nextPoll) continue;
            T.AP c = wm.cur(); boolean net = c != null && c.gw && c.net && c.path, ok = net && !http500; if (!ok) T.now += 2000; last = ok; if (ok) okAt = T.now;
            if (ok && onOk != null) onOk.run();
            call("noteSsid", new Class<?>[] { String.class }, c == null ? "" : wm.ssid());
            call("network", new Class<?>[] { boolean.class, boolean.class, String.class }, ok, net, ok ? "" : net ? "HTTP 500" : "нет пути до сервера");
            Object af = get("authFail"); String at = af == null ? "" : ((JSONObject) af).optString("ssid") + ((JSONObject) af).optLong("at"); if (!at.isEmpty() && !at.equals(lastAuth)) alarms++; lastAuth = at;
            JSONArray nl = new JSONArray(prefs.getString("netlog", "[]")); for (int i = 0; i < nl.length(); i++) log.add(String.format("%6.1f  %s", (T.now - t0) / 60000.0, nl.getJSONObject(i).getString("why") + (nl.getJSONObject(i).getString("why").contains("сам Android") && !nl.getJSONObject(i).getString("from").equals(nl.getJSONObject(i).getString("to")) ? ": " + nl.getJSONObject(i).getString("from") + " → " + nl.getJSONObject(i).getString("to") : ""))); prefs.edit().remove("netlog").apply();
            nextPoll = T.now + ((Boolean) get("fastPoll") ? 5000 : 15000); } }
    static Runnable onOk; static long t0; static int bad; static boolean show;
    static void check(String what, boolean ok, Object info) { System.out.println((ok ? "✓ " : "✗ ") + what + (info == null ? "" : "  [" + info + "]")); if (!ok) { bad++; if (show) for (String s : log) System.out.println("      " + s); } }
    static void start(String name) { System.out.println("— " + name); fresh(); t0 = T.now; }
    public static void main(String[] x) { show = x.length > 0;
        android.net.wifi.WifiManager w;
        start("A. сеть убрали из админки и вернули, потом моргнул роутер (сеть одна)");
        T.AP v = ap("V5", "p1", -55, 5200); cfg("", "V5/p1"); set("lastServerOk", T.now - 70000); run(2); cfg(""); run(2); cfg("", "V5/p1"); run(2); v.on = false; run(1.5); v.on = true; run(4);
        check("сеть не забыта, планшет снова на связи", wm.has("V5") && last, wm.ssid());
        start("B. единственную сеть убрали, роутер моргнул");
        v = ap("V5", "p1", -55, 5200); cfg("", "V5/p1"); set("lastServerOk", T.now - 70000); run(2); cfg(""); run(2); v.on = false; run(1.5); v.on = true; run(4);
        check("без другой сети прежнюю не забывает", wm.has("V5") && last, wm.ssid());
        start("C. убрали сеть, на которой стоит, рядом другая из списка; между делом перезапуск");
        ap("OLD", "o", -50, 5200); ap("V5", "p1", -58, 5200); cfg("", "OLD/o", "V5/p1"); set("lastServerOk", T.now - 70000); run(2); String was = wm.ssid(); cfg("", "V5/p1"); run(0.6); boot(); run(24);
        check("перешёл на оставшуюся сеть", "OLD".equals(was) && "V5".equals(wm.ssid()), was + " → " + wm.ssid()); check("удалённую забыл", !wm.has("OLD"), wm.on());
        start("D. новые сети пришли при погашенном экране, потом перезапуск");
        ap("V5", "p1", -55, 5200); ap("NEW", "n", -60, 5200); cfg("", "V5/p1"); set("lastServerOk", T.now - 70000); run(2); T.screen = false; cfg("", "V5/p1", "NEW/n"); run(1); boot(); T.screen = true; run(2);
        check("новая сеть записана", wm.has("NEW"), wm.on());
        start("E. роутер перезагружается 5 минут: сеть видна, но не пускает");
        v = ap("V5", "p1", -50, 5200); v.tellsWrong = false; cfg("", "V5/p1"); set("lastServerOk", T.now - 70000); run(3); v.refuse = true; run(5.5); v.refuse = false; run(4);
        check("нет ложной тревоги «сменили пароль»", alarms == 0, "тревог " + alarms); check("снова на связи", last, wm.ssid());
        start("F. пароль на роутере правда сменили, в админке старый");
        v = ap("V5", "p1", -50, 5200); cfg("", "V5/p1"); set("lastServerOk", T.now - 70000); run(3); v.pass = "p2"; run(9);
        check("тревога есть, одна", alarms == 1, "тревог " + alarms); run(130); check("за 2 часа не повторяется", alarms == 1, "тревог " + alarms); v.pass = "p1"; run(65);
        check("пароль вернули — сам подключился, тревога снята", last && get("authFail") == null, wm.ssid());
        start("G. то же, но Android причину не называет");
        v = ap("V5", "p1", -50, 5200); v.tellsWrong = false; cfg("", "V5/p1"); set("lastServerOk", T.now - 70000); run(3); v.pass = "p2"; run(9); int early = alarms; run(20);
        check("тревога не сразу, но до получаса", early == 0 && alarms == 1, early + " → " + alarms);
        start("H. пароль в админке сменили заранее, потом на роутере");
        v = ap("V5", "p1", -50, 5200); cfg("", "V5/p1"); set("lastServerOk", T.now - 70000); run(3); cfg("", "V5/p2"); run(3); v.pass = "p2"; run(8);
        check("подключился с новым паролем", last && alarms == 0, wm.ssid() + ", тревог " + alarms);
        start("I. «новый пароль» вписан отдельно, потом сменили на роутере");
        v = ap("V5", "p1", -50, 5200); cfg("", "V5/p1/p2"); set("lastServerOk", T.now - 70000); run(3); v.pass = "p2"; run(8);
        check("подключился с новым паролем", last && alarms == 0, wm.ssid() + ", тревог " + alarms);
        start("J. основная сеть видна, но 5 часов без интернета; запасная работает");
        v = ap("MAIN", "m", -45, 5200); ap("RES", "r", -55, 5200); cfg("MAIN", "MAIN/m", "RES/r"); set("lastServerOk", T.now - 70000); run(10); was = wm.ssid(); v.net = false; run(5); offline = 0; int sw = wm.switches; run(295);
        check("не скачет туда-сюда", offline < 10 * 60000, was + "; без связи " + offline / 60000 + " мин из 295, переходов " + (wm.switches - sw)); v.net = true; run(125); check("интернет вернулся — снова на основной", "MAIN".equals(wm.ssid()), wm.ssid());
        start("K. дважды пропал интернет ресторана на 40 с");
        v = ap("V5", "p1", -55, 5200); T.AP s = ap("S5", "s", -60, 5200); s.on = false; cfg("", "V5/p1", "S5/s"); set("lastServerOk", T.now - 70000); run(3); s.on = true; run(3); for (int i = 0; i < 2; i++) { v.net = false; s.net = false; run(0.7); v.net = true; s.net = true; run(5); } run(5);
        check("сеть не меняет", "V5".equals(wm.ssid()), wm.ssid());
        start("L. дважды замолчал роутер на 40 с");
        v = ap("V5", "p1", -55, 5200); s = ap("S5", "s", -60, 5200); s.on = false; cfg("", "V5/p1", "S5/s"); set("lastServerOk", T.now - 70000); run(3); s.on = true; run(3); for (int i = 0; i < 2; i++) { v.gw = false; run(0.7); v.gw = true; run(5); } run(5);
        check("ушёл на другую сеть", "S5".equals(wm.ssid()), wm.ssid());
        start("M. наш сервер отвечает ошибкой 10 минут, дважды");
        v = ap("V5", "p1", -55, 5200); s = ap("S5", "s", -60, 5200); s.on = false; cfg("", "V5/p1", "S5/s"); set("lastServerOk", T.now - 70000); run(3); s.on = true; run(3); for (int i = 0; i < 2; i++) { http500 = true; run(10); http500 = false; run(3); } run(10);
        check("сеть не трогает", "V5".equals(wm.ssid()), wm.ssid());
        start("N. запасная открытая сеть, перезагрузка с новыми номерами, основная вернулась");
        v = ap("V5", "p1", -55, 5200); ap("CAFE", "", -60, 2437); cfg("", "V5/p1"); prefs.edit().putBoolean("allowOpen", true).apply(); set("lastServerOk", T.now - 70000); run(3); v.on = false; run(8); was = wm.ssid(); wm.renumber(); boot(); run(3); v.on = true; run(40);
        check("побыл на открытой и вернулся", "CAFE".equals(was) && "V5".equals(wm.ssid()), was + " → " + wm.ssid()); check("открытую забыл", !wm.has("CAFE"), wm.on());
        start("O. роутер выключен 40 минут");
        v = ap("V5", "p1", -55, 5200); cfg("", "V5/p1"); set("lastServerOk", T.now - 70000); run(3); v.on = false; run(40); v.on = true; run(3);
        check("вернулся на связь за 3 мин", last && alarms == 0, wm.ssid());
        start("P. держится сети, пока связь есть");
        v = ap("V5", "p1", -55, 5200); s = ap("S5", "s", -57, 5200); cfg("", "V5/p1", "S5/s"); set("lastServerOk", T.now - 70000); run(3);
        check("для Android видна только одна сеть", wm.on().split(" ").length == 1 && last, wm.on());
        start("Q. Wi-Fi коротко зависает, но при проверке роутер и интернет отвечают: 4 раза за 20 мин, рядом хорошая сеть");
        v = ap("V5", "p1", -55, 5200); s = ap("S5", "s", -60, 5200); s.on = false; cfg("", "V5/p1", "S5/s"); set("lastServerOk", T.now - 70000); run(3); s.on = true; run(3); for (int i = 0; i < 4; i++) { v.path = false; run(0.7); v.path = true; run(4); } run(5);
        check("ушёл на другую сеть", "S5".equals(wm.ssid()), wm.ssid());
        start("R. то же, но только 3 раза");
        v = ap("V5", "p1", -55, 5200); s = ap("S5", "s", -60, 5200); s.on = false; cfg("", "V5/p1", "S5/s"); set("lastServerOk", T.now - 70000); run(3); s.on = true; run(3); for (int i = 0; i < 3; i++) { v.path = false; run(0.7); v.path = true; run(4); } run(5);
        check("сеть не меняет", "V5".equals(wm.ssid()), wm.ssid());
        start("S. то же 6 раз, но другой сети рядом нет");
        v = ap("V5", "p1", -55, 5200); cfg("", "V5/p1"); set("lastServerOk", T.now - 70000); run(3); for (int i = 0; i < 6; i++) { v.path = false; run(0.7); v.path = true; run(4); } run(3);
        check("остаётся и на связи", "V5".equals(wm.ssid()) && last, wm.ssid());
        start("T. наш сервер недоступен отовсюду 4 раза по 40 с");
        v = ap("V5", "p1", -55, 5200); s = ap("S5", "s", -60, 5200); s.on = false; cfg("", "V5/p1", "S5/s"); set("lastServerOk", T.now - 70000); run(3); s.on = true; run(3); int sw0 = wm.switches; for (int i = 0; i < 4; i++) { v.path = s.path = false; run(0.7); v.path = s.path = true; run(4); } run(40);
        check("не больше одного перехода, на связи", wm.switches - sw0 <= 1 && last, wm.ssid() + ", переходов " + (wm.switches - sw0));
        System.out.println(bad == 0 ? "ВСЁ ПРОШЛО" : "не прошло: " + bad); System.exit(bad == 0 ? 0 : 1);
    }
}
