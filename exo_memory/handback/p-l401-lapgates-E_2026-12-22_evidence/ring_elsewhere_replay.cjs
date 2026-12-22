// The ring's third question (a later commit of the path on a worktree's branch), asked of a real repository for some hand-backs.
// usage: node ring_elsewhere_replay.cjs <repository> <path> [<path> ...]
const { execFileSync } = require('child_process');
const repo = process.argv[2];
const git = (...a) => { try { return { code: 0, out: execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }).trim() }; } catch (e) { return { code: e.status == null ? -1 : e.status, out: '' }; } };
const heads = git('worktree', 'list', '--porcelain').out.split('\n').filter((l) => l.startsWith('HEAD ')).map((l) => l.slice(5).trim());
let picked = 0;
for (const p of process.argv.slice(3)) {
  const a = git('rev-parse', '--verify', '--quiet', `origin/main:${p}`), b = git('rev-parse', '--verify', '--quiet', `HEAD:${p}`);
  const rf = a.code === 0 ? 'origin/main' : b.code === 0 ? 'HEAD' : null;
  if (!rf) { console.log(`${p}: in neither ref (the working files are read, as before)`); continue; }
  const chosen = a.code === 0 && b.code === 0 && a.out !== b.out ? '(two copies: newer_ref decides)' : (a.code === 0 ? a.out : b.out);
  const [newest, when] = git('log', '-1', '--format=%H %ct', ...heads, '--', p).out.split(' ');
  let why = 'no commit of the path on a worktree';
  if (newest) {
    const inMain = git('merge-base', '--is-ancestor', newest, 'origin/main').code, inHead = git('merge-base', '--is-ancestor', newest, 'HEAD').code;
    const chosenWhen = Number(git('log', '-1', '--format=%ct', rf, '--', p).out);
    const blob = git('rev-parse', '--verify', '--quiet', `${newest}:${p}`).out;
    if (inMain !== 1 || inHead !== 1) why = `the worktrees' latest commit ${newest.slice(0, 9)} is in ${inMain === 0 ? 'origin/main' : inHead === 0 ? 'HEAD' : 'a ref git could not compare'}`;
    else if (!(Number(when) > chosenWhen)) why = `${newest.slice(0, 9)} is not later than the chosen ref's last commit of the path`;
    else if (!blob || blob === chosen) why = `${newest.slice(0, 9)} holds the same file, or none`;
    else { why = `PICKED ${newest.slice(0, 9)}`; picked++; }
  }
  console.log(`${p}: ${rf} ${String(chosen).slice(0, 12)} | ${why}`);
}
console.log(`worktree heads ${heads.length}; paths ${process.argv.length - 3}; a worktree's commit picked for ${picked}`);
