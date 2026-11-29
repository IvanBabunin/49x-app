import {
  AtkinsonHyperlegibleNext_400Regular,
  AtkinsonHyperlegibleNext_600SemiBold,
  AtkinsonHyperlegibleNext_700Bold,
  AtkinsonHyperlegibleNext_800ExtraBold,
} from '@expo-google-fonts/atkinson-hyperlegible-next';
import { useFonts, type FontSource } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Platform, View } from 'react-native';

import { EmptyState, groundStyle, Screen } from '@/components/shared/layout';
import { Button, UpdateBanner } from '@/components/shared/ui';
import { useRestoreSession } from '@/hooks/api/auth/useRestoreSession';
import { useAppUpdate } from '@/hooks/utils/useAppUpdate';
import { AppProviders } from '@/providers/AppProviders';
import { useAuthStore } from '@/store/auth';
import { makeStyles, useTheme } from '@/theme';

void SplashScreen.preventAutoHideAsync();

type DevMenuModule = typeof import('@/components/screens/dev/DevMenu');

// Dev tools stay out of store builds: with __DEV__ false Metro folds this branch away, and the
// require with it, before the bundle is built. A static import would ship them in every build.
const DevMenu: () => ReactNode = __DEV__
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require('@/components/screens/dev/DevMenu') as DevMenuModule).DevMenu
  : () => null;

// iOS and Android embed the fonts at build time (expo-font plugin in app.config.ts). Web loads
// them here under the family names in `fonts` (theme/tokens.ts), icons included.
const WEB_FONTS: Record<string, FontSource> =
  Platform.OS === 'web'
    ? {
        AtkinsonHyperlegibleNext_400Regular,
        AtkinsonHyperlegibleNext_600SemiBold,
        AtkinsonHyperlegibleNext_700Bold,
        AtkinsonHyperlegibleNext_800ExtraBold,
        MaterialDesignIcons: require('@react-native-vector-icons/material-design-icons/fonts/MaterialDesignIcons.ttf'),
      }
    : {};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(WEB_FONTS);

  // The splash stays up until fonts are ready; on a font error the app falls back to system fonts.
  if (!fontsLoaded && !fontError) return null;

  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}

function RootNavigator() {
  const { t } = useTranslation();
  const styles = useStyles();
  const theme = useTheme();
  const restore = useRestoreSession();
  const status = useAuthStore((s) => s.status);
  const update = useAppUpdate();
  const [restarting, setRestarting] = useState(false);

  useEffect(() => {
    if (status !== 'restoring') void SplashScreen.hideAsync();
  }, [status]);

  // Covered by the splash on launch; visible on a retry after the splash is gone.
  if (status === 'restoring') {
    return (
      <View style={[styles.fill, groundStyle(theme)]}>
        <Screen edges={['top', 'bottom']} contentStyle={styles.center}>
          <ActivityIndicator size="large" />
        </Screen>
      </View>
    );
  }

  // Offline or a server error while checking a stored session: keep the tokens, offer a retry.
  if (status === 'restoreFailed') {
    return (
      <View style={[styles.fill, groundStyle(theme)]}>
        <Screen edges={['top', 'bottom']}>
          <EmptyState
            title={t('errors.network')}
            action={
              <>
                <Button title={t('actions.retry')} onPress={() => void restore()} />
                <Button
                  title={t('actions.signOut')}
                  variant="ghost"
                  onPress={() => void useAuthStore.getState().signOut()}
                />
              </>
            }
          />
        </Screen>
      </View>
    );
  }

  const signedIn = status === 'signedIn';

  // Route protection lives here only. Screens never check auth.
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(main)" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
      {/* A downloaded OTA update; without Restart it applies on the next launch. */}
      <UpdateBanner
        visible={update.ready}
        restarting={restarting}
        onRestart={() => {
          setRestarting(true);
          void update.restart().finally(() => setRestarting(false));
        }}
      />
      {/* Metro runs only; never in TestFlight or store builds. */}
      {__DEV__ ? <DevMenu /> : null}
    </>
  );
}

const useStyles = makeStyles(() => ({
  // Outside the navigators nothing paints the ground, so these states paint it themselves.
  fill: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center' },
}));
