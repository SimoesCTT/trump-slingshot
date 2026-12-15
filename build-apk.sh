#!/bin/bash
set -e
cd "$(dirname "$0")"
# Flavours (compile-time flag):
#   FLAVOR=paid   (default) zero ad code — index.html bundled as-is.
#   FLAVOR=fdroid between-level house-ad card (ads/house-ads.js inlined
#                 into the bundled index.html). Self-served bundled
#                 creatives only: no ad SDK, no tracking, still no
#                 INTERNET permission.
# APK_OUT overrides the output path (default: TrumpSlingshot.apk for paid,
# TrumpSlingshot-fdroid.apk for fdroid).
FLAVOR="${FLAVOR:-paid}"
case "$FLAVOR" in
  paid)   APK_OUT="${APK_OUT:-TrumpSlingshot.apk}" ;;
  fdroid) APK_OUT="${APK_OUT:-TrumpSlingshot-fdroid.apk}" ;;
  *) echo "unknown FLAVOR '$FLAVOR' (want: paid|fdroid)" >&2; exit 1 ;;
esac
echo "FLAVOR=$FLAVOR -> $APK_OUT"
SDK="${ANDROID_SDK:-$HOME/workspace/android-toolchain/sdk}"
BT="$SDK/build-tools/34.0.0"
JAR="$SDK/platforms/android-34/android.jar"
JAVAC="${JAVA_HOME:+$JAVA_HOME/bin/}javac"
KEYTOOL="${JAVA_HOME:+$JAVA_HOME/bin/}keytool"
rm -rf build && mkdir -p build/classes build/assets
cp index.html build/assets/
if [ "$FLAVOR" = fdroid ]; then
  # Inline the house-ad card script before </body>. The paid flavour skips
  # this entirely, so its APK contains no ad code at all.
  python3 - <<'PY'
html = open("build/assets/index.html", encoding="utf-8").read()
ads = open("ads/house-ads.js", encoding="utf-8").read()
assert "</body>" in html and "house-ad" not in html
html = html.replace("</body>", "<script>\n" + ads + "\n</script></body>", 1)
open("build/assets/index.html", "w", encoding="utf-8").write(html)
print("house ads inlined into build/assets/index.html")
PY
fi
"$BT/aapt2" link -o build/unsigned.apk -I "$JAR" --manifest android/AndroidManifest.xml -A build/assets --min-sdk-version 26 --target-sdk-version 34
$JAVAC -source 17 -target 17 -cp "$JAR" -d build/classes android/src/os/trumpslingshot/MainActivity.java
"$BT/d8" --lib "$JAR" --output build build/classes/os/trumpslingshot/MainActivity.class
cd build && zip -q unsigned.apk classes.dex && cd ..
"$BT/zipalign" -f 4 build/unsigned.apk build/aligned.apk
if [ -n "${RELEASE_KEYSTORE:-}" ]; then
  # Release signing: set RELEASE_KEYSTORE, RELEASE_KEY_ALIAS (default trump-slingshot),
  # and RELEASE_STORE_PASS_FILE / RELEASE_KEY_PASS_FILE (files containing passwords).
  # Passwords are never hard-coded or printed.
  "$BT/apksigner" sign --ks "$RELEASE_KEYSTORE" --ks-key-alias "${RELEASE_KEY_ALIAS:-trump-slingshot}" \
    --ks-pass "file:${RELEASE_STORE_PASS_FILE:?set RELEASE_STORE_PASS_FILE}" \
    --key-pass "file:${RELEASE_KEY_PASS_FILE:-$RELEASE_STORE_PASS_FILE}" \
    --out "$APK_OUT" build/aligned.apk
else
  [ -f build/debug.keystore ] || $KEYTOOL -genkeypair -keystore build/debug.keystore -alias debug -keyalg RSA -keysize 2048 -validity 10000 -storepass android -keypass android -dname "CN=Americo Simoes"
  "$BT/apksigner" sign --ks build/debug.keystore --ks-pass pass:android --key-pass pass:android --out "$APK_OUT" build/aligned.apk
fi
"$BT/apksigner" verify "$APK_OUT" && echo "APK_OK $FLAVOR $APK_OUT"
