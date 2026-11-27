// Pre-push: run scripts/ci.sh on what the pushed commits change.
// Git passes one line per pushed ref on stdin:
//   <local ref> <local sha> <remote ref> <remote sha>
// The checks read the working tree, so it must equal what is pushed: a push
// with uncommitted changes, or of a commit that is not checked out, is refused.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { changedFiles, git, isAppAffected, ROOT } from './affected.mjs';

const ZERO_SHA = /^0+$/;
const DEFAULT_BRANCHES = ['origin/main', 'main'];

const refuse = (message) => {
  console.error(`\npre-push: ${message}\n`);
  process.exit(1);
};

const exists = (rev) =>
  spawnSync('git', ['cat-file', '-e', `${rev}^{commit}`], { cwd: ROOT }).status === 0;

// The commits this push adds: since the remote's tip, or — for a new branch —
// since it left main. Null when no base is known (check everything).
const pushedBase = (localSha, remoteSha) => {
  if (!ZERO_SHA.test(remoteSha) && exists(remoteSha)) return remoteSha;
  const main = DEFAULT_BRANCHES.find(exists);
  return main ? git('merge-base', main, localSha) : null;
};

const pushed = (process.stdin.isTTY ? '' : readFileSync(0, 'utf8'))
  .split('\n')
  .filter(Boolean)
  .map((line) => line.split(' '))
  .map(([localRef, localSha, , remoteSha]) => ({ localRef, localSha, remoteSha }))
  // Deleting a remote branch or pushing a tag ships no code to check.
  .filter(
    ({ localRef, localSha }) => !ZERO_SHA.test(localSha) && !localRef.startsWith('refs/tags/'),
  );

if (pushed.length === 0) process.exit(0);

const dirty = git('status', '--porcelain');
if (dirty) {
  refuse(
    `uncommitted changes — the checks would test them instead of what you push:\n${dirty}\n\n` +
      'Commit them, or stash them (git stash -u), then push again.',
  );
}

const head = git('rev-parse', 'HEAD');
const notCheckedOut = pushed.filter(({ localSha }) => localSha !== head);
if (notCheckedOut.length > 0) {
  refuse(
    `${notCheckedOut.map(({ localRef }) => localRef).join(', ')} is not checked out — ` +
      'the checks run on the working tree. Check it out, then push it.',
  );
}

const appAffected = pushed.some(({ localSha, remoteSha }) => {
  const base = pushedBase(localSha, remoteSha);
  return base ? isAppAffected(changedFiles(base, localSha)) : true;
});

const { status } = spawnSync('bash', ['scripts/ci.sh', ...(appAffected ? [] : ['--repo-only'])], {
  cwd: ROOT,
  stdio: 'inherit',
});
process.exit(status ?? 1);
