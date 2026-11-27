// Pre-commit, after lint-staged: typecheck when the staged files touch the app.
// Tests run on push only (scripts/pre-push.mjs).
import { spawnSync } from 'node:child_process';
import { changedFiles, isAppAffected, ROOT } from './affected.mjs';

if (!isAppAffected(changedFiles('--cached'))) {
  console.log('pre-commit: only docs / knowledge changed — typecheck skipped.');
  process.exit(0);
}

console.log('pre-commit: typecheck');
const { status } = spawnSync('npm', ['run', 'typecheck'], { cwd: ROOT, stdio: 'inherit' });
process.exit(status ?? 1);
