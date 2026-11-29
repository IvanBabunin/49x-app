---
title: 'feat: Transparent native headers and collapsing large title'
type: feat
status: done
date: 2026-11-29
---

# feat: Transparent native headers and collapsing large title

**Task:** no task key yet · small · branch name needs the `productCode` key for pre-push.

## Overview

On iOS the stack header becomes transparent: content scrolls under it and the system draws
the material (Liquid Glass scroll-edge effect on iOS 26+, a system blur below that). On the
schedule screen the large title collapses into the small inline title as the list scrolls.
The header itself comes from native-stack options; no custom scroll hooks, no Reanimated
header, no `useHeaderHeight`. Supporting layout changes are in scope: the night glow moves out
of each screen so iOS can find the scroll view, non-scroll states become scroll views so iOS
insets them, and the app's theme override is passed to UIKit so the header material matches.

## Requirements

- R1. Headers in the `(main)` stack are transparent on iOS (schedule, assignment, profile).
- R2. Schedule screen: large title on top, collapses to the small title on scroll (iOS), in
  day and night themes.
- R3. Native header: header options plus `contentInsetAdjustmentBehavior="automatic"`. No new
  hooks, no scroll listeners, no fake blur.
- R4. Nothing hides under the header: loading, empty, error and content states all start
  below it.
- R5. Android and web keep today's header (solid header, small title on Android; `WebHeader`
  on web). Decided with the user on 2026-11-29. The layout changes in units 2–3 apply on
  all platforms and must look the same on Android and web.
- R6. The header material follows the in-app theme (Profile → Appearance), not only the
  system appearance. Decided with the user on 2026-11-29.

## Findings

- **Fact.** `app/(main)/_layout.tsx` already sets `headerLargeTitle: true` on `index`, with
  opaque `headerStyle` / `headerLargeStyle` backgrounds.
- **Fact.** `headerLargeTitle` is deprecated in expo-router 57 in favour of
  `headerLargeTitleEnabled` (`node_modules/expo-router/build/react-navigation/native-stack/types.d.ts`).
  `WebHeader` reads `options.headerLargeTitle` in the same layout.
- **Fact.** Same file, `headerLargeTitleEnabled` JSDoc: the title collapses only when the
  content is a scroll view that fills the screen and has
  `contentInsetAdjustmentBehavior="automatic"`. iOS only.
- **Fact.** `headerTransparent: true` positions the header absolutely with a transparent
  background. `headerBlurEffect` needs `headerTransparent` and, per its JSDoc, overlaps with
  `scrollEdgeEffects` on iOS 26+.
- **Fact.** `ScheduleList` (`components/screens/assignments/ScheduleList.tsx`), the
  `Screen scroll` branch (`components/shared/layout/Screen.tsx`) and the profile screen
  (`app/(main)/profile/index.tsx`, uses `Screen scroll`, no other states) already get
  `contentInsetAdjustmentBehavior="automatic"`.
- **Fact.** The assignment `ScrollView` (`app/(main)/assignments/[id].tsx`) has no
  `contentInsetAdjustmentBehavior`.
- **Fact.** Non-scroll states use `Screen` without `scroll`: schedule skeleton, empty and
  error (`app/(main)/index.tsx`); assignment loading, error and not-found. iOS adjusts
  insets only for scroll views.
- **Verified conclusion (source).** react-native-screens finds the screen's scroll view by
  walking `subviews[0]` (`RNSScrollViewFinder findScrollViewInFirstDescendantChainFrom`,
  used from `ios/RNSScreen.mm` and `ios/helpers/scroll-view/RNSScrollViewHelper.mm`). The
  classic stack does not call `setContentScrollView`, so UIKit's own lookup also applies.
  Whether UIKit's lookup behaves the same is device-verified only.
- **Fact.** `Screen` renders `NightGlow` (absolute, night only) before `SafeAreaView`, so at
  night it is `subviews[0]` on every screen and the first-subview chain breaks.
