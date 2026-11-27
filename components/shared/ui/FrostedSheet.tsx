import type { RefObject } from 'react';
import { View, type ViewProps } from 'react-native';

import { makeStyles } from '@/theme';

import { FrostedBackdrop } from './FrostedBackdrop';

type FrostedSheetProps = ViewProps & {
  /** What the night blur shows on Android; see `FrostedBackdrop`. */
  blurTarget?: RefObject<View | null>;
};

/**
 * The bottom sheet under the thumb. By day an opaque card; at night frosted glass, so the
 * content stays visible as it scrolls underneath.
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
    // At night the blur and its tint are children, so the sheet itself stays clear and clips them.
    backgroundColor: t.ambient ? 'transparent' : t.colors.sheet,
    overflow: t.ambient ? 'hidden' : 'visible',
    boxShadow: t.shadows.sheet,
  },
}));
