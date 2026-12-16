// Measure the file-sourced parts of the light librarian intake (main.rs librarian_intake_head + librarian_shelf_light_at)
// for one tree: a git commit of a repo, or a checkout on disk. Usage: node light_parts.js <repo> <commit|DISK> <YYYY-MM-DD>
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const [repo, rev, today] = process.argv.slice(2);
if (!repo || !rev || !/^\d{4}-\d{2}-\d{2}$/.test(today || '')) { console.error('usage: <repo> <commit|DISK> <YYYY-MM-DD>'); process.exit(2); }
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { maxBuffer: 64 << 20 });
const disk = rev === 'DISK';
const read = (p) => disk ? fs.readFileSync(path.join(repo, p)) : git('show', `${rev}:${p}`);
const list = (dir, recurse) => {
  if (disk) {
    const out = [];
    const walk = (d) => { for (const e of fs.readdirSync(path.join(repo, d), { withFileTypes: true })) {
      const q = d + '/' + e.name;
      if (e.isDirectory()) { if (recurse && e.name !== 'attic') walk(q); } else if (e.name.endsWith('.md')) out.push(q);
    } };
    walk(dir); return out;
  }
  const args = ['ls-tree', '--name-only', ...(recurse ? ['-r'] : []), rev, dir + '/'];
  return git(...args).toString().split('\n').filter(Boolean)
    .filter((p) => p.endsWith('.md') && !(recurse && p.slice(dir.length + 1).split('/').slice(0, -1).includes('attic')));
};
const dateOf = (n) => { const m = /^(\d{4}-\d{2}-\d{2})(\..*)?\.md$/.exec(n); return m ? m[1] : null; };
const pred = (d) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() - 1); return t.toISOString().slice(0, 10); };
const carriedName = (n) => n === 'LEDGER.md' || n === 'README.md' || [today, pred(today)].includes(dateOf(n));
const headingAtOrPast = (b, from) => { for (let i = from; i < b.length - 3; i++) if ((i === 0 || b[i - 1] === 10) && b[i] === 35 && b[i + 1] === 35 && b[i + 2] === 32) return i; return -1; };

const brief = read('consonance/src-tauri/brief/LIBRARIAN.md').length;
const boot = read('exo_memory/BOOT.md').length;
const cards = list('exo_memory/cards', true).map((p) => [p, read(p).length]);
const cardsSum = cards.reduce((s, [, n]) => s + n, 0);
const notes = list('exo_memory/librarian', false).map((p) => path.posix.basename(p)).filter(carriedName)
  .sort((a, b) => { const ka = dateOf(a) === null, kb = dateOf(b) === null; return ka !== kb ? (ka ? 1 : -1) : (a < b ? 1 : a > b ? -1 : 0); });
let spent = 0; const whole = [], tooBig = [], over = [];
for (const n of notes) {
  const b = read('exo_memory/librarian/' + n);
  if (spent + b.length <= 18100) { spent += b.length; whole.push([n, b.length]); }
  else if (dateOf(n)) tooBig.push([n, b]); else over.push([n, b.length]);
}
let tailLeft = Math.min(8000, Math.max(0, 19400 - spent)); const tails = [];
for (const [n, b] of tooBig) {
  let slice = null;
  if (b.length <= tailLeft) slice = b.length; else { const i = headingAtOrPast(b, b.length - tailLeft); if (i >= 0) slice = b.length - i; }
  if (slice) { tailLeft -= slice; tails.push([n, slice, b.length]); } else over.push([n, b.length]);
}
let pinned = 0; try { const p = read('exo_memory/librarian/TO_THE_NEXT_ONE_go_to_the_source.md').length; pinned = p <= 8000 ? p : -p; } catch { pinned = 'missing'; }
const tailSum = tails.reduce((s, [, n]) => s + n, 0);
const out = { rev, today, brief, boot, cards: cardsSum, nCards: cards.length, notesWhole: spent, whole, tails: tails.map(([n, s, t]) => [n, s, t]), tailSum, over, pinned,
  fileSum: brief + boot + cardsSum + spent + tailSum + (typeof pinned === 'number' && pinned > 0 ? pinned : 0) };
console.log(JSON.stringify(out));
