import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View } from 'react-native';

import { BigTime, StopStrip, Text } from '@/components/shared/ui';
import { reachedStop } from '@/helpers/assignment/status';
import {
  dayDiff,
  formatClock,
  formatDayLabel,
  operatorDayKey,
} from '@/helpers/format/assignment-time';
import { makeStyles, stackedFontScale } from '@/theme';
import type { Assignment } from '@/types/models/assignment';

import { ChangedBadge } from './ChangedBadge';

type AssignmentRowProps = {
  assignment: Assignment;
  /** Rows outside their day section (Needs attention) carry their date. */
  showDay?: boolean;
  /** Stable across renders (it takes the id), so unchanged rows skip re-rendering. */
  onOpen: (id: string) => void;
};

/** One job card: time range and bus, from → to, client and load, then its stop strip. */
export const AssignmentRow = memo(function AssignmentRow({
  assignment,
  showDay = false,
  onOpen,
}: AssignmentRowProps) {
  const { t } = useTranslation(['assignments', 'common']);
  const styles = useStyles();
  const { start, end, status, pendingChange } = assignment;
  const cancelled = status === 'cancelled';
  const faded = cancelled || status === 'completed';
  const startTime = formatClock(start.time);
  const endTime = formatClock(end.time);
  const endOffset = dayDiff(start.time, end.time);
  const tag = cancelled ? 'cancelled' : pendingChange?.kind;
  // Large system text: the bus drops under the times and place and client wrap in full.
  const stacked = useWindowDimensions().fontScale >= stackedFontScale;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('row.a11y', {
        time: startTime,
        end:
          endOffset > 0
            ? `${endTime}, ${t('common:time.laterDay', { count: endOffset })}`
            : endTime,
        place: start.place,
        client: assignment.client,
        status: t(`common:status.${status}`),
      })}
      onPress={() => onOpen(assignment.id)}
      style={({ pressed }) => [styles.root, pressed && styles.pressed]}
    >
      <View style={[styles.topLine, stacked && styles.stacked]}>
        <View style={[styles.times, faded && styles.faded]}>
          <BigTime time={startTime} size="row" />
          <Text variant="title" color="textMuted" style={styles.tabular} numberOfLines={1}>
            {`– ${endTime}`}
          </Text>
          {endOffset > 0 ? (
            <Text variant="small" color="textMuted" style={styles.marker}>
              {`+${endOffset}`}
            </Text>
          ) : null}
        </View>
        <Text variant="small" color="textMuted" numberOfLines={1} style={styles.bus}>
          {showDay
            ? `${formatDayLabel(operatorDayKey(start.time))} · ${assignment.bus.plate}`
            : assignment.bus.plate}
        </Text>
      </View>
      <View style={[styles.text, faded && styles.faded]}>
        <Text variant="subtitle" numberOfLines={stacked ? undefined : 2}>
          {`${start.place} → ${end.place}`}
        </Text>
        <Text variant="caption" color="textMuted" numberOfLines={stacked ? undefined : 1}>
          {`${assignment.client} · ${t('row.passengers', { count: assignment.passengers })}`}
        </Text>
      </View>
      {tag ? <ChangedBadge kind={tag} /> : null}
      <View style={styles.strip}>
        <StopStrip stops={assignment.itinerary} status={status} reached={reachedStop(assignment)} />
      </View>
    </Pressable>
  );
});

const useStyles = makeStyles((t) => ({
  root: {
    marginHorizontal: t.spacing.lg,
    marginBottom: t.spacing.md,
    padding: t.spacing.lg,
    gap: t.spacing.xs,
    borderRadius: t.radius.lg,
    borderCurve: 'continuous',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadows.card,
    borderWidth: t.hairline.width,
    borderColor: t.hairline.color,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  faded: { opacity: 0.6 },
  topLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: t.spacing.md,
  },
  stacked: { flexDirection: 'column', alignItems: 'flex-start', gap: 0 },
  times: { flexDirection: 'row', alignItems: 'baseline', gap: t.spacing.sm, flexShrink: 0 },
  tabular: { fontVariant: ['tabular-nums'] },
  marker: { marginLeft: -t.spacing.xs },
  bus: { flexShrink: 1, fontVariant: ['tabular-nums'] },
  text: { gap: t.spacing.xs / 2 },
  strip: { marginTop: t.spacing.md },
}));
