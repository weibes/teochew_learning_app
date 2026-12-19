# Teochew

Offline Android and web study app with 50 starter cards, tone quizzes, spaced reviews and regional postcards. Open `web/index.html` or run `bash build.sh` to create the APK. The personal Anki and commute audio features require the optional local imports below.

Licensed under [GPL-3.0-only](LICENSE). See [credits and exceptions](NOTICE.md) for photographs, third-party code and private content.

Copy Teochew.apk to Android 8+ with an up-to-date Android System WebView. Tap the file in Files to install. Allow installation from that source if Android prompts. The APK has no network permission. Online references open in your browser. Clearing storage or uninstalling removes progress.

Open web/index.html for a desktop preview. Browser and APK progress are separate. The web directory can also be served as static files.

## Content

Edit web/cards.js. Keep five cards per lesson and unique, stable Chinese strings since they identify the cards in local storage. Review scheduling uses vendored ts-fsrs 5.4.2 (MIT, web/fsrs-license.txt), with default weights, 90% target retention, 1m and 10m learning steps and 10m relearning. Legacy due dates stay in place until rated. Old interval-only records lack the history to reconstruct memory state, so they start FSRS then. Practice outside lessons and reviews leaves scheduling unchanged.

The starter deck uses dictionary tones and is provisional pending native-speaker review. See [Learn Teochew](https://learnteochew.com/pages/pronunciation.html), [polite expressions](https://learnteochew.com/pages/politeness.html), [numbers](https://learnteochew.com/pages/numbers.html), and [Omniglot](https://www.omniglot.com/language/phrases/teochew.htm). [WhatTCSay](https://whattcsay.com/en) is an external lookup link.

## Rebuild this personal APK

Use a JDK with Java 8 compilation support. Set SDK_DIR (default /tmp/tc-sdk) to a folder containing:
- android-14/ from Google's build-tools_r34-linux.zip
- api34/android.jar from Android SDK Platform 34
- r8.jar from Google Maven com.android.tools:r8:8.13.17

Run bash build.sh. Keep study.jks private and backed up for updates. This local test key uses a default password. Use a separate secure release key before any public distribution.

## Personal Anki decks

Dictionary → Vocabulary or Phrases → Learn adds up to five new recording cards to spaced review. Practice is unscheduled. Tap Play to hear the clip. The original course retains numbered Peng’im. The recordings have Chinese and English, without a separate romanization field.

Run python import_anki.py with Anki closed to rebuild the local assets from the extracted simplified packages in anki_apps and matching traditional decks in User 1. The importer reads notes and media only. Review history is independent. One missing English translation (part11 (26)) is supplied provisionally. Keep these personal deck assets and the resulting APK private.

## Version 1.2

Learn → At home & on the go includes two five-card lessons and three audio sets. Play the full track before driving, or use Teochew-commute.mp3 in a music player for background playback. The English prompts are synthetic. Listening is ungraded. Study these 5 adds new recorded cards to the same scheduler as the dictionary. Once all are scheduled it opens ungraded practice.

Rebuild tracks with python make_listening.py after importing the original decks (requires ffmpeg and espeak-ng). Track selection uses the original deck order. Keep the MP3 private like the source recordings.

Household examples combine vocabulary from the starter course with [question patterns](https://learnteochew.com/pages/questions.html) and [auxiliary verbs](https://learnteochew.com/pages/auxiliary_verbs.html). Selected prompts include transliterated Yiddish equivalents from [Yiddish Academy](https://yiddishacademy.com/Unit1-WordList.htm) and [Yiddish Pour Tous](https://www.yiddishpourtous.org/2016/02/14/vokabular-salutations/).

## Version 1.3 · Practice plan

Tap Reminders or the daily goal on Learn. Choose a goal of 1, 3, 5 or 10 attempts. One XP is awarded per completed card or tone question, regardless of correctness. Existing daily study counts are included. Just one card prioritizes due reviews. A miss still receives full participation credit and FSRS schedules the next attempt.

Choose a local time and tap Set reminder. Android 13 and later request notification permission. Send test posts a notification immediately. Tap the notification to return to the app, or snooze for about 15 minutes. Turn off cancels both alarms. Daily alarms are inexact and may be delayed by Android. The app reschedules after reboot, clock changes, time zone changes and updates. After force-stopping the app, launch it again to restore scheduling. Browser previews support goals but not notifications.

Test local scheduling with:
```
javac -d /tmp/tctest ReminderTime.java tests/ReminderTimeTest.java
java -cp /tmp/tctest local.teochew.study.ReminderTimeTest
```
