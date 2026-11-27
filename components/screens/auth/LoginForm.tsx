import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { Pressable, View } from 'react-native';

import { FormInput } from '@/components/shared/forms';
import { Button, Text } from '@/components/shared/ui';
import { isApiError } from '@/helpers/api/errors';
import { useLogin } from '@/hooks/api/auth/useLogin';
import { makeStyles, useTheme } from '@/theme';
import { DEMO_LOGIN, loginSchema, type LoginForm as LoginFormValues } from '@/types/forms/login';

export function LoginForm() {
  const { t } = useTranslation(['auth', 'common']);
  const styles = useStyles();
  const theme = useTheme();
  const login = useLogin();
  const { control, handleSubmit, setValue } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  const onSubmit = handleSubmit((values) => login.mutate(values));

  const fillDemo = () => {
    setValue('identifier', DEMO_LOGIN.identifier, { shouldValidate: true });
    setValue('password', DEMO_LOGIN.password, { shouldValidate: true });
  };

  const errorText =
    login.error && isApiError(login.error) && login.error.isUnauthorized
      ? t('errors.invalidCredentials')
      : login.error
        ? t('common:errors.generic')
        : null;

  return (
    <View style={styles.root}>
      <FormInput
        control={control}
        name="identifier"
        label={t('login.identifier')}
        accessibilityLabel={t('login.identifier')}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        textContentType="username"
      />
      <FormInput
        control={control}
        name="password"
        label={t('login.password')}
        accessibilityLabel={t('login.password')}
        secureTextEntry
        autoComplete="password"
        textContentType="password"
        onSubmitEditing={onSubmit}
      />
      {errorText ? (
        <Text color="notice" accessibilityRole="alert">
          {errorText}
        </Text>
      ) : null}
      <Button title={t('login.submit')} onPress={onSubmit} loading={login.isPending} />
      <Pressable
        onPress={fillDemo}
        accessibilityRole="button"
        style={({ pressed }) => [styles.demo, pressed && styles.pressed]}
      >
        <MaterialDesignIcons
          name="account-circle-outline"
          size={theme.typography.title.lineHeight}
          color={theme.colors.primary}
        />
        <View style={styles.demoText}>
          <Text variant="label">{t('login.demo')}</Text>
          <Text variant="caption" color="textMuted">
            {t('login.demoHint', DEMO_LOGIN)}
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing.lg },
  demo: {
    minHeight: t.tapTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    marginTop: t.spacing.sm,
    paddingVertical: t.spacing.md,
    paddingHorizontal: t.spacing.lg,
    borderRadius: t.radius.lg,
    borderCurve: 'continuous',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadows.card,
    borderWidth: t.hairline.width,
    borderColor: t.hairline.color,
  },
  demoText: { flex: 1, gap: t.spacing.xs / 2 },
  pressed: { opacity: 0.7 },
}));
