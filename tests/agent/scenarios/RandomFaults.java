import sim.T; import java.util.*;
/** Случайные сбои: 60 планшето-суток со сменой пароля, телефоном, моргающим роутером. Планшет обязан вернуться */
public class RandomFaults extends PasswordChange {
    public static void main(String[] x) { int fail = 0; double worst = 0; List<String> f = new ArrayList<>();
        for (int seed = 1; seed <= 60; seed++) { Random r = new Random(seed); java.io.PrintStream o = System.out; System.setOut(new java.io.PrintStream(new java.io.ByteArrayOutputStream())); begin("случай " + seed); System.setOut(o);
            boolean two = r.nextBoolean(), prim = r.nextInt(3) == 0; T.AP a = ap("AAA", "old12345", -45 - r.nextInt(25), 5200), b = two ? ap("BBB", "old12345", -45 - r.nextInt(25), 2437) : null;
            portal(prim ? "AAA" : "", "JM/11223344", two ? new String[] { "AAA/old12345", "BBB/old12345" } : new String[] { "AAA/old12345" }); set("lastServerOk", T.now - 70000); run(3 + r.nextInt(10));
            for (int k = r.nextInt(3); k > 0; k--) { a.path = false; run(0.3 + r.nextDouble()); a.path = true; run(2 + r.nextInt(8)); }
            a.pass = "new12345"; if (two && r.nextBoolean()) b.pass = "new12345"; run(r.nextInt(90)); if (r.nextInt(4) == 0) { wm.renumber(); boot(); }
            T.AP p = ap("JM", r.nextInt(5) == 0 ? "" : "11223344", -50 - r.nextInt(37), 2437); boolean late = r.nextBoolean(); if (late) run(r.nextInt(8)); boolean f2 = r.nextInt(3) == 0; String pw = f2 ? "/old12345/new12345" : "/new12345";
            portal(prim ? "AAA" : "", "JM/11223344", two ? new String[] { "AAA" + pw, "BBB/" + b.pass } : new String[] { "AAA" + pw });
            long s = T.now; double max = 25; boolean okk = false; while (T.now < s + max * 60000) { run(0.25); if (last && !wm.ssid().equals("JM")) { okk = true; break; } }
            double t = (T.now - s) / 60000.0; p.on = false; run(20); boolean stay = last && !wm.has("JM"); if (okk) worst = Math.max(worst, t); if (!okk || !stay) { fail++; f.add(seed + (okk ? " потом потерял связь" : " не вернулся за 25 мин") + " сеть=" + wm.ssid() + " " + wm.on()); } }
        System.out.println("случаев 60, неудач " + fail + ", дольше всего " + m(worst)); for (String q : f) System.out.println("  " + q); System.exit(fail == 0 ? 0 : 1); }
}
