import sim.T;

/** Записи о сетях на планшете не пропадают, а пропавшая появляется снова (разбор 19).
 *  Имитация отказывает в записи так же, как Android 11 на наших планшетах, — см. WifiManager.put */
public class SavedNetworks extends Network {
    static T.AP main, ext;

    /** Планшет стоит на слабом усилителе, сильная сеть рядом */
    static void onExtender(String name, boolean byHand) {
        T.noWrites = false;
        start(name);
        main = ap("MAIN", "p", -47, 5320);
        ext = ap("EXT", "p", -76, 2432);
        main.on = false;
        cfg("", "MAIN/p", "EXT/p");
        set("lastServerOk", T.now - 70000);
        run(3);
        if (byHand) wm.savedByHand();
        main.on = true;
    }

    static double until(String ssid, double max) {
        double t = 0;
        while (!(wm.ssid().equals(ssid) && last) && t < max) { run(0.5); t += 0.5; }
        return wm.ssid().equals(ssid) && last ? t : -1;
    }

    public static void main(String[] x) {
        show = x.length > 0;
        for (boolean hand : new boolean[] { false, true }) {
            String who = hand ? " (сети записаны человеком)" : "";

            onExtender("1. сильная сеть один раз не пустила" + who, hand);
            main.refuse = true;
            double t = 0;
            while (t < 60 && log.stream().noneMatch(s -> s.contains("не подключился") || s.contains("вернулся обратно"))) { run(0.5); t += 0.5; }
            check("попробовал и не смог", t < 60, t + " мин");
            check("запись о сильной сети цела", wm.has("MAIN"), wm.on());
            main.refuse = false;
            t = until("MAIN", 60);
            check("вернулся со следующей попытки", t >= 0, t + " мин");

            onExtender("2. настройки Wi-Fi прислали четыре раза подряд" + who, hand);
            boolean all = true;
            for (int i = 0; i < 4; i++) { cfg("", "MAIN/p", "EXT/p"); run(1.5); all &= wm.has("MAIN") && wm.has("EXT"); }
            check("обе сети на месте после каждой рассылки", all, wm.on());

            onExtender("3. роутер перезагружается 5 минут, других сетей нет" + who, hand);
            until("MAIN", 60);
            ext.on = false;
            main.refuse = true; run(5); main.refuse = false;
            t = until("MAIN", 20);
            check("снова на связи", t >= 0, t + " мин");

            onExtender("4. пароль сменили и на роутере, и в портале" + who, hand);
            until("MAIN", 60);
            main.pass = "new"; run(1);
            ext.on = true; // новый пароль планшет получит через усилитель
            until("EXT", 20);
            cfg("", "MAIN/new", "EXT/p");
            t = until("MAIN", 90);
            check("подключился с новым паролем", t >= 0, t + " мин");
        }

        onExtender("5. запись уже пропала, агент обновили", false);
        wm.lose("MAIN");
        boot();
        double t = until("MAIN", 60);
        check("записал сеть снова и перешёл на неё", t >= 0 && t <= 30, t + " мин");

        onExtender("6. пропала запись о единственной сети", false);
        until("MAIN", 60);
        ext.on = false;
        wm.lose("EXT"); wm.lose("MAIN");
        t = until("MAIN", 30);
        check("записал и подключился", t >= 0, t + " мин");

        onExtender("7. Android не принимает никакие записи", false);
        T.noWrites = true;
        cfg("", "MAIN/p", "EXT/p"); run(3);
        check("прежние записи целы", wm.has("MAIN") && wm.has("EXT"), wm.on());
        t = until("MAIN", 60);
        check("на сильную сеть всё равно вернулся", t >= 0, t + " мин");
        main.refuse = true; ext.on = false; run(5); main.refuse = false;
        t = until("MAIN", 20);
        check("после перезагрузки роутера снова на связи", t >= 0, t + " мин");
        long said = log.stream().filter(s -> s.contains("не дал записать")).count();
        check("в журнале об этом сказано, но не каждый раз", said >= 1 && said <= 4, said + " раз");
        T.noWrites = false;

        System.out.println(bad == 0 ? "ВСЁ ПРОШЛО" : "не прошло: " + bad);
        System.exit(bad == 0 ? 0 : 1);
    }
}
