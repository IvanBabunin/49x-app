# iOS 27 SDK: app fails to launch without the UIScene life cycle

Date: 2026-11-10

- **Fact:** a dev build made with Xcode / iOS 27.2 SDK and Expo SDK 57 crashed on launch:
  `Application failed to launch: UIScene life cycle is required for apps built with this SDK.`
- **Fact:** the generated `Info.plist` had no `UIApplicationSceneManifest`.
- **Verified conclusion:** `expo-build-properties` with `ios.enableSceneSupport: true`
  (`app.config.ts`) makes prebuild add `UIApplicationSceneManifest` with
  `EXExpoAppSceneDelegate`. Checked in the generated `ios/<App>/Info.plist` after `npx expo prebuild` (Estatex).
- **Assumption:** Expo SDK 58+ adopts scenes by default, so the flag can be removed then
  (taken from the same fix in another SoftDoes app, not verified against SDK 58 docs).
