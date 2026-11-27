# EAS Update: fingerprint runtime, apply on next start, manual publishing

Date: 2026-11-16 · template, taken over from Estatex (SoftDoes), where it was verified

- **runtimeVersion `fingerprint`** (not `appVersion`): build numbers come from EAS
  (`appVersionSource: remote`), so with `appVersion` a native change without a version bump
  would let a JS update reach a binary that cannot run it. The fingerprint changes with any
  native change (packages, config plugins, app config), so an update only reaches builds with
  the same native code. Each variant (dev / preview / production) has its own identity in the
  config, so each gets its own fingerprint.
- **Apply:** `checkAutomatically: ON_LOAD`, `fallbackToCacheTimeout: 0` — the app never waits
  for the network at launch. `hooks/utils/useAppUpdate.ts` also checks when the app returns to
  the foreground (at most every 15 minutes); the root layout then shows `UpdateBanner`
  ("A new version is ready · Restart"). Without a tap the update runs on the next cold start.
  Settings → Version shows `version · channel · update id` (or "build" for the embedded
  bundle); tapping it checks.
- **Fact (SDK 57 docs):** the Updates API is unavailable in development builds, so the hook is
  off under `__DEV__`; the banner shows only in builds made by EAS (or `--configuration Release`).
- **Publishing is manual** (`workflow_dispatch` in `eas-update.yml`, or the CLI). Needs the
  `EXPO_TOKEN` GitHub secret for the workflow.
- **Channels** appear on the first build or update of a profile (`eas channel:list` is empty
  before that).
- **Verified conclusion (Estatex, 2026-11-16, iPhone):** an update published to the build's
  channel reached the installed build, and `update:roll-back-to-embedded` returned it to the
  embedded bundle. Both had the build's fingerprint as runtime version.

Related: [[eas-update-publish-rollback]].
