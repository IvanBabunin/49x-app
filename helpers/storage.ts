import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

import { secureStore } from '@/helpers/secure-store';

export type AuthTokens = { accessToken: string; refreshToken: string };

/** Tokens and all secrets live only here (Keychain / Keystore). */
const ACCESS_KEY = 'auth.token';
const REFRESH_KEY = 'auth.refreshToken';
// Bumped by clear() so a refresh that finishes after sign-out cannot write tokens back.
let generation = 0;

export const tokenStorage = {
  get: () => secureStore.get(ACCESS_KEY),
  getRefresh: () => secureStore.get(REFRESH_KEY),
  set: async ({ accessToken, refreshToken }: AuthTokens) => {
    await secureStore.set(ACCESS_KEY, accessToken);
    await secureStore.set(REFRESH_KEY, refreshToken);
  },
  clear: async () => {
    generation += 1;
    await secureStore.remove(ACCESS_KEY);
    await secureStore.remove(REFRESH_KEY);
  },
  generation: () => generation,
};

/** Non-secret data: settings, cache, drafts. */
export const storage = createMMKV({ id: 'app' });

/** Adapter for zustand/persist. */
export const persistStorage: StateStorage = {
  getItem: (key) => storage.getString(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => {
    storage.remove(key);
  },
};
