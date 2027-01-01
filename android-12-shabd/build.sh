#!/usr/bin/env bash
# Builds an aligned, UNSIGNED apk with the plain SDK tools (no Gradle, no third-party libraries).
set -euo pipefail
cd "$(dirname "$0")"
BT=$(ls -d "$ANDROID_HOME"/build-tools/3[456]* | sort -V | tail -1); PL=$(ls -d "$ANDROID_HOME"/platforms/android-3[56] | sort -V | head -1)
echo "$BT $PL"; rm -rf out; mkdir -p out/c out/d out/assets; cp -r "$1" out/assets/game; rm -f out/assets/game/cover.jpg
"$BT/aapt2" compile --dir app/res -o out/res.zip
"$BT/aapt2" link -o out/base.apk -I "$PL/android.jar" --manifest app/AndroidManifest.xml -A out/assets --java out/gen out/res.zip
javac -source 11 -target 11 -Xlint:-options -cp "$PL/android.jar" -d out/c $(find app/src out/gen -name '*.java')
"$BT/d8" --release --min-api 24 --lib "$PL/android.jar" --output out/d $(find out/c -name '*.class')
(cd out/d && zip -q ../base.apk classes.dex)
"$BT/zipalign" -P 16 -f 4 out/base.apk out/unsigned.apk
"$BT/aapt2" dump badging out/unsigned.apk | head -8
cp "$BT/lib/apksigner.jar" out/
