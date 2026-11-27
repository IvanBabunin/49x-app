import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Button, Text } from '@/components/shared/ui';
import { formatClock } from '@/helpers/format/assignment-time';
import { makeStyles, useTheme } from '@/theme';
import type { PendingChange } from '@/types/models/assignment';

import { ChangeDiff } from './ChangeDiff';

type ChangeBannerProps = {
  change: PendingChange;
  loading: boolean;
  error?: string | null;
  /** False while the job's own status button is live, so the screen keeps one primary action. */
  primary: boolean;
  onAcknowledge: () => void;
};

const ICON = {
  updated: 'swap-horizontal',
  added: 'plus-circle-outline',
  cancelled: 'cancel',
} as const;

/** A dispatcher change the driver has not confirmed yet: what changed, and Acknowledge. */
export function ChangeBanner({
  change,
  loading,
  error,
  primary,
  onAcknowledge,
}: ChangeBannerProps) {
  const { t } = useTranslation('assignments');
  const styles = useStyles();
  const theme = useTheme();

  return (
    <View style={styles.root} accessibilityRole="alert">
      <View style={styles.header}>
        <MaterialDesignIcons
          name={ICON[change.kind]}
          size={theme.typography.label.lineHeight}
          color={theme.colors.notice}
        />
        <Text variant="label" color="notice" style={styles.grow}>
          {t(`change.${change.kind}`, { time: formatClock(change.changedAt) })}
        </Text>
      </View>
      <View style={styles.body}>
        {change.changes.length ? <ChangeDiff changes={change.changes} /> : null}
        {error ? (
          <Text variant="label" color="notice">
            {error}
          </Text>
        ) : null}
        <Button
          title={t('change.acknowledge')}
          variant={primary ? 'primary' : 'secondary'}
          loading={loading}
          onPress={onAcknowledge}
        />
      </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
    paddingVertical: t.spacing.sm + t.spacing.xs,
    paddingHorizontal: t.spacing.lg,
    backgroundColor: t.colors.noticeSurface,
  },
  body: { gap: t.spacing.md, paddingHorizontal: t.spacing.lg, paddingBottom: t.spacing.lg },
  grow: { flex: 1 },
}));
