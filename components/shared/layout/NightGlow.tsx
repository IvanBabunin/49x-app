import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationKeyframes } from 'react-native-reanimated';

import { contentMaxWidth, makeStyles, useTheme } from '@/theme';

const DRIFT: CSSAnimationKeyframes = {
  to: { transform: [{ translateX: 40 }, { translateY: -30 }, { scale: 1.08 }] },
};
const DRIFT_MS = [26_000, 32_000] as const;
const FIELD_SIZE = 380;
const WEB_BLUR = 'blur(80px)';

/** A colour field with a soft edge: blurred on web, a radial fade to transparent on native. */
function field(color: string): ViewStyle {
  return Platform.select<ViewStyle>({
    web: { backgroundColor: color, filter: WEB_BLUR },
    default: {
      experimental_backgroundImage: `radial-gradient(circle closest-side, ${color} 0%, ${color} 35%, transparent 100%)`,
    },
  });
}

/**
 * The night ground: two soft colour fields drifting very slowly behind the content, so the
 * translucent cards and frosted sheets have something to show. Static under Reduce Motion.
 */
export function NightGlow() {
  const { ambient } = useTheme();
  const styles = useStyles();
  const reduceMotion = useReducedMotion();
  if (!ambient) return null;

  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, styles.sky, { opacity: ambient.glowOpacity }]}
    >
      <View style={styles.column}>
        {ambient.glow.map((color, i) => (
          <Animated.View
            key={color}
            style={[
              styles.field,
              i === 0 ? styles.first : styles.second,
              field(color),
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
