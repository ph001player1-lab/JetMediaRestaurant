package android.net.wifi;
import java.util.*; import sim.T;
public class WifiManager {
    public static final int ERROR_AUTHENTICATING = 1, WIFI_MODE_FULL_HIGH_PERF = 3, WIFI_MODE_FULL_LOW_LATENCY = 4; public static final String EXTRA_SUPPLICANT_ERROR = "e", SUPPLICANT_STATE_CHANGED_ACTION = "a";
    public class WifiLock { }
    static class Net { int id; String ssid, pass; boolean on = true; BitSet km = new BitSet(); }
    public final List<T.AP> air = new ArrayList<>(); public final List<Net> saved = new ArrayList<>(); int next = 0; boolean enabled = true; public Net cur; public int switches; public long wrongAt; public long joinAt; String last = "";
    T.AP ap(String s) { for (T.AP a : air) if (a.on && a.ssid.equals(s)) return a; return null; }
    public T.AP cur() { return cur == null ? null : ap(cur.ssid); }
    public boolean has(String s) { for (Net n : saved) if (n.ssid.equals(s)) return true; return false; }
    public String on() { StringBuilder b = new StringBuilder(); for (Net n : saved) if (n.on) b.append(n.ssid).append(' '); return b.toString().trim(); }
    public String ssid() { return cur == null ? "" : cur.ssid; }
    boolean joins(Net n) { T.AP a = ap(n.ssid); if (a == null || a.refuse || a.level < -88) return false; if (!Objects.equals(a.pass, n.pass)) { if (a.tellsWrong) wrongAt = T.now; return false; } return true; }
    public void tick() {
        if (!enabled) { cur = null; return; }
        if (cur != null) { T.AP a = ap(cur.ssid); if (a == null || a.refuse || !Objects.equals(a.pass, cur.pass) || !saved.contains(cur)) cur = null; }
        if (cur == null && T.now >= joinAt) { Net best = null; for (Net n : saved) if (n.on && joins(n) && (best == null || (T.likeLast && n.ssid.equals(last)) || (!(T.likeLast && best.ssid.equals(last)) && ap(n.ssid).level > ap(best.ssid).level))) best = n; if (best != null) { cur = best; if (!last.isEmpty() && !last.equals(best.ssid)) switches++; last = best.ssid; } }
    }
    public void renumber() { cur = null; Collections.reverse(saved); for (Net n : saved) n.id = next++; }
    public boolean isWifiEnabled() { return enabled; } public boolean setWifiEnabled(boolean b) { enabled = b; if (!b) cur = null; joinAt = T.now + 3000; return true; }
    public WifiInfo getConnectionInfo() { WifiInfo i = new WifiInfo(); T.AP a = cur(); if (a != null) { i.s = "\"" + cur.ssid + "\""; i.id = cur.id; i.rssi = a.level; i.f = a.freq; i.b = "aa:bb:cc:dd:ee:" + (a.freq < 3000 ? "01" : "02"); } return i; }
    public List<WifiConfiguration> getConfiguredNetworks() { List<WifiConfiguration> l = new ArrayList<>(); for (Net n : saved) { WifiConfiguration c = new WifiConfiguration(); c.networkId = n.id; c.SSID = "\"" + n.ssid + "\""; c.allowedKeyManagement = (BitSet) n.km.clone(); l.add(c); } return l; }
    static String pw(WifiConfiguration c) { return c.preSharedKey == null ? "" : c.preSharedKey.replace("\"", ""); }
    public int addNetwork(WifiConfiguration c) { Net n = new Net(); n.id = next++; n.ssid = c.SSID.replace("\"", ""); n.pass = pw(c); n.km = (BitSet) c.allowedKeyManagement.clone(); n.on = false; saved.add(n); return n.id; }
    public int updateNetwork(WifiConfiguration c) { for (Net n : saved) if (n.id == c.networkId) { if (c.preSharedKey != null || c.allowedKeyManagement.get(0)) n.pass = pw(c); return n.id; } return -1; }
    public boolean removeNetwork(int id) { if (cur != null && cur.id == id) cur = null; return saved.removeIf(n -> n.id == id); }
    public boolean enableNetwork(int id, boolean only) { Net t = null; for (Net n : saved) { if (n.id == id) { t = n; n.on = true; } else if (only) n.on = false; } if (only && t != null && cur != t) { cur = null; joinAt = T.now + 3000; } return t != null; }
    public boolean disableNetwork(int id) { for (Net n : saved) if (n.id == id) n.on = false; if (cur != null && cur.id == id) cur = null; return true; }
    public boolean disconnect() { cur = null; joinAt = T.now + 2000; return true; } public boolean reconnect() { tick(); return true; } public boolean startScan() { return true; }
    public List<ScanResult> getScanResults() { List<ScanResult> l = new ArrayList<>(); for (T.AP a : air) if (a.on) { ScanResult r = new ScanResult(); r.SSID = a.ssid; r.BSSID = "aa:bb:cc:dd:ee:" + a.ssid.hashCode() % 90; r.level = a.level; r.frequency = a.freq; r.timestamp = T.now * 1000; r.capabilities = a.pass.isEmpty() ? "[ESS]" : "[WPA2-PSK-CCMP][ESS]"; l.add(r); } return l; }
}
