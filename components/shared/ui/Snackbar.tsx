import { Pressable } from 'react-native';
import Animated, { FadeInDown, FadeOutDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { makeStyles, spacing } from '@/theme';

import { Text } from './Text';

type SnackbarProps = {
  visible: boolean;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Extra lift above the bottom, e.g. the height of a bottom action bar it must not cover. */
  offset?: number;
};

/** Floats above the bottom safe area; the parent owns visibility and timing. */
export function Snackbar({ visible, message, actionLabel, onAction, offset = 0 }: SnackbarProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  if (!visible) return null;

  return (
    <Animated.View
      entering={reduceMotion ? undefined : FadeInDown.duration(MOTION_MS)}
      exiting={reduceMotion ? undefined : FadeOutDown.duration(MOTION_MS)}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.root, { bottom: insets.bottom + spacing.lg + offset }]}
    >
      <Text color="onInverse" style={styles.message}>
        {message}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          hitSlop={spacing.sm}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <Text variant="subtitle" color="onInverse" style={styles.actionText}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

const MOTION_MS = 200;

const useStyles = makeStyles((t) => ({
  root: {
    position: 'absolute',
    left: t.spacing.lg,
    right: t.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingVertical: t.spacing.sm,
    paddingLeft: t.spacing.lg,
    paddingRight: t.spacing.sm,
    minHeight: t.tapTarget.action + t.spacing.sm,
    borderRadius: t.radius.lg,
    borderCurve: 'continuous',
    backgroundColor: t.colors.inverse,
    boxShadow: t.shadows.card,
  },
  message: { flex: 1 },
  action: {
    minHeight: t.tapTarget.min,
    minWidth: t.tapTarget.min,
    paddingHorizontal: t.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.sm,
  },
  actionText: { textDecorationLine: 'underline' },
  pressed: { opacity: 0.7 },
}));
