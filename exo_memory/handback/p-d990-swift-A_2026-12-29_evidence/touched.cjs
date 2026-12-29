'use strict';
// node touched.cjs <same_name output> <ext_config.ini> : the names with more than one make, and which settings sections name them
const fs = require('node:fs'); const [, , out, ini] = process.argv;
const many = [...fs.readFileSync(out, 'utf8').matchAll(/^(\S.*): (\d+) makes$/gm)].map((m) => [m[1], +m[2]]);
const secs = []; for (const l of fs.readFileSync(ini, 'latin1').split(/\r?\n/)) { const h = /^\s*\[(.+)\]/.exec(l); if (h) { secs.push({ kind: h[1], mats: [], rest: [] }); continue; } const s = secs[secs.length - 1]; if (!s) continue; const m = /^\s*materials?\s*=\s*([^;]+)/i.exec(l); if (m) s.mats.push(...m[1].split(',').map((x) => x.trim())); else if (/^\s*[A-Za-z_]+.*=/.test(l)) s.rest.push(l.trim()); }
const is = (rule, n) => new RegExp('^' + rule.replace(/[.*+^${}()|[\]\\]/g, '\\$&').replace(/\?/g, '.*') + '$', 'i').test(n);
for (const [n, k] of many) { const by = secs.filter((s) => s.mats.some((r) => is(r, n))).map((s) => s.kind + (s.rest.length ? ' {' + s.rest.slice(0, 3).join('; ') + '}' : '')); console.log(`${by.length ? 'TOUCHED' : 'plain  '} ${n} (${k} makes)${by.length ? ': ' + [...new Set(by)].join(' + ').slice(0, 260) : ''}`); }
