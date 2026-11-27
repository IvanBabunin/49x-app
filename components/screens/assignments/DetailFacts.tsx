import { useTranslation } from 'react-i18next';
import { useWindowDimensions, View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { makeStyles, stackedFontScale } from '@/theme';
import type { Assignment } from '@/types/models/assignment';

type DetailFactsProps = {
  assignment: Assignment;
};

/** Bus, load and client: what the driver checks at the depot, as calm label-value rows. */
export function DetailFacts({ assignment }: DetailFactsProps) {
  const { t } = useTranslation('assignments');
  const styles = useStyles();
  // Large system text: the value moves under its label and keeps the full width.
  const stacked = useWindowDimensions().fontScale >= stackedFontScale;
  const seats = t('details.seats', { seats: assignment.bus.seats });
  const rows = [
    { key: 'bus', label: t('details.bus'), value: assignment.bus.plate },
    {
      key: 'passengers',
      label: t('details.passengers'),
      value: `${assignment.passengers} ${seats}`,
      a11y: `${t('details.passengers')}: ${assignment.passengers} ${seats}`,
    },
    { key: 'client', label: t('details.client'), value: assignment.client },
  ];

  return (
    <View style={styles.root}>
      {rows.map((row, index) => (
        <View
          key={row.key}
          accessible
          accessibilityLabel={row.a11y ?? `${row.label}: ${row.value}`}
          style={[styles.row, stacked && styles.stacked, index > 0 && styles.divided]}
        >
          <Text variant="label" color="textMuted">
            {row.label}
          </Text>
          <Text
            variant="subtitle"
            align={stacked ? 'left' : 'right'}
            style={[styles.value, styles.tabular]}
          >
            {row.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    paddingHorizontal: t.spacing.lg,
    borderRadius: t.radius.lg,
    borderCurve: 'continuous',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadows.card,
    borderWidth: t.hairline.width,
    borderColor: t.hairline.color,
  },
  row: {
    minHeight: t.tapTarget.min + t.spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.spacing.lg,
    paddingVertical: t.spacing.md,
  },
  stacked: { flexDirection: 'column', alignItems: 'flex-start', gap: t.spacing.xs },
  divided: { borderTopWidth: 1, borderTopColor: t.colors.border },
  value: { flexShrink: 1 },
  tabular: { fontVariant: ['tabular-nums'] },
}));
