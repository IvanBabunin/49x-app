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
  onAcknowledge: () => void;
};

const ICON = {
  updated: 'swap-horizontal',
  added: 'plus-circle-outline',
  cancelled: 'cancel',
} as const;

/** A dispatcher change the driver has not confirmed yet: what changed, and Acknowledge. */
export function ChangeBanner({ change, loading, error, onAcknowledge }: ChangeBannerProps) {
  const { t } = useTranslation('assignments');
  const styles = useStyles();
  const theme = useTheme();

  return (
    <View style={styles.root} accessibilityRole="alert">
      <View style={styles.title}>
        <MaterialDesignIcons
          name={ICON[change.kind]}
          size={theme.typography.subtitle.lineHeight}
          color={theme.colors.action}
        />
        <Text variant="subtitle" style={styles.grow}>
          {t(`change.${change.kind}`, { time: formatClock(change.changedAt) })}
        </Text>
      </View>
      {change.changes.length ? <ChangeDiff changes={change.changes} /> : null}
      {error ? (
        <Text variant="label" color="danger">
          {error}
        </Text>
      ) : null}
      <Button title={t('change.acknowledge')} loading={loading} onPress={onAcknowledge} />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    gap: t.spacing.md,
    padding: t.spacing.lg,
    borderRadius: t.radius.md,
    borderWidth: 1,
    borderColor: t.colors.action,
    backgroundColor: t.colors.surface,
  },
  title: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  grow: { flex: 1 },
}));
