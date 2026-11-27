import { View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { makeStyles } from '@/theme';

type DayHeaderProps = {
  title: string;
  /** Date next to a relative title ("Today · Fri 27 Nov"). */
  date?: string;
  count?: string;
  /** Needs attention: amber rule and title. */
  urgent?: boolean;
};

/** A board section header: the day in display type, the job count right-aligned. */
export function DayHeader({ title, date, count, urgent = false }: DayHeaderProps) {
  const styles = useStyles();
  return (
    <View style={[styles.root, urgent && styles.urgent]} accessibilityRole="header">
      <Text variant="actionLabel" color={urgent ? 'action' : 'text'} numberOfLines={1}>
        {title}
      </Text>
      {date ? (
        <Text variant="label" color="textMuted" style={styles.date} numberOfLines={1}>
          {date}
        </Text>
      ) : null}
      {count ? (
        <Text variant="label" color="textMuted" style={styles.count}>
          {count}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: t.spacing.sm,
    paddingTop: t.spacing.xl,
    paddingBottom: t.spacing.sm,
    paddingHorizontal: t.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: t.colors.text,
    backgroundColor: t.colors.background,
  },
  urgent: { borderBottomColor: t.colors.action, borderBottomWidth: 2 },
  date: { flexShrink: 1 },
  count: { marginLeft: 'auto' },
}));
