import { useTranslation } from 'react-i18next';
import { Linking, View } from 'react-native';

import { StatusPill, Text } from '@/components/shared/ui';
import { reachedStop } from '@/helpers/assignment/status';
import { formatDayLabel, operatorDayKey } from '@/helpers/format/assignment-time';
import { mapsUrl } from '@/helpers/links';
import { makeStyles } from '@/theme';
import type { Assignment } from '@/types/models/assignment';

import { DetailFacts } from './DetailFacts';
import { RouteLine } from './RouteLine';
import { StatusLog } from './StatusLog';
import { TripTimes } from './TripTimes';

type AssignmentDetailsProps = {
  assignment: Assignment;
};

/** Everything about one job, top to bottom in the order a driver needs it. */
export function AssignmentDetails({ assignment }: AssignmentDetailsProps) {
  const { t } = useTranslation('assignments');
  const styles = useStyles();
  const openPlace = (place: string) => void Linking.openURL(mapsUrl(place));

  return (
    <View style={styles.root}>
      <View style={styles.statusRow}>
        <StatusPill status={assignment.status} />
        <Text variant="label" color="textMuted">
          {`${t(`details.type.${assignment.type}`)} · ${formatDayLabel(operatorDayKey(assignment.start.time))}`}
        </Text>
      </View>
      <TripTimes start={assignment.start} end={assignment.end} onOpenPlace={openPlace} />
      <DetailFacts assignment={assignment} />
      <View style={styles.section}>
        <Text variant="title" accessibilityRole="header">
          {t('details.route')}
        </Text>
        <View style={styles.card}>
          <RouteLine
            stops={assignment.itinerary}
            startTime={assignment.start.time}
            status={assignment.status}
            reached={reachedStop(assignment)}
          />
        </View>
      </View>
      <StatusLog events={assignment.statusHistory} stops={assignment.itinerary} />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing.lg },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: t.spacing.md },
  section: { gap: t.spacing.sm, marginTop: t.spacing.sm },
  card: {
    paddingVertical: t.spacing.sm,
    paddingHorizontal: t.spacing.lg,
    borderRadius: t.radius.lg,
    borderCurve: 'continuous',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadows.card,
    borderWidth: t.hairline.width,
    borderColor: t.hairline.color,
  },
}));
