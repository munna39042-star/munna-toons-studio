# MUNNA TOONS STUDIO (Android App)

**MUNNA TOONS STUDIO** is a native mobile-first Android application built with **Kotlin** and **Jetpack Compose (Material 3)** for 2D cartoon character creation, frame-by-frame animation, Telugu & English storytelling, voiceover playback, and AI-powered cartoon concept generation.

## Key Features

- **2D Character Creator**: Full-body boy/girl cartoon designer with face editor (eyes, eyebrows, nose, mouth), hairstyles, skin tones, Indian & modern outfits (shirts, pants, sarees, dresses, kurtas), shoes, accessories, color palettes, randomize/duplicate tools, and **transparent PNG export**.
- **Animation Studio**: 24-frame interactive keyframe timeline with Standing, Walking, Running, Talking, and Sitting animations, 6 facial expressions, Day/Night stage preview, FPS toggle (12/24 FPS), and one-tap **Apply Pose to Active Story Scene**.
- **Telugu Story Maker**: Multi-scene Telugu & English story editor with character casting (position, scale, facing, action, expression), narration, dialogue editor, scene reordering, and AI dialogue suggestions.
- **Voice Studio**: Native Android Text-to-Speech (TTS) supporting Telugu (`te-IN`) and English (`en-IN`) voices with gender selection, pitch/speed tuning, and per-dialogue voice assignment.
- **Background Library**: 7 built-in Day/Night scenes (Indian Village, Village House, Forest, School, Temple, Road, River) plus custom background photo uploads via the zero-permission Android Photo Picker and background renaming.
- **Video Studio**: 9:16 portrait and 16:9 landscape scene timeline with synchronized live subtitles, voiceover preview, **PNG scene export**, and **hardware-accelerated MP4 video export**.
- **AI Character Lab (Firebase AI Logic / Gemini)**: Generate and iteratively edit 2D cartoon character concepts from text prompts or uploaded photos, save to library, export PNG, or apply directly as a scene background.
- **Google Sign-In & Firebase Cloud Sync**: Real-time Cloud Firestore synchronization with automatic local Room autosave backup, recovery, JSON project import/export, and a live top-bar Online/Offline Firestore sync indicator badge.

## Tech Stack

- **Language**: Kotlin
- **UI**: Jetpack Compose + Material 3 (Dark Purple & Blue studio theme, bundled Noto Sans Telugu & display fonts)
- **Cloud & AI**: Firebase Authentication (Google Sign-In via Jetpack Credential Manager), Cloud Firestore, Firebase AI Logic (`Firebase.ai`), Firebase App Check
- **Local Storage**: Room Database (autosave recovery & media asset registry) + Jetpack DataStore (preferences)
- **Media & Audio**: Android Canvas / `MediaCodec` + `MediaMuxer` (MP4), `TextToSpeech`, Coil

## Requirements

- **Android Studio** Ladybug / Meerkat or newer
- **JDK 17+** (Gradle compiles with Java 11 source/target compatibility)
- **Android SDK 36** (`minSdk = 24`, `targetSdk = 36`)

## How to Build the Android APK

### Option 1: Build in Android Studio
1. Extract the exported project ZIP and open the root folder in **Android Studio**.
2. Wait for Gradle Sync to finish.
3. To build a debug APK: select **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
   - Output file: `app/build/outputs/apk/debug/app-debug.apk`
4. To build a signed release APK/AAB: select **Build → Generate Signed App Bundle or APK...** and follow the keystore wizard.

### Option 2: Build via Command Line (Gradle)
From the project root directory:

```bash
# Build Debug APK
./gradlew :app:assembleDebug

# Run local JVM & Robolectric unit tests
./gradlew :app:testDebugUnitTest
```

The debug APK is generated at:
`app/build/outputs/apk/debug/app-debug.apk`

For a signed release APK via Gradle:
```bash
export KEYSTORE_PATH="/path/to/your-release-key.jks"
export STORE_PASSWORD="your-store-password"
export KEY_PASSWORD="your-key-password"
./gradlew :app:assembleRelease
```

## Installing the APK on an Android Phone

1. Transfer `app-debug.apk` (or your signed release APK) to your Android phone.
2. Open the phone's **Files** or **Downloads** app and tap the `.apk` file.
3. If prompted, tap **Settings → Allow from this source**, then go back and tap **Install**.

## Changing Package Name (`applicationId`) to `com.munnaf.munnatoonsstudio`

The project is currently configured with `applicationId = "com.aistudio.munnatoons.dtgxuq"` so it matches the provisioned `app/google-services.json` (allowing Google Sign-In, Firestore Cloud Sync, and Gemini AI Logic to compile and run immediately).

To publish under **`com.munnaf.munnatoonsstudio`**:
1. Open your Firebase Console project and add a new Android app with package name **`com.munnaf.munnatoonsstudio`** and your debug/release keystore **SHA-1** fingerprint.
2. Download the new `google-services.json` from Firebase Console and replace `app/google-services.json`.
3. Update `applicationId` in `app/build.gradle.kts` from `"com.aistudio.munnatoons.dtgxuq"` to `"com.munnaf.munnatoonsstudio"` (keep `namespace = "com.example"` unchanged), then rebuild.
