import {
  MaterialDesignIcons,
  type MaterialDesignIconsIconName,
} from '@react-native-vector-icons/material-design-icons';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { makeStyles, useTheme } from '@/theme';

type InlineNoticeProps = {
  icon: MaterialDesignIconsIconName;
  message: string;
  /** Soft red: something the driver should act on. Otherwise a quiet status line. */
  urgent?: boolean;
  actionLabel?: string;
  onPress?: () => void;
};

/** One line under the title: no signal, or a dispatcher change that just arrived. */
export function InlineNotice({
  icon,
  message,
  urgent = false,
  actionLabel,
  onPress,
}: InlineNoticeProps) {
  const styles = useStyles();
  const theme = useTheme();
  const color = urgent ? 'notice' : 'textMuted';
  const content = (
    <>
      <MaterialDesignIcons
        name={icon}
        size={theme.typography.label.lineHeight}
        color={theme.colors[color]}
      />
      <Text variant="label" color={color} style={styles.message} numberOfLines={2}>
        {message}
      </Text>
      {actionLabel ? (
        <View style={styles.action}>
          <Text variant="label" color={color}>
            {actionLabel}
          </Text>
          <MaterialDesignIcons
            name="chevron-right"
            size={theme.typography.label.lineHeight}
            color={theme.colors[color]}
          />
        </View>
      ) : null}
    </>
  );

  if (!onPress) {
    return (
      <View accessibilityRole="alert" style={[styles.root, urgent && styles.urgent]}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.root, urgent && styles.urgent, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
    minHeight: t.tapTarget.min,
    marginHorizontal: t.spacing.lg,
    marginTop: t.spacing.sm,
    paddingHorizontal: t.spacing.md + t.spacing.xs,
    paddingVertical: t.spacing.md,
    borderRadius: t.radius.md,
    borderCurve: 'continuous',
    backgroundColor: t.colors.surfaceMuted,
  },
  urgent: { backgroundColor: t.colors.noticeSurface },
  message: { flex: 1 },
  action: { flexDirection: 'row', alignItems: 'center' },
  pressed: { opacity: 0.75 },
}));
