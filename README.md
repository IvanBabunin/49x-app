# Dispatch Driver

A mobile app where coach and shuttle drivers see their assignments, see what dispatch changed, and
report their progress. It is built with Expo (SDK 57) and runs on iOS, Android and in a browser.
There is no backend: the app ships with an in-app mock server.

**Demo account:** `+31 6 1234 5678` (or `driver@dispatch.test`), password `driver123`. The sign-in
screen has a "Demo account" button that fills these in.

## Run it

You need Node 22.12 or newer (`.tool-versions` pins 24.21).

**In a browser** (the quickest way):

```bash
npm install
cp .env.example .env
```

`.env.example` ships empty on purpose. Fill `.env` with any placeholder values; nothing real is
needed, because the app never calls a server:

```
APP_NAME="Dispatch Driver"
APP_SLUG=dispatch-driver
APP_SCHEME=dispatch-driver
IOS_BUNDLE_IDENTIFIER=com.example.dispatchdriver
ANDROID_PACKAGE=com.example.dispatchdriver
EXPO_PUBLIC_API_URL=http://localhost:3000/api
```

Then start it:

```bash
npm run web
```

**On a simulator** (iOS needs Xcode, Android needs Android Studio), with the same `.env`. This is
a development build, not Expo Go, because MMKV is a native module:

```bash
npx expo run:ios        # or: npx expo run:android
```

The fonts are built into the app (expo-font config plugin), so after pulling a change to fonts or
other native config, regenerate the native folders first: `npx expo prebuild --clean`. On Android
the first build downloads NDK 27.1 and SDK platform 36 if they are missing.

**Checks:**

```bash
npm run ci   # lint, formatting, types, tests in random order, audit
npm test     # tests only
```

The app has been run on the iOS simulator (iPhone, iOS 27), an Android emulator (Pixel 9) and in
a browser. The tests run in the `America/New_York` time zone on purpose. If a time leaks from the device
time zone instead of the operator's, a test fails.

## What it does

- **Sign in** with a phone number or an email and a password. Phone numbers can be typed with
  spaces, dashes or brackets. The check is mocked. The session survives restarts.
- **My shifts** groups jobs by day in start-time order:
  - **Needs attention** (pinned at the top) holds jobs from earlier days that still need the
    driver: an unfinished job, or a change or cancellation not yet acknowledged.
  - **Today** is always shown, even when it is empty.
  - Later days follow.
  - Every job is a card: the start time in large type, the end time with a `+1` when it falls
    after midnight, the bus plate, "from → to", the client and passengers, and a **stop strip**:
    a small line diagram of the job's stops that fills as the driver reports progress. The strip
    is the status; there are no separate status badges on the list.
- **Next up** is a panel at the bottom of the list, within thumb reach. It shows the active job,
  or the next one, with its status button. A driver can move a job to the next status from the
  list in one tap.
- **Assignment details** shows:
  - pickup and drop-off times and places (tap a place to open maps);
  - the bus plate;
  - passengers against seats;
  - the client;
  - the itinerary as a route line (stops the driver has passed are greyed out);
  - a log of status changes with times;
  - a call-dispatch button.
- **Live status:** Not started → On the way → Arrived at pickup → In progress → Completed. One
  large button names the next step. While in progress, each middle stop is its own tap
  ("Arrived at Market Square"), so the stop strip follows the bus and "Complete" comes only at
  the drop-off. After each step there is a 5-second **Undo** for mis-taps.
- **Dispatcher changes:** a changed job gets a CHANGED badge, and the list shows a notice when a
  change arrives. The details screen shows each changed field, the old value struck through next
  to the new one, and an **Acknowledge** button. A changed job cannot be started until the change
  is acknowledged. Cancellations need acknowledging too, so a cancelled job never silently
  disappears.
- **Rules that prevent mistakes:**
  - Only one job can be active at a time: one driver, one bus.
  - A blocked button says why and links to the job that is blocking it ("Finish ASG-1043 first →").
- **No signal:** the last schedule stays readable when the app starts without a connection. A
  status tap that cannot be sent is rolled back, with "Not sent — no signal" and a Retry button.
- **Profile:** driver details, Day / Night / Auto theme, sign out, and the demo controls.

### Demo controls (Profile screen)

These stand in for the dispatcher and the network:

- **Simulate dispatcher change:** each tap runs the next scripted change, in this order:
  1. moves the next job's start time by 30 minutes;
  2. changes the next job's pickup;
  3. adds a late-night job that runs past midnight;
  4. cancels the next job.
- **Simulate no signal:** every request fails until you switch it off.
- **Reset demo data** and **Empty schedule:** the empty schedule shows the empty state.

## Key decisions and trade-offs

- **The mock server sits behind the real HTTP client.** The template's axios client has an
  adapter seam. The app routes every request through it to an in-app server whose state is stored
  in MMKV (`helpers/api/mock/`). Screens, hooks and request functions are the same code a real
  backend would use. Moving to a real API means removing the adapter and the demo module (the
  `/dev/*` routes, `api/demo.ts`, `DemoControls`); nothing else changes. Because the server's
  state is persisted, statuses and acknowledgements survive restarts the way they would on a
  server.
- **One set of status rules for both sides.** `helpers/assignment/status.ts` decides which steps
  are allowed (advance, undo, one active job, acknowledge before starting). The UI and the mock
  server both use it, so the app never offers a step the server would reject.
- **Server state lives in TanStack Query, client state in Zustand.** Status updates are
  optimistic: the button reacts at once, and if the request fails the old status comes back. The
  schedule query is saved to device storage, so a cold start without signal still shows the day.
  The cost is that MMKV is not encrypted. That is acceptable for a work schedule, but a real
  product would encrypt it.
