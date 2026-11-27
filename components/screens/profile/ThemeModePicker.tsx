import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { useSettingsStore, type ThemeMode } from '@/store/settings';
import { makeStyles } from '@/theme';

const MODES: readonly ThemeMode[] = ['system', 'light', 'dark'];

/** Day for sunlight, Night for 5 am starts; Auto follows the phone. */
export function ThemeModePicker() {
  const { t } = useTranslation('profile');
  const styles = useStyles();
  const mode = useSettingsStore((s) => s.themeMode);
  const setMode = useSettingsStore((s) => s.setThemeMode);

  return (
    <View style={styles.root} accessibilityRole="radiogroup" accessibilityLabel={t('appearance')}>
      {MODES.map((option) => {
        const selected = option === mode;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => setMode(option)}
            style={[styles.option, selected && styles.selected]}
          >
            <Text variant="label" color={selected ? 'onPrimary' : 'text'}>
              {t(`theme.${option}`)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: t.colors.border,
    borderRadius: t.radius.md,
    overflow: 'hidden',
  },
  option: {
    flex: 1,
    minHeight: t.tapTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: t.colors.primary },
}));
