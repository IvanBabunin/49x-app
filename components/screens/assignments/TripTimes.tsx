import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View } from 'react-native';

import { BigTime, Text } from '@/components/shared/ui';
import { dayDiff, formatClock } from '@/helpers/format/assignment-time';
import { makeStyles, stackedFontScale, useTheme } from '@/theme';
import type { TimePlace } from '@/types/models/assignment';

type TripTimesProps = {
  start: TimePlace;
  end: TimePlace;
  onOpenPlace: (place: string) => void;
};

/** Pickup and drop-off, each a time and a place; tapping a place opens maps. */
export function TripTimes({ start, end, onOpenPlace }: TripTimesProps) {
  const { t } = useTranslation('assignments');
  const styles = useStyles();
  const theme = useTheme();
  // Large system text: the place takes the full width under its time.
  const stacked = useWindowDimensions().fontScale >= stackedFontScale;

  const block = (label: string, point: TimePlace, hero: boolean) => (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={t('details.openMaps', { place: point.place })}
      onPress={() => onOpenPlace(point.place)}
      style={({ pressed }) => [styles.block, stacked && styles.stacked, pressed && styles.pressed]}
    >
      <View style={styles.time}>
        <BigTime
          time={formatClock(point.time)}
          dayOffset={hero ? 0 : dayDiff(start.time, point.time)}
          size={hero ? 'hero' : 'row'}
          color={hero ? 'text' : 'textMuted'}
          accessibilityLabel={label}
        />
      </View>
      <View style={styles.place}>
        <Text variant="label" color="textMuted">
          {label}
        </Text>
        <Text variant="subtitle">{point.place}</Text>
      </View>
      <MaterialDesignIcons
        name="map-marker-outline"
        size={theme.typography.subtitle.lineHeight}
        color={theme.colors.textMuted}
      />
    </Pressable>
  );

  return (
    <View style={styles.root}>
      {block(t('details.pickup'), start, true)}
      {block(t('details.dropoff'), end, false)}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { borderTopWidth: 1, borderTopColor: t.colors.border },
  block: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingVertical: t.spacing.md,
    minHeight: t.tapTarget.action,
    borderBottomWidth: 1,
    borderBottomColor: t.colors.border,
  },
  pressed: { backgroundColor: t.colors.surface },
  time: { flexShrink: 0, minWidth: t.spacing.xxl * 4 },
  place: { flex: 1, gap: t.spacing.xs / 2 },
  stacked: { flexDirection: 'column', alignItems: 'flex-start' },
}));
