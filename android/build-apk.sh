#!/bin/sh
set -eu

PROJECT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
REPO_DIR=$(CDPATH= cd -- "$PROJECT_DIR/.." && pwd)
SDK_ROOT=${ANDROID_SDK_ROOT:-${ANDROID_HOME:-/usr/lib/android-sdk}}
PLATFORM_DIR=${ANDROID_PLATFORM_DIR:-}
BUILD_TOOLS_DIR=${ANDROID_BUILD_TOOLS_DIR:-}

if [ -z "$PLATFORM_DIR" ]; then
    for candidate in "$SDK_ROOT"/platforms/android-*; do
        [ -f "$candidate/android.jar" ] && PLATFORM_DIR=$candidate
    done
fi
if [ -z "$BUILD_TOOLS_DIR" ]; then
    for candidate in "$SDK_ROOT"/build-tools/*; do
        [ -d "$candidate" ] && BUILD_TOOLS_DIR=$candidate
    done
fi

if [ -z "$PLATFORM_DIR" ] || [ -z "$BUILD_TOOLS_DIR" ]; then
    echo "Android SDK platform and build-tools are required (set ANDROID_SDK_ROOT)." >&2
    exit 1
fi

ANDROID_JAR=$PLATFORM_DIR/android.jar
AAPT=$BUILD_TOOLS_DIR/aapt
ZIPALIGN=$BUILD_TOOLS_DIR/zipalign
APKSIGNER=$BUILD_TOOLS_DIR/apksigner
BUILD_DIR=$PROJECT_DIR/build
CLASSES_DIR=$BUILD_DIR/classes
DEX_DIR=$BUILD_DIR/dex
RES_DIR=$BUILD_DIR/res
ASSETS_DIR=$BUILD_DIR/assets
APK_BASE=$BUILD_DIR/unsigned.apk
APK_ALIGNED=$BUILD_DIR/aligned.apk
CLASSES_JAR=$BUILD_DIR/classes.jar
DEX_TOOL=

: "${ANDROID_KEYSTORE:?Set ANDROID_KEYSTORE to the persistent release keystore path.}"
: "${ANDROID_KEY_ALIAS:?Set ANDROID_KEY_ALIAS to the release key alias.}"
: "${ANDROID_KEYSTORE_PASSWORD:?Set ANDROID_KEYSTORE_PASSWORD.}"
ANDROID_KEY_PASSWORD=${ANDROID_KEY_PASSWORD:-$ANDROID_KEYSTORE_PASSWORD}
export ANDROID_KEYSTORE_PASSWORD ANDROID_KEY_PASSWORD

for tool in "$AAPT" "$ZIPALIGN" "$APKSIGNER" javac keytool; do
    if ! command -v "$tool" >/dev/null 2>&1 && [ ! -x "$tool" ]; then
        echo "Required Android build tool not found: $tool" >&2
        exit 1
    fi
done

if [ -x "$BUILD_TOOLS_DIR/d8" ]; then
    DEX_TOOL=d8
elif [ -x "$BUILD_TOOLS_DIR/dx" ]; then
    DEX_TOOL=dx
else
    echo "Neither d8 nor dx was found in $BUILD_TOOLS_DIR." >&2
    exit 1
fi

rm -rf "$BUILD_DIR"
mkdir -p "$CLASSES_DIR" "$DEX_DIR" "$RES_DIR/drawable" "$RES_DIR/values" "$ASSETS_DIR/www"
cp "$PROJECT_DIR/res/values/styles.xml" "$RES_DIR/values/styles.xml"
cp "$REPO_DIR/icon-192.png" "$RES_DIR/drawable/ic_launcher.png"
cp "$REPO_DIR/index.html" "$REPO_DIR/main.js" "$REPO_DIR/style.css" \
    "$REPO_DIR/manifest.json" "$REPO_DIR/icon-192.png" "$REPO_DIR/icon-512.png" \
    "$ASSETS_DIR/www/"

javac -source 8 -target 8 -classpath "$ANDROID_JAR" -d "$CLASSES_DIR" \
    "$PROJECT_DIR/src/com/avistatic/simplenote/MainActivity.java"

if [ "$DEX_TOOL" = d8 ]; then
    jar cf "$CLASSES_JAR" -C "$CLASSES_DIR" .
    "$BUILD_TOOLS_DIR/d8" --lib "$ANDROID_JAR" --min-api 23 \
        --output "$DEX_DIR" "$CLASSES_JAR"
else
    "$BUILD_TOOLS_DIR/dx" --dex --output="$DEX_DIR/classes.dex" "$CLASSES_DIR"
fi

"$AAPT" package -f -M "$PROJECT_DIR/AndroidManifest.xml" \
    -S "$RES_DIR" -A "$ASSETS_DIR" -I "$ANDROID_JAR" \
    -F "$APK_BASE"
(
    cd "$DEX_DIR"
    "$AAPT" add "$APK_BASE" classes.dex
)
"$ZIPALIGN" -f 4 "$APK_BASE" "$APK_ALIGNED"
mkdir -p "$BUILD_DIR"
if [ ! -f "$ANDROID_KEYSTORE" ]; then
    echo "Release keystore not found: $ANDROID_KEYSTORE" >&2
    exit 1
fi
"$APKSIGNER" sign --ks "$ANDROID_KEYSTORE" --ks-key-alias "$ANDROID_KEY_ALIAS" \
    --ks-pass env:ANDROID_KEYSTORE_PASSWORD \
    --key-pass env:ANDROID_KEY_PASSWORD --v4-signing-enabled false \
    --out "$REPO_DIR/simplenote.apk" "$APK_ALIGNED"
"$APKSIGNER" verify "$REPO_DIR/simplenote.apk"
printf 'Created %s\n' "$REPO_DIR/simplenote.apk"
