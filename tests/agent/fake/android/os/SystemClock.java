package android.os;
public class SystemClock { public static void sleep(long ms) { sim.T.now += ms; if (sim.T.wm != null) sim.T.wm.tick(); } public static long elapsedRealtime() { return sim.T.now; } public static long uptimeMillis() { return sim.T.now; } }
