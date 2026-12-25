#!/usr/bin/env bash
# Builds link-trial.apk. Needs the Android SDK, the NDK, a JDK and Rust.
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_HOME:?set this to the Android SDK folder}"
ndk=${ANDROID_NDK_HOME:-$(ls -d "$ANDROID_HOME"/ndk/* | sort -V | tail -1)}
tools=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
jar=$ANDROID_HOME/platforms/android-35/android.jar
bin=$(echo "$ndk"/toolchains/llvm/prebuilt/*/bin)
out=../target/apk
rm -rf "$out" && mkdir -p "$out/classes"

build() { # Rust target, Android folder, clang name
    rustup target add "$1"
    local var=${1//-/_}
    local clang=$bin/$3-linux-android${4:-}24-clang
    env "CARGO_TARGET_${var^^}_LINKER=$clang" "CC_$var=$clang" "AR_$var=$bin/llvm-ar" \
        RUSTFLAGS="-C link-arg=-Wl,-z,max-page-size=16384 -C strip=symbols" \
        cargo build --release --locked -p link-trial-phone --lib --target "$1"
    mkdir -p "$out/lib/$2"
    cp "../target/$1/release/liblink_trial_phone.so" "$out/lib/$2/"
}
build aarch64-linux-android arm64-v8a aarch64
build armv7-linux-androideabi armeabi-v7a armv7a eabi
build x86_64-linux-android x86_64 x86_64

javac --release 11 -classpath "$jar" -d "$out/classes" java/org/iani/linktrial/*.java
"$tools/d8" --lib "$jar" --min-api 24 --output "$out" $(find "$out/classes" -name '*.class')
"$tools/aapt2" link -I "$jar" --manifest AndroidManifest.xml -o "$out/raw.apk"
(cd "$out" && zip -qr raw.apk classes.dex lib)
"$tools/zipalign" -f -P 16 4 "$out/raw.apk" "$out/link-trial.apk"
# A throwaway key: this app is for testing and is never published.
keytool -genkeypair -keystore "$out/test.jks" -storepass testonly -keyalg RSA -keysize 2048 \
    -validity 365 -alias test -dname "CN=Link trial" 2>/dev/null
"$tools/apksigner" sign --ks "$out/test.jks" --ks-pass pass:testonly "$out/link-trial.apk"
"$tools/apksigner" verify "$out/link-trial.apk"
ls -l "$out/link-trial.apk"
