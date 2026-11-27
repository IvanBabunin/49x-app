import {
  AtkinsonHyperlegibleNext_400Regular,
  AtkinsonHyperlegibleNext_600SemiBold,
  AtkinsonHyperlegibleNext_700Bold,
} from '@expo-google-fonts/atkinson-hyperlegible-next';
import {
  SofiaSansExtraCondensed_700Bold,
  SofiaSansExtraCondensed_800ExtraBold,
} from '@expo-google-fonts/sofia-sans-extra-condensed';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator } from 'react-native';

import { DevMenu } from '@/components/screens/dev/DevMenu';
import { EmptyState, Screen } from '@/components/shared/layout';
import { Button, UpdateBanner } from '@/components/shared/ui';
import { useRestoreSession } from '@/hooks/api/auth/useRestoreSession';
import { useAppUpdate } from '@/hooks/utils/useAppUpdate';
import { AppProviders } from '@/providers/AppProviders';
import { useAuthStore } from '@/store/auth';
import { makeStyles } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Keys are the family names in `fonts` (theme/tokens.ts). The icon font is loaded here so
  // icons render on web before first paint.
  const [fontsLoaded, fontError] = useFonts({
    SofiaSansExtraCondensed_700Bold,
    SofiaSansExtraCondensed_800ExtraBold,
    AtkinsonHyperlegibleNext_400Regular,
    AtkinsonHyperlegibleNext_600SemiBold,
    AtkinsonHyperlegibleNext_700Bold,
    MaterialDesignIcons: require('@react-native-vector-icons/material-design-icons/fonts/MaterialDesignIcons.ttf'),
  });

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
      <Screen edges={['top', 'bottom']} contentStyle={styles.center}>
        <ActivityIndicator size="large" />
      </Screen>
    );
  }

  // Offline or a server error while checking a stored session: keep the tokens, offer a retry.
  if (status === 'restoreFailed') {
    return (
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
  center: { justifyContent: 'center', alignItems: 'center' },
}));
