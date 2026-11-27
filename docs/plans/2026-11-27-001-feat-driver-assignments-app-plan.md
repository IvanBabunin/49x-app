---
title: 'feat: Driver assignments mobile app (mock backend)'
type: feat
status: active
date: 2026-11-27
---

# feat: Driver assignments mobile app (mock backend)

**Deadline:** Wednesday 2 December 2026, end of day CET · public GitHub repo + README + 2–3 min demo video.

## Overview

A mock Expo app for coach/shuttle drivers: sign in, see own assignments for today and the
coming days grouped by day, open an assignment for full details and itinerary, and move it
through `Not started → On the way → Arrived at pickup → In progress → Completed` with one tap.
Dispatcher changes arrive as visibly flagged changes the driver must acknowledge. No real
backend: a mock server runs inside the app behind the template's HTTP client, so the app code
is the same code that would talk to a real API.

Built on the user's own `IvanBabunin/expo-template` (Expo SDK 57, Expo Router, TanStack Query,
Zustand, react-hook-form + zod, MMKV, i18next), laid out as a standalone app at the repo root.

## Problem Frame

Dispatchers assign drivers in spreadsheets; drivers learn their schedule and changes by phone
or email. Drivers need a glanceable, reliable source of truth on their phone, often at 5am in
a cab, sometimes with gloves or poor signal. The evaluators grade design, driver usability,
code quality, reliability across restarts and edge cases, and judgement about what was
prioritised in a few-hour time box.

## Requirements Trace

From the brief:

- R1. Login with phone number **or** email plus password; mocked check.
- R2. My assignments: own assignments for today and coming days, grouped by day, ordered by start time.
- R3. Assignment details: start time+place, end time+place, bus plate, client, passenger count, itinerary (stops with times).
- R4. Live status: driver advances each assignment through the five statuses.
- R5. Runs on iOS and Android; can run in a browser.
- R6. No backend: local JSON or small mock server; a debug button swaps in a modified assignment to simulate a dispatcher change.
- R7. Start from the given data shape; extensions are allowed and explained in the README.
- R8. Status and change acknowledgements survive restarts.
- R9. Edge cases handled: no assignments, an assignment after midnight (plus the ones listed under Key Technical Decisions).
- R10. Design: distinctive, not a generic template look. Usability: large tap targets, readable at a glance, few steps to update a status.
- R11. Code quality: clear structure, typed models, sensible state management.
- R12. README: how to run, key decisions and trade-offs, what was left out, what comes next. Demo video 2–3 min.

Added by judgement (chosen during planning):

- R13. Dispatcher-change flow: changed assignments are flagged, show what changed (old → new), and need an explicit Acknowledge; starting a changed job requires acknowledging first.
- R14. "Next up" hero on the list with the status action available directly, plus Undo for a mis-tap.
- R15. Tap a place to open native maps; call-dispatch button.
- R16. Schedule is readable on a cold start without network (cached assignments).

## Scope Boundaries

- No real backend, push notifications, real auth, or multi-driver views.
- No dispatcher UI beyond the in-app demo controls.
- No Ukrainian locale: the template's `uk` locale and language picker are removed; `en` only (see Decisions).
- No EAS project, OTA publishing or store builds; local development builds and web only.
- No GPS tracking, ETA computation, or passenger check-in.

### Deferred to Separate Tasks

- Offline outbox that persists status changes made offline across a restart: README "What I'd do next".
- Push notification for dispatcher changes: README "What I'd do next".

## Context & Research

### Relevant Code and Patterns (template, `IvanBabunin/expo-template`)

- `CLAUDE.md` of the template becomes the project rules after bootstrap: folder-by-type, ESLint-enforced layers, `@/` imports only, theme tokens only, every string via `t()`, every screen in `<Screen>`, every loading/empty/error state handled, `ROUTES` / `ENDPOINTS` / `queryKeys` registries.
- `helpers/api/client.ts` — axios instance with token refresh and a test seam `httpAdapters.set(adapter)`. The mock server plugs in here as an axios adapter.
- `helpers/storage.ts` — `tokenStorage` (expo-secure-store) and `storage` (MMKV). The mock DB and session cache use MMKV.
- `helpers/query-persist.ts` — `PERSISTED_QUERY_ROOTS` controls which queries survive a cold start.
- `store/auth.ts`, `hooks/api/auth/useLogin.ts`, `useRestoreSession.ts`, `navigation/_shared/(auth)/login.tsx`, `components/screens/auth/LoginForm.tsx`, `types/forms/login.ts` — login flow to adapt.
- `navigation/stack/(main)/*` — stack navigation option B (list → details → profile → settings).
- `components/shared/layout/{Screen,EmptyState,ErrorState}.tsx`, `components/shared/ui/{Button,Text,Input}.tsx` — primitives to restyle, not replace.
- `theme/tokens.ts`, `theme/make-styles.ts` — palette, spacing, radius, typography.
- `hooks/ui/useDevMenu.ts`, `components/screens/dev/*` — DEV-only panel with offline toggle and request log.
- `scripts/setup.mjs` — one-time setup (name, bundle id, navigation), writes `.env*`, removes `navigation/`.
- `.knowledge/INDEX.md` — FlashList v2 traps (not needed: lists are short, `FlatList`/`SectionList` is fine), iOS 27 UIScene fix already in `app.config.ts`.

### Facts found during planning

- Fact: the template has no `react-native-web` or `@expo/metro-runtime` dependency; web needs them added.
- Fact: `expo-secure-store` has no web implementation; `tokenStorage` needs a web variant.
- Fact: the template is development-build only (`expo-dev-client`, MMKV via Nitro), so Expo Go is not a target. Reviewers run web; the demo is recorded on an iOS simulator development build.
- Fact: `app.config.ts` throws without `APP_NAME`, `APP_SLUG`, `APP_SCHEME`, bundle ids; `.env` is gitignored, so reviewers need a documented `.env` step.
- Fact: the brief's itinerary `time` is `"HH:mm"` without a date, which is ambiguous for stops after midnight.
- Unknown: whether `react-native-mmkv` v4 runs on web out of the box (expected to fall back to `localStorage`). Verified in Unit 1.
- Unknown: whether Hermes `Intl.DateTimeFormat` honours `timeZone` on both platforms in RN 0.86. Verified in Unit 3; fallback described there.

