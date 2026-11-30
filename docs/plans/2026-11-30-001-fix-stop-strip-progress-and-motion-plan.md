---
title: 'fix: Stop strip jumps to the end and status motion is not clean'
type: fix
status: done
date: 2026-11-30
---

# fix: Stop strip jumps to the end and status motion is not clean

## Overview

When a driver taps "Start job", the stop strip on the card (and the route line in the details)
jumps almost to the last stop instead of moving one step. The status changes themselves snap:
the green fill, the dots, the pulsing ring, the night "bus light" and the status button all
change without a transition, and some animations restart while the job runs. After this fix,
each tap moves the strip one visible step, progress along the stops follows the real start of
the job, and every change animates once, cleanly.

Reported by the user on iOS, 2026-11-30: "on click start job I skip one and go to the end, and
the animation is broken and not clean". The user confirmed the skip is the strip, not the
button, and that all four motions look wrong: strip fill, pulsing dot, night bus light, status
button.

## Findings

- **Fact:** the button does not skip a status. A single "Start trip" tap on the iOS simulator
  went Start trip, spinner, "Arrived at pickup" (sampled screenshots, 2026-11-30).
  `nextStatus` in `helpers/assignment/status.ts` moves one step.
- **Fact (root cause of the skip):** `stopProgress` in `components/shared/ui/stop-progress.ts`,
  case `in_progress`, marks every intermediate stop whose scheduled time is before `now` as
  passed, and fills the line to the last of them. A job started late (for example the 09:00
  job started at 12:30) has every intermediate stop in the past, so on "Start job" the line jumps
  from the pickup to the stop before the drop-off. On time the same code is fine.
- **Fact:** `RouteLine` (`components/screens/assignments/RouteLine.tsx`) uses the same
  `passed` array to grey out stops, so the details screen jumps the same way. The README promises
  "passed stops are greyed out while a job is in progress", so that feature stays.
- **Fact:** the start of the job is known: the mock server appends `{ status, at }` to
  `statusHistory` on every step (`helpers/api/mock/routes.ts`, the status route). The optimistic
  update in `hooks/api/assignments/useSetStatus.ts` changes `status` but not `statusHistory`, so
  until the server answers there is no `in_progress` entry.
- **Fact (fill):** `StopStrip` (`components/shared/ui/StopStrip.tsx`) sets the fill's `width`
  and the dots' colours as plain styles, so they snap. The fill is not rendered at all while
  `filledTo` is 0, so "Arrived at pickup" to "Start job" shows no line growth.
- **Fact (pulse):** the pulse ring is mounted only on the `current` dot. When the current stop
  changes, one ring unmounts and another mounts mid-cycle. With the clock-based progress, the
  current stop can change on any 30 s `now` tick (`useNow` in the list screen), restarting the
  ring.
- **Fact (bus light):** the ride keyframes are rebuilt whenever `rideTo` changes (width or
  `filledTo`), which restarts the animation from the start; and the condition `filledTo > 0`
  means it never shows for `on_the_way`, although the comment says it rides "while the bus
  moves".
- **Fact (button):** `Button` swaps the label for an `ActivityIndicator` and back with no
  transition, and the label already shows the next step's text while the request is pending
  (optimistic status). `Snackbar` mounts and unmounts with no transition, and
  `useStatusStep` hides it at the start of each step, so it blinks.
- **Unknown:** whether Reanimated 4.5.1 CSS transitions animate a percentage `width` on iOS
  and Android without layout jank. To be checked in unit 2; the fallback is a `scaleX`
  transform with a left origin.

## Implementation units

1. **Progress follows the real start** — `components/shared/ui/stop-progress.ts`,
   `components/shared/ui/StopStrip.tsx`, `components/screens/assignments/RouteLine.tsx` (pass the
   status history or the start time), tests in `components/shared/ui/StopStrip.test.tsx` and
   `components/screens/assignments/RouteLine.test.tsx` (or a new `stop-progress.test.ts`).
   - In progress, a stop counts as passed when its scheduled time **shifted by the delay** is
     behind `now`. Delay = when the job actually went `in_progress` (last `in_progress` entry in
     `statusHistory`) minus the pickup's scheduled time. No entry yet (optimistic, pending): use
     `now`, so nothing is passed at the moment of the tap.
   - A tap can move the strip by at most one visible step: right after "Start job" the line
     reaches the pickup and the next stop is current.
   - Test-first. Scenarios:
     - started on time, now between stop 1 and 2: stop 1 passed, stop 2 current (same as today);
     - started 3.5 h late, now = start: only the pickup reached, stop 1 current (today: jumps);
     - started late, then time moves by one stop interval: one more stop passed;
     - no `in_progress` entry (pending): nothing passed;
     - after midnight: stops on the next day count correctly;
     - the drop-off is never passed before "Complete" (unchanged rule).
   - Verify: tests pass; on the simulator, start the 09:00 job late: strip and route line move
     one step.

