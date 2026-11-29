# The offline schedule was dropped after one failed refresh

Date: 2026-11-29 · found on the Android emulator, fixed in `helpers/query-persist.ts`

- **Fact:** the persister saved only queries with `state.status === 'success'`. A refresh
  that fails with no signal turns the schedule query's status to `'error'` while it keeps the
  last data, so the next save wrote `"queries":[]`. A cold start without signal then showed
  "Couldn't load your schedule" instead of the cached day, against the README promise.
- **Evidence:** logcat of the persister on launch:
  `'PERSIST get', 'query-cache', 88, '{… "clientState":{"mutations":[],"queries":[]}}'`.
  After the fix the same cycle saves ~6 KB and restores the day with "No signal · showing
  schedule from 16:19".
- **Fix:** save a persisted query whenever `query.state.data !== undefined`. Tests in
  `helpers/query-persist.test.ts` cover a failed refresh (kept) and a schedule that never
  loaded (not kept).
- **Trap:** Fast Refresh does not rebuild `persistOptions` (created once at startup), so a
  persister change needs a cold restart before it can be judged on a device.
- **Verified conclusion:** the TanStack dehydrate → JSON → hydrate round trip keeps data for
  an `'error'` query (checked in Node with `@tanstack/query-core`).
