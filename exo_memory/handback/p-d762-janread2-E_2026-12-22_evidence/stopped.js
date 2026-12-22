'use strict';
// Read only: which real worktrees hold a stopped git operation? Reads the per-worktree git folders of each repository. node stopped.js <repo> ...
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const WHAT = ['rebase-merge', 'rebase-apply', 'sequencer', 'MERGE_AUTOSTASH', 'MERGE_HEAD', 'CHERRY_PICK_HEAD', 'REVERT_HEAD'];
let n = 0, hit = 0, unread = 0;
for (const repo of process.argv.slice(2)) {
  const r = spawnSync('git', ['-C', repo, 'rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' });
  if (r.status !== 0) { console.log('UNREADABLE', path.basename(repo)); unread++; continue; }
  const d = path.join(r.stdout.trim(), 'worktrees'); if (!fs.existsSync(d)) continue;
  for (const w of fs.readdirSync(d)) { let ls; try { ls = fs.readdirSync(path.join(d, w)); } catch (_) { unread++; continue; } n++; const h = WHAT.filter((x) => ls.includes(x)); if (h.length) { hit++; console.log(w, h.join(','), 'autostash:', fs.existsSync(path.join(d, w, 'rebase-merge/autostash')) || fs.existsSync(path.join(d, w, 'rebase-apply/autostash'))); } }
}
console.log(n + ' worktrees read, ' + hit + ' hold a stopped operation, ' + unread + ' unreadable');
