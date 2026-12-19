#!/bin/bash
set -eu
sdk=${SDK_DIR:-/tmp/tc-sdk}
export PATH="$sdk/android-14:$PATH"
out=$(mktemp -d)
jar="$sdk/api34/android.jar"
aapt package -f -m -J "$out" -M AndroidManifest.xml -S res -A web -I "$jar" -F "$out/app.apk"
javac -g:none --release 8 -classpath "$jar" -d "$out" Study.java Reminder.java ReminderTime.java "$out/local/teochew/study/R.java"
java -cp "$sdk/r8.jar" com.android.tools.r8.D8 --no-desugaring --min-api 26 --lib "$jar" --output "$out" "$out"/local/teochew/study/*.class
(cd "$out" && aapt add app.apk classes.dex)
zipalign -f 4 "$out/app.apk" "$out/aligned.apk"
if [ ! -f study.jks ]; then
  keytool -genkeypair -keystore study.jks -storepass android -keypass android -alias study -dname CN=Teochew -keyalg RSA -keysize 3072 -validity 10000
fi
apksigner sign --ks study.jks --ks-pass pass:android --out Teochew.apk "$out/aligned.apk"
apksigner verify --verbose Teochew.apk
