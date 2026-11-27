import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { dayDiff, formatClock } from '@/helpers/format/assignment-time';
import { makeStyles } from '@/theme';
import type { AssignmentStatus, ItineraryStop } from '@/types/models/assignment';

type RouteLineProps = {
  stops: ItineraryStop[];
  /** Start of the job: a stop on a later operator day gets `+1`. */
  startTime: string;
  status: AssignmentStatus;
  now: Date;
};

/** The itinerary as a route line. While driving, stops already behind the bus are greyed. */
export function RouteLine({ stops, startTime, status, now }: RouteLineProps) {
  const { t } = useTranslation(['assignments', 'common']);
  const styles = useStyles();
  const isPassed = (stop: ItineraryStop) =>
    status === 'completed' || (status === 'in_progress' && Date.parse(stop.time) < now.getTime());

  return (
    <View>
      {stops.map((stop, index) => {
        const passed = isPassed(stop);
        const time = formatClock(stop.time);
        const offset = dayDiff(startTime, stop.time);
        const last = index === stops.length - 1;
        const spoken = [
          t('details.stopA11y', { time, stop: stop.stop }),
          offset > 0 ? t('common:time.laterDay', { count: offset }) : null,
          passed ? t('details.passed') : null,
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
              <Text variant="plate" color={passed ? 'textMuted' : 'text'}>
                {time}
              </Text>
              {offset > 0 ? (
                <Text variant="eyebrow" color={passed ? 'textMuted' : 'text'}>
                  {`+${offset}`}
                </Text>
              ) : null}
            </View>
            <View style={styles.rail}>
              {index > 0 ? <View style={[styles.segment, styles.segmentTop]} /> : null}
              {!last ? <View style={[styles.segment, styles.segmentBottom]} /> : null}
              <View
                style={[
                  styles.dot,
                  (index === 0 || last) && styles.endDot,
                  passed && styles.dotPassed,
                ]}
              />
            </View>
            <Text
              variant="body"
              color={passed ? 'textMuted' : 'text'}
              style={styles.stop}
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

const DOT = 12;
const LINE = 2;

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: t.tapTarget.action },
  // Fixed so the rail stays one straight line; wide enough for "00:10 +1" at the plate
  // role's largest text size.
  timeColumn: {
    width: t.spacing.xxl * 3,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.spacing.xs / 2,
  },
  rail: {
    width: t.spacing.xl,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segment: { position: 'absolute', width: LINE, backgroundColor: t.colors.textMuted },
  segmentTop: { top: 0, bottom: '50%' },
  segmentBottom: { top: '50%', bottom: 0 },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    borderWidth: LINE,
    borderColor: t.colors.text,
    backgroundColor: t.colors.background,
  },
  endDot: { borderRadius: t.radius.sm, backgroundColor: t.colors.text },
  dotPassed: { borderColor: t.colors.textMuted, backgroundColor: t.colors.textMuted },
  stop: { flex: 1, marginLeft: t.spacing.sm },
}));
