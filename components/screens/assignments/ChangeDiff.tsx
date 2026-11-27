import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { formatClock } from '@/helpers/format/assignment-time';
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

/** What dispatch changed: the new value first and loud, the old one struck through. */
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

  return (
    <View>
      {changes.map((change) => {
        const from = show(change.field, change.from);
        return (
          <View key={change.field} style={styles.row}>
            <Text variant="label" color="textMuted" style={styles.label}>
              {t(`change.fields.${FIELD_KEY[change.field]}`)}
            </Text>
            <View style={styles.values}>
              <Text
                variant={
                  isTime(change.field)
                    ? 'timeRow'
                    : change.field === 'itinerary'
                      ? 'label'
                      : 'subtitle'
                }
              >
                {show(change.field, change.to)}
              </Text>
              <Text
                variant="label"
                color="textMuted"
                style={styles.old}
                accessibilityLabel={t('change.from', { value: from })}
              >
                {from}
              </Text>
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
    gap: t.spacing.md,
    paddingVertical: t.spacing.md,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
  },
  label: { width: t.spacing.xxl * 3, paddingTop: t.spacing.xs / 2 },
  values: { flex: 1, gap: t.spacing.xs / 2 },
  old: { textDecorationLine: 'line-through' },
}));
