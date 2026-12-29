package sim;
import java.util.*;
public class T {
    public static long now = 1_800_000_000_000L; public static boolean screen = true, likeLast;
    /** macSupported — умеет ли планшет случайный MAC-адрес (наши — нет); noWrites — Android не принимает никакие записи о сетях */
    public static boolean macSupported, noWrites, noList; /* noList — Android не отдаёт список сетей (Wi-Fi включается) */
    /** через сколько Android проверяет, нет ли рядом включённой сети сильнее (в журналах планшетов — 20 и 60 с) */
    public static long pickMs = 20_000;
    public static android.net.wifi.WifiManager wm;
    public static org.json.JSONObject probe() {
        org.json.JSONObject p = new org.json.JSONObject(); AP a = wm.cur();
        if (a != null) { p.put("gw", a.gw); p.put("net", a.gw && a.net); } else p.put("net", false);
        return p;
    }
    public static class AP { public String ssid, pass; public int level, freq; public boolean gw = true, net = true, path = true, on = true, refuse, tellsWrong = true; public int failNext; /* столько ближайших попыток подключиться сорвётся */
        public AP(String s, String p, int l, int f) { ssid = s; pass = p; level = l; freq = f; } }
}
