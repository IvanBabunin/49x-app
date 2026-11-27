import { ActivityIndicator, Pressable, type PressableProps } from 'react-native';

import { makeStyles, useTheme, type Colors } from '@/theme';

import { Text } from './Text';

type ButtonProps = Omit<PressableProps, 'children'> & {
  title: string;
  /** `action` is the one green status control per screen: full width, thumb-zone height. */
  variant?: 'primary' | 'secondary' | 'ghost' | 'action';
  loading?: boolean;
};

const TEXT_COLOR: Record<NonNullable<ButtonProps['variant']>, keyof Colors> = {
  primary: 'onPrimary',
  secondary: 'text',
  ghost: 'text',
  action: 'onPrimary',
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
          variant={variant === 'action' ? 'actionLabel' : 'subtitle'}
          color={textColor}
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
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: t.colors.primary },
  secondary: {
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  ghost: { backgroundColor: 'transparent' },
  action: {
    alignSelf: 'stretch',
    minHeight: t.tapTarget.action + t.spacing.xs,
    paddingVertical: t.spacing.md,
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.primary,
  },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.45 },
}));
