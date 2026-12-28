package android.app;
import android.content.*;
public class Activity extends android.content.ContextWrapper {
    public static SharedPreferences prefs;
    public Activity() { super(null); }
    public Context getApplicationContext() { return this; }
    public String getPackageName() { return "com.jetmedia.agent"; }
    public Object getSystemService(String n) { return n.equals("wifi") ? sim.T.wm : null; }
    public <X> X getSystemService(Class<X> c) { if (c == android.os.PowerManager.class) return c.cast(new android.os.PowerManager()); if (c == android.net.ConnectivityManager.class) return c.cast(new android.net.ConnectivityManager()); return null; }
}
