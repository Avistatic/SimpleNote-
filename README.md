# SimpleNote

A simple note-taking app built with HTML, CSS and JavaScript.

## Features
- Create, edit and delete notes
- Search by title, text or date
- Light and dark editor
- Installable, works offline

## Try it
https://avistatic.github.io/SimpleNote-/

The web version saves notes in the browser; the Android app keeps notes in its app-local storage.

## Android APK
The Android wrapper packages the app locally, so it works without a web server.
Pressing the phone's Back button while editing opens the unsaved-changes
confirmation; choosing Yes discards the edits and choosing No returns to editing.

Use **Export backup** to save notes as a JSON file through Android's file picker.
On a fresh install, the app offers to restore a backup; you can also choose
**Restore backup** later. Keep the backup somewhere outside the app;
uninstalling the app removes its local notes.

Build `simplenote.apk` with an Android SDK platform, Android build-tools, a JDK,
and a persistent release keystore:

```sh
ANDROID_SDK_ROOT=/path/to/android-sdk \
ANDROID_KEYSTORE=/safe/path/simplenote-release.jks \
ANDROID_KEY_ALIAS=simplenote-release \
ANDROID_KEYSTORE_PASSWORD='your-store-password' \
ANDROID_KEY_PASSWORD='your-key-password' \
./android/build-apk.sh
```

Never commit or share the keystore or its passwords. Keep a secure backup of
them; Android requires the same signing key for future in-place APK updates.
The Android version and version code are set in `android/AndroidManifest.xml`.
