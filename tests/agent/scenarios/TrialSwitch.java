import org.json.*;
import sim.T;

/** Пробуем другую сеть — Android не должен увести планшет обратно, а после пробы все сети снова доступны (разбор 20).
 *  Имитация подключается как Android 11 — см. WifiManager.tick */
public class TrialSwitch extends Network {
    static T.AP main, ext;

    /** Две сети: сильная и слабый усилитель. Планшет стоит на той, что названа */
    static void on(String where, String name) {
        T.noWrites = false;
        start(name);
        main = ap("MAIN", "p", -50, 5640);
        ext = ap("EXT", "p", -76, 2412);
        (where.equals("MAIN") ? ext : main).on = false;
        cfg("", "MAIN/p", "EXT/p");
        set("lastServerOk", T.now - 70000);
        run(1.5);
        main.on = ext.on = true;
        run(0.1);
        if (!wm.ssid().equals(where)) check("подготовка: стоит на " + where, false, wm.ssid());
    }

    static boolean trying() { return !get("trialId").equals(-1) || !get("mainTrialBack").equals(-1); }

    /** Идём, пока агент не начнёт пробовать другую сеть */
    static boolean waitTrial(double max) {
        for (double t = 0; t < max; t += 1 / 60.0) { if (trying()) return true; run(1 / 60.0); }
        return false;
    }

    static double online(double max) {
        double t = 0;
        while (!last && t < max) { run(1 / 12.0); t += 1 / 12.0; }
        return last ? Math.round(t * 10) / 10.0 : -1;
    }

    static long said(String what) { return log.stream().filter(s -> s.contains(what)).count(); }

    public static void main(String[] x) {
        show = x.length > 0;
        double t;
        for (long pick : new long[] { 20_000, 60_000 }) {
            T.pickMs = pick;
            String who = " (Android ищет сеть сильнее через " + pick / 1000 + " с)";

            on("MAIN", "1. сильная сеть молчит, первая попытка подключиться к усилителю сорвалась" + who);
            main.path = false; ext.failNext = 1;
            check("начал пробовать", waitTrial(10), null);
            last = false;
            t = online(20);
            check("на связи через полминуты", t >= 0 && t <= 0.5 && wm.ssid().equals("EXT"), t + " мин, " + wm.ssid());

            on("MAIN", "2. сильная сеть молчит, усилитель заработал через 25 секунд после подключения" + who);
            main.path = false; ext.path = false;
            check("начал пробовать", waitTrial(10), null);
            last = false;
            run(0.5); ext.path = true;
            t = online(20);
            check("на связи сразу", t >= 0 && t <= 0.2 && wm.ssid().equals("EXT"), t + " мин, " + wm.ssid());
            check("Android не уводил обратно на сильную", said("не подключился") == 0, said("не подключился") + " раз");

            on("EXT", "3. возврат на сильную сеть, первая попытка сорвалась" + who);
            main.failNext = 1;
            check("начал пробовать", waitTrial(30), null);
            run(0.8);
            check("вернулся за ту же пробу", wm.ssid().equals("MAIN") && last, wm.ssid());

            on("MAIN", "4. другая сеть тоже не отвечает, потом ожила прежняя" + who);
            main.path = false; ext.path = false;
            run(15);
            check("не пробует одну и ту же сеть по кругу", said("пробую ещё раз") <= 2 && said("сохранённая сеть, сигнал") <= 3,
                    "ещё раз — " + said("пробую ещё раз") + ", проб — " + said("сохранённая сеть, сигнал"));
            main.path = true; last = false;
            t = online(20);
            check("снова на связи", t >= 0 && t <= 1.5, t + " мин, " + wm.ssid());
            run(1);
            check("держится одной сети, вторая не потеряна", wm.ssid().equals(wm.on()) && wm.has("MAIN") && wm.has("EXT"), wm.on());

            on("MAIN", "5. посреди пробы погас экран, а прежняя сеть ожила" + who);
            main.path = false; ext.path = false;
            check("начал пробовать", waitTrial(10), null);
            T.screen = false; ext.on = false; main.path = true;
            run(3);
            check("связь вернулась и при погашенном экране", last, wm.ssid() + " | включены: " + wm.on());
            T.screen = true; run(2);
            check("экран включили — на связи", last, wm.ssid());

            on("MAIN", "6. агент перезапустился посреди пробы, а прежняя сеть ожила" + who);
            main.path = false; ext.path = false;
            check("начал пробовать", waitTrial(10), null);
            ext.on = false; main.path = true; last = false;
            boot();
            t = online(10);
            check("на связи", t >= 0 && t <= 1, t + " мин, " + wm.ssid());

            on("MAIN", "7. с телефона раздали служебную сеть, рядом сильная сеть молчит, первая попытка сорвалась" + who);
            JSONObject c = new JSONObject(prefs.getString("wifiCfg", "{}")); // служебная сеть приходит в настройках отдельным списком
            c.put("help", new JSONArray().put(new JSONObject().put("ssid", "JM").put("pass", "11223344")));
            prefs.edit().putString("wifiCfg", c.toString()).apply();
            main.path = false; ext.on = false;
            ap("JM", "11223344", -76, 2437).failNext = 1;
            check("начал пробовать", waitTrial(10), null);
            last = false;
            t = online(20);
            check("вышел через телефон за полминуты", t >= 0 && t <= 0.5 && wm.ssid().equals("JM"), t + " мин, " + wm.ssid());

            on("EXT", "8. стоит на рабочем усилителе, сильная сеть видна, но не пускает" + who);
            main.refuse = true;
            check("начал пробовать", waitTrial(30), null);
            offline = 0; run(3);
            check("вернулся на рабочую сеть, без связи меньше минуты", wm.ssid().equals("EXT") && last && offline <= 60_000, offline / 1000 + " с, " + wm.ssid());

            on("EXT", "9. посреди перехода на сильную сеть планшет уснул на 10 минут" + who);
            check("начал пробовать", waitTrial(30), null);
            T.screen = false; main.refuse = ext.refuse = true; // во сне Wi-Fi не работает
            run(10);
            T.screen = true;
            call("woke", new Class<?>[0]);
            run(0.3); // Wi-Fi после сна поднимается не сразу: первые опросы уходят в пустоту
            main.refuse = ext.refuse = false;
            last = false;
            t = online(5);
            check("проснулся — на связи", t >= 0 && t <= 1, t + " мин, " + wm.ssid());
            check("сон не засчитан сети как отказ", said("не пустила") == 0 && said("не дала связи") == 0, null);
        }
        T.pickMs = 20_000;
        System.out.println(bad == 0 ? "ВСЁ ПРОШЛО" : "не прошло: " + bad);
        System.exit(bad == 0 ? 0 : 1);
    }
}
