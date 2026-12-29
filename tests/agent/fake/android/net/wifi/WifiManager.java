package android.net.wifi;
import java.util.*; import sim.T;
public class WifiManager {
    public static final int ERROR_AUTHENTICATING = 1, WIFI_MODE_FULL_HIGH_PERF = 3, WIFI_MODE_FULL_LOW_LATENCY = 4; public static final String EXTRA_SUPPLICANT_ERROR = "e", SUPPLICANT_STATE_CHANGED_ACTION = "a";
    public class WifiLock { }
    static class Net { int id, mac = 1; String ssid, pass; boolean on = true, ever; /* ever — хоть раз подключались с этим паролем */ BitSet km = new BitSet(); boolean open() { return pass == null || pass.isEmpty(); } }
    public final List<T.AP> air = new ArrayList<>(); public final List<Net> saved = new ArrayList<>(); int next = 0; boolean enabled = true; public Net cur; public int switches; public long wrongAt; public long joinAt; String last = "";
    T.AP ap(String s) { for (T.AP a : air) if (a.on && a.ssid.equals(s)) return a; return null; }
    public T.AP cur() { return cur == null ? null : ap(cur.ssid); }
    public boolean has(String s) { for (Net n : saved) if (n.ssid.equals(s)) return true; return false; }
    public String on() { StringBuilder b = new StringBuilder(); for (Net n : saved) if (n.on) b.append(n.ssid).append(' '); return b.toString().trim(); }
    public String ssid() { return cur == null ? "" : cur.ssid; }
    boolean joins(Net n) { T.AP a = ap(n.ssid); if (a == null || a.refuse || a.level < -88) return false; if (!Objects.equals(a.pass, n.pass)) { if (a.tellsWrong) { wrongAt = T.now; if (!n.ever) n.on = false; } return false; } return true; }
    // ---- Подключение — как в Android 11 (ClientModeImpl, WifiConnectivityManager), разбор 20:
    //  · «подключись к этой сети и отключи остальные» остальные НЕ отключает: только просит подключиться и запоминает выбор;
    //  · не вышло — Android сразу идёт на следующую включённую сеть, а к этой вернётся при следующем поиске;
    //  · подключился, а рядом включена сеть намного сильнее — через некоторое время уйдёт на неё сам;
    //  · на сети нет интернета — ищет другую и к этой 10 минут сам не возвращается (WifiNetworkSelector, DISABLED_NO_INTERNET_TEMPORARY);
    //  · отключить сеть, с которой как раз уходим, — оборвать и новую попытку; пароль ни разу не подошёл — сеть выключается совсем
    static final long RETRY_MS = 10_000; static final int STRONGER = 10;
    Net want, from; long fromUntil, pickAt; final Map<Net, Long> noNet = new HashMap<>();
    boolean may(Net n) { Long t = noNet.get(n); return n.on && (t == null || T.now >= t); }
    Net best(Net except) { Net b = null;
        for (Net n : new ArrayList<>(saved)) { if (n == except || !may(n) || !joins(n)) continue;
            if (b == null || (T.likeLast && n.ssid.equals(last)) || (!(T.likeLast && b.ssid.equals(last)) && ap(n.ssid).level > ap(b.ssid).level)) b = n; }
        return b; }
    boolean connect(Net n) { T.AP a = ap(n.ssid); if (a.failNext > 0) { a.failNext--; return false; }
        cur = n; n.ever = true; pickAt = T.now + T.pickMs; if (!last.isEmpty() && !last.equals(n.ssid)) switches++; last = n.ssid; return true; }
    public void tick() { step(); scans(); }
    void step() {
        if (!enabled) { cur = want = null; return; }
        if (cur != null) { T.AP a = ap(cur.ssid); if (a == null || a.refuse || !Objects.equals(a.pass, cur.pass) || !saved.contains(cur)) cur = null; }
        if (cur != null) {
            if (T.now < pickAt) return;
            pickAt = T.now + T.pickMs;
            T.AP a = ap(cur.ssid); int now = a.level; Net b = null; boolean poor = !a.gw || !a.net;
            for (Net n : new ArrayList<>(saved)) if (n != cur && may(n) && joins(n) && (poor || ap(n.ssid).level >= now + STRONGER) && (b == null || ap(n.ssid).level > ap(b.ssid).level)) b = n;
            if (b != null) { if (poor) noNet.put(cur, T.now + 600_000); cur = null; want = b; joinAt = T.now + 1000; }
            return;
        }
        if (T.now < joinAt) return;
        Net asked = want, n = asked != null && saved.contains(asked) && asked.on && joins(asked) ? asked : null; want = null;
        if (n == null) n = best(asked);
        if (n == null) { if (asked != null) joinAt = T.now + RETRY_MS; return; }
        if (connect(n)) return;
        Net next = best(n);
        if (next == null || !connect(next)) joinAt = T.now + RETRY_MS;
    }
    public void renumber() { cur = null; Collections.reverse(saved); for (Net n : saved) n.id = next++; }
    public boolean isWifiEnabled() { return enabled; } public boolean setWifiEnabled(boolean b) { enabled = b; if (!b) cur = want = null; joinAt = T.now + 3000; return true; }
    public WifiInfo getConnectionInfo() { WifiInfo i = new WifiInfo(); T.AP a = cur(); if (a != null) { i.s = "\"" + cur.ssid + "\""; i.id = cur.id; i.rssi = a.level; i.f = a.freq; i.b = "aa:bb:cc:dd:ee:" + (a.freq < 3000 ? "01" : "02"); } return i; }
    public List<WifiConfiguration> getConfiguredNetworks() { if (T.noList) return null; List<WifiConfiguration> l = new ArrayList<>(); for (Net n : saved) { WifiConfiguration c = new WifiConfiguration(); c.networkId = n.id; c.SSID = "\"" + n.ssid + "\""; c.allowedKeyManagement = (BitSet) n.km.clone(); c.macRandomizationSetting = T.macSupported ? n.mac : 0; l.add(c); } return l; }
    static String pw(WifiConfiguration c) { return c.preSharedKey == null ? "" : c.preSharedKey.replace("\"", ""); }
    /** Как Android 11 (WifiConfigManager.addOrUpdateNetworkInternal): запись ищем по номеру, потом по названию и защите. Настройка MAC-адреса
     *  отличается от записанной (у новой — от обычной) — отказ. На планшете без случайного MAC getConfiguredNetworks отдаёт её другой, поэтому
     *  изменить или заново добавить сеть по полученной от Android копии нельзя, а удалить — можно (разбор 19) */
    int put(WifiConfiguration c) { boolean open = pw(c).isEmpty(); Net n = null; String ssid = c.SSID.replace("\"", "");
        for (Net x : saved) if (x.id == c.networkId) n = x;
        if (n == null) for (Net x : saved) if (x.ssid.equals(ssid) && x.open() == open) n = x;
        if (T.noWrites || c.macRandomizationSetting != (n == null ? 1 : n.mac)) return -1;
        if (n == null) { n = new Net(); n.id = next++; n.ssid = ssid; n.on = false; saved.add(n); }
        if (!Objects.equals(n.pass, pw(c))) n.ever = false;
        n.pass = pw(c); n.km = (BitSet) c.allowedKeyManagement.clone(); return n.id; }
    /** сети записаны не агентом, а человеком с «адресом устройства» */ public void savedByHand() { for (Net n : saved) n.mac = 0; }
    /** запись о сети пропала */ public void lose(String s) { if (cur != null && cur.ssid.equals(s)) cur = null; saved.removeIf(n -> n.ssid.equals(s)); }
    public int addNetwork(WifiConfiguration c) { c.networkId = -1; return put(c); }
    public int updateNetwork(WifiConfiguration c) { return c.networkId < 0 ? -1 : put(c); }
    public boolean removeNetwork(int id) { if (cur != null && cur.id == id) cur = null; return saved.removeIf(n -> n.id == id); }
    public boolean enableNetwork(int id, boolean connect) { Net t = null; for (Net n : saved) if (n.id == id) { t = n; n.on = true; noNet.remove(n); }
        if (connect && t != null && cur != t) { from = cur; fromUntil = T.now + 1000; cur = null; want = t; joinAt = T.now + 3000; } return t != null; }
    public boolean disableNetwork(int id) { for (Net n : saved) if (n.id == id) { n.on = false;
        if (cur == n) { cur = null; joinAt = Math.max(joinAt, T.now + 1000); }
        if (want != null && (want == n || (from == n && T.now <= fromUntil))) { want = null; joinAt = T.now + RETRY_MS; } } return true; }
    public boolean disconnect() { cur = want = null; joinAt = T.now + 2000; return true; } public boolean reconnect() { tick(); return true; }
    /** Поиск сетей: приложению — не чаще 4 раз за 2 минуты, ответ через 3 с; сам Android ищет через 20, 40, 80, 160 с после подключения или обрыва.
     *  getScanResults всегда отдаёт результат ПРОШЛОГО поиска (ScanRequestProxy, WifiConnectivityManager) */
    final ArrayDeque<Long> asks = new ArrayDeque<>(); List<ScanResult> seen = new ArrayList<>(); long scanAt = 0, autoAt = 0, autoStep = 20_000; boolean wasOn;
    public boolean startScan() { while (!asks.isEmpty() && T.now - asks.peek() > 120_000) asks.poll(); if (!enabled || asks.size() >= 4) return false;
        asks.add(T.now); if (scanAt == 0) scanAt = T.now + 3000; return true; }
    void scans() { boolean on = cur != null; if (on != wasOn) { wasOn = on; autoStep = 20_000; autoAt = T.now + autoStep; }
        if (!enabled) return;
        if (T.now >= autoAt) { autoStep = Math.min(160_000, autoStep * 2); autoAt = T.now + autoStep; seen = look(); }
        if (scanAt != 0 && T.now >= scanAt) { scanAt = 0; seen = look(); } }
    public List<ScanResult> getScanResults() { return enabled ? new ArrayList<>(seen) : new ArrayList<>(); }
    List<ScanResult> look() { List<ScanResult> l = new ArrayList<>(); for (T.AP a : air) if (a.on) { ScanResult r = new ScanResult(); r.SSID = a.ssid; r.BSSID = "aa:bb:cc:dd:ee:" + a.ssid.hashCode() % 90; r.level = a.level; r.frequency = a.freq; r.timestamp = T.now * 1000; r.capabilities = a.pass.isEmpty() ? "[ESS]" : "[WPA2-PSK-CCMP][ESS]"; l.add(r); } return l; }
}
