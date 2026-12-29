import android.net.wifi.*;
import org.json.*;
import sim.T;

/** На планшете записана чужая сеть, через которую сервер ни разу не отвечал (розетка, лампа, сеть соседей).
 *  При обрыве сначала возвращаемся на свои, чужую пробуем, только когда своих нет (разбор 21) */
public class StrayNetwork extends Network {
    static T.AP main, stray;

    /** Сеть записал человек в настройках Android */
    static int hand(String ssid, String pass) {
        WifiConfiguration c = new WifiConfiguration();
        c.SSID = "\"" + ssid + "\"";
        if (pass.isEmpty()) c.allowedKeyManagement.set(WifiConfiguration.KeyMgmt.NONE);
        else { c.allowedKeyManagement.set(WifiConfiguration.KeyMgmt.WPA_PSK); c.preSharedKey = "\"" + pass + "\""; }
        int id = wm.addNetwork(c);
        wm.enableNetwork(id, false);
        return id;
    }

    /** Стоит на своей сети, рядом записанная чужая. inet — есть ли в ней интернет */
    static void begin(String name, boolean inet) {
        T.noWrites = false;
        start(name);
        main = ap("MAIN", "p", -55, 5640);
        stray = ap("PLUG", "", -45, 2437);
        stray.net = inet; stray.on = false;
        cfg("", "MAIN/p");
        set("lastServerOk", T.now - 70000);
        run(1);
        hand("PLUG", "");
        run(6);
        stray.on = true;
        run(1);
        if (!wm.ssid().equals("MAIN") || !last) check("подготовка: стоит на своей", false, wm.ssid());
    }

    /** Сколько секунд из этих минут простояли на сети */
    static int on(String ssid, double min) {
        int n = 0;
        for (double t = 0; t < min; t += 1 / 60.0) { run(1 / 60.0); if (wm.ssid().equals(ssid)) n++; }
        return n;
    }

    static double online(double max) {
        double t = 0;
        while (!last && t < max) { run(1 / 12.0); t += 1 / 12.0; }
        return last ? Math.round(t * 10) / 10.0 : -1;
    }

