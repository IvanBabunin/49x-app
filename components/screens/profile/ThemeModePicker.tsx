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
            <Text
              variant={selected ? 'subtitle' : 'label'}
              color={selected ? 'primary' : 'textMuted'}
            >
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
    padding: t.spacing.xs,
    gap: t.spacing.xs,
    borderRadius: t.radius.md,
    borderCurve: 'continuous',
    backgroundColor: t.colors.surfaceMuted,
  },
  option: {
    flex: 1,
    minHeight: t.tapTarget.min - t.spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.sm,
    borderCurve: 'continuous',
  },
  selected: { backgroundColor: t.colors.surface, boxShadow: t.shadows.card },
}));
