# Controlled switch waited for the server and looked frozen

Date: 2026-11-29 · reported by the user on iOS ("it toggles but it looks like it's frozen").

- **Fact:** `DemoControls` bound the "Simulate no signal" `Switch` to `useDemoOffline().data`
  only. The mock adapter answers after 250–600 ms (`helpers/api/mock/adapter.ts`), and the
  mutation stays pending until `onSettled` has refetched the offline flag and the schedule
  (with retries while offline). Until then the controlled switch held its old value.
- **Fix:** while `useDemoAction` is pending with an `offline` action, the switch shows
  `action.variables.enabled`; after that it follows the query again.
- **Verified conclusion:** iOS simulator, dev build: screenshots of the switch sampled
  back-to-back after a tap show off, the native animation frames, then on, with no
  reverting frame, in both directions.
- **Fact:** the other demo rows (`disabled={action.isPending}`) froze for the same reason:
  `onSettled` awaited the schedule refetch, which retries for seconds with "no signal" on.
- **Fix:** `onSettled` fires the invalidations without awaiting them, and the offline action
  writes the server's answer into `queryKeys.demo.offline()` so the switch does not fall back
  to the stale value. **Verified conclusion:** the "Reset demo data" row now dims for one
  sampled frame (~0.5 s, the mock latency) after toggling either way.
- **Rule:** a controlled switch or picker whose value comes from the server shows the
  pending value from the mutation (`isPending` + `variables`) until the server answers.
