import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable } from 'react-native';

import { telUrl } from '@/helpers/links';
import { useAuthStore } from '@/store/auth';
import { makeStyles, useTheme } from '@/theme';

/** In the header, away from the status action: a mis-tap there must not call anyone. */
export function CallDispatchButton() {
  const { t } = useTranslation('assignments');
  const styles = useStyles();
  const theme = useTheme();
  const phone = useAuthStore((s) => s.user?.dispatchPhone);
  if (!phone) return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('details.callDispatch')}
      onPress={() => void Linking.openURL(telUrl(phone))}
      style={({ pressed }) => [styles.root, pressed && styles.pressed]}
    >
      <MaterialDesignIcons
        name="phone-outline"
        size={theme.typography.subtitle.lineHeight}
        color={theme.colors.text}
      />
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    width: t.tapTarget.min,
    height: t.tapTarget.min - t.spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    borderWidth: 1,
    borderColor: t.colors.textMuted,
  },
  pressed: { backgroundColor: t.colors.surface },
}));