- **Times are shown in the operator's time zone, not the device's.** Every time is shown and
  grouped in `Europe/Amsterdam`. The `+01:00` in the brief is my assumption about the zone, and it
  is one constant to change. A driver whose phone is set to another zone, or a reviewer in another
  country, sees the same times as dispatch. All date logic is in one file,
  `helpers/format/assignment-time.ts`, and it handles DST.
- **Demo dates follow the calendar.** The fixture's dates are moved so that its main day is
  always today. On a new day the mock data is rebuilt (you stay signed in), so the demo always has
  a Today section. The catch: statuses and acknowledgements are kept only within the same day.
- **Design: the route strip.** The look borrows from the line diagram above a bus's doors,
  which shows every stop and where you are. It is calm and light, with a night theme of the same
  design:
  - Translucent white cards on a soft grey-green ground with a faint two-colour glow; one
    green for progress and the single primary button, in both themes; a soft red only for
    dispatcher changes and cancellations.
  - Native first: on iOS the headers are transparent with the system's glass, and "My shifts"
    and the driver's name are large titles that collapse on scroll; Android keeps its solid
    header. The bottom sheets are frosted glass in both themes, and the theme picker is the
    platform's own segmented control. Getting the large title to collapse meant painting the
    background and glow in the navigator rather than in each screen (details in
    `.knowledge/discoveries/large-title-collapse-needs-unpainted-chain.md`).
  - One typeface, Atkinson Hyperlegible Next, designed for legibility, with fixed-width digits
    for every time.
  - Each job's stops are drawn as a strip that fills as the job progresses; the details screen
    shows the same strip vertically as the itinerary. Colour is never the only signal: the
    strip has a spoken summary, and statuses also have labels.
  - Rows carry less: no badges, IDs or icons on the list.
  - Tap targets are 44 pt or more (48 pt for rows and buttons); the status button is full width
    in the thumb zone. Reduce Transparency turns the frosted sheets solid, and at large system
    text the rows stack instead of truncating.
  - Portrait only, on purpose: the phone sits in a cradle on the dashboard.
  - An earlier version was a dark "departure board" with amber and condensed type. I replaced
    it because it read as a generic template.
- **One action per screen.** The status button is the only large control at the bottom. Calling
  dispatch is a separate icon at the top, so a gloved mis-tap cannot place a call.
- **English only.** I removed the template's second language; every string still goes through
  i18n.
- **Performance, measured rather than guessed.** Render counters on the iOS simulator showed one
  status tap re-rendering every card on the list six times. React Compiler plus a memoised row
  that opens by id brought that down to only the changed card (48 card renders to 12); scrolling
  causes no re-renders. Fonts are built into the binary instead of loaded at startup, and the dev
  tools are dropped from production bundles (checked in an `expo export`).

### Changes to the data shape in the brief

| Change                                                                               | Why                                                                                                            |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `itinerary[].time` is a full ISO timestamp instead of `"HH:mm"`                      | `"00:10"` cannot say which day it belongs to; stops after midnight need a date                                 |
| `status` can also be `cancelled`                                                     | Dispatch can cancel a job; the driver never sets it                                                            |
| `statusHistory: { status, at, stop? }[]`                                             | When each step happened, shown in the status log; `stop` marks the arrival at a middle stop                    |
| `revision`                                                                           | Increases with each dispatcher change, never with the driver's own updates                                     |
| `pendingChange: { revision, changedAt, kind, changes[{ field, from, to }] } \| null` | What changed since the driver last acknowledged; the server works it out, so the app does not compare versions |
| `driver.phone`, `driver.email`, `driver.dispatchPhone`                               | Sign-in and "Call dispatch"                                                                                    |

The brief's `asg-1042` is in the fixture unchanged, apart from the fields above
(`helpers/api/mock/fixtures.json`).

## Project structure

The app is built on my Expo template, and `CLAUDE.md` describes its rules. Code is grouped by
type first, then by section. ESLint enforces which layers may import which, and all imports use
the `@/` alias.

```
app/                      routes: (auth)/login, (main)/index, (main)/assignments/[id], (main)/profile
api/                      request functions (assignments, auth, demo)
hooks/api/                TanStack Query hooks (schedule, status, acknowledge, demo)
helpers/assignment/       status rules and schedule grouping (pure, tested)
helpers/format/           operator-time-zone date helpers
helpers/api/mock/         the mock server: adapter, routes, persisted state, scenarios, fixtures
components/shared/        design system: StopStrip, StatusPill, BigTime, Snackbar, …
components/screens/       components used by one section
types/models/             the API contract (hand-written)
```

## Left out

- A real backend, real authentication and push notifications.
- Offline writes: a status tap made without signal is rolled back, not queued.
- Screen-level tests for the list's empty and error states. The logic under them is tested, and
  both states were checked by hand.
- A dispatcher UI.

## What I would do next

1. **An offline queue for status updates.** Keep the optimistic status, persist the request, and
   replay it when the signal returns. This would also survive restarts, using TanStack's
   persisted paused mutations.
2. **Push notifications for dispatcher changes**, with acknowledgement from the notification.
3. **"Complete the previous job and start this one"** as a single action, for a driver who forgot
   to close the last job.
4. **A real API.** Swap the adapter for the backend, and share the request and response types (for
   example zod schemas or OpenAPI) instead of maintaining them by hand.
5. **End-to-end tests** (Maestro) for sign-in, a full status run, and acknowledging a change.
6. Location-aware hints, such as suggesting "Arrived at pickup" near the pickup point.
