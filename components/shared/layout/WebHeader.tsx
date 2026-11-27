import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { contentMaxWidth, makeStyles, useTheme } from '@/theme';

type WebHeaderProps = {
  title: string;
  onBack?: () => void;
  right?: ReactNode;
  /** Top-level screens: the title in large-title type, like the iOS large title. */
  large?: boolean;
};

/**
 * The browser build's stack header, kept inside the same phone-width column as the screens.
 * Native builds use the platform header.
 */
export function WebHeader({ title, onBack, right, large = false }: WebHeaderProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View style={styles.backdrop}>
      <View style={[styles.bar, !onBack && styles.barRoot, large && styles.barLarge]}>
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('actions.back')}
            onPress={onBack}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          >
            <MaterialDesignIcons
              name="chevron-left"
              size={theme.typography.largeTitle.lineHeight}
              color={theme.colors.primary}
            />
          </Pressable>
        ) : null}
        <Text
          variant={large ? 'largeTitle' : 'subtitle'}
          accessibilityRole="header"
          style={styles.title}
          numberOfLines={1}
        >
          {title}
        </Text>
        {right}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  backdrop: { backgroundColor: t.colors.background },
  bar: {
    width: '100%',
    maxWidth: contentMaxWidth,
    alignSelf: 'center',
    minHeight: t.tapTarget.action,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.xs,
    paddingHorizontal: t.spacing.sm,
    backgroundColor: t.colors.background,
  },
  barRoot: { paddingHorizontal: t.spacing.lg + t.spacing.xs },
  barLarge: {
    paddingTop: t.spacing.lg,
    paddingBottom: t.spacing.xs,
    paddingHorizontal: t.spacing.lg + t.spacing.xs,
  },
  back: {
    minWidth: t.tapTarget.min,
    minHeight: t.tapTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.full,
  },
  pressed: { backgroundColor: t.colors.surfaceMuted },
  title: { flex: 1 },
}));
