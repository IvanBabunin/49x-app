import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { makeStyles } from '@/theme';

type SettingsItemProps = {
  title: string;
  hint?: string;
  value?: string;
  /** Rendered on the right instead of `value`, e.g. a switch. */
  accessory?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
};

export function SettingsItem({
  title,
  hint,
  value,
  accessory,
  onPress,
  disabled,
}: SettingsItemProps) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityHint={hint}
      onPress={onPress}
      disabled={disabled || !onPress}
      style={({ pressed }) => [styles.root, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <View style={styles.text}>
        <Text variant="label">{title}</Text>
        {hint ? (
          <Text variant="caption" color="textMuted">
            {hint}
          </Text>
        ) : null}
      </View>
      {accessory ?? (value ? <Text color="textMuted">{value}</Text> : null)}
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    minHeight: t.tapTarget.action,
    paddingVertical: t.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: t.colors.border,
  },
  text: { flex: 1, gap: t.spacing.xs },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
}));
