import { ActivityIndicator, Pressable, type PressableProps } from 'react-native';

import { makeStyles, useTheme, type Colors } from '@/theme';

import { Text } from './Text';

type ButtonProps = Omit<PressableProps, 'children'> & {
  title: string;
  /** `action` is the one amber "act now" control per screen: full width, thumb-zone height. */
  variant?: 'primary' | 'secondary' | 'ghost' | 'action';
  loading?: boolean;
};

const TEXT_COLOR: Record<NonNullable<ButtonProps['variant']>, keyof Colors> = {
  primary: 'onPrimary',
  secondary: 'text',
  ghost: 'text',
  action: 'onAction',
};

export function Button({
  title,
  variant = 'primary',
  loading = false,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const styles = useStyles();
  const theme = useTheme();
  const isDisabled = disabled || loading;
  const textColor = TEXT_COLOR[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={(state) => [
        styles.base,
        styles[variant],
        state.pressed && styles.pressed,
        disabled && styles.disabled,
        typeof style === 'function' ? style(state) : style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors[textColor]} />
      ) : (
        <Text
          variant={variant === 'action' ? 'actionLabel' : 'label'}
          color={textColor}
          maxFontSizeMultiplier={1.4}
          numberOfLines={1}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  base: {
    minHeight: t.tapTarget.min,
    paddingHorizontal: t.spacing.lg,
    borderRadius: t.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: t.colors.primary },
  secondary: { borderWidth: 1, borderColor: t.colors.border, backgroundColor: t.colors.surface },
  ghost: { backgroundColor: 'transparent' },
  action: {
    alignSelf: 'stretch',
    minHeight: t.tapTarget.action + t.spacing.sm,
    paddingVertical: t.spacing.md,
    backgroundColor: t.colors.action,
  },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.45 },
}));
