import { ActivityIndicator, Pressable } from 'react-native';

import { Text } from '@/components/shared/ui';
import { makeStyles, useTheme } from '@/theme';

type SignOutRowProps = {
  title: string;
  loading: boolean;
  onPress: () => void;
};

/** A grouped-list row: full width, centred, in the notice colour. */
export function SignOutRow({ title, loading, onPress }: SignOutRowProps) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: loading, busy: loading }}
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [styles.root, pressed && styles.pressed]}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors.notice} />
      ) : (
        <Text variant="subtitle" color="notice" align="center">
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  root: {
    minHeight: t.tapTarget.min,
    paddingVertical: t.spacing.md,
    paddingHorizontal: t.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.lg,
    borderCurve: 'continuous',
    backgroundColor: t.colors.surface,
    boxShadow: t.shadows.card,
    borderWidth: t.hairline.width,
    borderColor: t.hairline.color,
  },
  pressed: { backgroundColor: t.colors.surfaceMuted },
}));
