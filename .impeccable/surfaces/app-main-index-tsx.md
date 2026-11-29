---
version: 1
slug: 'app-main-index-tsx'
primary_target: 'app/(main)/index.tsx'
related_targets:
  ['app/(main)/assignments/[id].tsx', 'app/(main)/profile/index.tsx', 'app/(auth)/login.tsx']
---

# Driver app (all screens)

Scope: the whole driver app — sign-in, My shifts list, assignment details, profile. Mode: Operate.
Audience and job: a coach or shuttle driver checks the day's jobs, opens one, reports status in one tap, acknowledges dispatcher changes.
Constraints from the user: light and airy, calm native feel, less on each row, some warmth; keep big readable times and one big status button; no amber, no condensed display type, nothing dark-by-default.

## Direction contract

THESIS: The driver's day as calm white cards on a soft grey-green ground, each job carrying its own stops as a small line diagram that fills as the driver reports progress. It refuses the dark "transit board" look and the badge-stacked list row.

OWN-WORLD: Ground #F4F6F5, cards #FFFFFF with 16px radius and a soft offset shadow, ink #17211D, muted #5E6B66, rule #D3DAD7, one green #0F7B5F for progress, selection and the single primary button, notice red #9C2A12 on #FFF1EE for changes and cancellations. One family: Atkinson Hyperlegible Next, tabular figures for every time. Night theme (user-chosen "Moonlight", .impeccable/mocks/night/a3-moonlight.html): navy #0B0F17 with a faint blue/slate glow behind translucent navy cards (still gradients painted by the navigator on native, drifting on web), frosted (system blur) bottom sheets, the same route green #0F7B5F for progress and the primary button, a small light riding the active job's strip; motion off under Reduce Motion. Day stays as above, with its own pale green/sky ground glow. Headers are transparent on iOS (system glass) and the large title collapses on scroll; day headers are plain labels that scroll away.

STORY: The driver sees today's jobs and where each one stands from the strips alone, notices anything dispatch changed from a quiet red notice, opens a job for its full route, and moves it forward with one green button.

FIRST VIEWPORT: Large native title "My shifts" with the profile avatar right. A red notice row when something needs attention. Section label "Today · Fri 27 Nov · 4 jobs". White cards: time range 28pt bold top-left, plate top-right in muted text, "from → to" place line, client and passengers, then the stop strip with stop names under it. A white bottom sheet holds the next job's time and place and one full-width green button in the thumb zone.

FORM: Route Strip, the line diagram above bus doors; grounded candidate 2 of the safer re-roll list; seed:4c0599376aaa64f7.
Signature move: the stop strip. Not started: grey line, hollow dots. On the way: first dot rings green and pulses. Arrived at pickup: first dot filled. In progress: the line fills green up to the last passed stop, the next stop rings. Completed: whole strip green. Cancelled: strip struck in red. The same strip, larger and vertical, is the itinerary on the details screen.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
