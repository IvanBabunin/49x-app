import { SegmentedControl } from '@expo/ui/community/segmented-control';
import { useTranslation } from 'react-i18next';

import { useSettingsStore, type ThemeMode } from '@/store/settings';
import { useTheme } from '@/theme';

const MODES: readonly ThemeMode[] = ['system', 'light', 'dark'];

/** Day for sunlight, Night for 5 am starts; Auto follows the phone. */
export function ThemeModePicker() {
  const { t } = useTranslation('profile');
  const theme = useTheme();
  const mode = useSettingsStore((s) => s.themeMode);
  const setMode = useSettingsStore((s) => s.setThemeMode);

  return (
    <SegmentedControl
      values={MODES.map((option) => t(`theme.${option}`))}
      selectedIndex={MODES.indexOf(mode)}
      onChange={(e) => setMode(MODES[e.nativeEvent.selectedSegmentIndex])}
      // The native control follows the system scheme unless told otherwise.
      appearance={theme.dark ? 'dark' : 'light'}
      tintColor={theme.colors.primary}
    />
  );
}
