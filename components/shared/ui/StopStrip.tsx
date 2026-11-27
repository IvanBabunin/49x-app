import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWindowDimensions, View } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationKeyframes } from 'react-native-reanimated';

import { shortStopName } from '@/helpers/format/stop-name';
import { fontScaleCap, makeStyles, spacing, stopStrip, typography, useTheme } from '@/theme';
import type { AssignmentStatus, ItineraryStop } from '@/types/models/assignment';

import { stopProgress, type StopState } from './stop-progress';
import { Text } from './Text';

type StopStripProps = {
  stops: readonly ItineraryStop[];
  status: AssignmentStatus;
  /** Decides which stops are behind the bus while in progress. */
  now: Date;
};

/**
 * Average glyph width of the caption face in ems, used only until the real label widths are
 * measured (first frame, tests). Rounded up so a label judged to fit is never cut mid-word.
 */
const GLYPH_EM = 0.56;

const PULSE: CSSAnimationKeyframes = {
  from: { transform: [{ scale: 1 }], opacity: 0.6 },
  to: { transform: [{ scale: 2.4 }], opacity: 0 },
};
const PULSE_MS = 1800;
const RIDE_MS = 3200;

type LabelBox = { index: number; left: number; width: number; wrap?: boolean };

/**
 * Every short name that fits whole: first left-aligned, last right-aligned, middles centred on
 * their dot. A middle name that would collide is dropped; first and last always stay and
 * truncate only when even the two of them do not fit.
 */
function labelBoxes(
  labels: readonly string[],
  width: number,
  scale: number,
  measured: readonly (number | undefined)[],
): LabelBox[] {
  const last = labels.length - 1;
  if (last <= 0) return [{ index: 0, left: 0, width }];
  const textWidth = (i: number) =>
    measured[i] ?? (labels[i]?.length ?? 0) * typography.caption.fontSize * GLYPH_EM * scale;
  const box = (i: number): LabelBox => {
    const w = textWidth(i);
    const x = stopStrip.dot / 2 + (i / last) * (width - stopStrip.dot);
    return { index: i, left: i === 0 ? 0 : i === last ? width - w : x - w / 2, width: w };
  };

  let shown = labels.map((_, i) => i);
  for (;;) {
    const boxes = shown.map(box);
    let drop = -1;
    let worst = 0;
    for (let k = 1; k < boxes.length; k++) {
      const a = boxes[k - 1]!;
      const b = boxes[k]!;
      const overlap = a.left + a.width + spacing.sm - b.left;
      const aEdge = k - 1 === 0;
      const bEdge = k === boxes.length - 1;
      if (overlap <= worst || (aEdge && bEdge)) continue;
      worst = overlap;
      drop = aEdge ? k : bEdge ? k - 1 : b.width > a.width ? k : k - 1;
    }
    if (drop < 0) break;
    shown = shown.filter((_, k) => k !== drop);
  }
  if (shown.length > 2) return shown.map(box);

  // Even first and last do not fit side by side: they share the width and wrap, never cut.
  const room = width - spacing.sm;
  const firstWidth = Math.min(textWidth(0), Math.max(room / 2, room - textWidth(last)));
  return [
    { index: 0, left: 0, width: firstWidth, wrap: true },
    { index: last, left: firstWidth + spacing.sm, width: room - firstWidth, wrap: true },
  ];
}

/**
 * The signature move: the job's stops as the line diagram above bus doors. The line fills
 * green as the driver reports progress; cancelled strikes the whole strip in red.
 */
export function StopStrip({ stops, status, now }: StopStripProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const reduceMotion = useReducedMotion();
  const { ambient } = useTheme();
  const [width, setWidth] = useState(0);
  const [measured, setMeasured] = useState<(number | undefined)[]>([]);
  const { states, filledTo } = stopProgress(stops, status, now);
  const last = stops.length - 1;
  const cancelled = status === 'cancelled';
  const fraction = (i: number) => (last > 0 ? i / last : 0);

  // Night: a small light rides the filled line toward the current stop while the bus moves.
  const rideTo = fraction(filledTo) * (width - stopStrip.dot) - stopStrip.bus;
  const riding =
    !!ambient &&
    !reduceMotion &&
    (status === 'on_the_way' || status === 'in_progress') &&
    filledTo > 0 &&
    rideTo > 0;
  const ride = useMemo<CSSAnimationKeyframes>(
    () => ({
      from: { transform: [{ translateX: 0 }], opacity: 0 },
      '15%': { opacity: 1 },
      '80%': { opacity: 1 },
      to: { transform: [{ translateX: rideTo }], opacity: 0 },
    }),
    [rideTo],
  );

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

  const labels = stops.map((stop) => shortStopName(stop.stop));
  const scale = Math.min(useWindowDimensions().fontScale, fontScaleCap.caption);
  const boxes = width
    ? labelBoxes(labels, width, scale, measured)
    : [{ index: 0 }, ...(last > 0 ? [{ index: last }] : [])];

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
        {riding && ambient ? (
          <Animated.View
            testID="stop-strip-bus"
            pointerEvents="none"
            style={[
              styles.bus,
              {
                backgroundColor: ambient.busLight,
                animationName: ride,
                animationDuration: RIDE_MS,
                animationIterationCount: 'infinite',
                animationTimingFunction: 'ease-in-out',
              },
            ]}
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
      {/* Off-screen copies of every label, measured once, so placement uses real widths. */}
      <View
        style={styles.measure}
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
      >
        {labels.map((name, i) => (
          <Text
            key={`m-${i}`}
            variant="caption"
            onLayout={(e) => {
              const w = Math.ceil(e.nativeEvent.layout.width);
              setMeasured((prev) => (prev[i] === w ? prev : Object.assign([...prev], { [i]: w })));
            }}
          >
            {name}
          </Text>
        ))}
      </View>
      <View style={styles.labels} testID="stop-strip-labels">
        {boxes.map((box, k) => {
          const first = k === 0;
          const end = k === boxes.length - 1 && !first;
          const place =
            'width' in box
              ? { left: box.left, width: box.width }
              : end
                ? { right: 0, maxWidth: '50%' as const }
                : { maxWidth: '50%' as const };
          return (
            <Text
              key={box.index}
              variant="caption"
              color="textMuted"
              numberOfLines={'wrap' in box && box.wrap ? 2 : 1}
              align={first ? 'left' : end ? 'right' : 'center'}
              style={[!first && styles.floating, cancelled && styles.struck, place]}
            >
              {labels[box.index]}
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
  bus: {
    position: 'absolute',
    left: 0,
    width: t.stopStrip.bus,
    height: t.stopStrip.bus,
    borderRadius: t.stopStrip.bus / 2,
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
    backgroundColor: t.colors.surfaceSolid,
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
  measure: { position: 'absolute', opacity: 0, flexDirection: 'row', left: 0, top: 0 },
  floating: { position: 'absolute', top: 0 },
  struck: { textDecorationLine: 'line-through' },
}));
