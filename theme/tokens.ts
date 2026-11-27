import type { TextStyle } from 'react-native';

/**
 * Design tokens. Components take colors and spacing ONLY from here.
 * Direction: "departure board" — dark transit signage, condensed tabular numerals,
 * one amber signal for "act now", muted status tints, hairline rows instead of cards.
 */
const palette = {
  board: '#0E1013',
  boardRaised: '#171A1F',
  boardLine: '#2A2F37',
  boardBackdrop: '#07080A',
  chalk: '#ECEAE4',
  chalkMuted: '#9AA0A8',
  paper: '#F5F3EE',
  paperRaised: '#FFFFFF',
  paperLine: '#D6D2C8',
  paperBackdrop: '#E4E0D6',
  ink: '#0B0D10',
  inkMuted: '#565B62',
  amber: '#FFB020',
  amberDeep: '#F2A100',
  amberInk: '#1A1204',
  plate: '#F7F7F2',
  plateInk: '#111214',
  plateBand: '#1D3C9A',
  plateStars: '#FFD21F',
};

export const lightColors = {
  background: palette.paper,
  surface: palette.paperRaised,
  /** Outside the phone-width column on wide screens. */
  backdrop: palette.paperBackdrop,
  text: palette.ink,
  textMuted: palette.inkMuted,
  border: palette.paperLine,
  primary: palette.ink,
  onPrimary: palette.paper,
  /** "Act now" only: the next status action, Needs attention, Changed. Never a status. */
  action: palette.amberDeep,
  onAction: palette.amberInk,
  /** Dark surface on a light screen (and the reverse): banners, snackbars. */
  inverse: palette.ink,
  onInverse: palette.paper,
  success: '#2F6A1B',
  warning: '#8A5A00',
  danger: '#A3271D',
  plate: palette.plate,
  onPlate: palette.plateInk,
  plateBand: palette.plateBand,
  plateStars: palette.plateStars,
};

export type Colors = typeof lightColors;

export const darkColors: Colors = {
  background: palette.board,
  surface: palette.boardRaised,
  backdrop: palette.boardBackdrop,
  text: palette.chalk,
  textMuted: palette.chalkMuted,
  border: palette.boardLine,
  primary: palette.chalk,
  onPrimary: palette.board,
  action: palette.amber,
  onAction: palette.amberInk,
  inverse: palette.chalk,
  onInverse: palette.board,
  success: '#9AD37F',
  warning: '#E8B866',
  danger: '#E58F86',
  plate: palette.plate,
  onPlate: palette.plateInk,
  plateBand: palette.plateBand,
  plateStars: palette.plateStars,
};

type Tint = { fg: string; bg: string };

/** Muted tint per assignment status; keys match `AssignmentStatus`. */
export type StatusColors = {
  not_started: Tint;
  on_the_way: Tint;
  arrived_at_pickup: Tint;
  in_progress: Tint;
  completed: Tint;
  cancelled: Tint;
};

const lightStatus: StatusColors = {
  not_started: { fg: '#3F444B', bg: '#E6E3DC' },
  on_the_way: { fg: '#1F4E8C', bg: '#DCE6F2' },
  arrived_at_pickup: { fg: '#0E5E55', bg: '#D5EBE7' },
  in_progress: { fg: '#2F6A1B', bg: '#DDEBD3' },
  completed: { fg: '#5C6168', bg: '#ECEAE5' },
  cancelled: { fg: '#A3271D', bg: '#F5DEDB' },
};

const darkStatus: StatusColors = {
  not_started: { fg: '#C2C7CE', bg: '#1F2329' },
  on_the_way: { fg: '#9DC0EC', bg: '#15253A' },
  arrived_at_pickup: { fg: '#86D3C8', bg: '#112E2A' },
  in_progress: { fg: '#A6D98C', bg: '#1A2D15' },
  completed: { fg: '#8A919A', bg: '#16191D' },
  cancelled: { fg: '#EC9A91', bg: '#381916' },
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
  sm: 3,
  md: 6,
  lg: 10,
  full: 999,
} as const;

export const tapTarget = { min: 48, action: 56 } as const;

/** Width of the phone column on web and tablets. */
export const contentMaxWidth = 480;

/** Family names are the keys `useFonts` registers in `app/_layout.tsx`. */
export const fonts = {
  display: 'SofiaSansExtraCondensed_700Bold',
  displayHeavy: 'SofiaSansExtraCondensed_800ExtraBold',
  body: 'AtkinsonHyperlegibleNext_400Regular',
  bodyMedium: 'AtkinsonHyperlegibleNext_600SemiBold',
  bodyBold: 'AtkinsonHyperlegibleNext_700Bold',
} as const;

const tabularNums: TextStyle['fontVariant'] = ['tabular-nums'];

export const typography = {
  /** Board time column: departure-board numerals. */
  time: {
    fontFamily: fonts.displayHeavy,
    fontSize: 64,
    lineHeight: 64,
    fontVariant: tabularNums,
  },
  timeRow: {
    fontFamily: fonts.displayHeavy,
    fontSize: 36,
    lineHeight: 38,
    fontVariant: tabularNums,
  },
  plate: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 24,
    letterSpacing: 1.5,
    fontVariant: tabularNums,
  },
  display: { fontFamily: fonts.displayHeavy, fontSize: 44, lineHeight: 44, letterSpacing: 0.5 },
  /** Board column headers ("DEPARTS", "BUS"). */
  eyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  actionLabel: {
    fontFamily: fonts.displayHeavy,
    fontSize: 26,
    lineHeight: 28,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: { fontFamily: fonts.displayHeavy, fontSize: 34, lineHeight: 36, letterSpacing: 0.3 },
  subtitle: { fontFamily: fonts.bodyBold, fontSize: 20, lineHeight: 26 },
  body: { fontFamily: fonts.body, fontSize: 17, lineHeight: 24 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 20 },
  caption: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
} as const;

/**
 * How far each role follows the system text size. Board numerals and condensed display type
 * stop early so a time never wraps or truncates; reading text keeps growing further, and
 * layouts reflow at `stackedFontScale` instead of squeezing.
 */
export const fontScaleCap: Record<keyof typeof typography, number> = {
  time: 1.2,
  timeRow: 1.2,
  plate: 1.3,
  display: 1.2,
  eyebrow: 1.3,
  actionLabel: 1.3,
  title: 1.3,
  subtitle: 1.6,
  body: 1.8,
  label: 1.6,
  caption: 1.6,
};

/** From this system text size, side-by-side rows stack so text keeps its full width. */
export const stackedFontScale = 1.3;

export type Theme = {
  dark: boolean;
  colors: Colors;
  status: StatusColors;
  spacing: typeof spacing;
  radius: typeof radius;
  tapTarget: typeof tapTarget;
  typography: typeof typography;
};

const shared = { spacing, radius, tapTarget, typography };

export const lightTheme: Theme = {
  dark: false,
  colors: lightColors,
  status: lightStatus,
  ...shared,
};
export const darkTheme: Theme = { dark: true, colors: darkColors, status: darkStatus, ...shared };
