import { Platform, type TextStyle } from 'react-native';

/**
 * Design tokens. Components take colors and spacing ONLY from here.
 * Direction: "Route Strip" — calm white cards on a soft grey-green ground, one green for
 * progress, selection and the single primary button, a quiet red for dispatcher changes.
 * Night is "Moonlight": a navy ground under an ambient glow, translucent cards with a
 * hairline edge, frosted sheets, and the same route green.
 */
const palette = {
  ground: '#F4F6F5',
  card: '#FFFFFF',
  dayCard: 'rgba(255, 255, 255, 0.7)',
  cardMuted: '#E8EDEA',
  ink: '#17211D',
  inkMuted: '#5E6B66',
  rule: '#D3DAD7',
  green: '#0F7B5F',
  noticeRed: '#9C2A12',
  noticeWash: '#FFF1EE',
  white: '#FFFFFF',
  nightGround: '#0B0F17',
  nightCard: 'rgba(22, 28, 40, 0.55)',
  nightCardSolid: '#121722',
  nightCardMuted: '#1C2331',
  nightCardRaised: '#323C50',
  nightSheet: 'rgba(12, 16, 24, 0.64)',
  daySheet: 'rgba(255, 255, 255, 0.25)',
  nightHairline: 'rgba(255, 255, 255, 0.08)',
  nightInk: '#EEF1F6',
  nightInkMuted: '#A1A9B8',
  nightRule: '#343D4F',
  nightNoticeRed: '#F4A08C',
  nightNoticeWash: '#2A1A1F',
  nightGlowBlue: '#2B3F6B',
  nightGlowTeal: '#3D5C5C',
  dayGlowGreen: '#CFE8DD',
  dayGlowSky: '#D9E4F2',
};

export const lightColors = {
  /** The ground every screen sits on, also around the phone column on web. */
  background: palette.ground,
  /** Cards and inputs. Translucent in both themes so the ground glow shows through. */
  surface: palette.dayCard,
  /** An opaque `surface` for hollow dots that sit on a line. */
  surfaceSolid: palette.card,
  /** Placeholders and pressed rows on a card. */
  surfaceMuted: palette.cardMuted,
  /** The selected segment on a `surfaceMuted` track: lifts off it in both themes. */
  surfaceRaised: palette.card,
  /** Bottom sheets: the translucent tint over a system blur, in both themes. */
  sheet: palette.daySheet,
  text: palette.ink,
  textMuted: palette.inkMuted,
  border: palette.rule,
  /** Progress, selection and the one primary button per screen. */
  primary: palette.green,
  onPrimary: palette.white,
  /** Dispatcher changes, cancellations and errors. */
  notice: palette.noticeRed,
  noticeSurface: palette.noticeWash,
  /** Snackbars and banners: ink on the light ground. */
  inverse: palette.ink,
  onInverse: palette.white,
};

export type Colors = typeof lightColors;

export const darkColors: Colors = {
  background: palette.nightGround,
  surface: palette.nightCard,
  surfaceSolid: palette.nightCardSolid,
  surfaceMuted: palette.nightCardMuted,
  surfaceRaised: palette.nightCardRaised,
  sheet: palette.nightSheet,
  text: palette.nightInk,
  textMuted: palette.nightInkMuted,
  border: palette.nightRule,
  primary: palette.green,
  onPrimary: palette.white,
  notice: palette.nightNoticeRed,
  noticeSurface: palette.nightNoticeWash,
  inverse: palette.nightInk,
  onInverse: palette.nightGround,
};

type Tint = { fg: string; bg: string };

/** Quiet tint per assignment status; keys match `AssignmentStatus`. */
export type StatusColors = {
  not_started: Tint;
  on_the_way: Tint;
  arrived_at_pickup: Tint;
  in_progress: Tint;
  completed: Tint;
  cancelled: Tint;
};

const lightStatus: StatusColors = {
  not_started: { fg: '#4A5752', bg: '#E8EDEA' },
  on_the_way: { fg: '#0F6B53', bg: '#E3F2EC' },
  arrived_at_pickup: { fg: '#0F6B53', bg: '#DCEFE7' },
  in_progress: { fg: '#0B5E48', bg: '#D2EBE0' },
  completed: { fg: '#5E6B66', bg: '#EDF0EE' },
  cancelled: { fg: palette.noticeRed, bg: palette.noticeWash },
};

const darkStatus: StatusColors = {
  not_started: { fg: '#B4BCCB', bg: '#1C2331' },
  on_the_way: { fg: '#8CD3B8', bg: '#132A25' },
  arrived_at_pickup: { fg: '#8CD3B8', bg: '#163229' },
  in_progress: { fg: '#A3E0C8', bg: '#1A3B30' },
  completed: { fg: '#A1A9B8', bg: '#161B25' },
  cancelled: { fg: palette.nightNoticeRed, bg: palette.nightNoticeWash },
};

/** Offset and blur, never a zero-offset halo. */
type Shadows = { card: string; sheet: string };

const lightShadows: Shadows = {
  card: '0px 1px 2px rgba(23, 33, 29, 0.06), 0px 4px 12px rgba(23, 33, 29, 0.06)',
  sheet: '0px -2px 6px rgba(23, 33, 29, 0.05), 0px -8px 24px rgba(23, 33, 29, 0.08)',
};

