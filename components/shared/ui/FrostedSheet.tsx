import type { RefObject } from 'react';
import { View, type ViewProps } from 'react-native';

import { makeStyles } from '@/theme';

import { FrostedBackdrop } from './FrostedBackdrop';

type FrostedSheetProps = ViewProps & {
  /** What the blur shows on Android; see `FrostedBackdrop`. */
  blurTarget?: RefObject<View | null>;
};

/**
 * The bottom sheet under the thumb: frosted glass in both themes, so the content stays
 * visible as it scrolls underneath.
 */
export function FrostedSheet({ blurTarget, style, children, ...props }: FrostedSheetProps) {
  const styles = useStyles();

  return (
    <View style={[styles.root, style]} {...props}>
      <FrostedBackdrop blurTarget={blurTarget} />
      {children}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    borderTopLeftRadius: t.radius.xl,
    borderTopRightRadius: t.radius.xl,
    borderCurve: 'continuous',
    borderTopWidth: t.hairline.width,
    borderColor: t.hairline.color,
    // The blur and its tint are children, so the sheet itself stays clear and clips them.
    overflow: 'hidden',
    boxShadow: t.shadows.sheet,
  },
}));
