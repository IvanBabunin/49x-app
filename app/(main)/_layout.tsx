import { Stack } from 'expo-router';
import { Platform } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ProfileButton } from '@/components/screens/assignments/ProfileButton';
import { WebHeader } from '@/components/shared/layout';
import { useTheme } from '@/theme';

// An app with levels: one Stack drives every screen.
// Add a _layout only where navigation behaviour changes (e.g. top tabs on a screen).
export default function MainLayout() {
  const { t } = useTranslation(['assignments', 'profile']);
  const theme = useTheme();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.text,
        headerTitleStyle: {
          fontFamily: theme.typography.actionLabel.fontFamily,
          fontSize: theme.typography.actionLabel.fontSize,
        },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: theme.colors.background },
        // A full-width browser header would leave the title and actions far from the
        // phone-width column the screens use.
        ...(Platform.OS === 'web' && {
          header: ({ options, back, navigation }) => (
            <WebHeader
              title={typeof options.title === 'string' ? options.title : ''}
              onBack={back ? navigation.goBack : undefined}
              right={options.headerRight?.({ canGoBack: !!back, tintColor: theme.colors.text })}
            />
          ),
        }),
      }}
    >
      <Stack.Screen
        name="index"
        options={{ title: t('title'), headerRight: () => <ProfileButton /> }}
      />
      <Stack.Screen name="assignments/[id]" options={{ title: '' }} />
      <Stack.Screen name="profile/index" options={{ title: t('profile:title') }} />
    </Stack>
  );
}
