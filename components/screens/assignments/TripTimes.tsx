import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { BigTime, Text } from '@/components/shared/ui';
import { dayDiff, formatClock } from '@/helpers/format/assignment-time';
import { makeStyles, useTheme } from '@/theme';
import type { TimePlace } from '@/types/models/assignment';

type TripTimesProps = {
  start: TimePlace;
  end: TimePlace;
  onOpenPlace: (place: string) => void;
};

/** Pickup and drop-off, each a time over its place; tapping a place opens maps. */
export function TripTimes({ start, end, onOpenPlace }: TripTimesProps) {
  const { t } = useTranslation('assignments');
  const styles = useStyles();
  const theme = useTheme();

  const block = (label: string, point: TimePlace, hero: boolean) => (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={t('details.openMaps', { place: point.place })}
      onPress={() => onOpenPlace(point.place)}
      style={({ pressed }) => [styles.block, pressed && styles.pressed]}
    >
      <Text variant="small" color="textMuted">
        {label}
      </Text>
      <BigTime
        time={formatClock(point.time)}
        dayOffset={hero ? 0 : dayDiff(start.time, point.time)}
        size={hero ? 'hero' : 'row'}
        accessibilityLabel={label}
      />
      <View style={styles.place}>
        <MaterialDesignIcons
          name="map-marker-outline"
          size={theme.typography.subtitle.lineHeight}
          color={theme.colors.primary}
        />
        <Text variant="subtitle" style={styles.grow}>
          {point.place}
        </Text>
        <MaterialDesignIcons
          name="chevron-right"
          size={theme.typography.subtitle.lineHeight}
          color={theme.colors.textMuted}
        />
      </View>
    </Pressable>
  );

  return (
    <View style={styles.root}>
      {block(t('details.pickup'), start, true)}
      <View style={styles.divider} />
      {block(t('details.dropoff'), end, false)}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    borderRadius: t.radius.lg,
    borderCurve: 'continuous',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadows.card,
    borderWidth: t.hairline.width,
    borderColor: t.hairline.color,
    overflow: 'hidden',
  },
  block: {
    gap: t.spacing.xs / 2,
    padding: t.spacing.lg,
    minHeight: t.tapTarget.action,
  },
  pressed: { backgroundColor: t.colors.surfaceMuted },
  place: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.spacing.sm,
    marginTop: t.spacing.xs,
  },
  grow: { flex: 1 },
  divider: {
    height: 1,
    marginLeft: t.spacing.lg,
    backgroundColor: t.colors.border,
  },
}));
