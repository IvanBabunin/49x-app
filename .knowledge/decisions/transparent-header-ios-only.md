# Transparent native header on iOS only, ground painted by the navigator

Date: 2026-11-29 · decided with the user · plan
`docs/plans/2026-11-29-001-feat-transparent-native-headers-plan.md`

- **Chosen:** `headerTransparent` on iOS in `app/(main)/_layout.tsx`. On iOS 26+ the system
  scroll-edge effect is the material; below 26 `headerBlurEffect` is
  `systemChromeMaterialDark/Light` from the app theme (gated with `isLiquidGlassAvailable()`).
  Scroll views use `contentInsetAdjustmentBehavior="automatic"`; loading, empty and error
  states render through `Screen scroll` so iOS insets them too.
- **Rejected:** Android transparent header. Android has no automatic content inset, so every
  screen would need `useHeaderHeight` padding; native-stack has no Android large title either.
- **Rejected:** a Reanimated scroll-driven header: fakes native look (CLAUDE.md).
- **Chosen:** the ground and the glow are the stack's `contentStyle` (`groundStyle`), static
  radial gradients on iOS and Android, in both themes. Web keeps the drifting blurred glow.
  **Rejected:** the drifting `NightGlow` view inside `Screen`, because any painted view before
  the list stops the large title collapsing (see [[large-title-collapse-needs-unpainted-chain]]);
  a glow behind transparent screens at the root, because push transitions would show both
  screens through each other.
- **Chosen:** `ThemeProvider` calls `Appearance.setColorScheme` with the forced theme
  (`'unspecified'` on Auto), so UIKit materials (header glass, alerts, pickers) match the app
  theme. **Verified conclusion:** Auto followed the simulator's light → dark switch live and
  on a cold launch.
- **Fact:** with automatic inset adjustment iOS already adds the home-indicator inset, so the
  floating-sheet padding on the schedule and details uses the bar height only on iOS (it was
  counted twice on the schedule before).
