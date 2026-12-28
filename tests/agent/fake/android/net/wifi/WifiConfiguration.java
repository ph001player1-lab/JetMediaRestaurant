package android.net.wifi;
public class WifiConfiguration { public static class KeyMgmt { public static final int NONE = 0, WPA_PSK = 1; } public int networkId = -1, macRandomizationSetting = 1; public String SSID, BSSID, preSharedKey; public java.util.BitSet allowedKeyManagement = new java.util.BitSet(); }
