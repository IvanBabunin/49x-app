---
name: Driver app
description: A coach and shuttle driver's day as calm white cards on a soft grey-green ground, each job carrying its stops as a line diagram that fills green.
colors:
  ground: '#F4F6F5'
  card: '#FFFFFF'
  card-muted: '#E8EDEA'
  ink: '#17211D'
  ink-muted: '#5E6B66'
  rule: '#D3DAD7'
  green: '#0F7B5F'
  on-green: '#FFFFFF'
  notice-red: '#9C2A12'
  notice-wash: '#FFF1EE'
  night-ground: '#111714'
  night-card: '#1A221E'
  night-card-muted: '#242E29'
  night-card-raised: '#35423C'
  night-ink: '#EAF0ED'
  night-ink-muted: '#9DABA5'
  night-rule: '#2F3A35'
  night-green: '#3FB68E'
  night-on-green: '#0A1F17'
  night-notice-red: '#F4A08C'
  night-notice-wash: '#2C1A15'
typography:
  time:
    fontFamily: 'Atkinson Hyperlegible Next, system-ui, sans-serif'
    fontSize: '52px'
    fontWeight: 800
    lineHeight: '58px'
    letterSpacing: '-1px'
    fontFeature: 'tnum'
  time-row:
    fontFamily: 'Atkinson Hyperlegible Next, system-ui, sans-serif'
    fontSize: '28px'
    fontWeight: 800
    lineHeight: '34px'
    letterSpacing: '-0.3px'
    fontFeature: 'tnum'
  large-title:
    fontFamily: 'Atkinson Hyperlegible Next, system-ui, sans-serif'
    fontSize: '32px'
    fontWeight: 800
    lineHeight: '38px'
    letterSpacing: '-0.4px'
  title:
    fontFamily: 'Atkinson Hyperlegible Next, system-ui, sans-serif'
    fontSize: '22px'
    fontWeight: 700
    lineHeight: '28px'
  action-label:
    fontFamily: 'Atkinson Hyperlegible Next, system-ui, sans-serif'
    fontSize: '18px'
    fontWeight: 700
    lineHeight: '24px'
  subtitle:
    fontFamily: 'Atkinson Hyperlegible Next, system-ui, sans-serif'
    fontSize: '17px'
    fontWeight: 700
    lineHeight: '23px'
  body:
    fontFamily: 'Atkinson Hyperlegible Next, system-ui, sans-serif'
    fontSize: '17px'
    fontWeight: 400
    lineHeight: '24px'
  label:
    fontFamily: 'Atkinson Hyperlegible Next, system-ui, sans-serif'
    fontSize: '15px'
    fontWeight: 600
    lineHeight: '20px'
  caption:
    fontFamily: 'Atkinson Hyperlegible Next, system-ui, sans-serif'
    fontSize: '13px'
    fontWeight: 400
    lineHeight: '18px'
  small:
    fontFamily: 'Atkinson Hyperlegible Next, system-ui, sans-serif'
    fontSize: '13px'
    fontWeight: 700
    lineHeight: '18px'
rounded:
  sm: '8px'
  md: '12px'
  lg: '16px'
  xl: '24px'
  full: '999px'
spacing:
  xs: '4px'
  sm: '8px'
  md: '12px'
  lg: '16px'
  xl: '24px'
  xxl: '32px'
components:
  button-action:
    backgroundColor: '{colors.green}'
    textColor: '{colors.on-green}'
    typography: '{typography.action-label}'
    rounded: '{rounded.lg}'
    padding: '12px 16px'
    height: '60px'
    width: '100%'
  button-primary:
    backgroundColor: '{colors.green}'
    textColor: '{colors.on-green}'
    typography: '{typography.subtitle}'
    rounded: '{rounded.md}'
    padding: '0 16px'
    height: '48px'
  button-secondary:
    backgroundColor: '{colors.card}'
    textColor: '{colors.ink}'
    typography: '{typography.subtitle}'
    rounded: '{rounded.md}'
    padding: '0 16px'
    height: '48px'
  button-ghost:
    textColor: '{colors.ink}'
    typography: '{typography.subtitle}'
    rounded: '{rounded.md}'
    padding: '0 16px'
    height: '48px'
  input:
    backgroundColor: '{colors.card}'
    textColor: '{colors.ink}'
    typography: '{typography.body}'
    rounded: '{rounded.md}'
    padding: '0 16px'
    height: '56px'
  card:
    backgroundColor: '{colors.card}'
    textColor: '{colors.ink}'
    rounded: '{rounded.lg}'
    padding: '16px'
  sheet:
    backgroundColor: '{colors.card}'
    textColor: '{colors.ink}'
    rounded: '{rounded.xl}'
    padding: '24px 16px 16px'
  notice-row:
    backgroundColor: '{colors.notice-wash}'
    textColor: '{colors.notice-red}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: '12px 16px'
    height: '48px'
  status-pill:
    typography: '{typography.small}'
    rounded: '{rounded.full}'
    padding: '4px 12px'
  segmented-track:
    backgroundColor: '{colors.card-muted}'
    rounded: '{rounded.md}'
    padding: '4px'
  segmented-selected:
    backgroundColor: '{colors.card}'
    textColor: '{colors.ink}'
    rounded: '{rounded.sm}'
    height: '44px'
  snackbar:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.card}'
    typography: '{typography.body}'
    rounded: '{rounded.lg}'
    padding: '8px 8px 8px 16px'
    height: '64px'
