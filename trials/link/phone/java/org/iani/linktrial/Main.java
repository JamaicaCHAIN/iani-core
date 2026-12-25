package org.iani.linktrial;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.Supplier;

/** Pairs with a computer and swaps text with it. For test messages only. */
public class Main extends Activity {
    private final ExecutorService work = Executors.newSingleThreadExecutor();
    private final StringBuilder log = new StringBuilder();
    private volatile boolean open = true;
    private EditText entry;
    private TextView route;
    private TextView out;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        entry = new EditText(this);
        entry.setHint("Code from the computer, or a message");
        entry.setMaxLines(4);
        Button pair = new Button(this);
        pair.setText("Pair with this code");
        pair.setOnClickListener(v -> run("Pairing...", "", Native::join));
        Button send = new Button(this);
        send.setText("Send this message");
        send.setOnClickListener(v -> run(null, "Delivered.", Native::send));
        route = new TextView(this);
        out = new TextView(this);
        out.setTextSize(16);
        out.setTextIsSelectable(true);
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        int pad = (int) (20 * getResources().getDisplayMetrics().density);
        box.setPadding(pad, pad, pad, pad);
        box.setFitsSystemWindows(true);
        box.addView(entry);
        box.addView(pair);
        box.addView(send);
        box.addView(route);
        box.addView(out);
        ScrollView scroll = new ScrollView(this);
        scroll.addView(box);
        setContentView(scroll);
        say("A trial. Send test messages only, never keys or passwords.");
        work.execute(() -> {
            String error = Native.start(getApplicationContext(),
                getFilesDir().getPath(), Build.MODEL);
            say(error.isEmpty() ? "Ready." : "Could not start: " + error.substring(1));
            if (error.isEmpty()) new Thread(this::listen).start();
        });
        // Lets a computer drive the test: am start --es code ... --es text ...
        String code = getIntent().getStringExtra("code");
        String text = getIntent().getStringExtra("text");
        if (code != null) submit("", () -> Native.join(code));
        if (text != null) submit("Delivered.", () -> Native.send(text));
    }

    @Override
    protected void onDestroy() {
        open = false;
        work.shutdown();
        super.onDestroy();
    }

    private interface Action { String on(String text); }

    private void run(String before, String done, Action action) {
        String text = entry.getText().toString();
        if (text.isEmpty()) return;
        entry.setText("");
        say(before != null ? before : "You: " + text);
        submit(done, () -> action.on(text));
    }

    private void submit(String done, Supplier<String> action) {
        work.execute(() -> {
            String error = action.get();
            say(error.isEmpty() ? done : "Failed: " + error.substring(1));
        });
    }

    private void listen() {
        while (open) {
            say(Native.next());
            String now = "Route: " + Native.route();
            runOnUiThread(() -> route.setText(now));
        }
    }

    private synchronized void say(String line) {
        if (line.isEmpty()) return;
        Log.i("LinkTrial", line);
        log.insert(0, line + "\n\n");
        String all = log.toString();
        runOnUiThread(() -> out.setText(all));
    }
}