const darkShadows: Shadows = {
  card: '0px 1px 2px rgba(0, 0, 0, 0.35), 0px 4px 12px rgba(0, 0, 0, 0.25)',
  sheet: '0px -2px 6px rgba(0, 0, 0, 0.3), 0px -8px 24px rgba(0, 0, 0, 0.35)',
};

/** The edge of cards and sheets: none by day, a light hairline on the translucent night cards. */
type Hairline = { width: number; color: string };

const lightHairline: Hairline = { width: 0, color: 'transparent' };
const darkHairline: Hairline = { width: 1, color: palette.nightHairline };

/** Two soft colour fields on the ground behind the content, in both themes. */
export type Glow = { colors: readonly [string, string]; opacity: number };

const lightGlow: Glow = { colors: [palette.dayGlowGreen, palette.dayGlowSky], opacity: 0.7 };
const darkGlow: Glow = { colors: [palette.nightGlowBlue, palette.nightGlowTeal], opacity: 0.4 };

/** The system blur under bottom sheets (expo-blur `tint` and `intensity`), in both themes. */
export type Frost = { tint: 'light' | 'dark'; intensity: number };

const lightFrost: Frost = { tint: 'light', intensity: 80 };
const darkFrost: Frost = { tint: 'dark', intensity: 80 };

/** Night-only atmosphere; `null` by day. A small light rides the stop strip. */
export type Ambient = {
  busLight: string;
};

const darkAmbient: Ambient = {
  busLight: palette.white,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export const tapTarget = { min: 48, action: 56 } as const;

/** The stop strip: dot, ring and line sizes. `dotLarge` is the vertical itinerary. */
export const stopStrip = { dot: 14, dotLarge: 18, ring: 3, line: 3, bus: 8 } as const;

/** Width of the phone column on web and tablets. */
export const contentMaxWidth = 480;

/**
 * Family names. The fonts are embedded by the expo-font config plugin: iOS finds them by the
 * PostScript name inside the file, Android by the file name. Web registers the file names with
 * `useFonts` in `app/_layout.tsx`.
 */
export const fonts = Platform.select({
  ios: {
    regular: 'AtkinsonHyperlegibleNext-Regular',
    medium: 'AtkinsonHyperlegibleNext-SemiBold',
    bold: 'AtkinsonHyperlegibleNext-Bold',
    heavy: 'AtkinsonHyperlegibleNext-ExtraBold',
  },
  default: {
    regular: 'AtkinsonHyperlegibleNext_400Regular',
    medium: 'AtkinsonHyperlegibleNext_600SemiBold',
    bold: 'AtkinsonHyperlegibleNext_700Bold',
    heavy: 'AtkinsonHyperlegibleNext_800ExtraBold',
  },
});

const tabularNums: TextStyle['fontVariant'] = ['tabular-nums'];

export const typography = {
  /** The pickup time on Next up and details. */
  time: {
    fontFamily: fonts.heavy,
    fontSize: 52,
    lineHeight: 58,
    letterSpacing: -1,
    fontVariant: tabularNums,
  },
  /** The start time on a card. */
  timeRow: {
    fontFamily: fonts.heavy,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.3,
    fontVariant: tabularNums,
  },
  /** Top-level screen titles: "My shifts", the driver's name. */
  largeTitle: { fontFamily: fonts.heavy, fontSize: 32, lineHeight: 38, letterSpacing: -0.4 },
  title: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28 },
  /** The one big status button. */
  actionLabel: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24 },
  subtitle: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 24 },
  label: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 20 },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  /** Small field labels, section labels, the `+1` marker. Sentence case, never caps. */
  small: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18 },
} as const;

/**
 * How far each role follows the system text size. Big times stop early so a time never
 * wraps or truncates; reading text keeps growing further, and layouts reflow at
 * `stackedFontScale` instead of squeezing.
 */
export const fontScaleCap: Record<keyof typeof typography, number> = {
  time: 1.2,
  timeRow: 1.3,
  largeTitle: 1.3,
  title: 1.4,
  actionLabel: 1.4,
  subtitle: 1.6,
  body: 1.8,
  label: 1.6,
  caption: 1.6,
  small: 1.5,
};

/** From this system text size, side-by-side rows stack so text keeps its full width. */
export const stackedFontScale = 1.3;

export type Theme = {
  dark: boolean;
  colors: Colors;
  status: StatusColors;
  shadows: Shadows;
  hairline: Hairline;
  glow: Glow;
  frost: Frost;
  ambient: Ambient | null;
  spacing: typeof spacing;
  radius: typeof radius;
  tapTarget: typeof tapTarget;
  stopStrip: typeof stopStrip;
  typography: typeof typography;
};

const shared = { spacing, radius, tapTarget, stopStrip, typography };

export const lightTheme: Theme = {
  dark: false,
  colors: lightColors,
  status: lightStatus,
  shadows: lightShadows,
  hairline: lightHairline,
  glow: lightGlow,
  frost: lightFrost,
  ambient: null,
  ...shared,
};
export const darkTheme: Theme = {
  dark: true,
  colors: darkColors,
  status: darkStatus,
  shadows: darkShadows,
  hairline: darkHairline,
  glow: darkGlow,
  frost: darkFrost,
  ambient: darkAmbient,
  ...shared,
};
