# expo-secure-store has no web implementation

Date: 2026-11-27

- **Fact:** on web (SDK 57) the first `tokenStorage.get()` threw
  `ExpoSecureStore.default.getValueWithKeyAsync is not a function` from `helpers/storage.ts`.
- **Fact:** `react-native-mmkv` 4 worked on web without changes (writes go to
  `localStorage` under `app\<key>`).
- **Decision:** `helpers/secure-store.ts` wraps expo-secure-store; `helpers/secure-store.web.ts`
  (same interface) uses `localStorage`. Acceptable only because this app's tokens come from
  the in-app mock server; a real backend on web would use an httpOnly cookie.
