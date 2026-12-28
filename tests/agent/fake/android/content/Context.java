package android.content;
public abstract class Context { public static final String WIFI_SERVICE = "wifi", CONNECTIVITY_SERVICE = "conn", DEVICE_POLICY_SERVICE = "dp"; public static final int MODE_PRIVATE = 0, RECEIVER_EXPORTED = 2;
  public Context getApplicationContext() { return this; } public Object getSystemService(String n) { return null; } public <X> X getSystemService(Class<X> c) { return null; } public String getPackageName() { return ""; }
  public Intent registerReceiver(BroadcastReceiver r, IntentFilter f) { return null; } public Intent registerReceiver(BroadcastReceiver r, IntentFilter f, int x) { return null; } }
