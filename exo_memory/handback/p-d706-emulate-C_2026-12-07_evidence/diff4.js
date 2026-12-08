// diff4.js (pane C, D706): what differs between G#200's unpacked data and the AI copy in car.ini, setup.ini, script.lua: KEYS and line
// counts only, never a value. And G#200's data.acd times. Read only.  node diff4.js
const fs = require('fs'), path = require('path'), j = require('./whichcar.local.json');
const A = path.join(__dirname, 'g200_data'), B = 'C:/consonance-scratch/e-d706/car19f-p70/b_d691_t180_ai/data';
const ini = (p) => { let s = '', o = {}; for (const l of fs.readFileSync(p, 'utf8').split(/\r?\n/)) { const t = l.replace(/;.*/, '').trim(); if (!t) continue;
  const m = t.match(/^\[(.+)\]$/); if (m) { s = m[1]; continue; } const k = t.split('=')[0].trim(); o[s + '.' + k] = t.slice(t.indexOf('=') + 1).trim(); } return o; };
for (const f of ['car.ini', 'setup.ini']) { const a = ini(path.join(A, f)), b = ini(path.join(B, f));
  const ks = [...new Set([...Object.keys(a), ...Object.keys(b)])];
  console.log(f + ': keys whose value differs:', ks.filter((k) => k in a && k in b && a[k] !== b[k]).join(', ') || 'none', '| only in G#200:', ks.filter((k) => !(k in b)).join(', ') || 'none', '| only in copy:', ks.filter((k) => !(k in a)).join(', ') || 'none'); }
const la = fs.readFileSync(path.join(A, 'script.lua'), 'utf8').split(/\r?\n/), lb = fs.readFileSync(path.join(B, 'script.lua'), 'utf8').split(/\r?\n/);
const sa = new Set(la), sb = new Set(lb);
console.log(`script.lua: G#200 ${la.length} lines, copy ${lb.length}; lines only in copy ${lb.filter((l) => !sa.has(l)).length}, only in G#200 ${la.filter((l) => !sb.has(l)).length}`);
console.log('  the copy-only lines mention script_opponent/aiDriver/car.index:', lb.filter((l) => !sa.has(l)).map((l) => /opponent|aiDriver|car\.index/.test(l)).join(','));
const st = fs.statSync(path.join(path.dirname(j.rows['G#200']), 'data.acd'));
console.log(`G#200 data.acd: modified ${st.mtime.toISOString().slice(0, 10)}, created ${st.birthtime.toISOString().slice(0, 10)}; his 4 TH laps 2026-08-22..27`);
