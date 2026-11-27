# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

Coach and shuttle drivers working for a bus operator that runs employee shuttles and coach
transfers for tour groups. Each driver uses the app to see their own assignments and to report
progress on them. Dispatchers are the other party: they assign drivers and change assignments,
but they do not use this app.

## Product Purpose

Replace schedules kept in dispatcher spreadsheets and sent to drivers by phone or email. In the
app, drivers:

- see today's and upcoming assignments;
- see when dispatch changes one, and confirm they saw the change;
- move each assignment through Not started → On the way → Arrived at pickup → In progress →
  Completed.

An assignment is one job: one bus, one driver, starting at a given time and place.

The current build is a take-home submission. It is graded on:

- distinctive design that does not look generic or AI-made;
- usability for drivers;
- code quality;
- reliability: status and acknowledgements survive restarts, and edge cases are handled;
- judgement about what to add;
- the presentation.

## Operating Context

- Assignments are either a `shuttle` (employee shuttle) or a `transfer` (tour group coach).
- Each one has start and end times and places, a bus plate and seat count, a client, a
  passenger count, and an itinerary of timed stops. Jobs can run past midnight.
- Times are dispatch times in the operator's zone. Amsterdam is assumed from the brief's
  `+01:00` offset.
- Deliverables: a public GitHub repo, a README, and a 2–3 minute screen recording with spoken
  explanation, followed by an interview walkthrough.

## Capabilities and Constraints

- Expo SDK 57 (React Native), built on the user's expo-template; the template's rules are in
  CLAUDE.md. It runs on iOS, Android and web.
- No backend. An in-app mock server answers every request, and demo controls simulate
  dispatcher changes, no signal, a reset and an empty schedule.
- Existing features:
  - sign-in with phone or email (mocked);
  - grouped schedule with a Needs attention section;
  - details with itinerary;
  - one-tap status with Undo;
  - change diff and acknowledgement;
  - cached schedule when offline;
  - profile with a theme switch.
- English only.

## Brand Commitments

- "Dispatch Driver" is a working name and may change.
- The bus operator is unnamed. There is no client logo, colour or brand to follow.

## Evidence on Hand

- Sample data comes from the brief (`asg-1042`, Northfield Manufacturing) plus invented
  fixture jobs in `helpers/api/mock/fixtures.json`, all clearly demo data.
- There are no real client names, testimonials, metrics or user research. Do not fabricate any.

## Product Principles

- The driver's own schedule and next action come first; everything else is secondary.
- Nothing the driver must act on disappears silently: changes and cancellations stay visible
  until acknowledged.
- Status is the driver's report to dispatch, so every update must be clearly sent, or clearly
  not sent.
- The design must read as a crafted product, not a generic template.
