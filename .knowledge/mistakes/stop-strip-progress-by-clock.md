# Stop strip filled by clock time; one "Complete" finished every stop

Date: 2026-11-30 · reported by the user on iOS: "on Start job I skip one and go to the end",
then "when I click Complete it completes the whole job, only when I have 4 stops".

- **Fact:** `stopProgress` (`components/shared/ui/stop-progress.ts`) marked every middle stop
  whose scheduled time was before `now` as passed while `in_progress`. The 05:20 job started at
  12:30 jumped from the pickup to the stop before the drop-off on the "Start job" tap.
- **Fact:** the flow had no step per stop: after "Start job" the only button was "Complete", so
  one tap ended a job with 4 stops. The status button itself always moved one status.
- **First fix, replaced the same day:** shift stop times by the start delay. It stopped the
  jump but still guessed the bus position from the clock; the user chose one tap per stop.
- **Fix:** while in progress each middle stop is a step ("Arrived at Market Square"). It is
  stored as a history event `{ status: 'in_progress', at, stop }`; `reachedStop`, `nextStep`,
  `previousStep` and `applyStep` in `helpers/assignment/status.ts` are shared by the mock server
  and the optimistic update. Undo removes the last event. The strip, route line and status log
  read the reached stop; nothing reads the clock any more.
- **Verified conclusion:** iOS simulator, 2026-11-30: ASG-1043 (4 stops) goes Start job,
  Arrived at Schiphol Plaza, Arrived at Zaanse Schans, then Complete; the route line and status
  log follow each tap. Complete then Undo on ASG-1044 returns to In progress at Market Square.
  Tests: `helpers/assignment/status.test.ts`, `helpers/api/mock/routes.test.ts`,
  `components/shared/ui/stop-progress.test.ts`.
- **Fact (motion, same change):** the fill and dot colours now transition, the pulse fades in,
  the night light rides from the last reached stop to the current one, `Button` cross-fades
  label and spinner, `Snackbar` fades. **Not verified:** the 450 ms fill growth frame by frame
  (`simctl` screenshots are ~3 fps).
- **Rule:** progress a driver reports is stored as events and drawn from them, never inferred
  from scheduled times.
