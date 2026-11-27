import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View } from 'react-native';

import { BigTime, LicencePlate, StatusPill, Text } from '@/components/shared/ui';
import {
  dayDiff,
  formatClock,
  formatDayLabel,
  operatorDayKey,
} from '@/helpers/format/assignment-time';
import { makeStyles, stackedFontScale, useTheme } from '@/theme';
import type { Assignment } from '@/types/models/assignment';

import { ChangedBadge } from './ChangedBadge';

type AssignmentRowProps = {
  assignment: Assignment;
  /** Rows outside their day section (Needs attention) carry their date. */
  showDay?: boolean;
  onPress: () => void;
};

/** One board line: time column, pickup and client, bus plate and passengers. */
export function AssignmentRow({ assignment, showDay = false, onPress }: AssignmentRowProps) {
  const { t } = useTranslation(['assignments', 'common']);
  const styles = useStyles();
  const theme = useTheme();
  const { start, end, status, pendingChange } = assignment;
  const cancelled = status === 'cancelled';
  const faded = cancelled || status === 'completed';
  const startTime = formatClock(start.time);
  const endTime = formatClock(end.time);
  const endOffset = dayDiff(start.time, end.time);
  // Large system text: time and bus on one line, place and client below at full width.
  const stacked = useWindowDimensions().fontScale >= stackedFontScale;

  const timeColumn = (
    <View style={[styles.timeColumn, faded && styles.faded]}>
      <BigTime time={startTime} size="row" color={cancelled ? 'textMuted' : 'text'} />
      <View style={styles.endTime}>
        <MaterialDesignIcons
          name="arrow-right-bottom"
          size={theme.typography.caption.lineHeight}
          color={theme.colors.textMuted}
        />
        <Text variant="label" color="textMuted" style={styles.tabular}>
          {endTime}
        </Text>
        {endOffset > 0 ? <Text variant="eyebrow" color="textMuted">{`+${endOffset}`}</Text> : null}
      </View>
      {showDay ? (
        <Text variant="caption" color="textMuted">
          {formatDayLabel(operatorDayKey(start.time))}
        </Text>
      ) : null}
    </View>
  );
  const main = (
    <View style={styles.main}>
      <Text
        variant="subtitle"
        numberOfLines={2}
        style={[faded && styles.faded, cancelled && styles.struckText]}
      >
        {start.place}
      </Text>
      <Text variant="caption" color="textMuted" numberOfLines={1} style={faded && styles.faded}>
        {assignment.client}
      </Text>
      <View style={styles.badges}>
        <StatusPill status={status} />
        {pendingChange ? <ChangedBadge change={pendingChange} /> : null}
      </View>
    </View>
  );
  const side = (
    <View style={[styles.side, faded && styles.faded]}>
      <LicencePlate plate={assignment.bus.plate} />
      <View
        style={styles.passengers}
        accessible
        accessibilityLabel={t('row.passengers', { count: assignment.passengers })}
      >
        <MaterialDesignIcons
          name="account-multiple"
          size={theme.typography.label.lineHeight}
          color={theme.colors.textMuted}
        />
        <Text variant="label" color="textMuted" style={styles.tabular}>
          {assignment.passengers}
        </Text>
      </View>
      <Text variant="caption" color="textMuted">
        {assignment.id.toUpperCase()}
      </Text>
    </View>
  );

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
      onPress={onPress}
      style={({ pressed }) => [styles.root, stacked && styles.stacked, pressed && styles.pressed]}
    >
      {stacked ? (
        <>
          <View style={styles.stackedTop}>
            {timeColumn}
            {side}
          </View>
          {main}
        </>
      ) : (
        <>
          {timeColumn}
          {main}
          {side}
        </>
      )}
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    gap: t.spacing.md,
    paddingVertical: t.spacing.lg,
    paddingHorizontal: t.spacing.lg,
    minHeight: t.tapTarget.action * 2,
    borderBottomWidth: 1,
    borderBottomColor: t.colors.border,
    backgroundColor: t.colors.background,
  },
  pressed: { backgroundColor: t.colors.surface },
  faded: { opacity: 0.55 },
  // Natural width, never shrunk: tabular digits keep every row the same, and iOS draws the
  // condensed face wider than the browser.
  timeColumn: { flexShrink: 0, minWidth: t.spacing.xxl * 2 + t.spacing.sm, gap: t.spacing.xs },
  struckText: { textDecorationLine: 'line-through' },
  endTime: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs / 2 },
  tabular: { fontVariant: ['tabular-nums'] },
  main: { flex: 1, gap: t.spacing.xs },
  stacked: { flexDirection: 'column' },
  stackedTop: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  badges: {
    flexDirection: 'row',
    gap: t.spacing.xs,
    marginTop: t.spacing.xs,
  },
  side: { alignItems: 'flex-end', gap: t.spacing.sm },
  passengers: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs },
}));
