package org.iani.orchardtrial;

import android.app.Activity;
import android.app.ActivityManager;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.os.Debug;
import android.util.Log;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.Arrays;
import java.util.Locale;

/** Times a private payment on this phone and shows the result. Sends nothing anywhere. */
public class Main extends Activity {
    static { System.loadLibrary("orchard_trial_phone"); }

    static native long prepare();
    static native long payment(int cores);

    private static final int RUNS = 3;
    private TextView out;
    private Button start;
    private Button share;
    private final StringBuilder text = new StringBuilder();
    private static boolean prepared;
    private static long keyMs;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        start = new Button(this);
        start.setText("Start");
        start.setOnClickListener(v -> begin());
        share = new Button(this);
        share.setText("Share result");
        share.setEnabled(false);
        share.setOnClickListener(v -> startActivity(Intent.createChooser(
            new Intent(Intent.ACTION_SEND).setType("text/plain")
                .putExtra(Intent.EXTRA_TEXT, text.toString()), null)));
        out = new TextView(this);
        out.setTextSize(16);
        out.setTextIsSelectable(true);
        out.setText("Times how long this phone takes to make a private payment. "
            + "Test coins only, and nothing leaves the phone.\n\n"
            + "Close other apps, keep this one open, and tap Start. "
            + "It can take a few minutes.");
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        int pad = (int) (20 * getResources().getDisplayMetrics().density);
        box.setPadding(pad, pad, pad, pad);
        box.setFitsSystemWindows(true);
        box.addView(start);
        box.addView(share);
        box.addView(out);
        ScrollView scroll = new ScrollView(this);
        scroll.addView(box);
        setContentView(scroll);
        if (getIntent().getBooleanExtra("start", false)) begin();
    }

    private void begin() {
        start.setEnabled(false);
        share.setEnabled(false);
        text.setLength(0);
        new Thread(this::measure).start();
    }

    private void measure() {
        ActivityManager.MemoryInfo m = new ActivityManager.MemoryInfo();
        getSystemService(ActivityManager.class).getMemoryInfo(m);
        int cores = Runtime.getRuntime().availableProcessors();
        say(Build.MANUFACTURER + " " + Build.MODEL + ", Android " + Build.VERSION.RELEASE);
        say(String.format(Locale.US, "%s, %d cores, %.1f GB memory, %s", chip(), cores,
            m.totalMem / 1e9, Build.SUPPORTED_ABIS[0]));
        say("");
        if (!prepared) {
            say("Preparing the key (once per app start)...");
            keyMs = prepare();
            prepared = keyMs >= 0;
        }
        say("Key: " + seconds(keyMs));
        boolean ok = prepared;
        int[] tries = cores >= 8 ? new int[] {cores, 4, 2, 1}
            : cores > 2 ? new int[] {cores, 2, 1} : cores == 2 ? new int[] {2, 1} : new int[] {1};
        for (int c : tries) {
            if (!ok) break;
            long[] ms = new long[RUNS];
            for (int i = 0; i < RUNS && ok; i++) {
                ms[i] = payment(c);
                ok = ms[i] >= 0;
            }
            String each = seconds(ms[0]) + ", " + seconds(ms[1]) + ", " + seconds(ms[2]);
            Arrays.sort(ms);
            if (ok) say("Payment on " + c + (c == 1 ? " core: " : " cores: ") + seconds(ms[1])
                + " (" + each + ")");
        }
        say("App memory: " + Debug.getPss() / 1024 + " MB");
        say(ok ? "Done. Every payment passed its check." : "FAILED. Please share this.");
        runOnUiThread(() -> { start.setEnabled(true); share.setEnabled(true); });
    }

    private static String chip() {
        return Build.VERSION.SDK_INT >= 31 ? Build.SOC_MANUFACTURER + " " + Build.SOC_MODEL
            : Build.HARDWARE;
    }

    private static String seconds(long ms) {
        return String.format(Locale.US, "%.1f s", ms / 1000.0);
    }

    private void say(String line) {
        Log.i("OrchardTrial", line);
        text.append(line).append('\n');
        String all = text.toString();
        runOnUiThread(() -> out.setText(all));
    }
}
