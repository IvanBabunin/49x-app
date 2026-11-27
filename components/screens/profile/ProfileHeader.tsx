import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { makeStyles } from '@/theme';
import type { User } from '@/types/models/user';

type ProfileHeaderProps = {
  user: User;
};

export function ProfileHeader({ user }: ProfileHeaderProps) {
  const { t } = useTranslation('profile');
  const styles = useStyles();
  const rows = [
    [t('driverId'), user.id.toUpperCase()],
    [t('phone'), user.phone],
    [t('email'), user.email],
  ] as const;

  return (
    <View style={styles.root}>
      <Text variant="largeTitle" accessibilityRole="header">
        {user.name}
      </Text>
      <View style={styles.card}>
        {rows.map(([label, value], index) => (
          <View key={label} style={[styles.row, index > 0 && styles.divided]}>
            <Text variant="label" color="textMuted">
              {label}
            </Text>
            <Text variant="label" selectable style={styles.value} numberOfLines={1}>
              {value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing.lg, paddingTop: t.spacing.sm },
  card: {
    paddingHorizontal: t.spacing.lg,
    borderRadius: t.radius.lg,
    borderCurve: 'continuous',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadows.card,
    borderWidth: t.hairline.width,
    borderColor: t.hairline.color,
  },
  row: {
    minHeight: t.tapTarget.min + t.spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.spacing.lg,
  },
  divided: { borderTopWidth: 1, borderTopColor: t.colors.border },
  value: { flexShrink: 1 },
}));
