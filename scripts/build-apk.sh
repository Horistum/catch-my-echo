#!/usr/bin/env bash
# Copyright (c) 2026 Milan Kucera.
# Horistum — All rights reserved.
# SPDX-License-Identifier: LicenseRef-Horistum-Proprietary

# Build the offline prototype with the stock Android SDK and a local debug key.
set -euo pipefail
cd "$(dirname "$0")/.."
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:?Set ANDROID_HOME to the Android SDK directory}}"
bt="$sdk/build-tools/35.0.0"
platform="$sdk/platforms/android-35/android.jar"
src=app/src/main
out=build
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/classes" "$tmp/dex" "$out"
"$bt/aapt2" compile --dir "$src/res" -o "$tmp/res.zip"
"$bt/aapt2" link --debug-mode -o "$tmp/resources.apk" -I "$platform" --manifest "$src/AndroidManifest.xml" -A "$src/assets" "$tmp/res.zip"
javac -encoding UTF-8 --release 8 -classpath "$platform" -d "$tmp/classes" "$src/java/com/horistum/catchmyecho/GameActivity.java"
jar cf "$tmp/classes.jar" -C "$tmp/classes" .
"$bt/d8" --min-api 26 --lib "$platform" --output "$tmp/dex" "$tmp/classes.jar"
(cd "$tmp/dex" && zip -q -0 "$tmp/resources.apk" classes.dex)
"$bt/zipalign" -f 4 "$tmp/resources.apk" "$tmp/aligned.apk"
keydir="${ANDROID_USER_HOME:-$HOME/.android}"
mkdir -p "$keydir"
keystore="$keydir/debug.keystore"
if [[ ! -f "$keystore" ]]; then
  keytool -genkeypair -keystore "$keystore" -storepass android -keypass android \
    -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
fi
"$bt/apksigner" sign --ks "$keystore" --ks-key-alias androiddebugkey --ks-pass pass:android \
  --key-pass pass:android --out "$tmp/signed.apk" "$tmp/aligned.apk"
"$bt/apksigner" verify --verbose "$tmp/signed.apk"
mv "$tmp/signed.apk" "$out/catch-my-echo-0.6.0-debug.apk"
