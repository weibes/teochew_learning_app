package local.teochew.study;

import android.app.Activity;
import android.webkit.JavascriptInterface;
import android.provider.Settings;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.content.Intent;
import android.net.Uri;

public class Study extends Activity {
    private WebView view;

    public class Practice {
        @JavascriptInterface public int minutes() { return Reminder.minutes(Study.this); }
        @JavascriptInterface public boolean allowed() { return Reminder.allowed(Study.this); }
        @JavascriptInterface public void configure(final int time) {
            if(time < -1 || time>=1440) return;
            runOnUiThread(new Runnable() {
                public void run() {
                    Reminder.save(Study.this,time);
                    if(time>=0 && !allowed()) {
                        if(android.os.Build.VERSION.SDK_INT>=33 &&
                            checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0) {
                            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},12);
                        }
                    }
                    refresh();
                }
            });
        }
        @JavascriptInterface public void settings() {
            Intent intent=new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                .putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName());
            try { startActivity(intent); } catch(android.content.ActivityNotFoundException ignored) {}
        }
        @JavascriptInterface public void test() {
            if(minutes()>=0) Reminder.post(Study.this);
        }
    }
    private void refresh() {
        view.evaluateJavascript("window.refreshReminder && refreshReminder()",null);
    }
    @Override protected void onResume() {
        super.onResume();
        refresh();
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results) {
        super.onRequestPermissionsResult(code,permissions,results);
        refresh();
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        view = new WebView(this);
        Reminder.channel(this);
        if(Reminder.minutes(this)>=0) Reminder.schedule(this);
        view.addJavascriptInterface(new Practice(),"PracticeReminder");
        view.getSettings().setJavaScriptEnabled(true);
        view.getSettings().setDomStorageEnabled(true);
        view.getSettings().setAllowFileAccess(false);
        view.getSettings().setAllowContentAccess(false);
        view.setWebViewClient(new Links());
        setContentView(view);
        view.loadUrl("file:///android_asset/index.html");
    }
    private class Links extends WebViewClient {
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                if (url.startsWith("https://")) {
                    Intent browser = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    try { startActivity(browser); }
                    catch (android.content.ActivityNotFoundException ignored) {}
                }
                return true;
            }
    }
}
