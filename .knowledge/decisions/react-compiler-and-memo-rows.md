# React Compiler on, schedule rows memoised

Date: 2026-11-29 · iOS 27.2 simulator, dev build · measured with temporary `console.log`
render counters in `app/(main)/index.tsx`, `AssignmentRow`, `StopStrip` (removed after)

- **Verified conclusion:** before, one status tap plus Undo re-rendered every visible row
  6× (48 row and 48 strip renders for 8 rows, one of which changed). Scrolling caused no
  re-renders; the 30s `useNow` tick re-renders all rows (needed: strips depend on time).
- **Chosen:** `experiments.reactCompiler: true` (`app.config.ts`, `babel-plugin-react-compiler`
  as a direct dependency). Alone it cut strip renders to 12 for the same tap, but rows still
  re-rendered: `SectionList` cells call `renderItem` again and the per-row
  `onPress={() => onOpen(item.id)}` was new each time.
- **Chosen:** `AssignmentRow` is `memo` and takes `onOpen(id)` instead of `onPress`. After:
  12 row and 10 strip renders, only the changed job re-rendering.
- **Fact:** `eslint-plugin-react-hooks` 7 (via `eslint-config-expo`) already runs the compiler
  rules; the code passed them before the switch.
- **Fact:** the production bundle carries the compiler's `memo_cache_sentinel` marker
  (`npx expo export -p ios`).
- **Rejected:** FlashList for the schedule (a few dozen rows, scroll already free of renders;
  see [[flashlist-for-long-lists]]).
