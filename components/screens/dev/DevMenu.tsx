import { usePathname } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/shared/ui';
import { makeStyles } from '@/theme';

import { DevPanel } from './DevPanel';

/**
 * Floating DEV badge with the current route; opens the dev panel. The root layout
 * renders it only under `__DEV__`: TestFlight and store builds never include it.
 */
export function DevMenu() {
  const styles = useStyles();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <View pointerEvents="box-none" style={styles.root}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open dev menu"
          onPress={() => setOpen(true)}
          style={styles.badge}
        >
          <Text variant="caption" color="onInverse">
            DEV
          </Text>
        </Pressable>
        <View pointerEvents="none" style={styles.pill}>
          <Text variant="caption" numberOfLines={1}>
            {pathname}
          </Text>
        </View>
      </View>
      <DevPanel open={open} onClose={() => setOpen(false)} />
    </>
  );
}

const useStyles = makeStyles((t) => ({
  // Left edge, mid-height: clear of headers, the tab bar and the update banner.
  root: {
    position: 'absolute',
    left: t.spacing.xs,
    top: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.xs,
  },
  badge: {
    paddingHorizontal: t.spacing.sm,
    paddingVertical: t.spacing.xs,
    borderRadius: t.radius.full,
    backgroundColor: t.colors.inverse,
  },
  pill: {
    paddingHorizontal: t.spacing.sm,
    paddingVertical: t.spacing.xs,
    borderRadius: t.radius.full,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.background,
  },
}));
