#!/bin/bash
set -euo pipefail
out=$(mktemp -d)
trap 'rm -rf -- "$out"' EXIT
if [[ -n ${ANDROID_HOME:-} && -z ${SDK_DIR:-} ]]; then
  tools="$ANDROID_HOME/build-tools/34.0.0"
  jar="$ANDROID_HOME/platforms/android-34/android.jar"
  compiler="$tools/lib/d8.jar"
else
  sdk=${SDK_DIR:-/tmp/tc-sdk}
  tools="$sdk/android-14"
  jar="$sdk/api34/android.jar"
  compiler="$sdk/r8.jar"
fi
export PATH="$tools:$PATH"
manifest=AndroidManifest.xml
assets=web
key=study.jks
apk=Teochew.apk
if [[ ${PUBLIC_BUILD:-0} == 1 ]]; then
  # Only explicitly listed assets can enter the shareable build.
  assets="$out/web"
  mkdir -p "$assets/photos"
  cp web/{app,cards,defaults,fsrs,habits,postcards,public-decks,study,tones}.js "$assets/"
  cp web/{icon.png,cheer.png,queshi.webp,river.svg,style.css,fsrs-license.txt} LICENSE NOTICE.md "$assets/"
  cp web/photos/{bridge,chaozhou,hill,noodles,queshi,tea}.webp "$assets/photos/"
  sed 's@<script src="decks.js"></script><script src="tracks.js"></script>@@' web/index.html > "$assets/index.html"
  manifest="$out/AndroidManifest.xml"
  sed -e 's/package="local.teochew.study"/package="local.teochew.study.preview"/' \
      -e 's/android:label="Teochew"/android:label="Teochew Preview"/' \
      -e 's/android:name="\./android:name="local.teochew.study./g' AndroidManifest.xml > "$manifest"
  key="$out/preview.jks"
  apk=Teochew-preview.apk
fi
aapt package -f -m --custom-package local.teochew.study -J "$out" -M "$manifest" -S res -A "$assets" -I "$jar" -F "$out/app.apk"
javac -g:none --release 8 -classpath "$jar" -d "$out" Study.java Reminder.java ReminderTime.java "$out/local/teochew/study/R.java"
java -cp "$compiler" com.android.tools.r8.D8 --no-desugaring --min-api 26 --lib "$jar" --output "$out" "$out"/local/teochew/study/*.class
(cd "$out" && aapt add app.apk classes.dex)
zipalign -f 4 "$out/app.apk" "$out/aligned.apk"
if [ ! -f "$key" ]; then
  keytool -genkeypair -keystore "$key" -storepass android -keypass android -alias study -dname CN=Teochew -keyalg RSA -keysize 3072 -validity 10000
fi
apksigner sign --ks "$key" --ks-pass pass:android --out "$apk" "$out/aligned.apk"
apksigner verify --verbose "$apk"
