import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';

import { Text } from '@/components/shared/ui';
import { ROUTES } from '@/helpers/routes';
import { useAuthStore } from '@/store/auth';
import { makeStyles, spacing } from '@/theme';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

/** Header button to the profile, showing the driver's initials. */
export function ProfileButton() {
  const { t } = useTranslation('assignments');
  const styles = useStyles();
  const router = useRouter();
  const name = useAuthStore((s) => s.user?.name) ?? '';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('profileButton', { name })}
      hitSlop={spacing.xs}
      onPress={() => router.push(ROUTES.PROFILE)}
      style={({ pressed }) => [styles.root, pressed && styles.pressed]}
    >
      <Text variant="plate" style={styles.text}>
        {initials(name)}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    width: t.tapTarget.min - t.spacing.sm,
    height: t.tapTarget.min - t.spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    borderWidth: 1,
    borderColor: t.colors.textMuted,
  },
  text: { letterSpacing: 0 },
  pressed: { backgroundColor: t.colors.surface },
}));
