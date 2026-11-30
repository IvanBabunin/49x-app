import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { stopProgress, Text, type StopState } from '@/components/shared/ui';
import { dayDiff, formatClock } from '@/helpers/format/assignment-time';
import { makeStyles } from '@/theme';
import type { AssignmentStatus, ItineraryStop } from '@/types/models/assignment';

type RouteLineProps = {
  stops: ItineraryStop[];
  /** Start of the job: a stop on a later operator day gets `+1`. */
  startTime: string;
  status: AssignmentStatus;
  /** In progress: the last stop the driver reported (0 is the pickup). */
  reached?: number;
};

/** The itinerary as the vertical stop strip: same dots, same green fill, same red strike. */
export function RouteLine({ stops, startTime, status, reached }: RouteLineProps) {
  const { t } = useTranslation(['assignments', 'common']);
  const styles = useStyles();
  const { states, filledTo, passed } = stopProgress(stops, status, reached);
  const cancelled = status === 'cancelled';
  const dotStyle: Record<StopState, object | null> = {
    upcoming: null,
    current: styles.dotCurrent,
    reached: styles.dotReached,
    cancelled: styles.dotCancelled,
  };
  const segment = (filled: boolean) => [
    styles.segment,
    filled && styles.segmentFilled,
    cancelled && styles.segmentCancelled,
  ];

  return (
    <View>
      {stops.map((stop, index) => {
        const behind = passed[index] ?? false;
        const time = formatClock(stop.time);
        const offset = dayDiff(startTime, stop.time);
        const last = index === stops.length - 1;
        const spoken = [
          t('details.stopA11y', { time, stop: stop.stop }),
          offset > 0 ? t('common:time.laterDay', { count: offset }) : null,
          behind ? t('details.passed') : null,
        ]
          .filter(Boolean)
          .join(', ');

        return (
          <View
            key={`${stop.time}-${stop.stop}`}
            style={styles.row}
            accessible
            accessibilityLabel={spoken}
          >
            <View style={styles.timeColumn}>
              <Text variant="subtitle" color={behind ? 'textMuted' : 'text'} style={styles.tabular}>
                {time}
              </Text>
              {offset > 0 ? (
                <Text variant="small" color="textMuted">
                  {`+${offset}`}
                </Text>
              ) : null}
            </View>
            <View style={styles.rail}>
              {index > 0 ? (
                <View style={[...segment(index <= filledTo), styles.segmentTop]} />
              ) : null}
              {!last ? <View style={[...segment(index < filledTo), styles.segmentBottom]} /> : null}
              <View style={[styles.dot, dotStyle[states[index] ?? 'upcoming']]} />
            </View>
            <Text
              variant="body"
              color={behind || cancelled ? 'textMuted' : 'text'}
              style={[styles.stop, cancelled && styles.struck]}
              numberOfLines={2}
            >
              {stop.stop}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: t.tapTarget.action },
  // Fixed so the rail stays one straight line; wide enough for "00:10 +1" at large text.
  timeColumn: {
    width: t.spacing.xxl * 2 + t.spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.spacing.xs / 2,
  },
  tabular: { fontVariant: ['tabular-nums'] },
  rail: {
    width: t.spacing.xl + t.spacing.xs,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segment: {
    position: 'absolute',
    width: t.stopStrip.line,
    backgroundColor: t.colors.border,
  },
  segmentFilled: { backgroundColor: t.colors.primary },
  segmentCancelled: { backgroundColor: t.colors.notice },
  segmentTop: { top: 0, bottom: '50%' },
  segmentBottom: { top: '50%', bottom: 0 },
  dot: {
    width: t.stopStrip.dotLarge,
    height: t.stopStrip.dotLarge,
    borderRadius: t.stopStrip.dotLarge / 2,
    borderWidth: t.stopStrip.ring,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surfaceSolid,
  },
  dotCurrent: { borderColor: t.colors.primary },
  dotReached: { borderColor: t.colors.primary, backgroundColor: t.colors.primary },
  dotCancelled: { borderColor: t.colors.notice },
  stop: { flex: 1, marginLeft: t.spacing.sm },
  struck: { textDecorationLine: 'line-through' },
}));
