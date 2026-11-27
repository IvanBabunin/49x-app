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
};

/**
 * The browser build's stack header, kept inside the same phone-width column as the screens.
 * Native builds use the platform header.
 */
export function WebHeader({ title, onBack, right }: WebHeaderProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View style={styles.backdrop}>
      <View style={styles.bar}>
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('actions.back')}
            onPress={onBack}
            style={styles.back}
          >
            <MaterialDesignIcons name="arrow-left" size={24} color={theme.colors.text} />
          </Pressable>
        ) : null}
        <Text variant="actionLabel" style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {right}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  backdrop: { backgroundColor: t.colors.backdrop },
  bar: {
    width: '100%',
    maxWidth: contentMaxWidth,
    alignSelf: 'center',
    minHeight: t.tapTarget.action,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
    paddingHorizontal: t.spacing.lg,
    backgroundColor: t.colors.background,
  },
  back: {
    minWidth: t.tapTarget.min,
    minHeight: t.tapTarget.min,
    justifyContent: 'center',
  },
  title: { flex: 1 },
}));
