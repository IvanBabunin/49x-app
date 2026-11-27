import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { BigTime, LicencePlate, StatusPill, Text } from '@/components/shared/ui';
import { isActive } from '@/helpers/assignment/status';
import { dayDiff, formatClock } from '@/helpers/format/assignment-time';
import { makeStyles } from '@/theme';
import type { Assignment } from '@/types/models/assignment';

import { ChangedBadge } from './ChangedBadge';
import { StatusAction } from './StatusAction';

type NextUpCardProps = {
  assignment: Assignment;
  all: readonly Assignment[];
  now: Date;
  loading?: boolean;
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
export function NextUpCard({ assignment, all, now, loading, onAdvance, onOpen }: NextUpCardProps) {
  const { t } = useTranslation('assignments');
  const styles = useStyles();
  const { start, end, pendingChange } = assignment;
  const minutes = Math.round((Date.parse(start.time) - now.getTime()) / MINUTE_MS);
  const id = assignment.id.toUpperCase();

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
    <View style={styles.root}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('nextUp.open', { id })}
        onPress={() => onOpen(assignment.id)}
        style={({ pressed }) => [styles.summary, pressed && styles.pressed]}
      >
        <View style={styles.topLine}>
          <Text variant="label" color="textMuted">
            {[t('nextUp.title'), when].filter(Boolean).join(' · ')}
          </Text>
          <Text variant="label" color="textMuted" style={styles.id}>
            {id}
          </Text>
        </View>
        <View style={styles.body}>
          <BigTime
            time={formatClock(start.time)}
            accessibilityLabel={t('details.pickup')}
            size="hero"
          />
          <View style={styles.place}>
            <Text variant="subtitle" numberOfLines={2} maxFontSizeMultiplier={1.4}>
              {start.place}
            </Text>
            <Text variant="caption" color="textMuted" numberOfLines={1}>
              {`→ ${formatClock(end.time)}${dayDiff(start.time, end.time) > 0 ? ' +1' : ''} · ${end.place}`}
            </Text>
          </View>
        </View>
        <View style={styles.meta}>
          <LicencePlate plate={assignment.bus.plate} />
          <StatusPill status={assignment.status} />
          {pendingChange ? <ChangedBadge change={pendingChange} /> : null}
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
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    gap: t.spacing.md,
    paddingTop: t.spacing.md,
    paddingBottom: t.spacing.lg,
    paddingHorizontal: t.spacing.lg,
    borderTopWidth: 2,
    borderTopColor: t.colors.text,
    backgroundColor: t.colors.surface,
  },
  summary: { gap: t.spacing.sm, borderRadius: t.radius.md },
  pressed: { opacity: 0.75 },
  topLine: { flexDirection: 'row', alignItems: 'center' },
  id: { marginLeft: 'auto' },
  body: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  place: { flex: 1, gap: t.spacing.xs },
  meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: t.spacing.sm },
}));
