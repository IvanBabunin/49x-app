import { View } from 'react-native';

import { makeStyles } from '@/theme';

const ROWS = [0, 1, 2, 3];

/** Board-shaped placeholder while the first schedule loads. */
export function ScheduleSkeleton() {
  const styles = useStyles();
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.header}>
        <View style={[styles.block, styles.headerBlock]} />
      </View>
      {ROWS.map((row) => (
        <View key={row} style={styles.row}>
          <View style={[styles.block, styles.time]} />
          <View style={styles.main}>
            <View style={[styles.block, styles.line]} />
            <View style={[styles.block, styles.shortLine]} />
          </View>
          <View style={[styles.block, styles.plate]} />
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  header: {
    paddingTop: t.spacing.xl,
    paddingBottom: t.spacing.sm,
    paddingHorizontal: t.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: t.colors.border,
  },
  block: { backgroundColor: t.colors.surface, borderRadius: t.radius.sm },
  headerBlock: { width: t.spacing.xxl * 3, height: t.typography.actionLabel.lineHeight },
  row: {
    flexDirection: 'row',
    gap: t.spacing.md,
    padding: t.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: t.colors.border,
  },
  time: { width: t.spacing.xxl * 2 + t.spacing.sm, height: t.typography.timeRow.lineHeight },
  main: { flex: 1, gap: t.spacing.sm },
  line: { height: t.typography.subtitle.lineHeight },
  shortLine: { width: '60%', height: t.typography.caption.lineHeight },
  plate: { width: t.spacing.xxl * 3, height: t.typography.plate.lineHeight + t.spacing.xs },
}));