    public static void main(String[] x) {
        show = x.length > 0;
        double t; int n;

        begin("1. роутер перезагружался 2 минуты, рядом чужая сеть без интернета", false);
        main.on = false;
        n = on("PLUG", 2);
        check("на чужую не уходил", n == 0, n + " с на чужой");
        main.on = true;
        t = online(10);
        check("вернулся на свою сразу", t >= 0 && t <= 0.6 && wm.ssid().equals("MAIN"), t + " мин, " + wm.ssid());

        begin("2. роутер на месте, но не отвечает минуту", false);
        main.gw = false;
        n = on("PLUG", 1.2);
        main.gw = true;
        t = online(10);
        check("на чужую не уходил, связь вернулась сама", n == 0 && t >= 0 && t <= 0.6, n + " с на чужой, " + t + " мин");

        begin("3. своей сети нет совсем, в чужой есть интернет", true);
        main.on = false; last = false;
        t = online(15);
        check("в крайнем случае вышел через чужую", t >= 0 && t <= 5 && wm.ssid().equals("PLUG"), t + " мин, " + wm.ssid());

        begin("4. своей сети нет час, в чужой интернета нет", false);
        main.on = false;
        n = on("PLUG", 60);
        check("чужую только пробует, а не живёт на ней", n <= 3 * 60, n + " с на чужой");
        main.on = true; last = false;
        t = online(10);
        check("своя появилась — вернулся за минуту", t >= 0 && t <= 1 && wm.ssid().equals("MAIN"), t + " мин, " + wm.ssid());

        begin("5. человек подключил планшет к телефону вручную: сеть не из портала, но сервер через неё отвечал", false);
        T.AP phone = ap("PHONE", "87654321", -50, 2437);
        wm.enableNetwork(hand("PHONE", "87654321"), true);
        run(2);
        main.on = false; phone.on = false; run(1); phone.on = true;
        last = false;
        t = online(10);
        check("это уже не чужая — вернулся на неё сразу", t >= 0 && t <= 0.6 && wm.ssid().equals("PHONE"), t + " мин, " + wm.ssid());

        begin("6. человек подключает новый телефон посреди обрыва", false);
        main.on = false;
        run(1.5);
        ap("PHONE", "87654321", -50, 2437);
        wm.enableNetwork(hand("PHONE", "87654321"), true);
        last = false;
        t = online(10);
        check("агент не мешает", t >= 0 && t <= 0.5 && wm.ssid().equals("PHONE"), t + " мин, " + wm.ssid());

        begin("7. агент перезапустился, пока своей сети нет", false);
        main.on = false;
        run(0.5);
        boot();
        n = on("PLUG", 2);
        main.on = true; last = false;
        t = online(10);
        check("на чужую не уходил и вернулся", n == 0 && t >= 0 && t <= 0.6, n + " с на чужой, " + t + " мин");

        begin("8. стоит на рабочей открытой сети, свои не видны, рядом чужая без интернета", false);
        prefs.edit().putBoolean("allowOpen", true).apply();
        stray.on = false; main.on = false;
        ap("CAFE", "", -60, 2437);
        run(8);
        if (!wm.ssid().equals("CAFE") || !last) check("подготовка: стоит на открытой", false, wm.ssid());
        stray.on = true;
        offline = 0;
        n = on("PLUG", 60);
        check("рабочую сеть на чужую не меняет", n == 0 && offline == 0, n + " с на чужой, без связи " + offline / 1000 + " с");
        main.on = true;
        t = 0;
        while (!(wm.ssid().equals("MAIN") && last) && t < 40) { run(0.5); t += 0.5; }
        check("своя появилась — вернулся на неё", wm.ssid().equals("MAIN") && last, t + " мин, " + wm.ssid());

        begin("9. на планшете только сети, о которых агент ещё ничего не знает", false);
        cfg("");
        prefs = new Prefs();
        main.on = stray.on = false;
        boot();
        run(1);
        main.on = true; last = false;
        t = online(10);
        check("Android подключается, как обычно", t >= 0 && t <= 1 && wm.ssid().equals("MAIN"), t + " мин, " + wm.ssid());

        begin("10. агент обновился: через телефон человека сервер отвечал ещё при старой версии", false);
        phone = ap("PHONE", "87654321", -50, 2437);
        wm.enableNetwork(hand("PHONE", "87654321"), true);
        run(7);
        phone.on = false; run(8); // вернулся на свою, телефон теперь выключен «липкой» сетью
        if (!wm.ssid().equals("MAIN") || !last || wm.on().contains("PHONE")) check("подготовка: вернулся на свою", false, wm.ssid() + " | " + wm.on());
        main.on = false; run(0.2);
        prefs.edit().remove("okNets").apply();
        boot();
        n = on("PLUG", 1);
        phone.on = true; last = false;
        t = online(10);
        check("телефон помнит как свою сеть, чужую — нет", n == 0 && t >= 0 && t <= 0.6 && wm.ssid().equals("PHONE"), n + " с на чужой, " + t + " мин, " + wm.ssid());

        begin("11. Android не отдал список сетей, потом сеть удалили", false);
        ap("PHONE", "87654321", -50, 2437);
        wm.enableNetwork(hand("PHONE", "87654321"), true);
        run(2);
        T.noList = true;
        call("nowKnown", new Class<?>[] { String.class }, "MAIN");
        T.noList = false;
        check("список не пришёл — свои сети не забыты", prefs.getString("okNets", "").contains("PHONE"), prefs.getString("okNets", ""));
        wm.lose("PHONE");
        set("lastKnown", "");
        call("nowKnown", new Class<?>[] { String.class }, "MAIN");
        check("удалённую сеть больше не помнит", !prefs.getString("okNets", "").contains("PHONE"), prefs.getString("okNets", ""));

        System.out.println(bad == 0 ? "ВСЁ ПРОШЛО" : "не прошло: " + bad);
        System.exit(bad == 0 ? 0 : 1);
    }
}
