import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { LicencePlate, Text } from '@/components/shared/ui';
import { makeStyles } from '@/theme';
import type { Assignment } from '@/types/models/assignment';

type DetailFactsProps = {
  assignment: Assignment;
};

/** Bus, load and client: what the driver checks at the depot. */
export function DetailFacts({ assignment }: DetailFactsProps) {
  const { t } = useTranslation('assignments');
  const styles = useStyles();

  return (
    <View style={styles.root}>
      <View style={styles.row}>
        <View style={styles.cell}>
          <Text variant="label" color="textMuted">
            {t('details.bus')}
          </Text>
          <LicencePlate plate={assignment.bus.plate} />
        </View>
        <View
          style={[styles.cell, styles.divided]}
          accessible
          accessibilityLabel={`${t('details.passengers')}: ${assignment.passengers} ${t('details.seats', { seats: assignment.bus.seats })}`}
        >
          <Text variant="label" color="textMuted">
            {t('details.passengers')}
          </Text>
          <View style={styles.load}>
            <Text variant="plate" style={styles.big}>
              {assignment.passengers}
            </Text>
            <Text variant="label" color="textMuted">
              {t('details.seats', { seats: assignment.bus.seats })}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.client}>
        <Text variant="label" color="textMuted">
          {t('details.client')}
        </Text>
        <Text variant="subtitle">{assignment.client}</Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { borderBottomWidth: 1, borderBottomColor: t.colors.border },
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: t.colors.border },
  cell: { flex: 1, gap: t.spacing.sm, paddingVertical: t.spacing.md },
  divided: { borderLeftWidth: 1, borderLeftColor: t.colors.border, paddingLeft: t.spacing.lg },
  load: { flexDirection: 'row', alignItems: 'baseline', gap: t.spacing.xs },
  big: { fontSize: t.typography.timeRow.fontSize, lineHeight: t.typography.timeRow.lineHeight },
  client: { gap: t.spacing.xs, paddingVertical: t.spacing.md },
}));
