import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { logger } from '@/helpers/logger';

/** Checking more often only loads the update server; launches already check (ON_LOAD). */
export const FOREGROUND_CHECK_INTERVAL_MS = 15 * 60 * 1000;

export type AppUpdateStatus = 'off' | 'idle' | 'checking' | 'downloading' | 'ready' | 'error';

export type AppUpdate = {
  /** `off` in development builds, Expo Go and builds without updates. */
  status: AppUpdateStatus;
  /** A newer bundle is downloaded; it runs after `restart()` or on the next cold start. */
  ready: boolean;
  /** What is running now, for the Version row in Settings. */
  current: {
    version: string | null;
    channel: string | null;
    updateId: string | null;
    createdAt: Date | null;
    embedded: boolean;
  };
  /** Looks for a newer bundle and downloads it. Never throws. */
  check: () => Promise<void>;
  /** Applies the downloaded bundle now. */
  restart: () => Promise<void>;
};

/**
 * OTA updates: expo-updates checks at launch; this also checks when the app comes
 * back to the foreground, at most every 15 minutes, and downloads what it finds. Network errors
 * are logged only: the app keeps running the bundle it has.
 */
export function useAppUpdate(): AppUpdate {
  // The Updates API is unavailable in development builds and Expo Go.
  const enabled = Updates.isEnabled && !__DEV__;
  const state = Updates.useUpdates();
  const lastCheck = useRef(0);

  const check = useCallback(async () => {
    if (!enabled) return;
    lastCheck.current = Date.now();
    try {
      const result = await Updates.checkForUpdateAsync();
      if (result.isAvailable) await Updates.fetchUpdateAsync();
    } catch (error) {
      logger.warn('OTA update check failed', error);
    }
  }, [enabled]);

  const restart = useCallback(async () => {
    if (enabled) await Updates.reloadAsync();
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    // The launch check is done by expo-updates itself (checkAutomatically: ON_LOAD).
    lastCheck.current = Date.now();
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active' && Date.now() - lastCheck.current >= FOREGROUND_CHECK_INTERVAL_MS) {
        void check();
      }
    });
    return () => sub.remove();
  }, [enabled, check]);

  const status: AppUpdateStatus = !enabled
    ? 'off'
    : state.isUpdatePending
      ? 'ready'
      : state.isDownloading
        ? 'downloading'
        : state.isChecking
          ? 'checking'
          : state.checkError || state.downloadError
            ? 'error'
            : 'idle';

  return {
    status,
    ready: status === 'ready',
    current: {
      version: Constants.expoConfig?.version ?? null,
      channel: Updates.channel,
      updateId: Updates.updateId,
      createdAt: Updates.createdAt,
      embedded: Updates.isEmbeddedLaunch,
    },
    check,
    restart,
  };
}
