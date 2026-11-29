# Embedded fonts have different family names per platform

Date: 2026-11-29 · expo-font config plugin, SDK 57

- **Fact:** with fonts embedded by the `expo-font` plugin (`app.config.ts`), iOS finds a font
  by the PostScript name inside the file, Android by the file name, and web only knows what
  `useFonts` registered. For Atkinson Hyperlegible Next the PostScript names are
  `AtkinsonHyperlegibleNext-Regular`, `-SemiBold`, `-Bold`, `-ExtraBold` (read from the
  TTF `name` table, id 6); the files are `AtkinsonHyperlegibleNext_400Regular.ttf` etc.
- **So:** `fonts` in `theme/tokens.ts` is a `Platform.select` (iOS PostScript names, file
  names elsewhere), and `app/_layout.tsx` calls `useFonts` with the files on web only.
  `MaterialDesignIcons` has the same PostScript and file name, so icons need no mapping.
- **Trap:** a dev build made before the plugin was added has no embedded fonts, so iOS falls
  back to the system font silently. Rebuild after changing the font list.
- **Fact (2026-11-29):** listing `MaterialDesignIcons.ttf` in the `expo-font` plugin as well
  fails the iOS build: `error: Multiple commands produce '…/DispatchDriverDev.app/MaterialDesignIcons.ttf'`.
  The icon package's podspec already copies `fonts/*.ttf`. Register it with the package's own
  plugin (`'@react-native-vector-icons/material-design-icons'` in `plugins`), which only adds
  it to `UIAppFonts`. After removing a font from the plugin, run `expo prebuild -p ios --clean`:
  a plain prebuild leaves the old file reference in the Xcode project.
- **Verified conclusion:** with that setup the iOS simulator build succeeds and shows Atkinson
  and the icons.
- **Unknown:** Android rendering after a rebuild has not been checked.
