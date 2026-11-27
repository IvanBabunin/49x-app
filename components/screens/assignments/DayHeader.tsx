import { View } from 'react-native';

import { FrostedBackdrop, Text } from '@/components/shared/ui';
import { makeStyles } from '@/theme';

type DayHeaderProps = {
  title: string;
  /** Date next to a relative title ("Today · Fri 27 Nov"). */
  date?: string;
  count?: string;
};

/** A calm section label: the day on the left, the job count on the right. */
export function DayHeader({ title, date, count }: DayHeaderProps) {
  const styles = useStyles();
  return (
    <View style={styles.root} accessibilityRole="header">
      <FrostedBackdrop />
      <Text variant="label" color="text" style={styles.title}>
        {title}
        {date ? (
          <Text variant="label" color="textMuted">
            {` · ${date}`}
          </Text>
        ) : null}
      </Text>
      {count ? (
        <Text variant="label" color="textMuted">
          {count}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: t.spacing.md,
    paddingTop: t.spacing.lg,
    paddingBottom: t.spacing.sm,
    paddingHorizontal: t.spacing.lg + t.spacing.xs,
    // Sticky over the cards: solid by day, frosted at night so the glow is not cut by a band.
    backgroundColor: t.ambient ? 'transparent' : t.colors.background,
    overflow: t.ambient ? 'hidden' : 'visible',
  },
  title: { flexShrink: 1 },
}));
