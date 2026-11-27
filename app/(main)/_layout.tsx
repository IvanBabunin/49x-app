import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

// An app with levels: one Stack drives every screen.
// Add a _layout only where navigation behaviour changes (e.g. top tabs on a screen).
export default function MainLayout() {
  const { t } = useTranslation(['common', 'profile']);
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: t('home.title') }} />
      <Stack.Screen name="details/[id]" options={{ title: t('details.title') }} />
      <Stack.Screen name="profile/index" options={{ title: t('profile:title') }} />
      <Stack.Screen name="profile/settings" options={{ title: t('profile:settings') }} />
    </Stack>
  );
}