---

# Design System: Driver app

## Overview

**Creative North Star: "The Route Strip"**

The line diagram above a bus door, carried into a phone. Every job is a calm white card on a soft grey-green ground, and every card ends in its own stop strip: hollow dots on a grey line that ring, fill and turn green as the driver reports progress. The strip is the status; the driver reads where each job stands without parsing a badge. The same strip, larger and vertical, becomes the itinerary on the details screen, and the same dot-and-rail grammar draws the route in a dispatcher change diff.

The world is light, airy and native. Density is deliberately low: a card shows a big time range, a plate, one "from → to" line, one muted client line, and the strip; nothing else is stacked on the row. Colour is restrained to one green for progress, selection and the single primary action, and one quiet brick red for anything dispatch changed, cancelled, or got wrong. Night is the same world on a dark green-black ground, not a different look, and the app follows the system theme by default.

Type is one family, Atkinson Hyperlegible Next, at four weights, with tabular figures on every time. Times are the loudest thing on any screen and are capped against system text scaling so they never wrap; reading text keeps growing, and side-by-side rows stack once system text passes 1.3x.

**Key Characteristics:**

- White cards (16px radius, continuous corners) with a soft, two-layer offset shadow on a grey-green ground.
- The stop strip on every job: 14px dots, 3px ring, 3px line; filled green as progress, struck red when cancelled.
- One green action per screen, full width, in the thumb zone of a bottom sheet.
- Red only for dispatcher changes, cancellations and errors, always quiet: red text on a pale wash.
- One family, tabular times, sentence case everywhere.
- A phone-width column (480px) on web and tablets, centred on the same ground.

## Colors

A near-neutral grey-green paper world with exactly two voices: green for forward progress, brick red for change.

### Primary

- **Route Green** (`green`): the filled part of the stop strip, the reached and current dots, the full-width action button, focus borders on inputs, the text cursor, header back chevrons, and the completed check. On night, **Night Route Green** (`night-green`) carries the same roles with **Deep Green Ink** (`night-on-green`) as its label colour, so the action stays legible on a bright fill.

### Secondary

- **Dispatch Brick** (`notice-red`) on **Notice Wash** (`notice-wash`): changed or cancelled jobs, the change banner header, the "needs attention" row, field errors, the cancelled strip and its struck stop names. Night uses `night-notice-red` on `night-notice-wash`.

### Neutral

- **Grey-Green Ground** (`ground`): the background of every screen and the area around the phone column on web.
- **Card White** (`card`): cards, the bottom sheet, inputs, the selected segment, the avatar button.
- **Card Muted** (`card-muted`): segmented-control tracks, pressed rows, skeleton placeholders, the neutral inline notice, the blocked-action note.
- **Route Ink** (`ink`): primary text; also the snackbar and update banner fill, with card white text on it.
- **Muted Ink** (`ink-muted`): plates, end times, client lines, stop names, section dates and counts, field labels.
- **Rule Grey** (`rule`): the unfilled strip line and hollow dot rings, hairline dividers inside cards, secondary-button and input borders.
- Night neutrals map one to one: `night-ground`, `night-card`, `night-card-muted`, `night-ink`, `night-ink-muted`, `night-rule`, plus `night-card-raised` so the selected segment still lifts off its track in the dark.

Status pills use a quiet per-status tint pair (foreground on a pale wash of the same hue), green family for active states, grey for not started and completed, brick for cancelled; the values live in the sidecar.

### Named Rules

