import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { formatClock } from '@/helpers/format/assignment-time';
import { shortStopName } from '@/helpers/format/stop-name';
import { makeStyles } from '@/theme';
import type { ChangeField, FieldChange } from '@/types/models/assignment';

type ChangeDiffProps = {
  changes: FieldChange[];
};

const FIELD_KEY = {
  'start.time': 'startTime',
  'start.place': 'startPlace',
  'end.time': 'endTime',
  'end.place': 'endPlace',
  'bus.plate': 'plate',
  client: 'client',
  passengers: 'passengers',
  itinerary: 'itinerary',
  status: 'status',
} as const satisfies Record<ChangeField, string>;

const isTime = (field: ChangeField) => field === 'start.time' || field === 'end.time';

type RouteStop = { time: string; stop: string };
type RouteRow = { stop: string; time: string; was?: string; removed?: boolean };

/** The route arrives as "05:20 Central Bus Station, Bay 4 · 05:40 Market Square". */
function parseRoute(value: FieldChange['from']): RouteStop[] {
  if (value === null || value === '') return [];
  return String(value)
    .split(' · ')
    .map((part) => {
      const match = /^(\d{1,2}:\d{2})\s+(.+)$/.exec(part);
      return match ? { time: match[1]!, stop: match[2]! } : { time: '', stop: part };
    });
}

/** The new route in order, each stop matched to its old time by name; dropped stops last. */
function routeRows(from: FieldChange['from'], to: FieldChange['from']): RouteRow[] {
  const before = parseRoute(from);
  const used = new Set<number>();
  const rows: RouteRow[] = parseRoute(to).map(({ time, stop }) => {
    const match = before.findIndex((old, i) => !used.has(i) && old.stop === stop);
    if (match < 0) return { stop, time };
    used.add(match);
    const was = before[match]!.time;
    return { stop, time, was: was !== time ? was : undefined };
  });
  before.forEach((old, i) => {
    if (!used.has(i)) rows.push({ stop: old.stop, time: old.time, removed: true });
  });
  return rows;
}

/** What dispatch changed, one compact row per field: the new value bold, the old one struck. */
export function ChangeDiff({ changes }: ChangeDiffProps) {
  const { t } = useTranslation('assignments');
  const styles = useStyles();

  const show = (field: ChangeField, value: FieldChange['from']) => {
    if (value === null || value === '') return t('change.empty');
    if (isTime(field)) return formatClock(String(value));
    if (field === 'status') {
      return value === 'cancelled'
        ? t('change.statusValue.cancelled')
        : t('change.statusValue.scheduled');
    }
    return String(value);
  };

  const old = (value: string) => (
    <Text
      color="textMuted"
      style={[styles.old, styles.tabular]}
      accessibilityLabel={t('change.from', { value })}
    >
      {value}
    </Text>
  );

  return (
    <View>
      {changes.map((change, index) => {
        const label = (
          <Text variant="label" color="textMuted" style={styles.label}>
            {t(`change.fields.${FIELD_KEY[change.field]}`)}
          </Text>
        );

        if (change.field === 'itinerary') {
          return (
            <View
              key={change.field}
              style={[styles.row, index > 0 && styles.divided, styles.routeRow]}
            >
              {label}
              {routeRows(change.from, change.to).map((row, i, rows) => (
                <View key={`${i}-${row.stop}`} style={styles.stop}>
                  <View style={[styles.values, styles.stopTimes]}>
                    {row.was ? (
                      <>
                        {old(row.was)}
                        <Text color="textMuted">→</Text>
                      </>
                    ) : null}
                    {row.removed ? (
                      old(row.time)
                    ) : (
                      <Text variant={row.was ? 'subtitle' : 'body'} style={styles.tabular}>
                        {row.time}
                      </Text>
                    )}
                  </View>
                  {/* The route strip drawn vertically: a ringed dot marks a moved stop. */}
                  <View style={styles.rail}>
                    {i > 0 ? <View style={[styles.segment, styles.segmentTop]} /> : null}
                    {i < rows.length - 1 ? (
                      <View style={[styles.segment, styles.segmentBottom]} />
                    ) : null}
                    <View
                      testID={`route-dot-${i}-${row.removed ? 'removed' : row.was ? 'moved' : 'same'}`}
                      style={[
                        styles.dot,
                        row.was && styles.dotMoved,
                        row.removed && styles.dotRemoved,
                      ]}
                    />
                  </View>
                  <Text
                    color={row.removed ? 'textMuted' : 'text'}
                    style={[styles.stopName, row.removed && styles.old]}
                  >
                    {shortStopName(row.stop)}
                  </Text>
                </View>
              ))}
            </View>
          );
        }

        return (
          <View key={change.field} style={[styles.row, index > 0 && styles.divided]}>
            {label}
            <View style={[styles.values, styles.grow]}>
              <Text variant="subtitle" style={isTime(change.field) && styles.tabular}>
                {show(change.field, change.to)}
              </Text>
              {old(show(change.field, change.from))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: t.spacing.md,
    rowGap: t.spacing.xs,
    paddingVertical: t.spacing.sm,
  },
  divided: { borderTopWidth: 1, borderTopColor: t.colors.border },
  routeRow: { flexDirection: 'column', alignItems: 'stretch' },
  label: { width: t.spacing.xxl * 3 },
  values: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: t.spacing.sm,
  },
  grow: { flex: 1, minWidth: t.spacing.xxl * 3 },
  stop: { flexDirection: 'row', alignItems: 'center', minHeight: t.tapTarget.min },
  // Fixed so the rail is one straight line: fits "23:40 → 00:10".
  stopTimes: { width: t.spacing.xxl * 4 },
  rail: {
    width: t.spacing.xl,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segment: {
    position: 'absolute',
    width: t.stopStrip.line,
    backgroundColor: t.colors.border,
  },
  segmentTop: { top: 0, bottom: '50%' },
  segmentBottom: { top: '50%', bottom: 0 },
  dot: {
    width: t.stopStrip.dot,
    height: t.stopStrip.dot,
    borderRadius: t.stopStrip.dot / 2,
    borderWidth: t.stopStrip.ring,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surfaceSolid,
  },
  dotMoved: { borderColor: t.colors.primary },
  dotRemoved: { borderColor: t.colors.notice },
  stopName: { flex: 1, marginLeft: t.spacing.sm },
  old: { textDecorationLine: 'line-through' },
  tabular: { fontVariant: ['tabular-nums'] },
}));
