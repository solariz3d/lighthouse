// repsetup.js (pane C, D706): in his 4 TH lap replays, what follows each "setup" occurrence: which of his TH setups (s00..) it names, by
// exact equality of a whole string, and the key shape with every name masked. Never prints a name or a value.  node repsetup.js
'use strict';
const fs = require('fs'), path = require('path');
const DOC = path.join(require('os').homedir(), 'Documents', 'Assetto Corsa');
const j = require('./whichcar.local.json'), car = path.basename(path.dirname(j.rows['G#200'])), TH = j.th;
const ls = (d) => { try { return fs.readdirSync(d).sort(); } catch { return []; } };
const sdir0 = path.join(DOC, 'setups'), cdir = ls(sdir0).find((n) => n.toLowerCase() === car.toLowerCase());
const tdir = ls(path.join(sdir0, cdir)).find((n) => n.toLowerCase() === TH), files = ls(path.join(sdir0, cdir, tdir));
const gdir = ls(path.join(sdir0, cdir)).find((n) => n.toLowerCase() === 'generic'), gfiles = gdir ? ls(path.join(sdir0, cdir, gdir)) : [];
const idx = (s) => { const l = s.toLowerCase(); const out = [];
  files.forEach((n, i) => { const b = path.basename(n, path.extname(n)).toLowerCase(); if (l === b || l === n.toLowerCase() || l.endsWith('/' + n.toLowerCase()) || l.endsWith('\\' + n.toLowerCase()) || l.endsWith('/' + b) || l.endsWith('\\' + b)) out.push('s' + String(i).padStart(2, '0')); });
  gfiles.forEach((n, i) => { const b = path.basename(n, path.extname(n)).toLowerCase(); if (l === b || l.endsWith(n.toLowerCase()) ) out.push('generic#' + i); });
  return out; };
// how often each setup's base name occurs in unrelated text: is it a common word?
const common = files.map((n, i) => ({ i, len: path.basename(n, path.extname(n)).length }));
console.log('base-name lengths (chars):', common.map((c) => 's' + String(c.i).padStart(2, '0') + ':' + c.len).join(' '));
const RD = path.join(DOC, 'replay'), reps = ls(RD);
for (const id of ['220826-131336', '240826-103654', '240826-104551', '270826-042552']) {
  const n = reps.find((x) => x.endsWith('_' + id + '.acreplay')); const b = fs.readFileSync(path.join(RD, n)), t = b.toString('latin1');
  let k = -1; const occ = []; while ((k = t.toLowerCase().indexOf('setup', k + 1)) >= 0) occ.push(k);
  console.log(`\n${id}: "setup" at byte offsets (fraction of file) ${occ.map((o) => (o / b.length).toFixed(4)).join(', ')}`);
  for (const o of occ) {
    const win = t.slice(Math.max(0, o - 64), o + 400);
    const strs = win.split(/[^\x20-\x7e]+/).filter((s) => s.length >= 3);
    const shape = strs.map((s) => { const hit = idx(s); if (hit.length) return '<' + hit.join('/') + '>'; if (/^[A-Z_0-9]+=?$/.test(s) || /setup/i.test(s)) return s.length > 40 ? '<long>' : s; return '<' + s.length + ' chars>'; });
    console.log('  around it:', shape.join(' | '));
  }
}
