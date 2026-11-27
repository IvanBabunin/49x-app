#!/usr/bin/env bash
# The repository's checks, run locally (no CI on GitHub). `npm run ci` runs all
# of them; the pre-push hook (scripts/pre-push.mjs) passes --repo-only when the
# pushed commits change only docs, .knowledge or .claude:
#   bash scripts/ci.sh               # every check
#   bash scripts/ci.sh --repo-only   # branch name, focused tests, audit, secrets
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

step() { printf '\n\033[1m== %s\033[0m\n' "$1"; }

step "Branch names a task"
# The task key prefix is "productCode" in .sdos.json (e.g. "APP" → Feat/APP-18-login).
# Without it the check is skipped.
prefix="$(node -p "try { require('./.sdos.json').productCode || '' } catch { '' }")"
branch="$(git branch --show-current)"
if [[ -z "$prefix" ]]; then
  echo "No productCode in .sdos.json — skipped."
elif [[ -n "$branch" && "$branch" != "main" && ! "$branch" =~ ${prefix}-[0-9]+ ]]; then
  echo "Branch '$branch' names no task (${prefix}-NNN), e.g. Feat/${prefix}-18-login."
  exit 1
fi

step "No focused tests (.only, fit, fdescribe)"
# Jest has no forbidOnly: a committed `.only` silently skips the rest of its file.
if git grep --untracked -nE '(^|[^A-Za-z0-9_])(it|test|describe)\.only[.(]|(^|[^A-Za-z0-9_.])(fit|fdescribe)\(' \
  -- '*.test.ts' '*.test.tsx' '*.spec.ts' '*.spec.tsx'; then
  echo "Focused tests found — remove them."
  exit 1
fi

if [[ "${1:-}" == "--repo-only" ]]; then
  echo
  echo "Only docs / knowledge changed — lint, formatting, type check and tests skipped."
else
  step "Lint"
  npm run lint

  step "Formatting"
  npm run format:check

  step "Type check"
  npm run typecheck

  step "Unit tests (random order)"
  # A test that depends on the one before it fails here, not later; Jest prints
  # the seed — rerun with `npx jest --randomize --seed=<seed>` to reproduce.
  CI=true npm test -- --randomize
fi

step "Dependency audit"
# Blocking: a critical advisory in what ships in the app.
npm audit --omit=dev --audit-level=critical
# Report only: the whole tree (Expo, build tools) — reviewed, not blocking.
npm audit --audit-level=high || echo "(report only — not blocking)"

step "Secret scan"
if command -v gitleaks > /dev/null; then
  gitleaks git . --no-banner --redact --config .gitleaks.toml --exit-code 1
else
  echo "gitleaks is not installed — skipped. Install it: brew install gitleaks"
fi

printf '\n\033[1mAll checks passed.\033[0m\n'
