# `distribution: internal` signs iOS builds AdHoc

**Date:** 2026-11-16 · learned on Estatex (SoftDoes)

**Fact:** with `"distribution": "internal"` in `eas.json`, the iOS `.ipa` embeds an AdHoc
provisioning profile (`*[expo] <bundle id> AdHoc …`, read with
`security cms -D -i Payload/*.app/embedded.mobileprovision`). AdHoc installs only on devices
registered in the profile.

**Fact (Apple):** App Store Connect / TestFlight accepts only builds signed for the App Store.

**Decision in this template:** `development` and `preview` both use `"distribution": "internal"`
(user, 2026-11-16). On Estatex the AdHoc `development` builds 5 and 6 reached the team, and an
OTA update to build 6 was verified on a device.

**Unknown:** whether those AdHoc builds were installed through TestFlight or from an EAS
internal link. If an upload to App Store Connect is rejected for its provisioning profile,
switch the profile to `"distribution": "store"` and add `submit.development`.
Local development uses `npx expo run:ios`, which builds the dev client in Debug.

Related: [[eas-update-fingerprint]].
