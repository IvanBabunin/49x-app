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
      <Text variant="eyebrow" color="textMuted">
        {t('eyebrow')}
      </Text>
      <Text variant="display" accessibilityRole="header">
        {user.name}
      </Text>
      <View style={styles.rows}>
        {rows.map(([label, value]) => (
          <View key={label} style={styles.row}>
            <Text variant="eyebrow" color="textMuted">
              {label}
            </Text>
            <Text variant="label" selectable>
              {value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing.sm, paddingTop: t.spacing.lg },
  rows: { marginTop: t.spacing.md, borderTopWidth: 1, borderTopColor: t.colors.border },
  row: {
    minHeight: t.tapTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: t.colors.border,
  },
}));
