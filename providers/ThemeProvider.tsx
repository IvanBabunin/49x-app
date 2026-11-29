import { StatusBar } from 'expo-status-bar';
import { useEffect, type ReactNode } from 'react';
import { Appearance, Platform, useColorScheme } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from 'expo-router/react-navigation';

import { useSettingsStore } from '@/store/settings';
import { darkTheme, lightTheme, ThemeContext } from '@/theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const mode = useSettingsStore((s) => s.themeMode);
  const isDark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const theme = isDark ? darkTheme : lightTheme;

  // Native materials (header glass and blur, alerts, pickers) follow UIKit's appearance, so a
  // forced app theme is passed down. react-native-web has no setColorScheme.
  useEffect(() => {
    if (Platform.OS !== 'web') Appearance.setColorScheme(mode === 'system' ? 'unspecified' : mode);
  }, [mode]);

  // The navigation theme (headers, tab bar) takes its colors from our tokens.
  const base = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.background,
      text: theme.colors.text,
      border: theme.colors.border,
    },
  };

  return (
    <ThemeContext.Provider value={theme}>
      <NavigationThemeProvider value={navigationTheme}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        {children}
      </NavigationThemeProvider>
    </ThemeContext.Provider>
  );
}
