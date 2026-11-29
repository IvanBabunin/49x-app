import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { DemoControls } from '@/components/screens/profile/DemoControls';
import { ProfileHeader } from '@/components/screens/profile/ProfileHeader';
import { SettingsItem } from '@/components/screens/profile/SettingsItem';
import { SignOutRow } from '@/components/screens/profile/SignOutRow';
import { ThemeModePicker } from '@/components/screens/profile/ThemeModePicker';
import { Screen } from '@/components/shared/layout';
import { Snackbar, Text } from '@/components/shared/ui';
import { useLogout } from '@/hooks/api/auth/useLogout';
import { useAppUpdate } from '@/hooks/utils/useAppUpdate';
import { useAuthStore } from '@/store/auth';
import { makeStyles } from '@/theme';

const SNACKBAR_MS = 4000;

export default function ProfileScreen() {
  const { t } = useTranslation('profile');
  const styles = useStyles();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const update = useAppUpdate();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), SNACKBAR_MS);
    return () => clearTimeout(timer);
  }, [message]);

  // "1.0.0 · preview · 1a2b3c4": which build and OTA update is running. Tap checks.
  const version = [
    update.current.version,
    update.current.channel,
    update.current.embedded ? t('version.embedded') : update.current.updateId?.slice(0, 7),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      <Screen scroll contentStyle={styles.content}>
        {/* The driver's name is the screen title: a large title that collapses on scroll. */}
        <Stack.Screen
          options={{ title: user?.name ?? t('title'), headerLargeTitleEnabled: true }}
        />
        {user ? <ProfileHeader user={user} /> : null}
        <View style={styles.section}>
          <Text variant="small" color="textMuted" accessibilityRole="header" style={styles.inset}>
            {t('appearance')}
          </Text>
          <ThemeModePicker />
        </View>
        <View style={styles.card}>
          <SettingsItem
            title={t('version.title')}
            value={version}
            onPress={() => void update.check()}
          />
        </View>
        <SignOutRow
          title={t('logout')}
          loading={logout.isPending}
          onPress={() => logout.mutate()}
        />
        <DemoControls onResult={setMessage} />
      </Screen>
      <Snackbar visible={message !== null} message={message ?? ''} />
    </>
  );
}

const useStyles = makeStyles((t) => ({
  content: { gap: t.spacing.xl, paddingBottom: t.spacing.xxl },
  section: { gap: t.spacing.sm },
  inset: { paddingHorizontal: t.spacing.lg },
  card: {
    borderRadius: t.radius.lg,
    borderCurve: 'continuous',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadows.card,
    borderWidth: t.hairline.width,
    borderColor: t.hairline.color,
    overflow: 'hidden',
  },
}));
