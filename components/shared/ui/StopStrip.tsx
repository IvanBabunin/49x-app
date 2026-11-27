import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationKeyframes } from 'react-native-reanimated';

import { makeStyles, spacing, stopStrip } from '@/theme';
import type { AssignmentStatus, ItineraryStop } from '@/types/models/assignment';

import { stopProgress, type StopState } from './stop-progress';
import { Text } from './Text';

type StopStripProps = {
  stops: readonly ItineraryStop[];
  status: AssignmentStatus;
  /** Decides which stops are behind the bus while in progress. */
  now: Date;
};

/** Narrower than this, a stop name is not worth showing; the strip keeps first and last. */
const MIN_LABEL_WIDTH = spacing.xxl * 2 + spacing.md;

const PULSE: CSSAnimationKeyframes = {
  from: { transform: [{ scale: 1 }], opacity: 0.6 },
  to: { transform: [{ scale: 2.4 }], opacity: 0 },
};
const PULSE_MS = 1800;

/** Always first and last; middle stops evenly spread as the width allows. */
function visibleLabels(count: number, width: number) {
  const last = count - 1;
  if (count <= 1) return [0];
  const fit = width ? Math.max(2, Math.floor(width / MIN_LABEL_WIDTH)) : 2;
  if (fit >= count) return Array.from({ length: count }, (_, i) => i);
  const picks = new Set([0, last]);
  for (let j = 1; j < fit - 1; j++) picks.add(Math.round((j * last) / (fit - 1)));
  return [...picks].sort((a, b) => a - b);
}

/**
 * The signature move: the job's stops as the line diagram above bus doors. The line fills
 * green as the driver reports progress; cancelled strikes the whole strip in red.
 */
export function StopStrip({ stops, status, now }: StopStripProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const reduceMotion = useReducedMotion();
  const [width, setWidth] = useState(0);
  const { states, filledTo } = stopProgress(stops, status, now);
  const last = stops.length - 1;
  const cancelled = status === 'cancelled';
  const fraction = (i: number) => (last > 0 ? i / last : 0);

  const target = stops[states.indexOf('current')] ?? stops[Math.max(filledTo, 0)];
  const progress = t(`strip.progress.${status}`, { stop: target?.stop ?? '' });
  const label = t('strip.a11y', {
    first: stops[0]?.stop ?? '',
    last: stops[last]?.stop ?? '',
    total: stops.length,
    progress,
  });

  const dotStyle: Record<StopState, object | null> = {
    upcoming: null,
    current: styles.dotCurrent,
    reached: styles.dotReached,
    cancelled: styles.dotCancelled,
  };

  // Each name owns the span between the midpoints to its shown neighbours, so none overlap.
  const shown = visibleLabels(stops.length, width);
  const x = (i: number) => stopStrip.dot / 2 + fraction(i) * (width - stopStrip.dot);
  const span = (k: number) => {
    const at = (j: number) => x(shown[j] ?? 0);
    const from = k === 0 ? 0 : (at(k - 1) + at(k)) / 2;
    const to = k === shown.length - 1 ? width : (at(k) + at(k + 1)) / 2;
    return { left: from, width: to - from - spacing.xs };
  };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}
    >
      <View style={styles.rail}>
        <View style={[styles.line, cancelled && styles.lineCancelled]} />
        {filledTo > 0 ? (
          <View
            testID="stop-strip-fill"
            style={[styles.fill, { width: `${fraction(filledTo) * 100}%` }]}
          />
        ) : null}
        {stops.map((stop, i) => {
          const state = states[i] ?? 'upcoming';
          return (
            <View
              key={`${stop.time}-${stop.stop}`}
              testID={`stop-dot-${i}-${state}`}
              style={[styles.dotSlot, { left: `${fraction(i) * 100}%` }]}
            >
              {state === 'current' && !reduceMotion ? (
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.dot,
                    styles.pulse,
                    {
                      animationName: PULSE,
                      animationDuration: PULSE_MS,
                      animationIterationCount: 'infinite',
                      animationTimingFunction: 'ease-out',
                    },
                  ]}
                />
              ) : null}
              <View style={[styles.dot, dotStyle[state]]} />
            </View>
          );
        })}
      </View>
      <View style={styles.labels}>
        {shown.map((i, k) => {
          const first = k === 0;
          const end = k === shown.length - 1 && !first;
          const box = width
            ? span(k)
            : end
              ? { right: 0, maxWidth: '50%' as const }
              : { maxWidth: '50%' as const };
          return (
            <Text
              key={i}
              variant="caption"
              color="textMuted"
              numberOfLines={1}
              align={first ? 'left' : end ? 'right' : 'center'}
              style={[!first && styles.floating, cancelled && styles.struck, box]}
            >
              {stops[i]?.stop}
            </Text>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  rail: {
    height: t.stopStrip.dot,
    marginHorizontal: t.stopStrip.dot / 2,
    justifyContent: 'center',
  },
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: t.stopStrip.line,
    borderRadius: t.stopStrip.line,
    backgroundColor: t.colors.border,
  },
  lineCancelled: { backgroundColor: t.colors.notice },
  fill: {
    position: 'absolute',
    left: 0,
    height: t.stopStrip.line,
    borderRadius: t.stopStrip.line,
    backgroundColor: t.colors.primary,
  },
  dotSlot: {
    position: 'absolute',
    width: t.stopStrip.dot,
    height: t.stopStrip.dot,
    marginLeft: -t.stopStrip.dot / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: t.stopStrip.dot,
    height: t.stopStrip.dot,
    borderRadius: t.stopStrip.dot / 2,
    borderWidth: t.stopStrip.ring,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  dotCurrent: { borderColor: t.colors.primary },
  dotReached: { borderColor: t.colors.primary, backgroundColor: t.colors.primary },
  dotCancelled: { borderColor: t.colors.notice },
  pulse: {
    position: 'absolute',
    borderWidth: t.stopStrip.ring / 2,
    borderColor: t.colors.primary,
    backgroundColor: 'transparent',
  },
  labels: { marginTop: t.spacing.sm },
  floating: { position: 'absolute', top: 0 },
  struck: { textDecorationLine: 'line-through' },
}));
