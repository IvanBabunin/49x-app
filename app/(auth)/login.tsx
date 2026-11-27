import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { LoginForm } from '@/components/screens/auth/LoginForm';
import { Screen } from '@/components/shared/layout';
import { Text } from '@/components/shared/ui';
import { makeStyles } from '@/theme';

export default function LoginScreen() {
  const { t } = useTranslation('auth');
  const styles = useStyles();
  return (
    <Screen scroll edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text variant="eyebrow" color="action">
          {t('login.eyebrow')}
        </Text>
        <Text variant="display" accessibilityRole="header">
          {t('login.title')}
        </Text>
        <Text color="textMuted">{t('login.subtitle')}</Text>
      </View>
      <LoginForm />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  header: {
    gap: t.spacing.sm,
    paddingTop: t.spacing.xxl,
    paddingBottom: t.spacing.xl,
    marginBottom: t.spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: t.colors.border,
  },
}));
