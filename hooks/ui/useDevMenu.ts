import { onlineManager, useQueryClient } from '@tanstack/react-query';
import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

import { env } from '@/config/env';
import { requestLog } from '@/helpers/api/request-log';
import { tokenStorage } from '@/helpers/storage';
import { useLogout } from '@/hooks/api/auth/useLogout';
import { useAuthStore } from '@/store/auth';

const TOKEN_PREVIEW_LENGTH = 12;
/** Not a JWT: the API answers 401 and the client must refresh. */
const EXPIRED_TOKEN = 'expired-by-dev-menu';

const preview = (token: string | null) =>
  token ? `${token.slice(0, TOKEN_PREVIEW_LENGTH)}…` : null;

/**
 * Data and actions for the dev menu. Rendered only under `__DEV__`, so tokens never reach a
 * TestFlight or store build. Token values are read on demand and never logged.
 * Add project flow state (drafts, pending actions) as rows and a reset action here.
 */
export function useDevMenu(open: boolean) {
  const queryClient = useQueryClient();
  const logout = useLogout();
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const [online, setOnline] = useState(onlineManager.isOnline());
  const [tokens, setTokens] = useState<{ access: string | null; refresh: string | null }>({
    access: null,
    refresh: null,
  });
  const [tokensVersion, setTokensVersion] = useState(0);
  const requests = useSyncExternalStore(requestLog.subscribe, requestLog.get);

  useEffect(() => onlineManager.subscribe(setOnline), []);

  useEffect(() => {
    if (!open) return;
    void Promise.all([tokenStorage.get(), tokenStorage.getRefresh()]).then(([access, refresh]) =>
      setTokens({ access, refresh }),
    );
  }, [open, status, tokensVersion]);

  const copy = useCallback(
    (which: 'access' | 'refresh') => {
      const value = tokens[which];
      if (value) void Clipboard.setStringAsync(value);
    },
    [tokens],
  );

  // Keeps the refresh token, so the next request gets a 401 and the client refreshes.
  const expireAccessToken = useCallback(async () => {
    const refreshToken = await tokenStorage.getRefresh();
    if (!refreshToken) return;
    await tokenStorage.set({ accessToken: EXPIRED_TOKEN, refreshToken });
    setTokensVersion((v) => v + 1);
    await queryClient.invalidateQueries();
    setTokensVersion((v) => v + 1);
  }, [queryClient]);

  return {
    session: { status, userId: user ? String(user.id) : null, email: user?.email ?? null },
    tokens: { access: preview(tokens.access), refresh: preview(tokens.refresh) },
    copyToken: copy,
    expireAccessToken,
    signOut: () => logout.mutate(),
    signingOut: logout.isPending,
    clearCache: () => queryClient.clear(),
    online,
    setOnline: (value: boolean) => onlineManager.setOnline(value),
    requests,
    clearRequests: requestLog.clear,
    // OTA never runs from Metro; these show what the binary was built with.
    updates: {
      channel: Updates.channel,
      runtimeVersion: Updates.runtimeVersion,
      updateId: Updates.updateId,
      embedded: Updates.isEmbeddedLaunch,
    },
    build: {
      variant: (Constants.expoConfig?.extra?.appVariant as string | undefined) ?? null,
      version: Constants.expoConfig?.version ?? null,
      apiUrl: env.apiUrl,
    },
  };
}
