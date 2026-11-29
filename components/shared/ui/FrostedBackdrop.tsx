import { BlurView } from 'expo-blur';
import { useEffect, useState, type RefObject } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';

import { makeStyles, useTheme } from '@/theme';

type FrostedBackdropProps = {
  /** Android blurs only what sits inside this `BlurTargetView`; iOS and web blur the backdrop. */
  blurTarget?: RefObject<View | null>;
};

/**
 * A system blur tinted with the translucent sheet colour, filling its parent, in both themes.
 * Put it first inside a clear, clipped container. With Reduce Transparency on it is a solid
 * fill instead.
 */
export function FrostedBackdrop({ blurTarget }: FrostedBackdropProps) {
  const { frost } = useTheme();
  const styles = useStyles();
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    // react-native-web has no Reduce Transparency query.
    if (Platform.OS === 'web') return;
    void AccessibilityInfo.isReduceTransparencyEnabled().then(setSolid);
    const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setSolid);
    return () => sub.remove();
  }, []);

  if (solid) return <View style={[StyleSheet.absoluteFill, styles.solid]} />;

  return (
    <>
      <BlurView
        tint={frost.tint}
        intensity={frost.intensity}
        blurTarget={blurTarget}
        // Without a target Android has nothing to sample, so it keeps the plain tint.
        blurMethod={blurTarget ? 'dimezisBlurViewSdk31Plus' : 'none'}
        style={StyleSheet.absoluteFill}
      />
      <View style={[StyleSheet.absoluteFill, styles.tint]} />
    </>
  );
}

const useStyles = makeStyles((t) => ({
  tint: { backgroundColor: t.colors.sheet },
  solid: { backgroundColor: t.colors.surfaceSolid },
}));