- **Verified conclusion (source).** A lower `zIndex` does not fix that: in Fabric
  `ConcreteViewShadowNode.h:108` sets `orderIndex_ = zIndex` for positioned views and mount
  order follows it, so a lower-`zIndex` glow mounts first again.
- **Fact.** `ThemeProvider` (`providers/ThemeProvider.tsx`) combines `useColorScheme()` with
  `themeMode` from `store/settings.ts` and never calls `Appearance.setColorScheme`, so UIKit
  materials follow the system appearance even when the user forces a theme.
- **Fact.** `expo-glass-effect` is not in `package.json`; it is present only as a dependency
  of expo-router.
- **Unknown.** Whether the title collapses on the schedule screen by day today. The user's
  request implies it does not.

## Implementation units

- [x] **1. Transparent header options (iOS)** — `app/(main)/_layout.tsx`, `package.json`
  - Add `expo-glass-effect` as a direct dependency with `npx expo install` (already
    autolinked through expo-router, so the current dev build keeps working).
  - `headerTransparent: true` on iOS only (Platform check in `screenOptions`); drop the
    opaque `headerStyle` / `headerLargeStyle` backgrounds on iOS, keep them on Android/web.
  - Material: below iOS 26 set `headerBlurEffect` to `systemChromeMaterialDark` when the
    theme is dark, `systemChromeMaterialLight` otherwise. On iOS 26+ leave it unset and rely
    on the default `scrollEdgeEffects`. Gate with `isLiquidGlassAvailable()` (a plain
    function).
  - Rename `headerLargeTitle` to `headerLargeTitleEnabled` on `index` and in the `WebHeader`
    mapping.
  - Verify (iOS, day and night): at rest the schedule shows the large title on a clear
    header; assignment and profile show a clear small-title header. Once content scrolls
    under, the material appears and title, back button and header buttons stay readable.
    Fallback if night contrast fails: set `headerBlurEffect` at night on iOS 26+ too.
    Android and web look unchanged.

- [x] **2. Ground and glow painted by the navigator** — `components/shared/layout/GroundGlow.tsx`
      (was `NightGlow.tsx`), `components/shared/layout/Screen.tsx`, `theme/tokens.ts`,
      `app/_layout.tsx`, `app/(main)/_layout.tsx`, `app/(auth)/_layout.tsx`
  - **Changed during work.** Cold-launch tests showed that the large title failed by day too:
    any painted view above or before the list breaks it (`Screen`'s backdrop colour as well as
    `NightGlow`). Moving the glow to the root was rejected because push transitions need
    opaque screens.
  - `Screen`'s backdrop is transparent. The stacks paint the ground through `contentStyle:
