// D755 wt-c survey: read-only. For each lighthouse worktree in C's set, gather
// branch, HEAD, tracked changes, exo_memory untracked, origin refs containing HEAD,
// and git cherry against origin/main.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const REPO = 'C:/Users/nname/Desktop/lighthouse';
const MINE = 'c:/consonance-scratch/c-d755-wt';
const git = (args, cwd = REPO) => {
  try {
    return { ok: true, out: execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', windowsHide: true, maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] }) };
  } catch (e) {
    return { ok: false, out: (e.stdout || '') + (e.stderr || '') };
  }
};

const list = git(['worktree', 'list', '--porcelain']);
if (!list.ok) throw new Error('worktree list failed: ' + list.out);
const blocks = list.out.trim().split(/\r?\n\r?\n/);
const all = blocks.map(b => {
  const o = {};
  for (const line of b.split(/\r?\n/)) {
    const i = line.indexOf(' ');
    const k = i < 0 ? line : line.slice(0, i);
    o[k] = i < 0 ? true : line.slice(i + 1);
  }
  return o;
});

const norm = p => p.replace(/\\/g, '/').toLowerCase();
const inSet = w => {
  const p = norm(w.worktree);
  if (p === norm(REPO)) return false;
  if (p === MINE) return false;
  const pre = 'c:/consonance-scratch/';
  if (p.startsWith(pre)) {
    const first = p.slice(pre.length)[0];
    return !'abeop'.includes(first);
  }
  return true;
};

const mine = all.filter(inSet);
const rows = [];
for (const w of mine) {
  const wt = w.worktree;
  const r = { wt, head: w.HEAD, branch: w.branch ? w.branch.replace('refs/heads/', '') : '(detached)', prunable: w.prunable || null, locked: w.locked || null };
  const st = git(['status', '--porcelain', '--untracked-files=no'], wt);
  r.tracked = st.ok ? st.out.split(/\r?\n/).filter(Boolean) : ['ERR ' + st.out.trim()];
  const un = git(['status', '--porcelain', '--untracked-files=all', '--', 'exo_memory'], wt);
  r.exoUntracked = un.ok ? un.out.split(/\r?\n/).filter(l => l.startsWith('??')) : ['ERR ' + un.out.trim()];
  const unAll = git(['status', '--porcelain', '--untracked-files=normal'], wt);
  r.untrackedTop = unAll.ok ? unAll.out.split(/\r?\n/).filter(l => l.startsWith('??')) : ['ERR'];
  const rc = git(['branch', '-r', '--contains', 'HEAD'], wt);
  r.remoteContains = rc.ok ? rc.out.split(/\r?\n/).map(s => s.trim()).filter(Boolean) : ['ERR ' + rc.out.trim()];
  const ch = git(['cherry', '-v', 'origin/main', 'HEAD'], wt);
  r.cherry = ch.ok ? ch.out.split(/\r?\n/).filter(Boolean) : ['ERR ' + ch.out.trim()];
  rows.push(r);
}
writeFileSync(process.argv[2], JSON.stringify({ total: all.length, set: rows.length, rows }, null, 1));
console.log('worktrees total', all.length, 'in C set', rows.length);
for (const r of rows) {
  const plus = r.cherry.filter(l => l.startsWith('+')).length;
  const minus = r.cherry.filter(l => l.startsWith('-')).length;
  console.log([r.wt, r.branch, (r.head || '').slice(0, 9), 'trk=' + r.tracked.length, 'exoUn=' + r.exoUntracked.length, 'onOrigin=' + r.remoteContains.length, '+' + plus, '-' + minus, r.prunable ? 'PRUNABLE' : ''].join(' | '));
}
