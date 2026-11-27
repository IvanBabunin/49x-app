# No backend: the mock server is an axios adapter

Date: 2026-11-27

- **Decision:** `helpers/api/mock/` answers every request through `httpAdapters.set()`
  (installed once in `providers/AppProviders.tsx`). `api/*`, hooks and screens are the code a
  real backend would use; swapping in a real API means removing the adapter install and the
  demo module (`api/demo.ts`, `DemoControls`, `/dev/*` routes).
- **Rejected:** reading the fixture JSON in hooks — breaks the `api → hooks → component`
  chain and makes persistence a client concern.
- **Rules:** the adapter must reject ≥400 with a real `AxiosError` carrying `config` and
  `response` (the refresh interceptor and `ApiError.fromUnknown` depend on it). Status rules
  live in `helpers/assignment/status.ts` and are imported by both the UI and the mock.
- **State:** one JSON document in MMKV (`mock-db.v1`); a new operator day re-seeds with
  rebased dates, sessions survive. Bump the key when the shape changes.
