// Whether a set of changed paths touches the app — the scope of the git hooks
// (.husky/pre-commit typechecks, .husky/pre-push runs scripts/ci.sh).
import { execFileSync } from 'node:child_process';

const ROOT = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();

// Paths that no check reads: docs, the knowledge base, Claude rules.
const UNCHECKED = [/^docs\//, /^\.knowledge\//, /^\.claude\//, /^[^/]+\.md$/, /^LICENSE$/];

export const isAppAffected = (paths) =>
  paths.some((path) => !UNCHECKED.some((pattern) => pattern.test(path)));

// trimEnd, not trim: `git status --porcelain` lines start with a status column.
export const git = (...args) =>
  execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trimEnd();

// --no-renames: a moved file counts at both its old and its new path.
export const changedFiles = (...diffArgs) =>
  git('diff', '--name-only', '--no-renames', ...diffArgs)
    .split('\n')
    .filter(Boolean);

export { ROOT };
