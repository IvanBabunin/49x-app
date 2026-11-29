import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationKeyframes } from 'react-native-reanimated';

import { contentMaxWidth, makeStyles, useTheme, type Theme } from '@/theme';

const DRIFT: CSSAnimationKeyframes = {
  to: { transform: [{ translateX: 40 }, { translateY: -30 }, { scale: 1.08 }] },
};
const DRIFT_MS = [26_000, 32_000] as const;
const FIELD_SIZE = 380;
const WEB_BLUR = 'blur(80px)';
const FIELD_OFFSET = `${-FIELD_SIZE / 3}px`;
// The same boxes as the web fields: a third past each side, 4% and 48% down a phone screen.
// Background-position percentages are of (screen - field), hence 7% and 87%.
const NATIVE_POSITION = `left ${FIELD_OFFSET} top 7%, right ${FIELD_OFFSET} top 87%`;
const NATIVE_SIZE = `${FIELD_SIZE}px ${FIELD_SIZE}px, ${FIELD_SIZE}px ${FIELD_SIZE}px`;

const alphaHex = (opacity: number) =>
  Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0');

/**
 * The ground every screen sits on, as the stack's `contentStyle`: the background colour plus,
 * on iOS, the two glow fields as still gradients. iOS needs them here because any view painted
 * above or before the list stops it collapsing the large title.
 */
export function groundStyle(t: Theme): ViewStyle {
  return Platform.OS === 'ios'
    ? { backgroundColor: t.colors.background, ...glowStyle(t) }
    : { backgroundColor: t.colors.background };
}

/**
 * The two glow fields as still gradients. Android paints them on `Screen`'s backdrop instead:
 * its native-stack content wrapper is not a React Native view and ignores background images.
 */
export function glowStyle(t: Theme): ViewStyle {
  const alpha = alphaHex(t.glow.opacity);
  const fields = t.glow.colors.map((color) => {
    const c = `${color}${alpha}`;
    return `radial-gradient(circle closest-side, ${c} 0%, ${c} 35%, transparent 100%)`;
  });
  return {
    experimental_backgroundImage: fields.join(', '),
    experimental_backgroundSize: NATIVE_SIZE,
    experimental_backgroundPosition: NATIVE_POSITION,
    experimental_backgroundRepeat: 'no-repeat',
  };
}

/**
 * Web only: the same two glow fields, blurred and drifting very slowly behind the phone column.
 * Static under Reduce Motion. Native draws them in `groundStyle`.
 */
export function GroundGlow() {
  const { glow } = useTheme();
  const styles = useStyles();
  const reduceMotion = useReducedMotion();
  if (Platform.OS !== 'web') return null;

  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, styles.sky, { opacity: glow.opacity }]}
    >
      <View style={styles.column}>
        {glow.colors.map((color, i) => (
          <Animated.View
            key={color}
            style={[
              styles.field,
              i === 0 ? styles.first : styles.second,
              { backgroundColor: color, filter: WEB_BLUR },
              !reduceMotion && {
                animationName: DRIFT,
                animationDuration: DRIFT_MS[i],
                animationIterationCount: 'infinite',
                animationDirection: i === 0 ? 'alternate' : 'alternate-reverse',
                animationTimingFunction: 'ease-in-out',
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles(() => ({
  sky: { overflow: 'hidden', alignItems: 'center' },
  // Anchored to the phone column, but free to bleed past it on wide screens.
  column: { flex: 1, width: '100%', maxWidth: contentMaxWidth },
  field: {
    position: 'absolute',
    width: FIELD_SIZE,
    height: FIELD_SIZE,
    borderRadius: FIELD_SIZE / 2,
  },
  first: { left: -FIELD_SIZE / 3, top: '4%' },
  second: { right: -FIELD_SIZE / 3, top: '48%' },
}));
