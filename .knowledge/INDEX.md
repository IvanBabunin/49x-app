# Engineering Knowledge Base — INDEX

Permanent engineering memory for this app. Search here before writing new entries. Each entry
tags claims as **Fact / Verified conclusion / Assumption / Unknown**.
Rules: `.claude/rules/knowledge-base.md`.

Categories: `decisions/` `discoveries/` `mistakes/` `modules/` `patterns/` `sessions/`
`solutions/` `tech_debt/` `warnings/`. Credentials only in `local/` (gitignored).

The entries below came with the template (learned on earlier apps); they apply to any Expo
SDK 57 project. Add this app's own entries next to them.

Last updated: 2026-11-30

## Decisions

- [Mock server as an axios adapter](decisions/mock-server-as-axios-adapter.md) — no backend; adapter rules (real AxiosError), shared status rules, MMKV state re-seeded per day.
- [EAS Update](decisions/eas-update-fingerprint.md) — fingerprint runtime, apply on next cold start or banner Restart, manual publishing.
- [FlashList v2 for long lists](decisions/flashlist-for-long-lists.md) — when to add it; v2 traps: scroll anchoring, no `gap`, recycling.
- [Switch on @expo/ui](decisions/switch-on-expo-ui.md) — no community switch in 57.0.26; SwiftUI Toggle on iOS, Compose Switch on Android.
- [React Compiler on, schedule rows memoised](decisions/react-compiler-and-memo-rows.md) — measured render counts before and after; memo rows take `onOpen(id)`.
- [Transparent header on iOS only](decisions/transparent-header-ios-only.md) — system glass/blur header, ground and static glow painted by the stack's `contentStyle`, app theme passed to UIKit.

## Discoveries

- [expo-secure-store has no web implementation](discoveries/secure-store-has-no-web-implementation.md) — `secure-store.web.ts` uses localStorage (mock tokens only); MMKV 4 works on web.
- [Presigned photo URLs break the image cache](discoveries/presigned-photo-urls-break-image-cache.md) — S3 signatures change per response; cache by path (`cacheKey`).
- [`distribution: internal` is AdHoc](discoveries/development-profile-builds-are-adhoc.md) — both `development` and `preview` are AdHoc; whether TestFlight takes them is unknown.
- [@expo/ui community components](discoveries/expo-ui-community-components.md) — Picker, BottomSheet, PagerView (iOS 17), SegmentedControl quirks and Jest stubs.
- [@expo/ui sheet: multiline input width](discoveries/expo-ui-sheet-multiline-width.md) — multiline TextInput grows to its text inside a BottomSheet; numeric `maxWidth` fixes it.
- [Large title needs an unpainted chain](discoveries/large-title-collapse-needs-unpainted-chain.md) — a painted wrapper or a view before the list stops the iOS large title collapsing; test with cold launches.

## Modules

## Patterns

## Solutions

- [Publish / roll back an OTA update](solutions/eas-update-publish-rollback.md) — `eas update`, `update:roll-back-to-embedded`, `update:republish`; how to read a build's fingerprint.
- [iOS 27 SDK launch crash](solutions/ios27-sdk-uiscene-launch-crash.md) — "UIScene life cycle is required": `expo-build-properties` `ios.enableSceneSupport: true` (already in `app.config.ts`).

## Warnings

- [Embedded font family names differ per platform](warnings/embedded-font-family-names.md) — iOS PostScript names, Android file names, web `useFonts`; icon font via its own plugin, never both (iOS build fails).
- [`CI=1` disables Metro file watching](warnings/ci-env-disables-metro-file-watching.md) — background Metro with `< /dev/null`, not `CI=1`.
- [Metro serves a stale barrel after a move](warnings/metro-stale-barrel-after-move.md) — "got: undefined" right after moving a file: re-save the importer or `expo start --clear`.

## Mistakes

- [Controlled switch waited for the server](mistakes/controlled-switch-waits-for-server.md) — show the mutation's pending value (`isPending` + `variables`) until the server answers.
- [Stop strip filled by clock time](mistakes/stop-strip-progress-by-clock.md) — a late start jumped the strip, one Complete ended every stop; each middle stop is now a step stored in the history.
- [Offline schedule dropped after a failed refresh](mistakes/offline-cache-dropped-after-failed-refresh.md) — persist queries that have data, not only `status: 'success'`.

## Sessions

## Tech debt

Register: `tech_debt/REGISTER.md` (create it with the first entry).
