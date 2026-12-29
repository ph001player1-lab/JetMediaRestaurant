import sim.T;

/** В журнале — то, что было, а не то, что пробовали: «переключился сам Android» пишем, только когда это он (разбор 23) */
public class SwitchJournal extends TrialSwitch {
    static final String SELF = "переключился сам Android";

    static void silent(String what) { check(what, said(SELF) == 0, log.stream().filter(s -> s.contains(SELF)).map(String::trim).toList()); }

    public static void main(String[] x) {
        show = x.length > 0;

        on("MAIN", "1. в обрыв пробовал другую сеть, она не пустила, вернулась своя");
        main.on = false; ext.refuse = true;
        check("пробовал", waitTrial(10), null);
        run(3); main.on = true; run(4);
        check("снова на своей", last && wm.ssid().equals("MAIN"), wm.ssid());
        silent("переход с сети, на которой не был, не записан");
        check("в записи о неудаче названа сеть, которую пробовал", said("запасная сеть «EXT»") == 1 && said("не подключилась") == 1, said("запасная сеть «EXT»"));

        on("EXT", "2. агент сам вернул планшет на сильную сеть");
        check("начал", waitTrial(30), null);
        run(2);
        check("на сильной", last && wm.ssid().equals("MAIN"), wm.ssid());
        silent("это не Android");

        on("EXT", "3. сильная сеть пустила, но не отвечает — агент вернул обратно");
        main.path = false;
        check("начал", waitTrial(30), null);
        run(3);
        check("на прежней", last && wm.ssid().equals("EXT"), wm.ssid());
        silent("обратно вернул агент, а не Android");

        on("MAIN", "4. роутер моргнул, планшет вернулся на ту же сеть");
        ext.on = false; main.on = false; run(1); main.on = true; run(2);
        silent("смены сети не было");

        on("MAIN", "5. своя сеть пропала — Android сам ушёл на вторую");
        main.on = false;
        run(2);
        check("записано один раз и верно", wm.ssid().equals("EXT") && said(SELF + ": MAIN → EXT") == 1 && said(SELF) == 1, wm.ssid() + ", " + said(SELF));

        on("MAIN", "6. агент пробовал вторую и не смог, а через 5 минут туда ушёл сам Android");
        main.path = false; ext.refuse = true;
        check("пробовал", waitTrial(10), null);
        run(1.5); main.on = false; run(3.5);
        log.clear();
        ext.refuse = false;
        for (double t = 0; t < 10 && !wm.ssid().equals("EXT") && !trying(); t += 1 / 60.0) run(1 / 60.0);
        boolean self = !trying();
        run(0.3);
        check("самовольный переход не потерян", wm.ssid().equals("EXT") && (!self || said(SELF + ": MAIN → EXT") == 1), wm.ssid() + ", сам: " + self + ", записей " + said(SELF));

        System.out.println(bad == 0 ? "ВСЁ ПРОШЛО" : "не прошло: " + bad);
        System.exit(bad == 0 ? 0 : 1);
    }
}
