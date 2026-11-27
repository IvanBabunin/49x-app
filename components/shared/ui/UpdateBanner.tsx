import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { makeStyles, spacing } from '@/theme';

import { Button } from './Button';
import { Text } from './Text';

type UpdateBannerProps = {
  visible: boolean;
  restarting: boolean;
  onRestart: () => void;
};

// Clears a bottom tab bar (about 64pt); with stack navigation it simply floats a bit higher.
const TAB_BAR_CLEARANCE = spacing.xxl * 2;

/** "A new version is ready" with Restart; without a tap it applies on the next launch. */
export function UpdateBanner({ visible, restarting, onRestart }: UpdateBannerProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  if (!visible) return null;

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.root, { bottom: insets.bottom + TAB_BAR_CLEARANCE }]}
    >
      <Text color="onInverse" style={styles.text}>
        {t('update.ready')}
      </Text>
      <Button title={t('update.restart')} loading={restarting} onPress={onRestart} />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    position: 'absolute',
    left: t.spacing.lg,
    right: t.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    padding: t.spacing.md,
    borderRadius: t.radius.lg,
    borderCurve: 'continuous',
    backgroundColor: t.colors.inverse,
    boxShadow: t.shadows.card,
  },
  text: { flex: 1 },
}));
