import { View } from 'react-native';

import { makeStyles } from '@/theme';

const CARDS = [0, 1, 2];

/** Card-shaped placeholder while the first schedule loads. */
export function ScheduleSkeleton() {
  const styles = useStyles();
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.header}>
        <View style={[styles.block, styles.headerBlock]} />
      </View>
      {CARDS.map((card) => (
        <View key={card} style={styles.card}>
          <View style={styles.topLine}>
            <View style={[styles.block, styles.time]} />
            <View style={[styles.block, styles.plate]} />
          </View>
          <View style={[styles.block, styles.line]} />
          <View style={[styles.block, styles.shortLine]} />
          <View style={[styles.block, styles.strip]} />
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  header: {
    paddingTop: t.spacing.lg,
    paddingBottom: t.spacing.sm,
    paddingHorizontal: t.spacing.lg + t.spacing.xs,
  },
  block: { backgroundColor: t.colors.surfaceMuted, borderRadius: t.radius.sm },
  headerBlock: { width: t.spacing.xxl * 4, height: t.typography.label.lineHeight },
  card: {
    marginHorizontal: t.spacing.lg,
    marginBottom: t.spacing.md,
    padding: t.spacing.lg,
    gap: t.spacing.sm,
    borderRadius: t.radius.lg,
    borderCurve: 'continuous',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadows.card,
    borderWidth: t.hairline.width,
    borderColor: t.hairline.color,
  },
  topLine: { flexDirection: 'row', justifyContent: 'space-between' },
  time: { width: t.spacing.xxl * 4, height: t.typography.timeRow.lineHeight },
  plate: { width: t.spacing.xxl * 2, height: t.typography.small.lineHeight },
  line: { width: '80%', height: t.typography.subtitle.lineHeight },
  shortLine: { width: '50%', height: t.typography.caption.lineHeight },
  strip: { marginTop: t.spacing.md, height: t.stopStrip.line },
}));
