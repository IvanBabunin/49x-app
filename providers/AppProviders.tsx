import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { setUnauthorizedHandler } from '@/helpers/api/client';
import { installMockServer } from '@/helpers/api/mock/adapter';
import { queryClient, subscribeAppFocus } from '@/helpers/query-client';
import { persistOptions } from '@/helpers/query-persist';
import { i18n } from '@/i18n';
import { useAuthStore } from '@/store/auth';

import { ThemeProvider } from './ThemeProvider';

// Before any request (session restore runs on first render): there is no real backend.
installMockServer();

setUnauthorizedHandler(() => {
  void useAuthStore.getState().signOut();
  queryClient.clear();
});

export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => subscribeAppFocus(), []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
          <I18nextProvider i18n={i18n}>
            <ThemeProvider>
              <StatusBar style="auto" />
              {children}
            </ThemeProvider>
          </I18nextProvider>
        </PersistQueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