### Institutional Learnings

- No `docs/solutions/` in this repo. Template `.knowledge/` entries reviewed; none change this plan beyond the notes above. Local research was done directly against the cloned template, so no research sub-agents were dispatched.

### External References

- None required at planning time. Implementation follows the template rule: check versioned Expo docs (`https://docs.expo.dev/versions/v57.0.0/`) before touching an Expo API.

## Key Technical Decisions

- **Standalone app at the repo root** (user decision): the starter's own rule says a single-part project is a copy of the reference, not a monorepo. Starter files (`pnpm-workspace.yaml`, `turbo.json`, root `package.json`, starter `CLAUDE.md`, `README.md`, `.claude/agents/*`) are replaced by the template's. npm + `package-lock.json` as in the template. `.tool-versions` kept.
- **Mock server as an axios adapter**: `helpers/api/mock/` implements the endpoints behind `httpAdapters.set()`. `api/*.ts`, hooks and screens stay identical to a real-backend app; swapping in a real API means removing the adapter install and the demo module (`api/demo.ts`, `DemoControls`, `/dev/*` routes, seed rebase) — `api/assignments.ts`, hooks and screens stay unchanged. This is the main code-quality story for the interview. Rejected: reading JSON directly in hooks (breaks the template's `api → hooks → component` chain and makes the "real backend later" story weaker).
- **Mock DB persisted in MMKV, seeded from a JSON fixture**: status changes and acknowledgements are written to the mock DB, so they survive restarts the same way they would on a server (R8). The fixture keeps the brief's shape and real ISO dates; the DB stores its seed day; on every launch, if the operator-zone day differs, the DB re-seeds automatically with dates rebased so the fixture's "today" becomes the current day (driver status and acks are kept only within the same day). The demo therefore always has a "Today" section. Reset re-seeds on demand. Fixture times are spread across the day so "Next up" is plausible at most hours.
- **Server state in TanStack Query only, no copy in Zustand** (template rule). Zustand keeps session and settings. Status changes are optimistic mutations with rollback on error. `assignments` added to `PERSISTED_QUERY_ROOTS` so the schedule shows on a cold start without network (R16). **No-signal simulation:** a demo toggle ("Simulate no signal", stored in the mock DB) makes the adapter reject every request with a network `AxiosError` (`ERR_NETWORK`). Under it the list shows the cached schedule with an offline banner, and a status tap rolls back with "Not sent — no signal. Retry". The template's `onlineManager` toggle is not used for this, because it pauses instead of failing. Trade-off: MMKV is not encrypted; acceptable for work schedules in a mock, noted in README.
- **Operator time zone, not device time zone**: all times are shown and grouped in one operator zone constant (`Europe/Amsterdam` — an assumption: `+01:00` fits several zones; README states it).
  Every timestamp the mock writes (seed rebase, scenarios, `statusHistory`) goes through one serialiser in `helpers/format/assignment-time.ts` that emits operator-offset ISO strings, never `Date.toISOString()` `Z` output, so the offset fallback stays correct. Rebase shifts operator-zone wall-clock days, not multiples of 86,400,000 ms (DST). A driver's phone abroad, or a reviewer in another zone, sees the same wall-clock times as the dispatcher. One helper module owns all date logic.
- **Itinerary times become full ISO timestamps** (data change, README): `"HH:mm"` cannot express a stop after midnight. Display still shows `HH:mm`, with a `+1` marker when a time falls on a later day than the start.
- **Status as a small state machine in `helpers/`**: one ordered list, `next(status)`, `canAdvance(assignment, all)`. Driver moves forward one step at a time; Undo reverts one step within a short window. `cancelled` is a dispatcher-only status. Rules:
  - only one assignment may be active (`on_the_way`…`in_progress`) at a time — one driver, one bus; the blocked message links straight to the active job ("Finish ASG-1040 first →") so closing a forgotten job is one navigation away. A "complete previous and start this" shortcut is noted as a README next step, not built;
  - Completed needs no confirmation: it is undoable within the Undo window like every other step;
  - dispatcher may cancel a job in any non-terminal status; an active job that is cancelled loses its status action and shows the cancellation banner with Acknowledge;
  - a not-started assignment with an unacknowledged change cannot be started until acknowledged;
  - `completed` and `cancelled` are terminal for forward moves (see Undo).
  - Undo is checked by `canUndo(assignment, all)`: it is rejected with `ANOTHER_ASSIGNMENT_ACTIVE` when reverting would make a second job active (e.g. Complete A → Start B → Undo A). Any open Undo snackbar is dismissed when another status mutation fires.
- **Dispatcher change model**: the mock server keeps a `revision` per assignment and the snapshot the driver last acknowledged. Responses carry `pendingChange` (`revision`, `changedAt`, list of `{ field, from, to }`) when the current revision is newer than the acknowledged one. The client renders it, it does not diff. Acknowledge posts the revision it saw, so a second change arriving mid-review is not silently acknowledged. `revision` bumps only on dispatcher writes (`/dev/dispatch-change`, cancel); driver status writes and `statusHistory` appends never bump it. The snapshot and diff cover dispatcher-owned fields only (times, places, plate, client, passengers, itinerary, cancelled status); the snapshot is replaced only on a successful acknowledge. An added job carries `pendingChange` with `kind: 'added'` and no field diffs.
- **List membership**: assignments whose start day is today or later, **plus** a pinned **Needs attention** section at the top for earlier jobs that are still active, never finished (not started / not completed), or have an unacknowledged change or cancellation. Nothing the driver must act on disappears at midnight. Completed jobs from today stay, dimmed; cancelled jobs stay with a stamp so the driver sees the removal.
- **Stack navigation (template option B)**: list → details → profile/settings. Fewer chrome elements than tabs, one primary screen.
- **`en` only**: the brief and evaluators are English; removing `uk` and the language modal cuts every string's cost in half. Deviation from the template rule "add keys to every locale" recorded in README.
- **Demo controls live on the Profile screen**, not only in the DEV badge menu: they must be visible in the recording and findable by reviewers. They call dedicated mock endpoints (`/dev/...`) so even demo actions go through the same API seam.
- **Design direction: "departure board"** (user decision): dark-first transit signage, very large tabular-numeral times, bus plate rendered as a licence plate, itinerary as a route line with stop dots, one signal accent (amber) for "act now", status colours used sparingly. Light theme kept for sunlight readability (template `themeMode`). Minimum tap target 56pt for status actions, 48pt elsewhere. Exact fonts chosen in Unit 2 with the `impeccable` skill; constraints: condensed display face with tabular numerals for times and plates, plain sans for body text.
- **Web storage**: platform files (`storage.web.ts` style) put mock tokens in `localStorage` on web. Acceptable only because auth is mocked; README says so.
- **Reviewer run path**: `.env.example` is filled with working demo values; README: `npm install`, `cp .env.example .env`, `npm run web`. Simulator path via `npx expo run:ios` / `run:android`.

## Open Questions

### Resolved During Planning

- Repo layout: standalone at root (user).
- Design direction: departure board (user).
- Extras: dispatcher-change flow, next-up hero + Undo, maps/call, cached schedule offline (planner, user did not pick; all are small and serve R8–R10).
- Where "today" comes from in the demo: fixture rebase on seed.
- How to express after-midnight stops: ISO itinerary times.

### Deferred to Implementation

- App display name and bundle id passed to `npm run setup` (working name "Roster"; ask user before setup if they have a preference).
- Whether MMKV works on web without a shim (Unit 1). A web fallback must cover `storage`, `persistStorage` and the query persister together.
- Whether Hermes `Intl` supports `timeZone` on Android in this RN version; fallback is to compute wall-clock time from the offset carried in each ISO string (Unit 3).
- Exact Undo window length (target ~5 s; snackbar on both hero and detail).
- Jest `TZ`: set it in the test script or Jest config, not inside a test (Node caches the zone).
- Final fonts and palette values (Unit 2).

## Output Structure

Shape after bootstrap (template folders kept; new or changed files only):

    app/
      _layout.tsx                       auth guard (template)
      (auth)/login.tsx
      (main)/_layout.tsx
      (main)/index.tsx                  My assignments
      (main)/assignments/[id].tsx       Assignment details
      (main)/profile/index.tsx          Driver, theme, demo controls, sign out
    api/
      auth.ts
      assignments.ts
      demo.ts
    components/
      shared/ui/                        LicencePlate, StatusPill, BigTime, Snackbar (+ restyled Button, Text)
      screens/assignments/              DaySection, AssignmentRow, NextUpCard, StatusAction,
                                        RouteLine, ChangeBanner, ChangeDiff, DetailFacts
      screens/profile/                  DemoControls
    hooks/api/assignments/              useAssignments, useAssignment, useAdvanceStatus,
                                        useUndoStatus, useAcknowledgeChange
    hooks/api/demo/                     useDemoAction
    helpers/
      api/mock/                         adapter.ts, db.ts, routes.ts, scenarios.ts, fixtures.json
      assignment/                       status.ts, schedule.ts (grouping, membership, next-up)
      format/assignment-time.ts         operator-zone formatting, day labels, +1 marker, ISO serialiser
      links.ts                          maps and tel URLs
    types/models/                       assignment.ts, driver.ts, auth.ts, user.ts (aliases driver)
    types/forms/login.ts                identifier (email | phone) + password
    i18n/locales/en/                    common.json, auth.json, assignments.json, profile.json
    README.md

## High-Level Technical Design

> _This illustrates the intended approach and is directional guidance for review, not implementation specification. The implementing agent should treat it as context, not code to reproduce._

Request path — identical to a real backend except the adapter:

```mermaid
flowchart LR
  Screen["app/(main)/... route"] --> Hook["hooks/api/assignments/*<br/>TanStack Query"]
  Hook --> Api["api/assignments.ts"]
  Api --> Http["helpers/api/client.ts (axios)"]
  Http -->|httpAdapters.set| Mock["helpers/api/mock/adapter.ts<br/>latency, auth check, routing"]
  Mock --> DB[("mock DB in MMKV<br/>seeded from fixtures.json")]
  Hook -.persisted 'assignments' query.-> Cache[("query cache in MMKV")]
```

Assignment status:

```mermaid
stateDiagram-v2
  [*] --> not_started
  not_started --> on_the_way: Start (blocked if another job active or change unacknowledged)
  on_the_way --> arrived_at_pickup
  arrived_at_pickup --> in_progress
  in_progress --> completed
  on_the_way --> not_started: Undo (short window)
  arrived_at_pickup --> on_the_way: Undo
  in_progress --> arrived_at_pickup: Undo
  completed --> in_progress: Undo
  not_started --> cancelled: dispatcher
  on_the_way --> cancelled: dispatcher
  arrived_at_pickup --> cancelled: dispatcher
  in_progress --> cancelled: dispatcher
  completed --> [*]
  cancelled --> [*]
```

Mock endpoints (sketch): `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`,
`GET /assignments`, `GET /assignments/:id`, `POST /assignments/:id/status { status, from }`,
`POST /assignments/:id/acknowledge { revision }`, `POST /dev/dispatch-change`, `POST /dev/reset`, `POST /dev/offline { enabled }`,
`POST /dev/empty`. Errors use the template's `ApiError` with codes such as
`INVALID_CREDENTIALS`, `INVALID_TRANSITION`, `ANOTHER_ASSIGNMENT_ACTIVE`, `CHANGE_NOT_ACKNOWLEDGED`,
`STALE_REVISION`, `NOT_FOUND`.

## Implementation Units

```mermaid
flowchart TB
  U1[1 Bootstrap] --> U2[2 Design system]
  U1 --> U3[3 Domain + time]
  U3 --> U4[4 Mock server]
  U4 --> U5[5 Auth]
  U2 --> U5
  U5 --> U6[6 My assignments]
  U6 --> U7[7 Details + status + ack]
  U7 --> U8[8 Profile + demo controls]
  U8 --> U9[9 README, verification, demo]
```

- [ ] **Unit 1: Bootstrap the template at the repo root**

**Goal:** Working template app at the root that runs on web and an iOS simulator.

**Requirements:** R5, R11

**Dependencies:** None

**Files:**

- Delete: `pnpm-workspace.yaml`, `turbo.json`, `package.json` (starter), `README.md` (starter), `CLAUDE.md` (starter), `.claude/agents/api-agent.md`, `.claude/agents/web-agent.md`, `.claude/agents/mobile-agent.md`, `apps/`
- Create (copied from template, without `.git`, `node_modules`, lock-unrelated files): all template files at root, including `CLAUDE.md`, `AGENTS.md`, `.knowledge/`, `.claude/settings.json`, `.claude/rules/`
- Keep: `.tool-versions`, `docs/plans/` (this plan)
- Modify: `package.json` (name, add `react-native-web`, `@expo/metro-runtime`, `web` script), `.env.example` (working demo values), `helpers/storage.ts` + web variant for `tokenStorage`
- Generated by `npm run setup -- --nav stack`: `app/`, `.env*`

**Approach:**

- Copy template, run setup non-interactively with stack navigation; confirm the app name with the user first.
- Add web dependencies with `npx expo install`.
- `tokenStorage` on web: `localStorage`-backed variant via a platform-specific file, same interface.
- Confirm MMKV on web; if it does not work, add a web variant of `storage` with the same surface.
- Merge `.gitignore` (template list plus starter's `.turbo` is not needed).

**Patterns to follow:** template `README.md` "New project from the template".

**Test scenarios:**

- Test expectation: none — scaffolding. Existing template tests must still pass.

**Verification:**

- `npm run ci` passes.
- `npm run web` renders the template login screen in a browser, including a vector icon (not an empty box).
- `npx expo run:ios` launches the template on a simulator.

- [ ] **Unit 2: Design system — tokens, fonts, primitives**

**Goal:** Departure-board look in tokens and a few shared primitives, before any screen is built.

**Requirements:** R10

**Dependencies:** Unit 1

**Files:**

- Modify: `theme/tokens.ts`, `components/shared/ui/Button.tsx`, `components/shared/ui/Text.tsx`, `components/shared/layout/Screen.tsx`, `app.config.ts` (splash colours, font plugin if used), `providers/AppProviders.tsx` or root layout (font loading)
- Install: `expo-font` (via `npx expo install`); load display/body fonts and the MaterialDesignIcons font with it so icons render on web
- Create: `components/shared/ui/LicencePlate.tsx`, `components/shared/ui/StatusPill.tsx`, `components/shared/ui/BigTime.tsx`, `components/shared/ui/Snackbar.tsx`, `assets/fonts/*`
- Test: `components/shared/ui/StatusPill.test.tsx`

**Approach:**

- Load the `impeccable` skill for the direction; pick fonts (condensed display with tabular numerals for times/plates; readable sans for body) and both palettes. Dark default feel, light theme legible in sunlight, WCAG AA contrast for text.
- Tokens gain: status colours (one per status, muted except "act now" amber), typography roles for `time`, `plate`, `display`, a `tapTarget` size (56 for status action, 48 minimum).
- `Button` gets a large primary variant for the status action (full width, 56+ pt, haptic on native press if `expo-haptics` is already available; otherwise skip).
- `StatusPill` maps a status to label + colour + icon; colour is never the only signal.
- Remove the template's `uk` locale and the language modal here or in Unit 5 (whichever touches i18n first).
- Design spec to fix in this unit (decisions, refined visually with `impeccable`):
  - **Board idiom:** list rows are aligned columns like a departure board: time column (fixed width, display face, tabular), destination/pickup column, plate column, status at the right. No card shadows; rows separated by hairlines on a near-black ground.
  - **Amber = act now only:** the next status action, Needs attention rule and Changed badge. Status colours are muted tints; amber never encodes a status.
  - **Status action labels per transition:** Not started → "Start trip"; On the way → "Arrived at pickup"; Arrived → "Start job" (passengers on board); In progress → "Complete". Same component and label on hero and detail bar.
  - **Ergonomics:** status action full width in the bottom thumb zone, above the safe area, 56pt+; one action per screen so a gloved mis-tap has one outcome, backed by Undo.
  - **Web/wide screens:** content in a centered phone-width column (max ~480) on a board-texture background, so the browser demo looks intentional.
  - **Accessibility:** times, plates and statuses get spoken labels ("Start 05:20, plate A B C 1 2 3"); text scales with system font size up to a cap on display numerals; reduced-motion respected; focus order follows reading order on web.
  - **Login:** board-style header with the app name; single identifier field (email or phone, auto-detected, keyboard stays generic); demo credentials as a tappable chip.

**Patterns to follow:** `theme/make-styles.ts`, `components/shared/ui/index.ts` barrel, template UI rules (tokens only, no hex in components).

**Test scenarios:**

- Happy path: `StatusPill` for each of the six statuses renders its translated label.
- Edge case: `StatusPill` for `cancelled` renders the cancelled label and icon.

**Verification:**

- A throwaway screen or Storybook-free check in the browser shows primitives in light and dark; removed before commit.

- [ ] **Unit 3: Domain model, fixtures, time and status logic**

**Goal:** Typed models and pure helpers that own every rule about time, grouping and status.

**Requirements:** R2, R4, R7, R9, R11, R13

**Dependencies:** Unit 1

**Files:**

- Create: `types/models/assignment.ts`, `types/models/driver.ts`, `helpers/api/mock/fixtures.json`, `helpers/assignment/status.ts`, `helpers/assignment/schedule.ts`, `helpers/format/assignment-time.ts`
- Modify: `types/models/auth.ts`, `types/models/user.ts` (aliases the driver model, so `store/auth.ts` and `useDevMenu` keep working), `package.json` (remove `api:types`), `.env.example` (remove `SWAGGER_URL`), `eslint.config.js` (drop `schema.d.ts` ignore), `CLAUDE.md` (types/models are the hand-written API contract; no Swagger)
- Delete: `helpers/api/schema.d.ts`
- Test: `helpers/assignment/status.test.ts`, `helpers/assignment/schedule.test.ts`, `helpers/format/assignment-time.test.ts`

**Approach:**

- Types are hand-written here (no Swagger in this project); they are the API contract. Model: brief shape plus `revision`, `pendingChange?`, `statusHistory[]`, `status` union including `cancelled`, itinerary `time` as ISO, `type: 'shuttle' | 'transfer'`; driver gains `phone`, `email`, `dispatchPhone`.
- IDs are stored lowercase (`asg-1042`, as in the brief) and displayed uppercase (`ASG-1042`).
- Fixtures (~8–10 assignments across 4 days): the brief's `asg-1042` kept; a tour-group transfer; one starting 23:40 and ending 00:55 next day; one with stops after midnight; one already completed earlier today; a long day with three jobs; a later day with one job.
- `assignment-time.ts`: format `HH:mm` in the operator zone, day key (`YYYY-MM-DD` in the operator zone), day label (`Today`, `Tomorrow`, weekday + date), `+1` marker when a time is on a later operator day than the start.
- `schedule.ts`: membership rule (start day ≥ today OR active), group by start day, sort by start time, `nextUp` (the active job, else the earliest not-started job that is not cancelled).
- `status.ts`: ordered statuses, `next`, `previous`, `canAdvance(assignment, all)` and `canUndo(assignment, all)` returning a reason code.

**Execution note:** Implement these helpers test-first; they carry the edge cases the evaluators named.

**Test scenarios:**

- Happy path: three assignments on two days, given out of order → two groups, each sorted by start time, groups in day order.
- Edge case: assignment 23:40–00:55 → grouped under its start day; end time shows `00:55` with `+1`.
- Edge case: itinerary stop at 00:20 for a 23:40 start → `+1` on that stop only.
- Edge case: now is 00:30, assignment from yesterday 23:40 is `in_progress` → in the Needs attention section.
- Edge case: yesterday's not-started job, or one with an unacknowledged cancellation → in Needs attention.
- Edge case: no jobs today but jobs tomorrow → a "Today — nothing scheduled" row precedes Tomorrow; `nextUp` is tomorrow's first job.
- Edge case: yesterday's completed assignment → not in the list.
- Edge case: empty assignments → empty groups and `nextUp` null.
- Edge case: device time zone differs from operator zone (set `TZ` in the test) → same `HH:mm` and day keys.
- Happy path: `next('not_started')` is `on_the_way` … `next('in_progress')` is `completed`; `next('completed')` is null.
- Error path: `canAdvance` on `cancelled` or `completed` → not allowed with a reason.
- Error path: another assignment `on_the_way` → starting a second one is blocked with `ANOTHER_ASSIGNMENT_ACTIVE`.
- Error path: not-started with `pendingChange` → blocked with `CHANGE_NOT_ACKNOWLEDGED`; an in-progress one with `pendingChange` can still advance.
- Happy path: `nextUp` prefers the active job over an earlier not-started one.
- Error path: A completed, B started, then undo on A → rejected with `ANOTHER_ASSIGNMENT_ACTIVE`.
- Happy path: serialiser output for rebased and scenario timestamps carries the operator offset, never `Z`.

**Verification:**

- All helper tests pass with `TZ` set to a non-operator zone.
- Hermes `Intl` `timeZone` support confirmed on the simulator; if not, the helper falls back to the ISO offset and tests still pass.

- [ ] **Unit 4: Mock server behind the HTTP client**

**Goal:** In-app mock API with persistence, auth, status rules, change/acknowledge and demo scenarios.

**Requirements:** R1, R4, R6, R8, R13

**Dependencies:** Unit 3

**Files:**

- Create: `helpers/api/mock/adapter.ts`, `helpers/api/mock/db.ts`, `helpers/api/mock/routes.ts`, `helpers/api/mock/scenarios.ts`
- Modify: `helpers/api/endpoints.ts`, `helpers/api/query-keys.ts`, `providers/AppProviders.tsx` (install the adapter once), `config/env.ts` (keep `apiUrl`; value is a placeholder base URL)
- Create: `api/assignments.ts`, `api/demo.ts`; Modify: `api/auth.ts`, `api/profile.ts` (remove if unused)
- Test: `helpers/api/mock/routes.test.ts`, `helpers/api/mock/db.test.ts`

**Approach:**

- Adapter: parses method + path, awaits a small random latency (≈250–600 ms), checks the bearer token for non-public routes (401 lets the template's refresh logic run), resolves 2xx as an `AxiosResponse` and rejects every ≥400 with a real `AxiosError` carrying `config` and `response: { status, data: { statusCode, code, message } }`, following `respond()` in `hooks/api/auth/test-utils.tsx` — a plain `Error` or a resolved 4xx would silently break the refresh interceptor and code-based error translation.
- DB: one versioned JSON document in MMKV (`mock-db.v1`): driver, assignments, acknowledged snapshots, tokens. Seeded from `fixtures.json`, validated with zod at seed, dates rebased so the first fixture day is today in the operator zone.
- Status route enforces the same `canAdvance` rules as the client (single source in `helpers/assignment/status.ts`), accepts one-step undo, appends to `statusHistory`, rejects a stale `from` status.
- Acknowledge route checks the posted revision equals the current one, else `STALE_REVISION`.
- Scenarios (`/dev/dispatch-change`): cycles through scripted changes on the next relevant not-started assignment — start time moved, pickup place changed, a new late-night job added, a job cancelled. Each bumps `revision` and records `{ field, from, to }`. `/dev/reset` re-seeds; `/dev/empty` clears the driver's assignments.
- Credentials: `driver@roster.test` or `+31 6 1234 5678` (normalised: spaces, dashes stripped) with `driver123`; shown as a hint on the login screen.

**Patterns to follow:** `helpers/api/client.test.ts` for using `httpAdapters` in tests; `api/auth.ts` for request functions.

**Test scenarios:**

- Happy path: login with email and correct password → tokens + driver; login with phone `+31 6 1234 5678` and `+31612345678` both succeed.
- Error path: wrong password → 401 `INVALID_CREDENTIALS`; unknown identifier → same code (no account enumeration).
- Error path: `GET /assignments` without token → 401.
- Happy path: advance `not_started → on_the_way` → persisted; a fresh DB instance read from the same storage returns `on_the_way` (restart survival).
- Error path: skip a step (`not_started → in_progress`) → `INVALID_TRANSITION`.
- Error path: second job start while one is active → `ANOTHER_ASSIGNMENT_ACTIVE`.
- Happy path: dispatch change → assignment has `pendingChange` with the changed fields; acknowledge with that revision → `pendingChange` gone, and still gone after re-reading storage.
- Error path: acknowledge with an older revision after a second change → `STALE_REVISION`, change still pending.
- Happy path: advance status, then acknowledge with the revision seen before advancing → succeeds (driver writes do not bump revision).
- Happy path: logout revokes the refresh token; a later refresh → 401.
- Edge case: dispatch change cancels a not-started job → status `cancelled`, `pendingChange` lists status.
- Edge case: reset after changes → DB equals a fresh seed; empty → `GET /assignments` returns `[]`.
- Edge case: seed rebase → fixture "today" maps to the current operator day; relative wall-clock times unchanged across a DST boundary.
- Edge case: DB seeded yesterday, launched today → automatic re-seed; seeded today → statuses and acks kept.
- Error path: no-signal toggle on → every route rejects with `ERR_NETWORK`; off → normal.

**Verification:**

- Route tests pass; the request log in the template DEV menu shows mock calls with latency.

- [ ] **Unit 5: Login with email or phone**

**Goal:** Adapt the template login to an email-or-phone identifier and the mock auth.

**Requirements:** R1, R8, R10

**Dependencies:** Units 2, 4

**Files:**

- Modify: `types/forms/login.ts`, `components/screens/auth/LoginForm.tsx`, `app/(auth)/login.tsx`, `hooks/api/auth/useLogin.ts`, `hooks/api/auth/useRestoreSession.ts`, `store/auth.ts`, `i18n/locales/en/auth.json`, `i18n/resources.ts`
- Delete: `i18n/locales/uk/*`, `app/(modals)/` group with `language.tsx`, `ROUTES.LANGUAGE` (if not already removed)
- Test: `types/forms/login.test.ts`, `components/screens/auth/LoginForm.test.tsx`

**Approach:**

- zod schema: `identifier` accepts a valid email or a phone (digits, optional leading `+`, spaces/dashes allowed, 8–15 digits); `password` required. Error messages are i18n keys.
- Keyboard type stays generic (identifier can be either); `autoComplete="username"`, `textContentType="username"`, password field with show/hide.
- Error `INVALID_CREDENTIALS` shown inline under the form, translated by code.
- Demo credentials hint on screen (tap to fill), clearly marked as demo.
- Session restore from the template keeps the driver signed in across restarts.

**Patterns to follow:** existing `LoginForm.tsx`, `FormInput`, `useLogin`.

**Test scenarios:**

- Happy path: `driver@roster.test` / `driver123` → validates.
- Happy path: `+31 6 1234 5678` → validates as phone.
- Error path: `driver@` → email error key; `12ab` → identifier error key; empty password → required key.
- Integration: submit with wrong password → inline translated error, button leaves loading state.
- Integration: after successful login and remount of the root (simulated restart) → `status` is `signedIn` without showing login.

**Verification:**

- In the browser: sign in with email, sign out, sign in with phone; reload page stays signed in.

- [ ] **Unit 6: My assignments screen**

**Goal:** Grouped, glanceable list with a Next-up hero carrying the status action.

**Requirements:** R2, R4, R9, R10, R13, R14, R16

**Dependencies:** Unit 5

**Files:**

- Create: `hooks/api/assignments/useAssignments.ts`, `components/screens/assignments/DaySection.tsx`, `components/screens/assignments/AssignmentRow.tsx`, `components/screens/assignments/NextUpCard.tsx`, `components/screens/assignments/StatusAction.tsx`, `i18n/locales/en/assignments.json`
- Modify: `app/(main)/index.tsx`, `app/(main)/_layout.tsx`, `helpers/routes.ts`, `helpers/query-persist.ts` (`PERSISTED_QUERY_ROOTS` gets `assignments`)
- Test: `components/screens/assignments/AssignmentRow.test.tsx`, `app`-free screen test via `components/screens/assignments/NextUpCard.test.tsx`

**Approach:**

- `SectionList` (short list; FlashList not needed). Day header: label + date, count of jobs.
- Row: big start time, `+1` end marker when relevant, client, pickup place, plate chip, passengers, status pill, "Changed" badge when `pendingChange`. Whole row is one large tap target to details. Completed rows dimmed; cancelled rows struck with a stamp.
- Next-up card at the top: the `nextUp` job with start time, pickup, plate, and `StatusAction` (the next-step button) so a status update is one tap from launch. If a **not-started** job has a pending change, the action becomes "Review change"; an active job with a pending change keeps its status action and shows a Changed chip.
- Pull to refresh; refetch on focus (template). Persisted query shows last data on a cold start offline, with a subtle "last updated hh:mm" line.
- Sections: Needs attention (pinned, amber rule) → Today (always present, with a "nothing scheduled" row when empty) → later days.
- States: skeleton rows while loading, `EmptyState` ("No assignments scheduled" with a refresh action), `ErrorState` with retry when there is no cache, offline banner under the header with "Showing schedule from hh:mm" when the cache is shown but the fetch failed.
- A refetch that brings a new `pendingChange` shows a one-line in-app notice ("Dispatch changed ASG-1042 — Review").
- Header: driver name/initials button to profile.

**Patterns to follow:** template `Screen`, `EmptyState`, `ErrorState`; `hooks/api/profile/useProfile.ts` for a query hook.

**Test scenarios:**

- Happy path: row renders start time, client, plate, passengers, status label.
- Edge case: row for 23:40–00:55 shows `+1` next to the end time.
- Edge case: row with `pendingChange` shows the Changed badge; cancelled row shows the cancelled stamp.
- Happy path: Next-up card with a `not_started` job shows "Start trip" (copy final in i18n); press calls the advance handler.
- Edge case: Next-up card for a not-started job with `pendingChange` shows "Review change" instead of the status action.
- Edge case: Next-up card for an `in_progress` job with `pendingChange` shows the status action plus the Changed chip.
- Integration: empty data from the mock (`/dev/empty`) → empty state visible, no hero.
- Integration: query error with no cache → error state with retry; retry refetches.

**Verification:**

- Browser: three day groups in order, after-midnight job in the right group, pull to refresh shows latency, empty state reachable via demo controls.

- [ ] **Unit 7: Assignment details, status updates, change acknowledgement**

**Goal:** Full detail view, one-tap status progression with Undo, dispatcher-change banner with diff and Acknowledge, maps and call actions.

**Requirements:** R3, R4, R8, R9, R10, R13, R14, R15

**Dependencies:** Unit 6

**Files:**

- Delete: `app/(main)/details/` (generated by setup), `ROUTES.DETAILS`
- Create: `app/(main)/assignments/[id].tsx`, `hooks/api/assignments/useAssignment.ts`, `hooks/api/assignments/useAdvanceStatus.ts`, `hooks/api/assignments/useUndoStatus.ts`, `hooks/api/assignments/useAcknowledgeChange.ts`, `components/screens/assignments/RouteLine.tsx`, `components/screens/assignments/ChangeBanner.tsx`, `components/screens/assignments/ChangeDiff.tsx`, `components/screens/assignments/DetailFacts.tsx`, `helpers/links.ts` (maps and tel URLs)
- Modify: `helpers/routes.ts` (`ASSIGNMENT(id)`), `app/(main)/_layout.tsx`, `i18n/locales/en/assignments.json`, `components/screens/assignments/StatusAction.tsx`
- Test: `hooks/api/assignments/useAdvanceStatus.test.tsx`, `hooks/api/assignments/useAcknowledgeChange.test.tsx`, `components/screens/assignments/ChangeDiff.test.tsx`, `components/screens/assignments/RouteLine.test.tsx`, `helpers/links.test.ts`

**Approach:**

- Layout top to bottom: status pill + type; start block (big time, place, tap → maps), end block (time with `+1`, place), facts grid (plate as licence plate, client, passengers `42 / 49 seats`), itinerary as a vertical route line with times and stop names, passed stops greyed once `in_progress`, status history timestamps.
- Sticky bottom bar: `StatusAction` (full width, 56+ pt, label = next step, e.g. "I'm on the way"), and a secondary "Call dispatch". On `completed` the bar shows the completion time.
- `useAdvanceStatus`: optimistic update on both the list and detail caches, rollback + translated error snackbar on failure, invalidate on settle. Success shows a Snackbar with Undo for ~5 s; Undo calls `useUndoStatus`.
- Blocked actions explain themselves instead of being disabled silently: "Finish ASG-1040 first" or "Review the dispatcher change first".
- `ChangeBanner` at top when `pendingChange`: "Changed by dispatch at hh:mm" and `ChangeDiff` rows (field label, old struck through, new highlighted). Acknowledge button posts the revision; on `STALE_REVISION` refetch and show the newer diff.
- Cancelled: banner "Cancelled by dispatch", no status action, acknowledge still required so the cancellation is confirmed.
- Unknown id (deep link or removed job) → `EmptyState` "Assignment not found" with back to list.
- Maps link: platform maps URL with the place text query (`maps:` on iOS, `geo:` on Android, Google Maps web URL on web). Tel link uses driver's `dispatchPhone`.

**Patterns to follow:** template `useUpdateProfile.ts` for mutations, `queryKeys` registry, `ROUTES.DETAILS` pattern.

**Test scenarios:**

- Happy path: advance from `arrived_at_pickup` → list and detail caches show `in_progress` before the request resolves.
- Error path: mock rejects with `ANOTHER_ASSIGNMENT_ACTIVE` → caches roll back to the previous status, error code surfaced.
- Happy path: undo after advance → status returns to previous; status history keeps both entries or drops the undone one (decide in implementation, test the chosen rule).
- Integration: advance, then recreate the query client from persisted storage (simulated restart) → status still the new one (from mock DB).
- Happy path: acknowledge change → `pendingChange` removed from both caches; after simulated restart still removed.
- Error path: no-signal toggle on, tap advance → status rolls back, "Not sent — no signal" message with Retry; Retry after toggle off succeeds.
- Edge case: dispatcher cancels an `in_progress` job → status action gone, cancellation banner with Acknowledge.
- Error path: acknowledge with stale revision → change remains, refetched diff shows the newer change.
- Happy path: `ChangeDiff` with start time moved 05:20 → 05:50 renders both times with the old one marked as old.
- Edge case: `RouteLine` with a stop after midnight renders `+1` on that stop; with `in_progress`, stops before now render as passed.
- Edge case: `helpers/links` builds an encoded maps query for "Central Bus Station, Bay 4" per platform and a `tel:` URL with spaces stripped.

**Verification:**

- Browser and iOS simulator: full walk from Not started to Completed in four taps from the detail screen; kill and relaunch shows the same status; simulate a change, see the badge on the list, review and acknowledge, relaunch, badge gone.

- [ ] **Unit 8: Profile and demo controls**

**Goal:** Driver profile, theme mode, sign out, and the dispatcher simulator controls.

**Requirements:** R6, R10, R11

**Dependencies:** Unit 7

**Files:**

- Modify: `app/(main)/profile/index.tsx`, `components/screens/profile/ProfileHeader.tsx`, `components/screens/profile/SettingsItem.tsx`, `i18n/locales/en/profile.json`, `hooks/ui/useDevMenu.ts` (add reset action as the template comment asks)
- Delete: `app/(main)/profile/settings.tsx` if its content folds into profile
- Create: `components/screens/profile/DemoControls.tsx`, `hooks/api/demo/useDemoAction.ts`
- Test: `hooks/api/demo/useDemoAction.test.tsx`

**Approach:**

- Profile: name, driver id, phone/email, theme mode (system/light/dark using the template's native segmented control where available), sign out.
- Demo controls section, labelled as demo: "Simulate dispatcher change" (shows which scenario ran in a Snackbar; with no eligible target it falls back to the "add job" scenario), "Simulate no signal" toggle, "Reset demo data", "Empty schedule". Demo controls sit in a visually separate, clearly labelled block below the real settings. Each calls `/dev/*` and invalidates `assignments`.

**Patterns to follow:** template `profile/index.tsx`, `SettingsItem`, `useLogout`.

**Test scenarios:**

- Integration: run "Simulate dispatcher change" → assignments query invalidated; the targeted assignment now has `pendingChange`.
- Integration: "Reset demo data" after status changes → all statuses back to fixture values.
- Happy path: theme mode change persists across a simulated restart (template settings store).

**Verification:**

- Browser: each demo action visibly changes the list within one refresh cycle.

- [ ] **Unit 9: README, final verification, demo script**

**Goal:** Submission-ready repo.

**Requirements:** R5, R7, R12

**Dependencies:** Unit 8

**Files:**

- Modify: `README.md` (replace template README), `.knowledge/INDEX.md` (+ entries for any discoveries, e.g. MMKV on web, Hermes `Intl`), `CLAUDE.md` (fill `{{NAV}}` if setup did not, note `en` only)
- Create: `docs/demo-script.md` only if the user asks; otherwise the script lives in the final message

**Approach:**

- README sections: what it is; run in browser (3 commands) and on simulator; demo credentials; feature tour; data model changes vs the brief (ISO itinerary times, `revision`, `pendingChange`, `statusHistory`, `cancelled`, driver contact fields, date rebase on seed); key decisions and trade-offs (mock adapter seam, operator time zone, status rules, persistence choice and MMKV not encrypted, web token storage, `en` only, stack nav); left out; what I'd do next (offline outbox, push for changes, real API swap, driver check-in counts, E2E with Maestro); the "one decision I'd change" candidate for the interview.
- Final pass: `npm run ci`; browser walk-through of every flow; iOS simulator walk-through; Android emulator walk-through (R5 requires both platforms — if no emulator is installed, ask the user before marking R5 done).
- Demo outline (2–3 min): login with phone → list grouped by day, after-midnight job → details → advance through statuses, undo once → simulate change, badge, diff, acknowledge → kill and relaunch, state kept → empty schedule state.

**Test scenarios:**

- Test expectation: none — documentation and verification.

**Verification:**

- A fresh clone in a temp folder runs in the browser following only the README.

## System-Wide Impact

- **Interaction graph:** the adapter is installed once at startup; every request (including the template's refresh flow and the DEV request log) passes through it.
- **Error propagation:** mock errors use the shape `ApiError.fromUnknown` expects; screens show translated messages by `code`; 401 triggers the template's global sign-out.
- **State lifecycle risks:** two persisted stores (mock DB, query cache) can disagree after a reset; reset actions invalidate the query cache. Persisted query cache `buster` is the app version; bump the mock DB key version if the model changes.
- **API surface parity:** client and mock server share the status rules from `helpers/assignment/status.ts`, so the UI never offers a transition the server rejects.
- **Integration coverage:** restart survival is proven by re-reading storage in tests and by kill/relaunch on the simulator.
- **Unchanged invariants:** template layer rules, `@/` imports, i18n and theme-token rules stay enforced by lint.

## Risks & Dependencies

| Risk                                                                             | Mitigation                                                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MMKV or secure-store break on web                                                | Unit 1 verifies first; platform-specific storage files with the same interface                                                                                                                                                                    |
| Hermes `Intl` ignores `timeZone` on Android                                      | Fallback to the offset in each ISO string; tests run with a non-operator `TZ`                                                                                                                                                                     |
| Template rules (native UI first, i18n, layers) slow down a few-hour build        | Rules are lint-enforced and cheap once followed; `en` only halves i18n cost                                                                                                                                                                       |
| Design looks generic                                                             | Unit 2 done before screens, with the `impeccable` skill; check screenshots in the browser before moving on                                                                                                                                        |
| Reviewer cannot run the app                                                      | Web path needs only Node; `.env.example` filled; README tested from a fresh clone                                                                                                                                                                 |
| Pre-push hook (`npm audit`, full CI) blocks the final push close to the deadline | Run `npm run ci` after every unit, not only at the end                                                                                                                                                                                            |
| Time box overrun                                                                 | Checkpoint: Units 1–4 done before any screen work. If time runs short, cut in this order: `STALE_REVISION` handling, status history display, passed-stop greying, Undo, maps/call links, light theme. Cut items move to README "What I'd do next" |

## Documentation / Operational Notes

- README is a graded deliverable (Unit 9).
- Demo video is recorded by the user; the plan supplies the outline.
- Current branch is `master`, default branch `main`: work on a feature branch or confirm with the user before pushing to a public GitHub repo.

## Sources & References

- Brief: in the planning request (Wednesday 2 December deadline).
- Template: `https://github.com/IvanBabunin/expo-template` (Expo SDK 57).
- Starter rules: previous root `CLAUDE.md` (single-part project → standalone copy of the reference).
- Expo docs: `https://docs.expo.dev/versions/v57.0.0/`