groundStyle(theme)`: background colour plus, on iOS and Android, the two glow fields as
    static radial gradients. Root restoring states paint it themselves. Web keeps the drifting
    blurred glow (`GroundGlow`, web only).
  - The glow is now a theme token (`theme.glow`) in both themes; day uses pale green and sky
    (user, 2026-11-29). `DESIGN.md` updated.
  - Verified (iOS 27.2 simulator, cold launches): the title collapses by day and at night,
    including after the skeleton is replaced by the list; glow visible in both themes.

- [x] **3. Content never hides under the header** — `app/(main)/assignments/[id].tsx`,
      `app/(main)/index.tsx`, `components/shared/layout/Screen.tsx`
  - Add `contentInsetAdjustmentBehavior="automatic"` to the assignment `ScrollView`.
  - Non-scroll states (schedule skeleton, empty, error; assignment loading, error,
    not-found) render through `Screen scroll`, on all platforms. `Screen`'s scroll branch
    gets `flexGrow: 1` on its content container, so `EmptyState` / `ErrorState` stay
    centred. Accepted: with the automatic inset the centre sits slightly lower and these
    states scroll a little.
  - Automatic adjustment already adds the bottom safe-area inset. Where a sheet floats at
    night, drop the manual `insets.bottom` from the padding and `scrollIndicatorInsets`
    (bar height only): assignment `ScrollView` and `bottomInset` passed to `ScheduleList`.
  - Verify: iOS, each state, forced through the dev menu
    (`components/screens/dev/DevMenu.tsx`) and the profile demo controls
    (`components/screens/profile/DemoControls.tsx`): first content line sits fully below the
    header; the end of the list and details clears the floating `NextUpCard`
    (`components/screens/assignments/NextUpCard.tsx`) / `FrostedSheet`
    (`components/shared/ui/FrostedSheet.tsx`) with no extra gap. Android and web: same look
    as before.

- [x] **4. In-app theme reaches UIKit** — `providers/ThemeProvider.tsx`
  - When `themeMode` is `light` or `dark`, call `Appearance.setColorScheme` with it; on
    `system`, reset the override. Check that `system` mode still reacts to the phone's
    appearance after an override was reset.
  - Verify: phone in light mode, app forced to dark: header material, alerts, pickers and
    switches are dark; switching back to `system` follows the phone again.

- [x] **5. Knowledge base** — `.knowledge/decisions/transparent-header-ios-only.md`,
      `.knowledge/discoveries/large-title-needs-scroll-view-first.md`, `.knowledge/INDEX.md`
  - Decision: transparent header iOS only; rejected Android with `useHeaderHeight` padding
    and a Reanimated header.
  - Discovery: the large title and scroll-edge effect need the scroll view on the
    `subviews[0]` chain; an absolute background sibling breaks it, and `zIndex` cannot fix
    it under Fabric. Record what the device test confirmed.

Test expectation: none for units 1–3 — header options and layout only, no logic. Unit 4: a
`ThemeProvider` test that `Appearance.setColorScheme` gets the forced mode and is reset on
`system`, if `ThemeProvider` already has tests or this is cheap to add; otherwise device only.
Existing Jest tests must pass (`npm run ci`).

## Decisions

- **iOS only** (user, 2026-11-29). Rejected: Android transparent header with
  `useHeaderHeight` in every screen; Android has no large title in native-stack anyway.
- **Native header options, no scroll hooks** (user request). Rejected: a Reanimated
  scroll-driven header, which fakes native look (CLAUDE.md "Native UI first").
- **No `headerBlurEffect` on iOS 26+** by default. It stacks with the scroll-edge effect.
  Kept as the night-contrast fallback.
- **Ground and glow in the stack's `contentStyle`, static on native** (user, 2026-11-29).
  Rejected: a lower `zIndex` (Fabric reorders by `zIndex`); the glow at the root behind
  transparent screens (push transitions show both screens); keeping the drifting glow (no
  collapse at night). Glow added to the day theme at the user's request.
- **Non-scroll states become `Screen scroll`** instead of measuring the header. Rejected:
  `useHeaderHeight` padding (a hook).
- **Theme override passed to UIKit** (user, 2026-11-29). Rejected: accepting a light header
  material over the dark app.

## Risks

- UIKit's own scroll-view lookup may still differ from react-native-screens'. Fabric view
  flattening can add or drop views in the chain later; the discovery entry warns about it.
- Moving the glow changes how every screen paints at night; compare before/after screenshots
  on all three platforms.
- `RefreshControl` under a transparent large title can overlap the title or jump on
  release; if it does, record it and check `progressViewOffset` before anything custom.
- Reduce Transparency on: check title contrast at night.

## Not verified

- A physical iPhone, and iOS below 26 (the `headerBlurEffect` fallback).
- Android and web: not run in this session; type check, lint and tests only.
- The error states (no signal with no cached data); empty state checked.
- One cold launch earlier in the session came up dark while the picker said Day; not
  reproduced in later runs (Day, Auto light and Auto dark all launched correctly).
