# Dispatch Driver

Expo SDK 57 · Expo Router · TypeScript · TanStack Query · Zustand.

## New project from the template

1. GitHub → **Use this template** → clone it.
2. `npm install` (also installs the git hooks).
3. `npm run setup` — asks for the app name, bundle id and navigation:
   - **tabs** — tab bar; every tab is a folder with `_layout.tsx` and `index.tsx`;
   - **stack** — levels without tabs (list → details → …);
   - **mixed** — tabs, with levels inside each tab.

   No questions: `npm run setup -- --name "My App" --bundle-id com.me.myapp --nav stack`

   It writes `.env`, `.env.preview` and `.env.production` (dev and preview get `.dev` /
   `.preview` bundle ids and a name suffix), then removes itself and `navigation/`.

4. Set `EXPO_PUBLIC_API_URL` in the three `.env` files.
5. `npx eas-cli@latest init` → put the project id into `EAS_PROJECT_ID` and the account into
   `EXPO_OWNER` in every `.env` file.
6. Copy the variables to EAS, one environment per profile (`development`, `preview`,
   `production`): `npx eas-cli@latest env:create`. EAS builds read them from there.
7. `npx expo run:ios` (or `run:android`) → development build on a simulator or device.
8. `npm start`

Optional: `.sdos.json` with `"productCode": "APP"` makes the pre-push check require a task key
in branch names (`Feat/APP-18-login`).

## Commands

| Command             | What it does                                                                    |
| ------------------- | ------------------------------------------------------------------------------- |
| `npm start`         | dev server for the development build                                            |
| `npm run ci`        | every check: lint, formatting, types, tests (random order), audit, secrets      |
| `npm run lint`      | ESLint, including the layer rules                                               |
| `npm run typecheck` | TypeScript                                                                      |
| `npm test`          | Jest                                                                            |
| `npm run api:types` | types from the NestJS Swagger → `helpers/api/schema.d.ts` (needs `SWAGGER_URL`) |
| `npm run doctor`    | Expo dependency check                                                           |

## Environments

`APP_VARIANT` = `development` / `preview` / `production` (set by the profiles in `eas.json`).
`app.config.ts` reads the app identity from the environment: locally from `.env` /
`.env.<variant>`, on EAS from the EAS environment of the same name.

| Profile       | Distribution          | Used for                            |
| ------------- | --------------------- | ----------------------------------- |
| `development` | internal              | team builds; Release, no dev client |
| `preview`     | internal (AdHoc link) | installs on registered devices      |
| `production`  | store                 | App Store / Google Play             |

OTA updates: runtime version is the fingerprint, so an update reaches only builds with the
same native code. Publish with `npx eas-cli@latest update --channel <profile> --environment <profile>`;
see `.knowledge/solutions/eas-update-publish-rollback.md`.

## Checks

No CI on GitHub: checks run locally through husky.

- **pre-commit:** lint-staged (`eslint --fix`, `prettier --write`), then `typecheck` (skipped
  when only docs change).
- **pre-push:** refuses uncommitted changes, then `scripts/ci.sh`.

`.github/workflows/` has manual-only EAS Build and EAS Update workflows; they need the
`EXPO_TOKEN` secret.

## Dev menu

In Metro builds (`__DEV__`) a DEV badge on the left opens a panel: session, token previews,
expire the access token, offline mode, clear the query cache, the last 30 requests, open any
route, build and update info. Release builds never include it.

## For Claude Code

Project rules are in `CLAUDE.md` (it includes `AGENTS.md`). Engineering memory is in
`.knowledge/` (`INDEX.md`), plans in `docs/plans/`. The `expo@claude-plugins-official` plugin is
enabled in `.claude/settings.json` — Claude Code offers to install it the first time the
project is opened. By hand:

```
claude plugin install expo@claude-plugins-official --scope project
```
