import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';

import { authApi } from '@/api/auth';
import { isApiError, type ApiError } from '@/helpers/api/errors';
import { queryKeys } from '@/helpers/api/query-keys';
import { logger } from '@/helpers/logger';
import { tokenStorage } from '@/helpers/storage';
import { cachedUser, useAuthStore } from '@/store/auth';

// Worth retrying with the same tokens; anything else means the stored session is unusable.
const isTransient = (error: ApiError) =>
  error.isNetwork || error.status === 429 || error.status >= 500;

/**
 * On startup: if a token exists, validate it via /auth/me (which refreshes transparently).
 * With a profile from the last session the app opens at once and the check runs behind it;
 * offline it keeps that profile. Without one, offline, throttled or server errors keep the
 * tokens for a retry (`restoreFailed`). Anything else signs out.
 * Returns `restore`, for the Retry button of the failed state.
 */
export function useRestoreSession() {
  const queryClient = useQueryClient();

  const restore = useCallback(
    async (isCancelled: () => boolean = () => false) => {
      const { signIn, signOut, setStatus, setUser } = useAuthStore.getState();
      setStatus('restoring');
      if (!(await tokenStorage.get())) return signOut();
      const cached = cachedUser();
      if (cached) signIn(cached);
      try {
        const user = await authApi.me();
        if (isCancelled()) return;
        queryClient.setQueryData(queryKeys.auth.me(), user);
        if (cached) setUser(user);
        else signIn(user);
      } catch (error) {
        if (isCancelled()) return;
        if (isApiError(error) && isTransient(error)) {
          logger.warn('Session restore failed', error.code);
          // Already in the app with the last profile: stay; queries retry on their own.
          return cached ? undefined : setStatus('restoreFailed');
        }
        await signOut();
        if (cached) queryClient.clear();
      }
    },
    [queryClient],
  );

  useEffect(() => {
    let cancelled = false;
    void restore(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [restore]);

  return restore;
}
