import type { ReactNode } from 'react';
import { Platform, ScrollView, View, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { contentMaxWidth, makeStyles } from '@/theme';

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

const DOT_GRID = 6;

const useStyles = makeStyles((t) => ({
  // On wide screens (web, tablets) the app sits in a phone-width column on a dot-matrix board.
  backdrop: {
    flex: 1,
    backgroundColor: t.colors.backdrop,
    ...Platform.select<ViewStyle>({
      web: {
        backgroundImage: `radial-gradient(${t.colors.border} 1px, transparent 1.5px)`,
        backgroundSize: `${DOT_GRID}px ${DOT_GRID}px`,
      } as ViewStyle,
    }),
  },
  root: {
    flex: 1,
    width: '100%',
    maxWidth: contentMaxWidth,
    alignSelf: 'center',
    backgroundColor: t.colors.background,
  },
  fill: { flex: 1 },
  padded: { padding: t.spacing.lg, gap: t.spacing.lg },
}));
