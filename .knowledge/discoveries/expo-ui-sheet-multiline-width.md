# @expo/ui bottom sheet: multiline TextInput takes the width of its text

Date: 2026-11-11 · iOS 27.2 simulator · `@expo/ui/community/bottom-sheet` (SDK 57)

- **Fact:** inside the UI kit `Modal` (`@expo/ui` BottomSheet, content hosted in `RNHostView`),
  a `multiline` `TextInput` with `flex: 1` is laid out as wide as its longest line. The
  Description field in `components/screens/scan/AiItemForm.tsx` ran past the right edge
  (its accessibility frame was ~1300pt wide on a 402pt screen). `Text` in the same sheet
  wraps normally.
- **Fact:** `width: '100%'` on the input, or on the form root, did not change it. A numeric
  `maxWidth` did.
- **Solution used:** measure the row with `onLayout` and set
  `maxWidth = rowWidth - 2 * (spacing.md + border)` on the input.
- **Unknown:** whether this is an `RNHostView` sizing bug or Fabric's TextInput measure, and
  whether Android behaves the same (not tested).
