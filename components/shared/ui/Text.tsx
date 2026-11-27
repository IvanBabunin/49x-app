import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { fontScaleCap, useTheme, type Colors, type Theme } from '@/theme';

type TextProps = RNTextProps & {
  variant?: keyof Theme['typography'];
  color?: keyof Colors;
  align?: 'left' | 'center' | 'right';
};

export function Text({
  variant = 'body',
  color = 'text',
  align,
  style,
  maxFontSizeMultiplier = fontScaleCap[variant],
  ...props
}: TextProps) {
  const theme = useTheme();
  return (
    <RNText
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[theme.typography[variant], { color: theme.colors[color], textAlign: align }, style]}
      {...props}
    />
  );
}
