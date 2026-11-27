# Metro can serve a stale barrel export after moving a component

Date: 2026-11-11

- **Fact:** after `git mv` of `OnboardingStepHeader` to `components/shared/layout/StepHeader.tsx`
  and adding it to `components/shared/layout/index.ts`, the iOS dev build crashed when opening
  the scan wizard: "Element type is invalid … got: undefined. Check the render method of
  `ScanWizard`". A `console.error` probe on the device showed
  `typeof StepHeader === 'undefined'` from the barrel, while `Screen` from the same barrel was
  a function.
- **Fact:** jest saw it as a function, and the bundle fetched from Metro with `curl` contained
  the export. Relaunching the app (terminate + launch) did not help.
- **Verified conclusion:** editing the importing file (`ScanWizard.tsx`) made Metro rebuild it,
  and after restoring the original file the wizard rendered with the barrel import unchanged.
  The code was correct; Metro's running graph was stale.
- **Unknown:** the exact Metro cache path that kept the old module. Restarting Metro with
  `npx expo start --clear` was not tried, because the Metro process was the user's.
- **How to apply:** for "got: undefined" right after moving or renaming a file, first save the
  importing file again or restart Metro with `--clear`, before debugging the code.
