import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { formatClock } from '@/helpers/format/assignment-time';
import { makeStyles } from '@/theme';
import type { ItineraryStop, StatusEvent } from '@/types/models/assignment';

type StatusLogProps = {
  events: StatusEvent[];
  /** Names the stops in arrival events. */
  stops: ItineraryStop[];
};

/** When each status was set: what dispatch sees, and proof for the driver. */
export function StatusLog({ events, stops }: StatusLogProps) {
  const { t } = useTranslation(['assignments', 'common']);
  const styles = useStyles();
  if (!events.length) return null;

  return (
    <View style={styles.root}>
      <Text variant="title" accessibilityRole="header">
        {t('details.log')}
      </Text>
      {events.map((event) => (
        <View key={`${event.status}-${event.stop ?? ''}-${event.at}`} style={styles.row}>
          <Text variant="label" style={styles.time}>
            {formatClock(event.at)}
          </Text>
          <Text variant="label" color="textMuted">
            {event.stop && stops[event.stop]
              ? t('details.arrivedAt', { stop: stops[event.stop]!.stop })
              : t(`common:status.${event.status}`)}
          </Text>
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing.sm, marginTop: t.spacing.sm },
  row: { flexDirection: 'row', gap: t.spacing.md },
  time: { width: t.spacing.xxl * 2 - t.spacing.xs, fontVariant: ['tabular-nums'] },
}));
