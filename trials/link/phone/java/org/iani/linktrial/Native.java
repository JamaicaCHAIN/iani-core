package org.iani.linktrial;

import android.content.Context;

/** The Rust side. Answers are text, and a failure starts with "!". */
final class Native {
    static { System.loadLibrary("link_trial_phone"); }

    private Native() {}

    static native String start(Context context, String folder, String name);
    static native String join(String code);
    static native String send(String text);
    static native String next();
    static native String route();
}
