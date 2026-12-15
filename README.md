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

Build a signed debug APK named `simplenote.apk` with an Android SDK platform,
Android build-tools, and a JDK installed:

```sh
ANDROID_SDK_ROOT=/path/to/android-sdk ./android/build-apk.sh
```

The generated APK is signed with a local debug key for sideloading and testing.
