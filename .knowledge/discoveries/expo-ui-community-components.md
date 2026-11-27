# @expo/ui 57.0.26 community components: behaviour that differs from expectations

Date: 2026-11-10 · source read in `node_modules/@expo/ui/src/community/*`

- **Fact:** `@expo/ui` is already a transitive dependency of `expo-router` (`package-lock.json`);
  `npx expo install @expo/ui` pins it as a direct one (`~57.0.26`).
- **Fact:** iOS `Picker` (`community/picker/Picker.ios.tsx`) uses `pickerStyle('wheel')` — always
  visible, no placeholder prop. Android renders a dropdown.
- **Fact:** `BottomSheetModal` always starts closed and opens only via `ref.present()`. `BottomSheet`
  syncs `index` from props (-1 = closed). `enablePanDownToClose` defaults to `false` on both platforms.
- **Fact:** `PagerView` on iOS documents "Requires iOS 17+"; the template's target was 16.4.
- **Fact:** `SegmentedControl` ignores `tintColor` on iOS. Hosts follow the system colour scheme
  unless `appearance` / `colorScheme` is passed, so wrappers pass it from `useTheme().dark`.
- **Fact:** `MenuView`, `SegmentedControl` and `BottomSheet` render under jest-expo as
  `ViewManagerAdapter_ExpoUI` stubs; `PagerView` throws `ExpoUI.ObservableState is not a
constructor`, so tests mock `@expo/ui/community/pager-view`.
- **Fact:** Reanimated 4 needs `jest.setup.ts` (worklets mock + `setUpTests()`), otherwise any
  component importing Reanimated fails to load in Jest.
- **Fact:** iOS `MenuView` wraps the trigger in `Host matchContents` + `RNHostView matchContents`, so a
  trigger with no explicit width shrinks to its content. `Select` measures its row with `onLayout`
  and sets the field width (seen on the iOS 27.2 simulator, 2026-11-10).