2. **Fill and dots animate** — `components/shared/ui/StopStrip.tsx`.
   - Always render the fill (width 0 when nothing is filled) and animate its width (or
     `scaleX`) with a Reanimated CSS transition, about 400 ms ease-out. Dots transition their
     border and background colour over the same time.
   - Respect `useReducedMotion`: no transition, the new state at once.
   - Verify: sampled screenshots after each tap show the line growing over several frames,
     ending at the right stop; no frame shows a jump past it. `StopStrip.test.tsx` still passes.

3. **Pulse ring stays steady** — `components/shared/ui/StopStrip.tsx`.
   - Keep one ring that moves with the current dot (keyed by the strip, not by the dot), or fade
     it in on the new dot instead of starting mid-scale. With unit 1, the current stop changes
     only on a tap or on a real stop time, not on every clock tick.
   - Verify: sampled frames over 10 s while a job is in progress show no ring restart between
     taps; on a tap the ring appears on the new dot without a flash.

4. **Night bus light rides cleanly** — `components/shared/ui/StopStrip.tsx`.
   - ~~Show it for `on_the_way` too~~ Dropped during the work: there is no line before the
     pickup to ride on. It rides from the last reached stop to the current one in `in_progress`.
   - Do not restart the animation on unrelated re-renders: build the keyframes from a value that
     changes only when the target stop changes (for example a fraction of the width with a
     percentage `translateX`, or a stable key).
   - Verify: night theme, sampled frames: the light runs smoothly and loops; it restarts only
     when the current stop changes.

5. **Status button and Undo snackbar** — `components/shared/ui/Button.tsx`,
   `components/shared/ui/Snackbar.tsx`, `hooks/ui/useStatusStep.ts` if needed.
   - Cross-fade the label and the spinner instead of swapping them; keep the button's size
     fixed so nothing below moves.
   - The snackbar enters and leaves with a short fade and slide (Reanimated `entering` /
     `exiting`), and a new step replaces the message instead of hiding and showing it.
   - Keep all existing behaviour: optimistic status, rollback, 5 s Undo, Retry.
   - Verify: sampled frames of Start trip, Undo, Start trip: no blank frame, no blink;
     `hooks/api/assignments/useSetStatus.test.tsx` and `NextUpCard.test.tsx` pass.

6. **Wrap-up** — `npm run ci` passes. Test on the iOS simulator and the Android emulator, day
   and night themes. Add `.knowledge/mistakes/stop-strip-progress-by-clock.md` (the strip filled
   by clock, not by the real start) and its `INDEX.md` line. Update the README line about passed
   stops if its wording changes.

## Follow-up (same day)

The user then reported that one "Complete" ended a job with 4 stops. Unit 1's delay shift was
replaced: each middle stop is now its own step, stored in `statusHistory` with `stop`, and the
strip follows those taps instead of the clock. See
`.knowledge/mistakes/stop-strip-progress-by-clock.md`.

## Decisions

- **Shift the schedule by the delay** instead of dropping the clock. Rejected: fill by taps only
  (the strip would stand still for the whole job, and the README's "passed stops" feature would
  go); keep the clock as is (the bug). The delay keeps the strip moving and never jumps on a tap.
- **Reanimated CSS transitions and layout animations**, already used by `StopStrip`, instead of
  a new animation library or hand-written `useSharedValue` hooks.
- The button flow stays one tap per status. Its labels and the order of statuses do not change.

## Risks

- Percentage width transitions may not animate on one platform; fallback `scaleX` (unit 2).
- The list is memoised (`.knowledge/decisions/react-compiler-and-memo-rows.md`): new props on
  `StopStrip` (status history) must not break the row memo, or every row re-renders on a tick.
- Long-running animations on many rows: the pulse and the light run only on the active job.

## Not verified

- How the strip looks on Android for the night light (only iOS was seen in this report).
