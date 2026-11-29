import type { RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View } from 'react-native';

import { BigTime, FrostedSheet, Text } from '@/components/shared/ui';
import { isActive } from '@/helpers/assignment/status';
import { dayDiff, formatClock } from '@/helpers/format/assignment-time';
import { makeStyles, stackedFontScale } from '@/theme';
import type { Assignment } from '@/types/models/assignment';

import { ChangedBadge } from './ChangedBadge';
import { StatusAction } from './StatusAction';

type NextUpCardProps = {
  assignment: Assignment;
  all: readonly Assignment[];
  now: Date;
  loading?: boolean;
  /** The sheet runs under the home indicator, so it pads itself by the bottom inset. */
  bottomInset?: number;
  /** What the night sheet blurs on Android. */
  blurTarget?: RefObject<View | null>;
  onAdvance: () => void;
  onOpen: (id: string) => void;
};

const MINUTE_MS = 60_000;
const DUE_NOW_MINUTES = 5;
const COUNTDOWN_MAX_MINUTES = 12 * 60;

/**
 * The job to do now, pinned in the thumb zone with its status step: from launch, a status
 * update is one tap. Tapping the summary opens the details.
 */
export function NextUpCard({
  assignment,
  all,
  now,
  loading,
  bottomInset = 0,
  blurTarget,
  onAdvance,
  onOpen,
}: NextUpCardProps) {
  const { t } = useTranslation('assignments');
  const styles = useStyles();
  const { start, end, pendingChange } = assignment;
  const minutes = Math.round((Date.parse(start.time) - now.getTime()) / MINUTE_MS);
  const id = assignment.id.toUpperCase();
  const endOffset = dayDiff(start.time, end.time);
  // Large system text: the time sits above the place, and the drop-off line (one tap away in
  // the details) is left out so the sheet does not cover the schedule.
  const stacked = useWindowDimensions().fontScale >= stackedFontScale;

  const when = isActive(assignment.status)
    ? t('nextUp.now')
    : Math.abs(minutes) <= DUE_NOW_MINUTES
      ? t('nextUp.dueNow')
      : minutes > 0 && minutes < 60
        ? t('nextUp.inMinutes', { minutes })
        : minutes > 0 && minutes <= COUNTDOWN_MAX_MINUTES
          ? t('nextUp.inHours', {
              hours: Math.floor(minutes / 60),
              minutes: String(minutes % 60).padStart(2, '0'),
            })
          : null;

  return (
    <FrostedSheet
      blurTarget={blurTarget}
      style={[styles.root, { paddingBottom: styles.root.paddingBottom + bottomInset }]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('nextUp.open', { id })}
        onPress={() => onOpen(assignment.id)}
        style={({ pressed }) => [
          styles.summary,
          stacked && styles.stacked,
          pressed && styles.pressed,
        ]}
      >
        <BigTime
          time={formatClock(start.time)}
          accessibilityLabel={t('details.pickup')}
          size="hero"
        />
        <View style={[styles.place, stacked && styles.placeStacked]}>
          <Text variant="label" color="textMuted" numberOfLines={1}>
            {[t('nextUp.title'), when].filter(Boolean).join(' · ')}
          </Text>
          <Text variant="subtitle" numberOfLines={stacked ? undefined : 2}>
            {start.place}
          </Text>
          {stacked ? null : (
            <Text variant="caption" color="textMuted" numberOfLines={1}>
              {`→ ${formatClock(end.time)}${endOffset > 0 ? ` +${endOffset}` : ''} · ${end.place}`}
            </Text>
          )}
          {pendingChange ? <ChangedBadge kind={pendingChange.kind} /> : null}
        </View>
      </Pressable>
      <StatusAction
        assignment={assignment}
        all={all}
        loading={loading}
        onAdvance={onAdvance}
        onOpenAssignment={onOpen}
        onReviewChange={() => onOpen(assignment.id)}
      />
    </FrostedSheet>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    gap: t.spacing.lg,
    paddingTop: t.spacing.xl,
    paddingBottom: t.spacing.lg,
    paddingHorizontal: t.spacing.lg,
  },
  summary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: t.spacing.lg,
    borderRadius: t.radius.md,
  },
  stacked: { flexDirection: 'column', alignItems: 'flex-start', gap: t.spacing.xs },
  pressed: { opacity: 0.75 },
  place: { flex: 1, minWidth: t.spacing.xxl * 5, gap: t.spacing.xs / 2 },
  placeStacked: { flex: 0, alignSelf: 'stretch', minWidth: 0 },
}));
