import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';
import Constants from 'expo-constants';

import { storage } from '@/helpers/storage';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Query keys (first segment, e.g. `queryKeys.feed.all()[0]`) whose data survives a cold start:
 * the screen shows the last rows at once and refetches behind them. MMKV is not encrypted:
 * the driver's own schedule is accepted here so it reads with no signal (README trade-off).
 */
export const PERSISTED_QUERY_ROOTS: readonly string[] = ['assignments'];

export const persistOptions: Omit<PersistQueryClientOptions, 'queryClient'> = {
  persister: createSyncStoragePersister({
    key: 'query-cache',
    storage: {
      getItem: (key) => storage.getString(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => {
        storage.remove(key);
      },
    },
  }),
  maxAge: DAY_MS,
  // A new app version may read the API differently: drop what the old one stored.
  buster: Constants.expoConfig?.version ?? '',
  dehydrateOptions: {
    shouldDehydrateQuery: (query) =>
      PERSISTED_QUERY_ROOTS.includes(String(query.queryKey[0])) &&
      // A failed refresh (no signal) turns the status to 'error' but keeps the last data: that
      // data is exactly what a cold start without signal needs.
      query.state.data !== undefined,
  },
};
