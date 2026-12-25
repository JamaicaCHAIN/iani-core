#!/usr/bin/env bash
# Installs the app on a running emulator, starts it and waits for its result.
set -euo pipefail
cd "$(dirname "$0")"
adb install -r ../target/apk/orchard-trial.apk
adb logcat -c
adb shell am start -W -n org.iani.orchardtrial/.Main --ez start true
for _ in $(seq 120); do
    log=$(adb logcat -d -s OrchardTrial:I AndroidRuntime:E)
    if grep -q "Done. Every payment passed its check." <<<"$log"; then
        echo "$log"
        adb exec-out screencap -p > ../target/apk/screen.png
        exit 0
    fi
    grep -qE "FAILED|FATAL" <<<"$log" && break
    sleep 5
done
adb logcat -d | tail -100
exit 1
