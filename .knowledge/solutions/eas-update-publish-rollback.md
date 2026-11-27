# Publish and roll back an OTA update

Date: 2026-11-12 · learned on Estatex (SoftDoes). Commands as of eas-cli 16+ (checked with `--help`).

- **Publish** to a channel, with that EAS environment's variables:
  `npx eas-cli@latest update --channel preview --environment preview --message "…"`
  (or GitHub → Actions → EAS Update → Run workflow, channel preview / production).
- **Who gets it:** only installed builds of that channel whose runtime (fingerprint) matches.
  A build with other native code ignores the update.
- **Roll back** to the previous update (or the build's embedded bundle):
  `npx eas-cli@latest update:rollback` (pick the update group), or republish an older group:
  `npx eas-cli@latest update:republish --group <groupId> --destination-channel preview`.
- **Roll back to the build's own bundle, without prompts** :
  `npx eas-cli@latest update:roll-back-to-embedded --channel development --platform ios --runtime-version <fingerprint> --message "…" --non-interactive`.
- **Which runtime a build has:** `npx eas-cli@latest fingerprint:generate --platform ios --environment <env>`
  on the build's commit, or read `Payload/*.app/EXUpdates.bundle/fingerprint` from the `.ipa`.
  The publish output's "Runtime version" must match, or the build ignores the update.
- **Check:** the device runs the new version on the next cold start (open, close, open), or
  after the "A new version is ready" banner's Restart. Settings → Version shows the update id;
  "build" means the embedded bundle. Verified on an installed build on 2026-11-16 (Estatex).
- Never publish a JS change that needs new native code: build first (`eas build`).

Related: [[eas-update-fingerprint]].
