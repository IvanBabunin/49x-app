import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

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
  const reduceMotion = useReducedMotion();
  const isDisabled = disabled || loading;
  // Label and spinner cross-fade in place; the label keeps its space, so the button never
  // changes size.
  const fade = (visible: boolean) => ({
    opacity: visible ? 1 : 0,
    transitionProperty: 'opacity' as const,
    transitionDuration: reduceMotion ? 0 : FADE_MS,
  });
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
      <Animated.View style={fade(!loading)}>
        <Text
          variant={variant === 'action' ? 'actionLabel' : 'subtitle'}
          color={textColor}
          numberOfLines={1}
        >
          {title}
        </Text>
      </Animated.View>
      <Animated.View style={[styles.spinner, fade(loading)]} pointerEvents="none">
        {loading ? <ActivityIndicator color={theme.colors[textColor]} /> : null}
      </Animated.View>
    </Pressable>
  );
}

const FADE_MS = 150;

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
  spinner: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.45 },
}));
