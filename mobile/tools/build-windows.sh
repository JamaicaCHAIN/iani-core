#!/usr/bin/env bash
# Builds the Android app on Windows and installs it in the running simulator.
#
# The C++ parts have file names longer than the 260 characters Windows allows,
# so this builds from a drive letter that stands for the repository. The app it
# makes carries its own code and does not need `expo start`.
#
# Run it from Git Bash with ANDROID_HOME set. DRIVE picks another letter than J.
set -euo pipefail
: "${ANDROID_HOME:?Set ANDROID_HOME to the Android SDK folder}"
drive=${DRIVE:-J}
repo=$(cd "$(dirname "$0")/../.." && pwd -W)
if [ ! -d "$drive:/" ]; then
  MSYS_NO_PATHCONV=1 subst.exe "$drive:" "${repo//\//\\}"
elif [ ! "$drive:/mobile/app.json" -ef "$repo/mobile/app.json" ]; then
  echo "Drive $drive: is something else. Set DRIVE to a free letter." >&2
  exit 1
fi

export NODE_OPTIONS="--require=$repo/mobile/tools/realpath.cjs"
export EXPO_PUBLIC_NODE_URL=${EXPO_PUBLIC_NODE_URL:-http://10.0.2.2:8080/rpc}
cd "$drive:/mobile"
npx expo prebuild --platform android --no-install --clean
cat >> android/app/build.gradle <<GRADLE
android.externalNativeBuild.cmake.buildStagingDirectory = new File("$drive:/target/x")
react { debuggableVariants = [] }
GRADLE
cd android
./gradlew.bat app:assembleDebug -PreactNativeArchitectures=x86_64 --max-workers=4
"$ANDROID_HOME/platform-tools/adb.exe" install -r app/build/outputs/apk/debug/app-debug.apk
