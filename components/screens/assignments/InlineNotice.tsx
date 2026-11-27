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
  /** Amber: something the driver should act on. Otherwise a quiet status line. */
  urgent?: boolean;
  actionLabel?: string;
  onPress?: () => void;
};

/** One line under the header: no signal, or a dispatcher change that just arrived. */
export function InlineNotice({
  icon,
  message,
  urgent = false,
  actionLabel,
  onPress,
}: InlineNoticeProps) {
  const styles = useStyles();
  const theme = useTheme();
  const color = urgent ? theme.colors.onAction : theme.colors.textMuted;
  const content = (
    <>
      <MaterialDesignIcons name={icon} size={theme.typography.label.lineHeight} color={color} />
      <Text
        variant="label"
        color={urgent ? 'onAction' : 'textMuted'}
        style={styles.message}
        numberOfLines={2}
      >
        {message}
      </Text>
      {actionLabel ? (
        <Text variant="label" color={urgent ? 'onAction' : 'text'} style={styles.action}>
          {actionLabel}
        </Text>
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
    paddingHorizontal: t.spacing.lg,
    paddingVertical: t.spacing.sm,
    backgroundColor: t.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: t.colors.border,
  },
  urgent: { backgroundColor: t.colors.action, borderBottomColor: t.colors.action },
  message: { flex: 1 },
  action: { textDecorationLine: 'underline' },
  pressed: { opacity: 0.8 },
}));
