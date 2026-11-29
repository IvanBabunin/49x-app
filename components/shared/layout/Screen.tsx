import type { ReactNode } from 'react';
import { Platform, ScrollView, View, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { contentMaxWidth, makeStyles } from '@/theme';

import { glowStyle, GroundGlow } from './GroundGlow';

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  /** With a navigation header above the screen, the top inset is not needed. */
  edges?: Edge[];
  contentStyle?: ViewStyle;
};

export function Screen({
  children,
  scroll = false,
  padded = true,
  edges = ['bottom'],
  contentStyle,
}: ScreenProps) {
  const styles = useStyles();
  const content = [padded && styles.padded, contentStyle];

  return (
    <View style={styles.backdrop}>
      <GroundGlow />
      <SafeAreaView edges={edges} style={styles.root}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={[styles.grow, ...content]}
            keyboardShouldPersistTaps="handled"
            contentInsetAdjustmentBehavior="automatic"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.fill, ...content]}>{children}</View>
        )}
      </SafeAreaView>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  // The navigator paints the ground (`groundStyle`); a painted view here would stop iOS from
  // collapsing the large title. Android has no large title and its stack cannot draw the glow,
  // so the glow lives here on Android only. On wide screens the column sits on that ground.
  backdrop: { flex: 1, ...(Platform.OS === 'android' && glowStyle(t)) },
  root: {
    flex: 1,
    width: '100%',
    maxWidth: contentMaxWidth,
    alignSelf: 'center',
  },
  fill: { flex: 1 },
  // Lets centred states (EmptyState, ErrorState) fill the height inside the scroll view.
  grow: { flexGrow: 1 },
  padded: { padding: t.spacing.lg, gap: t.spacing.lg },
}));
