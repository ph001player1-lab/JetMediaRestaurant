import android.net.wifi.*; import java.util.*; import org.json.*; import sim.T;
/** Пароль Wi-Fi сменили без предупреждения: выход через служебную сеть с телефона (разбор 15) */
public class PasswordChange extends Network {
    static JSONObject portal; static int ver; static double viaPhone; static boolean gotOnPhone;
    static void portal(String primary, String help, String... nets) { JSONArray l = new JSONArray(), h = new JSONArray(); for (String n : nets) { String[] p = n.split("/", -1); l.put(new JSONObject().put("ssid", p[0]).put("pass", p[1]).put("pass2", p.length > 2 ? p[2] : "")); }
        if (help != null) { String[] p = help.split("/", -1); h.put(new JSONObject().put("ssid", p[0]).put("pass", p[1])); }
        portal = new JSONObject().put("v", "p" + ++ver).put("nets", l).put("primary", primary).put("help", h); if (first) { first = false; put(); } }
    static boolean first; static void put() { prefs.edit().putString("wifiCfg", portal.toString()).putString("wifiV", portal.optString("v")).putString("wifiIdxMap", "{}").putBoolean("wifiNew", true).apply(); }
    static void begin(String n) { start(n); first = true; viaPhone = 0; gotOnPhone = false; onOk = () -> { if (portal != null && !portal.optString("v").equals(prefs.getString("wifiV", ""))) { gotOnPhone |= wm.ssid().toLowerCase().trim().equals("jm");
        prefs.edit().putString("wifiCfg", portal.toString()).putString("wifiV", portal.optString("v")).putString("wifiIdxMap", "{}").putBoolean("wifiNew", true).apply(); } }; }
    /** минут до возвращения на сеть (или -1) */
    static double until(String ssid, double max) { long s = T.now; double ph = 0; while (T.now < s + max * 60000) { run(1 / 12.0); if (wm.ssid().toLowerCase().trim().equals("jm")) ph += 1 / 12.0; if (last && ssid.equals(wm.ssid())) { viaPhone = ph; run(1.2); if (last && ssid.equals(wm.ssid())) return (T.now - s) / 60000.0 - 1.2; } } viaPhone = ph; return -1; }
    static String m(double x) { return String.format(Locale.ROOT, "%.1f мин", x); }
    public static void main(String[] x) { show = x.length > 0; double t;
        begin("1. пароль сменили без предупреждения; через 20 мин новый в портале и раздача JM с телефона");
        T.AP v = ap("MAIN", "old12345", -50, 5200); portal("", "JM/11223344", "MAIN/old12345"); set("lastServerOk", T.now - 70000); run(5); v.pass = "new12345"; run(20); check("без телефона связи нет", !last, wm.ssid());
        portal("", "JM/11223344", "MAIN/new12345"); T.AP p = ap("JM", "11223344", -60, 2437); t = until("MAIN", 15); check("вернулся на сеть ресторана с новым паролем", t > 0 && t < 5 && gotOnPhone, m(t) + ", на телефоне " + m(viaPhone)); check("служебную сеть забыл", !wm.has("JM"), wm.on()); run(30); check("дальше стоит спокойно", last && wm.ssid().equals("MAIN"), wm.ssid());
        begin("2. новый пароль вписали в поле «новый пароль», а не вместо старого");
        v = ap("MAIN", "old12345", -50, 5200); portal("", "JM/11223344", "MAIN/old12345"); set("lastServerOk", T.now - 70000); run(5); v.pass = "new12345"; run(12); portal("", "JM/11223344", "MAIN/old12345/new12345"); ap("JM", "11223344", -60, 2437); t = until("MAIN", 15); check("вернулся", t > 0 && t < 5, m(t) + ", на телефоне " + m(viaPhone));
        begin("3. сменили у обеих сетей, в портал вписали только одну — ту, что слабее");
        v = ap("MAIN", "old12345", -45, 5200); T.AP e = ap("EXT", "old12345", -65, 5200); portal("", "JM/11223344", "MAIN/old12345", "EXT/old12345"); set("lastServerOk", T.now - 70000); run(5); v.pass = e.pass = "new12345"; run(15); portal("", "JM/11223344", "MAIN/old12345", "EXT/new12345"); ap("JM", "11223344", -60, 2437); t = until("EXT", 20); check("нашёл сеть с верным паролем", t > 0 && t < 8, m(t) + ", на телефоне " + m(viaPhone)); run(60); check("через час на связи", last, wm.ssid());
        begin("4. раздачу включили раньше, чем вписали новый пароль (на 7 минут)");
        v = ap("MAIN", "old12345", -50, 5200); portal("", "JM/11223344", "MAIN/old12345"); set("lastServerOk", T.now - 70000); run(5); v.pass = "new12345"; run(10); ap("JM", "11223344", -60, 2437); run(7); check("работает через телефон", last && wm.ssid().equals("JM"), wm.ssid()); portal("", "JM/11223344", "MAIN/new12345"); t = until("MAIN", 5); check("забрал пароль и ушёл", t > 0 && t < 1.5, m(t));
        begin("5. имя набрали как «Jm », сигнал очень слабый (-87)");
        v = ap("MAIN", "old12345", -50, 5200); portal("", "JM/11223344", "MAIN/old12345"); set("lastServerOk", T.now - 70000); run(5); v.pass = "new12345"; run(10); portal("", "JM/11223344", "MAIN/new12345"); ap("Jm ", "11223344", -87, 2437); t = until("MAIN", 15); check("вернулся", t > 0 && t < 5, m(t));
        begin("6. раздача JM без пароля (Android)");
        v = ap("MAIN", "old12345", -50, 5200); portal("", "JM/11223344", "MAIN/old12345"); set("lastServerOk", T.now - 70000); run(5); v.pass = "new12345"; run(10); portal("", "JM/11223344", "MAIN/new12345"); ap("JM", "", -60, 2437); t = until("MAIN", 15); check("вернулся", t > 0 && t < 5, m(t));
        begin("7. телефон занят другими планшетами 4 минуты");
        v = ap("MAIN", "old12345", -50, 5200); portal("", "JM/11223344", "MAIN/old12345"); set("lastServerOk", T.now - 70000); run(5); v.pass = "new12345"; run(10); portal("", "JM/11223344", "MAIN/new12345"); p = ap("JM", "11223344", -60, 2437); p.refuse = true; p.tellsWrong = false; run(4); p.refuse = false; t = until("MAIN", 15); check("дождался места и вернулся", t > 0 && t < 6, m(t));
        begin("8. сеть JM рядом, а связь в порядке");
        v = ap("MAIN", "old12345", -50, 5200); ap("JM", "11223344", -30, 5200); portal("", "JM/11223344", "MAIN/old12345"); set("lastServerOk", T.now - 70000); run(120); check("служебную не трогает", wm.ssid().equals("MAIN") && !wm.has("JM") && wm.switches == 0, wm.ssid() + ", переходов " + wm.switches);
        v.on = false; run(0.7); v.on = true; run(4); check("роутер моргнул на 40 с — тоже не трогает", wm.ssid().equals("MAIN") && !wm.has("JM"), wm.ssid());
        begin("9. в портал вписали пароль с ошибкой, через 6 минут исправили");
        v = ap("MAIN", "old12345", -50, 5200); portal("", "JM/11223344", "MAIN/old12345"); set("lastServerOk", T.now - 70000); run(5); v.pass = "new12345"; run(10); portal("", "JM/11223344", "MAIN/new12344"); ap("JM", "11223344", -60, 2437); run(9); check("держится на телефоне", last && wm.ssid().equals("JM"), wm.ssid()); portal("", "JM/11223344", "MAIN/new12345"); t = until("MAIN", 6); check("после исправления вернулся", t > 0 && t < 3, m(t));
        begin("10. пароль не меняли: роутер умер на 30 минут, рядом раздача JM");
        v = ap("MAIN", "old12345", -50, 5200); portal("", "JM/11223344", "MAIN/old12345"); set("lastServerOk", T.now - 70000); run(5); v.on = false; ap("JM", "11223344", -60, 2437); run(5); check("работает через телефон", last && wm.ssid().equals("JM"), wm.ssid()); run(25); v.on = true; t = until("MAIN", 12); check("роутер ожил — вернулся сам", t > 0 && t < 7, m(t));
        begin("11. планшет перезапустили, пока он стоит на телефоне");
        v = ap("MAIN", "old12345", -50, 5200); portal("", "JM/11223344", "MAIN/old12345"); set("lastServerOk", T.now - 70000); run(5); v.pass = "new12345"; run(10); ap("JM", "11223344", -60, 2437); run(4); wm.renumber(); boot(); run(1); portal("", "JM/11223344", "MAIN/new12345"); t = until("MAIN", 8); check("вернулся", t > 0 && t < 4, m(t)); check("служебную сеть забыл", !wm.has("JM"), wm.on());
        begin("12. раздачу выключили слишком рано, включили снова через 15 минут");
        v = ap("MAIN", "old12345", -50, 5200); portal("", "JM/11223344", "MAIN/old12345"); set("lastServerOk", T.now - 70000); run(5); v.pass = "new12345"; run(10); p = ap("JM", "11223344", -60, 2437); run(2); p.on = false; run(15); portal("", "JM/11223344", "MAIN/new12345"); p.on = true; t = until("MAIN", 15); check("вернулся", t > 0 && t < 6, m(t));
        begin("13. утром включили после смены пароля (планшет ещё не был на связи)");
        v = ap("MAIN", "old12345", -50, 5200); portal("", "JM/11223344", "MAIN/old12345"); set("lastServerOk", T.now - 70000); run(5); v.pass = "new12345"; wm.renumber(); boot(); run(6); portal("", "JM/11223344", "MAIN/new12345"); ap("JM", "11223344", -60, 2437); t = until("MAIN", 15); check("вернулся", t > 0 && t < 6, m(t));
        begin("14. у планшета есть основная сеть и 4 сети, сменили все, вписали все");
        String[] nn = { "N5a", "N2a", "N5b", "N2b" }; List<T.AP> all = new ArrayList<>(); for (int i = 0; i < 4; i++) all.add(ap(nn[i], "old12345", -55 - i * 4, i % 2 == 0 ? 5200 : 2437)); portal("N5b", "JM/11223344", "N5a/old12345", "N2a/old12345", "N5b/old12345", "N2b/old12345"); set("lastServerOk", T.now - 70000); run(8); for (T.AP z : all) z.pass = "new12345"; run(25); portal("N5b", "JM/11223344", "N5a/new12345", "N2a/new12345", "N5b/new12345", "N2b/new12345"); ap("JM", "11223344", -60, 2437); t = until("N5b", 15); check("вернулся на основную", t > 0 && t < 6, m(t) + ", на телефоне " + m(viaPhone));
        System.out.println(bad == 0 ? "ВСЁ ПРОШЛО" : "не прошло: " + bad); System.exit(bad == 0 ? 0 : 1);
    }
}
