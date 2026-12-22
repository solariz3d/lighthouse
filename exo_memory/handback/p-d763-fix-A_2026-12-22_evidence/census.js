'use strict';
// Reads only. Every name in the git folder of every linked worktree this machine's repositories know, with how many hold it.
// node census.js <folder to look for repositories and worktrees in> ...   (two folders deep for repositories, four for worktrees)
const fs = require('fs'), path = require('path');
const NORMAL = /^(HEAD|ORIG_HEAD|FETCH_HEAD|COMMIT_EDITMSG|index|logs|gitdir|commondir|info|config\.worktree)$/;
const commons = new Map(), names = new Map(), deep = new Map(); let read = 0, unread = 0;
const add = (m, k, w) => { if (!m.has(k)) m.set(k, []); m.get(k).push(w); };
const look = (dir, d) => {
  let es; try { es = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
  const g = es.find((e) => e.name === '.git');
  if (g && g.isDirectory()) commons.set(path.join(dir, '.git').toLowerCase(), path.join(dir, '.git'));
  else if (g) { const m = fs.readFileSync(path.join(dir, '.git'), 'utf8').match(/^gitdir: (.+?)[\\/]worktrees[\\/][^\\/]+\s*$/m); if (m) commons.set(path.resolve(m[1]).toLowerCase(), path.resolve(m[1])); }
  if (d > 0) for (const e of es) if (e.isDirectory() && !e.isSymbolicLink() && !/^(\.git|node_modules|target)$/.test(e.name)) look(path.join(dir, e.name), d - 1);
};
for (const f of process.argv.slice(2)) look(f, 4);
for (const c of commons.values()) {
  const wd = path.join(c, 'worktrees'); if (!fs.existsSync(wd)) continue;
  for (const w of fs.readdirSync(wd)) {
    const dir = path.join(wd, w); let ls; try { ls = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { unread++; continue; }
    read++;
    for (const e of ls) {
      add(names, e.name, w);
      if (e.isDirectory()) { const go = (p, rel) => { for (const x of fs.readdirSync(p, { withFileTypes: true })) { const r = rel + '/' + x.name; add(deep, r + (x.isDirectory() ? '/' : ''), w); if (x.isDirectory()) go(path.join(p, x.name), r); } }; go(path.join(dir, e.name), e.name); }
    }
  }
}
const show = (m) => [...m].sort((a, b) => b[1].length - a[1].length).forEach(([k, v]) => console.log(`${String(v.length).padStart(5)}  ${k}${m === names && !NORMAL.test(k) ? '   <- not on the packet\'s list: ' + v.slice(0, 6).join(', ') + (v.length > 6 ? ', ...' : '') : ''}`));
console.log(`${commons.size} repositories, ${read} linked worktrees read, ${unread} unreadable\nat the top:`); show(names);
console.log('inside its folders:'); show(deep);
