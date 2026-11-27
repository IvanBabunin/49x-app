import {
  MaterialDesignIcons,
  type MaterialDesignIconsIconName,
} from '@react-native-vector-icons/material-design-icons';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { makeStyles, useTheme } from '@/theme';
import type { AssignmentStatus } from '@/types/models/assignment';

import { Text } from './Text';

type StatusPillProps = {
  status: AssignmentStatus;
};

const ICONS: Record<AssignmentStatus, MaterialDesignIconsIconName> = {
  not_started: 'clock-outline',
  on_the_way: 'bus-side',
  arrived_at_pickup: 'map-marker-check',
  in_progress: 'account-group',
  completed: 'check-circle',
  cancelled: 'cancel',
};

export function StatusPill({ status }: StatusPillProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const theme = useTheme();
  const tint = theme.status[status];
  const label = t(`status.${status}`);

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={t('status.a11y', { status: label })}
      style={[styles.root, { backgroundColor: tint.bg }]}
    >
      <MaterialDesignIcons
        testID={`status-icon-${status}`}
        name={ICONS[status]}
        size={theme.typography.small.lineHeight}
        color={tint.fg}
      />
      <Text variant="small" style={[styles.label, { color: tint.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: t.spacing.xs,
    paddingVertical: t.spacing.xs,
    paddingHorizontal: t.spacing.sm + t.spacing.xs,
    borderRadius: t.radius.full,
  },
  label: { flexShrink: 1 },
}));
