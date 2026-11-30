import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { Button, Text } from '@/components/shared/ui';
import { canAdvance, nextStep } from '@/helpers/assignment/status';
import { formatClock } from '@/helpers/format/assignment-time';
import { shortStopName } from '@/helpers/format/stop-name';
import { makeStyles, useTheme } from '@/theme';
import type { Assignment } from '@/types/models/assignment';

type StatusActionProps = {
  assignment: Assignment;
  all: readonly Assignment[];
  loading?: boolean;
  onAdvance: () => void;
  onOpenAssignment: (id: string) => void;
  /** Where the change can be reviewed (the list). Without it the block is only explained. */
  onReviewChange?: () => void;
};

/**
 * The one "act now" control: the next status step, or why there is none. Same on the Next-up
 * card and the details bar, so the label a driver learns is the label everywhere.
 */
export function StatusAction({
  assignment,
  all,
  loading = false,
  onAdvance,
  onOpenAssignment,
  onReviewChange,
}: StatusActionProps) {
  const { t } = useTranslation('assignments');
  const styles = useStyles();
  const theme = useTheme();
  const { status } = assignment;

  if (status === 'cancelled') return null;

  if (status === 'completed') {
    const done = assignment.statusHistory.findLast((e) => e.status === 'completed');
    return (
      <View style={styles.note} accessibilityRole="text">
        <MaterialDesignIcons
          name="check-circle"
          size={theme.typography.subtitle.lineHeight}
          color={theme.colors.primary}
        />
        <Text variant="subtitle" color="textMuted">
          {done ? t('action.completedAt', { time: formatClock(done.at) }) : t('action.completed')}
        </Text>
      </View>
    );
  }

  const check = canAdvance(assignment, all);
  if (check.ok) {
    // In progress, every middle stop gets its own tap before "Complete".
    const next = nextStep(assignment);
    const stop = next?.stop ? assignment.itinerary[next.stop] : undefined;
    return (
      <Button
        variant="action"
        title={
          stop ? t('action.arriveAt', { stop: shortStopName(stop.stop) }) : t(`action.${status}`)
        }
        loading={loading}
        onPress={onAdvance}
      />
    );
  }

  if (check.reason === 'CHANGE_NOT_ACKNOWLEDGED') {
    if (onReviewChange) {
      return <Button variant="action" title={t('action.reviewChange')} onPress={onReviewChange} />;
    }
    return (
      <View style={[styles.note, styles.blocked]} accessibilityRole="text">
        <MaterialDesignIcons
          name="arrow-up"
          size={theme.typography.subtitle.lineHeight}
          color={theme.colors.notice}
        />
        <Text variant="label" color="notice">
          {t('action.reviewFirst')}
        </Text>
      </View>
    );
  }

  const blockingId = check.blockingId;
  if (check.reason === 'ANOTHER_ASSIGNMENT_ACTIVE' && blockingId) {
    return (
      <Pressable
        accessibilityRole="link"
        onPress={() => onOpenAssignment(blockingId)}
        style={({ pressed }) => [styles.note, styles.blocked, pressed && styles.pressed]}
      >
        <Text variant="subtitle" style={styles.grow}>
          {t('action.finishFirst', { id: blockingId.toUpperCase() })}
        </Text>
        <MaterialDesignIcons
          name="arrow-right"
          size={theme.typography.subtitle.lineHeight}
          color={theme.colors.text}
        />
      </Pressable>
    );
  }

  return null;
}

const useStyles = makeStyles((t) => ({
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing.sm,
    minHeight: t.tapTarget.action + t.spacing.sm,
    paddingHorizontal: t.spacing.lg,
  },
  blocked: {
    borderRadius: t.radius.lg,
    borderCurve: 'continuous',
    backgroundColor: t.colors.surfaceMuted,
  },
  grow: { flex: 1 },
  pressed: { opacity: 0.75 },
}));
