import type { ReactNode } from 'react';
import { ScrollView, View, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { contentMaxWidth, makeStyles } from '@/theme';

import { NightGlow } from './NightGlow';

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
      <NightGlow />
      <SafeAreaView edges={edges} style={styles.root}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={content}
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
  // On wide screens (web, tablets) the app sits in a phone-width column on the same ground,
  // so the column is transparent and the night glow can spread past its edges.
  backdrop: { flex: 1, backgroundColor: t.colors.background },
  root: {
    flex: 1,
    width: '100%',
    maxWidth: contentMaxWidth,
    alignSelf: 'center',
  },
  fill: { flex: 1 },
  padded: { padding: t.spacing.lg, gap: t.spacing.lg },
}));
