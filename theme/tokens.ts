import type { TextStyle } from 'react-native';

/**
 * Design tokens. Components take colors and spacing ONLY from here.
 * Direction: "Route Strip" — calm white cards on a soft grey-green ground, one green for
 * progress, selection and the single primary button, a quiet red for dispatcher changes.
 * Night is the same world on a dark ground, not a different look.
 */
const palette = {
  ground: '#F4F6F5',
  card: '#FFFFFF',
  cardMuted: '#E8EDEA',
  ink: '#17211D',
  inkMuted: '#5E6B66',
  rule: '#D3DAD7',
  green: '#0F7B5F',
  noticeRed: '#9C2A12',
  noticeWash: '#FFF1EE',
  white: '#FFFFFF',
  nightGround: '#111714',
  nightCard: '#1A221E',
  nightCardMuted: '#242E29',
  nightCardRaised: '#35423C',
  nightInk: '#EAF0ED',
  nightInkMuted: '#9DABA5',
  nightRule: '#2F3A35',
  nightGreen: '#3FB68E',
  nightOnGreen: '#0A1F17',
  nightNoticeRed: '#F4A08C',
  nightNoticeWash: '#2C1A15',
};

export const lightColors = {
  /** The ground every screen sits on, also around the phone column on web. */
  background: palette.ground,
  /** Cards, sheets, inputs. */
  surface: palette.card,
  /** Placeholders and pressed rows on a card. */
  surfaceMuted: palette.cardMuted,
  /** The selected segment on a `surfaceMuted` track: lifts off it in both themes. */
  surfaceRaised: palette.card,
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
  surfaceMuted: palette.nightCardMuted,
  surfaceRaised: palette.nightCardRaised,
  text: palette.nightInk,
  textMuted: palette.nightInkMuted,
  border: palette.nightRule,
  primary: palette.nightGreen,
  onPrimary: palette.nightOnGreen,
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
  not_started: { fg: '#B5C2BC', bg: '#242E29' },
  on_the_way: { fg: '#7FD3B4', bg: '#173027' },
  arrived_at_pickup: { fg: '#7FD3B4', bg: '#183A2E' },
  in_progress: { fg: '#8FE0C2', bg: '#1B4535' },
  completed: { fg: '#9DABA5', bg: '#1E2622' },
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
export const stopStrip = { dot: 14, dotLarge: 18, ring: 3, line: 3 } as const;

/** Width of the phone column on web and tablets. */
export const contentMaxWidth = 480;

/** Family names are the keys `useFonts` registers in `app/_layout.tsx`. */
export const fonts = {
  regular: 'AtkinsonHyperlegibleNext_400Regular',
  medium: 'AtkinsonHyperlegibleNext_600SemiBold',
  bold: 'AtkinsonHyperlegibleNext_700Bold',
  heavy: 'AtkinsonHyperlegibleNext_800ExtraBold',
} as const;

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
  ...shared,
};
export const darkTheme: Theme = {
  dark: true,
  colors: darkColors,
  status: darkStatus,
  shadows: darkShadows,
  ...shared,
};
