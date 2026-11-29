import { Stack } from 'expo-router';

import { groundStyle } from '@/components/shared/layout';
import { useTheme } from '@/theme';

export default function AuthLayout() {
  const theme = useTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: groundStyle(theme) }} />;
}
