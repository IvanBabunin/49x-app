# iOS large title collapses only when nothing is painted above or before the list

Date: 2026-11-29 · iOS 27.2 simulator (iPhone 18 Pro) · expo-router 57 native-stack,
react-native-screens 4.26, Fabric

- **Verified conclusion (cold launches, day theme):** the large title on `(main)/index`
  collapsed with a bare `ScrollView`, a bare `FlatList`, `FlatList` inside a plain
  `<View style={{ flex: 1 }}>`, inside `<View collapsable={false}>` and inside
  `SafeAreaView`. It did **not** collapse (it stayed large while content slid under it) with:
  - `FlatList` inside a `View` with a `backgroundColor` (tested twice);
  - an absolutely positioned sibling rendered before the list (a plain coloured view, and the
    old `NightGlow` with radial-gradient children);
  - `Screen` as it was (backdrop `View` with `colors.background`, `NightGlow` first child).
- **Fact:** the classic stack never calls `setContentScrollView`
  (`node_modules/react-native-screens/ios/RNSScreen.mm`; only `gamma/` and `tabs/` do), so the
  lookup is UIKit's own. react-native-screens' helpers walk `subviews[0]`
  (`ios/helpers/scroll-view/RNSScrollViewFinder.mm`).
- **Fact:** a lower `zIndex` does not move a background view out of first position: Fabric
  orders mounted children by `zIndex` for positioned views
  (`react-native/ReactCommon/react/renderer/components/view/ConcreteViewShadowNode.h:108`).
- **Fact:** the stack's own `contentStyle` (background colour and
  `experimental_backgroundImage`) does not break the collapse. That is where the ground and
  glow are painted now (`groundStyle` in `components/shared/layout/GroundGlow.tsx`).
- **Unknown:** why a painted wrapper breaks UIKit's lookup while `SafeAreaView` does not.
  Not investigated further.
- **Trap:** after a failed run, Fast Refresh leaves the navigation bar unbound: even a bare
  `ScrollView` stopped collapsing until the app was relaunched. Test header behaviour with a
  cold launch (`xcrun simctl terminate` + reopen), never after a hot reload.

Related: [[transparent-header-ios-only]]