**The Two Voices Rule.** Green means progress or the one thing to do next; red means dispatch changed something. No third accent, no amber, no decorative colour.

**The One Green Button Rule.** At most one filled green action per screen. Everything else is secondary (white with a rule border), ghost, or a row.

**The Same World At Night Rule.** Dark is a theme of this world, not a second look. Every light role has a night twin; never design a night-only treatment.

## Typography

**Display Font:** Atkinson Hyperlegible Next (with system-ui fallback)
**Body Font:** Atkinson Hyperlegible Next
**Label/Mono Font:** none; times use the same family with tabular figures

**Character:** A single legibility-first humanist sans at 400, 600, 700 and 800. Its distinct digit shapes and heavy weights let times read at arm's length without a display face.

### Hierarchy

- **Time** (800, 52px, 58px line, -1px tracking, tabular): the pickup time on the Next up sheet and the details screen. Scales to at most 1.2x.
- **Time Row** (800, 28px, 34px line, -0.3px, tabular): the start time on a schedule card; the end time follows in Title weight in muted ink. Caps at 1.3x.
- **Large Title** (800, 32px, 38px line, -0.4px): top-level screen titles only ("My shifts", the driver's name), as the iOS large title and its web mirror.
- **Title** (700, 22px, 28px line): empty-state titles, section headings such as "Route", end times on cards.
- **Action Label** (700, 18px, 24px line): the full-width status action only.
- **Subtitle** (700, 17px, 23px line): place lines, button labels, navigation bar titles.
- **Body** (400, 17px, 24px line): reading text and input values. Grows to 1.8x.
- **Label** (600, 15px, 20px line): section headers ("Today · Fri 27 Nov"), notice rows, settings values.
- **Caption** (400, 13px, 18px line): client and passenger lines, stop names under the strip.
- **Small** (700, 13px, 18px line): field labels, status pill labels, the plate, the `+1` next-day marker, the changed badge.

### Named Rules

**The Tabular Time Rule.** Every time is set with tabular figures, so columns of times align and a ticking time never shifts its neighbours.

**The Capped Numeral Rule.** Big times stop following system text size early (1.2x hero, 1.3x row) so they never wrap or truncate; reading text keeps growing, and side-by-side rows stack from 1.3x instead of squeezing.

**The Sentence Case Rule.** No uppercase labels and no letter-spaced caps anywhere; labels are short, sentence case, and in the same family.

## Layout

A single phone-width column. On phones it is the screen; on web and tablets it is capped at 480px and centred on the same ground, and the web header sits inside that column rather than spanning the browser. Screens pad 16px and gap 16px; cards sit 16px from the edges with 12px between them. Section headers inset slightly further (20px) than cards so the label aligns with card content. Spacing runs on a 4px base: 4, 8, 12, 16, 24, 32.

The list screen ends in a bottom sheet holding the next job and its action, so the one action sits in the thumb zone; the details screen ends in the same sheet treatment. Snackbars float 16px above the bottom safe area and any bottom bar.

Tap targets are 48px minimum and 56px for primary rows and inputs; the action button is 60px tall. At system text 1.3x and above, rows that sit side by side (time and plate, time and place) stack so text keeps its full width.

## Elevation & Depth

A soft, lifted system: white surfaces sit on the grey-green ground with a two-layer offset shadow, small and close plus wide and faint, tinted with ink rather than pure black in light mode. There are only two levels. Cards, the snackbar, the avatar button and the selected segment use the card shadow; the bottom sheet uses an upward sheet shadow. Inside a card, separation is a 1px rule-grey hairline, never a nested shadow.

### Shadow Vocabulary

- **Card** (`0px 1px 2px rgba(23, 33, 29, 0.06), 0px 4px 12px rgba(23, 33, 29, 0.06)`; night `0px 1px 2px rgba(0, 0, 0, 0.35), 0px 4px 12px rgba(0, 0, 0, 0.25)`): every card and floating control.
- **Sheet** (`0px -2px 6px rgba(23, 33, 29, 0.05), 0px -8px 24px rgba(23, 33, 29, 0.08)`; night `0px -2px 6px rgba(0, 0, 0, 0.3), 0px -8px 24px rgba(0, 0, 0, 0.35)`): the bottom sheet only, cast upward.

### Named Rules

**The Two Levels Rule.** Card or sheet; there is no third elevation. Shadows always have an offset and a blur, never a zero-offset halo and never a hard, unblurred offset.

## Shapes

Soft, continuous (squircle) corners throughout: 8px for segments and small hit areas, 12px for buttons, inputs and notice rows, 16px for cards, the action button and the snackbar, 24px for the top corners of the bottom sheet, and full rounding for pills, the avatar and dots. Borders are 1px rule grey and only appear on inputs, secondary buttons and in-card dividers. The recurring geometry is the stop strip: circles on a 3px rounded line.

## Components

### Buttons

Quiet and solid; one of them is big.

- **Shape:** gently curved (12px), continuous corners; the action variant is 16px.
- **Action:** full-width route green with an Action Label, 60px tall; the next status step ("Arrived at pickup") on the Next up sheet and the details bar. Same label in both places.
- **Primary:** route green, Subtitle label, 48px minimum height, 16px side padding.
- **Secondary:** card white with a 1px rule border, ink label. **Ghost:** transparent, ink label.
- **Pressed / Disabled:** pressed drops to 80% opacity; disabled to 45%. Loading swaps the label for a spinner in the label colour.

### Chips (status pills)

- **Style:** fully rounded, a small material icon plus Small label, tinted per status (foreground on a pale same-hue wash).
- **State:** used on the details screen; the list card carries status in its stop strip instead.

### Cards / Containers

- **Corner Style:** 16px, continuous.
- **Background:** card white (night card on dark).
- **Shadow Strategy:** the card shadow (see Elevation).
- **Border:** none; internal 1px rule hairlines divide rows (trip times, facts, profile, settings).
- **Internal Padding:** 16px; row gaps 4px.
- **Pressed:** 85% opacity and a 0.99 scale.
- **Change banner:** a card whose header strip is notice wash with brick text, body on white, clipped to the card radius.

### Inputs / Fields

- **Style:** card white, 1px rule border, 12px radius, 56px tall, Body text; a Small muted label above.
- **Focus:** border turns route green; cursor and selection are green.
- **Error:** border and message (Label) in dispatch brick.

### Navigation

Native stack headers on the ground colour with no shadow, a green back chevron, and a Subtitle title; the schedule uses the iOS large title ("My shifts") that collapses on scroll. The web build mirrors this with its own header inside the 480px column, using Large Title type on top-level screens. The driver's initials sit in a 40px white circle with the card shadow at the right of the large title.

### Segmented control

A card-muted track (12px radius, 4px padding) with segments that lift to card white (night card raised) with the card shadow when selected; used for the theme switch.

### Snackbar and update banner

Inverted: route ink fill with card white text, 16px radius, card shadow, floating 16px above the bottom; the snackbar action is an underlined Subtitle ("Undo").

### Stop Strip (signature)

The job's stops as a horizontal line diagram at the foot of every schedule card. 14px dots with a 3px ring sit on a 3px rounded line, evenly spaced; stop names in muted Caption sit under them, first left-aligned, last right-aligned, middles centred and dropped only when they would collide.

- **Not started:** grey line, hollow grey dots.
- **On the way:** first dot rings green and pulses (an outer ring scaling to 2.4x and fading over 1.8s, ease-out, infinite; off under reduced motion).
- **Arrived at pickup:** first dot filled green.
- **In progress:** the line fills green to the last passed stop; the next stop rings green.
- **Completed:** the whole strip green.
- **Cancelled:** red line, red-ringed dots, stop names struck through.
  The details screen draws the same states vertically as the route itinerary with 18px dots, and the change diff reuses the vertical rail with green rings for moved stops and red for removed ones.

## Do's and Don'ts

### Do:

- **Do** end every job card with its stop strip, and let the strip carry status on the list.
- **Do** keep one full-width green action per screen, in the bottom sheet, 60px tall.
- **Do** set every time in Atkinson Hyperlegible Next with tabular figures, and cap big times at 1.2x to 1.3x of system text.
- **Do** mark dispatcher changes with brick red text on the notice wash, quietly.
- **Do** give every new colour role a night twin from the same world.
- **Do** keep content inside the 480px column on wide screens, on the same ground.
- **Do** stack side-by-side rows from 1.3x system text rather than truncating places.

### Don't:

- **Don't** introduce a third accent colour; no amber, no decorative hues.
- **Don't** stack badges on a list row; one changed badge at most, status lives in the strip.
- **Don't** use uppercase or letter-spaced labels, or a second typeface.
- **Don't** add a third elevation, a zero-offset glow, or a hard unblurred shadow.
- **Don't** make the app dark by default; it follows the system theme.
- **Don't** use a condensed display face or the dark departure-board look.
