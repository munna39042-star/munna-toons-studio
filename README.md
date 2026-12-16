# MUNNA TOONS STUDIO (Android App)

**MUNNA TOONS STUDIO** is a native Android application built with **Kotlin** and **Jetpack Compose (Material 3)** for 2D cartoon character creation, 24-frame animation, Telugu & English storytelling, voiceover playback, and PNG/MP4 export.

## Implemented Features

- **2D Character Creator**: Full-body boy, girl, and crow/bird designer with pre-loaded story cast (`CH01` బాలు / Balu, `CH02` గోపీ / Gopi, `CH03` మల్లి / Malli, `CH04` వీరయ్య / Veerayya, `CH05` నీలమ్మ / Neelamma, `CH06` కాకి / Kaaki), skin tones, hairstyles, outfits (Shirt & Shorts, Shirt & Pants, Dress, Saree, Kurta & Pajama), accessories, randomize/duplicate tools, and **transparent PNG export** to `Pictures/MunnaToonsStudio`.
- **Animation Studio**: 24-frame interactive keyframe timeline with Standing, Walking, Running, Talking (lip-sync), and Sitting animations, 6 facial expressions, Day/Night stage preview, 12/24 FPS toggle, and one-tap **Apply Pose to Scene**.
- **Telugu Story Maker**: Multi-scene Telugu & English story editor with character casting (X position, facing direction, action), narration, dialogue editor, and add/delete scene controls.
- **Voice Studio**: Native Android `TextToSpeech` supporting Telugu (`te-IN`) and English (`en-IN`) voices with pitch & speed sliders and per-scene narration/dialogue playback.
- **Background Library**: 7 built-in Day/Night scenes (Indian Village, Village House, Forest, School, Temple, Road, River) plus custom photo upload via Android Photo Picker (`PickVisualMedia`).
- **Video Studio**: 16:9 Landscape & 9:16 Portrait movie preview with live subtitles, voiceover playback, **Scene PNG export**, and **hardware-accelerated H.264 MP4 export** (`MediaCodec` + `MediaMuxer`) saved to `Movies/MunnaToonsStudio`.
- **AI Character Lab & Project Backup**: Prompt-to-character generator (English & Telugu keywords) plus automatic local JSON autosave and JSON Export/Import.

## Build APK

Push to GitHub and run **Actions → Build Munna Toons Studio APK**, or open in Android Studio (JDK 17, Android SDK 36) and run `./gradlew :app:assembleDebug`.
