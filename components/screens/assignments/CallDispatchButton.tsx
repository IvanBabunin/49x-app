import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, Pressable } from 'react-native';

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
      // iOS draws its own glass around header items; Android's solid header needs the circle.
      style={({ pressed }) => Platform.OS === 'android' && [styles.root, pressed && styles.pressed]}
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
    width: t.tapTarget.min - t.spacing.xs,
    height: t.tapTarget.min - t.spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
    backgroundColor: t.colors.surface,
    borderWidth: t.hairline.width,
    borderColor: t.hairline.color,
  },
  pressed: { backgroundColor: t.colors.surfaceMuted },
}));
