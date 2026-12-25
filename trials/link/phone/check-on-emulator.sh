#!/usr/bin/env bash
# Pairs the app on a running emulator with the computer's program, and sends
# a message each way.
set -euo pipefail
cd "$(dirname "$0")"
out=../target/apk
data=$(mktemp -d)
mkfifo "$data/in"
../target/release/link-trial "$data/device" <"$data/in" >"$data/out" &
exec 3>"$data/in"

fail() {
    echo "$1"
    cat "$data/out"
    adb logcat -d -s LinkTrial:I AndroidRuntime:E DEBUG:F | tail -100
    exit 1
}
wait_for() { # what, command
    for _ in $(seq 60); do
        if eval "$2"; then return; fi
        sleep 1
    done
    fail "Never happened: $1"
}

wait_for "a code" 'grep -q "^IANILINK0" "$data/out"'
code=$(grep -m1 "^IANILINK0" "$data/out")
adb install -r "$out/link-trial.apk"
adb logcat -c
adb shell am start -W -n org.iani.linktrial/.Main --es code "$code" --es text hello-from-android
wait_for "phone to computer" 'grep -q "Phone: hello-from-android" "$data/out"'
echo "hello from the computer" >&3
wait_for "computer to phone" 'adb logcat -d -s LinkTrial:I | grep -q "Computer: hello from the computer"'
echo /route >&3
wait_for "a route" 'grep -qE "(direct|relay), [0-9]+ ms" "$data/out"'
adb exec-out screencap -p >"$out/screen.png"
echo /quit >&3
grep -vE "^IANILINK0|█|▀|▄" "$data/out"
adb logcat -d -s LinkTrial:I
