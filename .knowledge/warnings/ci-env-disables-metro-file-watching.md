# `CI=1 npx expo start` serves a frozen bundle: file watching is off

Date: 2026-11-27

- **Fact:** Metro started with `CI=1 npx expo start --web --port 8095` (to skip the
  interactive port prompt) kept serving the bundle from its start. New files and edits never
  reached the browser, even after reloads; `curl` of the bundle showed the old
  `providers/AppProviders.tsx`.
- **Fact:** restarting without `CI=1` (stdin from `/dev/null`) picked up every change.
- **Verified conclusion:** `CI=1` puts Expo CLI in CI mode, which turns Metro's file watcher
  off. Watchman is not installed on this machine, which is not the cause.
- **How to apply:** to run Metro in the background, use
  `npx expo start --port <free port> < /dev/null`, not `CI=1`. When a change "does not
  show up", check the env of the running Metro first.
