#!/usr/bin/env bash
# Builds an UNSIGNED apk and Play Store bundle (aab) with the plain SDK tools: no Gradle, no third-party libraries in the app.
set -euo pipefail
cd "$(dirname "$0")"
BT=$(ls -d "$ANDROID_HOME"/build-tools/3[67]* | sort -V | tail -1); PL="$ANDROID_HOME/platforms/android-36"
[ -d "$PL" ] || yes | "$ANDROID_HOME"/cmdline-tools/latest/bin/sdkmanager "platforms;android-36" >/dev/null
echo "$BT $PL"; rm -rf out; mkdir -p out/c out/d out/assets out/m; cp -r "$1" out/assets/game; rm -rf out/assets/game/cover.jpg out/assets/game/privacy
"$BT/aapt2" compile --dir app/res -o out/res.zip
"$BT/aapt2" link -o out/base.apk -I "$PL/android.jar" --manifest app/AndroidManifest.xml -A out/assets --java out/gen out/res.zip
javac -source 11 -target 11 -Xlint:-options -cp "$PL/android.jar" -d out/c $(find app/src out/gen -name '*.java')
"$BT/d8" --release --min-api 24 --lib "$PL/android.jar" --output out/d $(find out/c -name '*.class')
(cd out/d && zip -q ../base.apk classes.dex)
"$BT/zipalign" -P 16 -f 4 out/base.apk out/unsigned.apk
"$BT/aapt2" dump badging out/unsigned.apk | grep -E "^package|dkVersion|label:|launchable|permission"
# bundle: the same module in the protobuf layout that bundletool expects
"$BT/aapt2" link --proto-format -o out/proto.zip -I "$PL/android.jar" --manifest app/AndroidManifest.xml -A out/assets --auto-add-overlay out/res.zip
(cd out/m && unzip -q ../proto.zip && mkdir -p manifest dex && mv AndroidManifest.xml manifest/ && cp ../d/classes.dex dex/ && zip -qr ../base.zip .)
curl -fsSL -o out/bundletool.jar https://github.com/google/bundletool/releases/download/1.18.1/bundletool-all-1.18.1.jar
java -jar out/bundletool.jar build-bundle --modules=out/base.zip --output=out/unsigned.aab
java -jar out/bundletool.jar validate --bundle=out/unsigned.aab | head -12
# prove that the bundle really turns into installable apks
java -jar out/bundletool.jar build-apks --bundle=out/unsigned.aab --output=out/t.apks --mode=universal && unzip -l out/t.apks
cp "$BT/lib/apksigner.jar" out/
