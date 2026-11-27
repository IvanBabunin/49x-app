import { focusManager, QueryClient } from '@tanstack/react-query';
import { AppState, Platform } from 'react-native';

import { isApiError } from '@/helpers/api/errors';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Do not retry 4xx: retrying will not fix a bad request.
      retry: (failureCount, error) =>
        !(isApiError(error) && error.isClientError) && failureCount < 2,
    },
  },
});

/** Refetch when the app returns from the background. Returns an unsubscribe function. */
export function subscribeAppFocus() {
  const sub = AppState.addEventListener('change', (status) => {
    if (Platform.OS !== 'web') focusManager.setFocused(status === 'active');
  });
  return () => sub.remove();
}
