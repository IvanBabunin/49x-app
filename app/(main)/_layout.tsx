import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { Stack } from 'expo-router';
import { Platform } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ProfileButton } from '@/components/screens/assignments/ProfileButton';
import { groundStyle, WebHeader } from '@/components/shared/layout';
import { useTheme } from '@/theme';

// An app with levels: one Stack drives every screen.
// Add a _layout only where navigation behaviour changes (e.g. top tabs on a screen).
export default function MainLayout() {
  const { t } = useTranslation(['assignments', 'profile']);
  const theme = useTheme();
  return (
    <Stack
      screenOptions={{
        // iOS draws the header material itself: Liquid Glass scroll-edge effect on iOS 26+,
        // a system blur below it. Android has no automatic content inset, so it stays solid.
        ...(Platform.OS === 'ios'
          ? {
              headerTransparent: true,
              headerBlurEffect: isLiquidGlassAvailable()
                ? undefined
                : theme.dark
                  ? 'systemChromeMaterialDark'
                  : 'systemChromeMaterialLight',
            }
          : {
              headerStyle: { backgroundColor: theme.colors.background },
              headerLargeStyle: { backgroundColor: theme.colors.background },
            }),
        headerTintColor: theme.colors.primary,
        headerTitleStyle: {
          fontFamily: theme.typography.subtitle.fontFamily,
          fontSize: theme.typography.subtitle.fontSize,
          color: theme.colors.text,
        },
        headerLargeTitleStyle: {
          fontFamily: theme.typography.largeTitle.fontFamily,
          color: theme.colors.text,
        },
        headerLargeTitleShadowVisible: false,
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: groundStyle(theme),
        // A full-width browser header would leave the title and actions far from the
        // phone-width column the screens use.
        ...(Platform.OS === 'web' && {
          header: ({ options, back, navigation }) => (
            <WebHeader
              title={typeof options.title === 'string' ? options.title : ''}
              onBack={back ? navigation.goBack : undefined}
              large={options.headerLargeTitleEnabled}
              right={options.headerRight?.({ canGoBack: !!back, tintColor: theme.colors.text })}
            />
          ),
        }),
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: t('title'),
          // iOS large title, collapsing on scroll; the web header mirrors it.
          headerLargeTitleEnabled: true,
          headerRight: () => <ProfileButton />,
        }}
      />
      <Stack.Screen name="assignments/[id]" options={{ title: '' }} />
      <Stack.Screen name="profile/index" options={{ title: t('profile:title') }} />
    </Stack>
  );
}
