# Switch: SwiftUI Toggle on iOS, Compose Switch on Android

Date: 2026-11-11 · decision on Estatex (SoftDoes). The template has no `Switch` yet; this is
the approach to reuse when one is added.

- **Fact:** `@expo/ui` 57.0.26 has no `community/switch` (`community/` holds bottom-sheet,
  datetime-picker, masked-view, menu, pager-view, picker, segmented-control, slider).
- **Decision:** `components/shared/ui/Switch.ios.tsx` wraps `Toggle` from `@expo/ui/swift-ui`
  (`labelsHidden`, `tint`, `disabled` modifiers) and `Switch.tsx` wraps `Switch` from
  `@expo/ui/jetpack-compose`, each in a `Host matchContents`. Platform files keep one native
  module per platform, like the community components.
- **Rejected:** React Native's `Switch` (native too, but the project rule prefers `@expo/ui`);
  the drawn `Checkbox`.
- **Fact:** jest-expo resolves `Switch.ios.tsx`; tests mock `@expo/ui/swift-ui` and its
  modifiers.
- **Android accessibility:** no RN wrapper with `accessibilityRole="switch"` — it had no action
  and would likely hide the Compose switch from TalkBack (review, 2026-11-11). The Compose switch
  provides its own semantics; the label goes in through the `semantics({ contentDescription })`
  modifier.
- **Unknown (needs a device check):** what TalkBack actually announces and whether double-tap
  toggles it. Not checked on a device.

Related: [[expo-ui-community-components]].
