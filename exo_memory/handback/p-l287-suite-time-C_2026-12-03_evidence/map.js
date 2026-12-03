// map.js: pane C, L287 step 1. Reads P's L275 whole-suite TAP (f4df27f; one top-level test per row, duration_ms, no file) and assigns every row to its test
// file: the files at f4df27f in node's order (sorted paths), each file's test titles taken from its source (test(/it( with a string or template literal; a
// template's ${...} matches anything; a title held in a variable matches nothing), then the TAP walked in order with a pointer that only moves forward.
// Writes rows.json [{n, title, ms, status, file, how}] and prints the per-file counts and the order check.
'use strict';
const fs = require('fs'), { execFileSync } = require('child_process'), G = 'C:/Users/zackn/Downloads/t180-track-builder', C = process.argv[2] || 'f4df27f';
const TAP = 'C:/Users/zackn/AppData/Local/Temp/claude/74bcec9f3ecfa19c/6e6e002c-596b-4a7d-8178-ba652af03e86/scratchpad/l275/suite/suite.tap';
const BS = String.fromCharCode(92);
const files = execFileSync('git', ['-C', G, 'ls-tree', '-r', '--name-only', C, '--', 'test', 'app/test'], { encoding: 'utf8' }).trim().split('\n').filter((f) => /^(test|app\/test)\/[^/]+\.test\.js$/.test(f)).sort();
const esc = (s) => s.replace(new RegExp('[.*+?^${}()|[' + BS + ']' + BS + BS + ']', 'g'), (c) => BS + c);
function unq(body, q) { let s = ''; for (let i = 0; i < body.length; i++) { if (body[i] === BS && i + 1 < body.length) { s += body[i + 1]; i++; } else s += body[i]; } return s; }
function titles(src) {
  const out = []; const re = /\b(?:test|it)\s*\(\s*(['"`])/g; let m;
  while ((m = re.exec(src))) { const q = m[1]; let j = re.lastIndex, body = '', depth = 0;
    while (j < src.length) { const c = src[j]; if (c === BS) { body += c + src[j + 1]; j += 2; continue; } if (q === '`' && c === '$' && src[j + 1] === '{') { depth++; body += '${'; j += 2; continue; } if (depth && c === '}') { depth--; body += '}'; j++; continue; } if (!depth && c === q) break; body += c; j++; }
    if (q === '`') { const parts = body.split(/\$\{(?:[^{}]|\{[^{}]*\})*\}/); out.push(new RegExp('^' + parts.map((p) => esc(unq(p))).join('[' + BS + 's' + BS + 'S]*?') + '$')); }
    else out.push(new RegExp('^' + esc(unq(body)) + '$'));
  }
  return out;
}
const pats = files.map((f) => titles(execFileSync('git', ['-C', G, 'show', `${C}:${f}`], { encoding: 'utf8', maxBuffer: 1 << 26 })));
// the TAP's top-level rows
const lines = fs.readFileSync(TAP, 'utf8').split(/\r?\n/), rows = [];
for (let i = 0; i < lines.length; i++) { const m = /^(ok|not ok) (\d+) - (.*?)(?: # (SKIP|TODO).*)?$/.exec(lines[i]); if (!m) continue;
  let ms = null; for (let k = i + 1; k < i + 8 && k < lines.length; k++) { const d = /^  duration_ms: ([\d.]+)/.exec(lines[k]); if (d) { ms = +d[1]; break; } if (/^(ok|not ok) /.test(lines[k])) break; }
  rows.push({ n: +m[2], title: m[3].split(BS + '#').join('#'), ms, status: m[4] || m[1] }); }
let p = 0; const back = [];
const matches = (k, t) => pats[k].some((r) => r.test(t));
for (const r of rows) {
  if (matches(p, r.title)) { r.file = files[p]; r.how = 'title'; continue; }
  let q = -1; for (let k = p + 1; k < files.length; k++) if (matches(k, r.title)) { q = k; break; }
  if (q >= 0) { p = q; r.file = files[p]; r.how = 'title'; continue; }
  let b = -1; for (let k = 0; k < p; k++) if (matches(k, r.title)) { b = k; break; }
  if (b >= 0) back.push([r.n, files[b], files[p], r.title.slice(0, 80)]);
  r.file = files[p]; r.how = 'neighbour';
}
fs.writeFileSync('rows.json', JSON.stringify(rows));
const per = new Map(); for (const r of rows) { const e = per.get(r.file) || { n: 0, ms: 0, nb: 0 }; e.n++; e.ms += r.ms || 0; if (r.how === 'neighbour') e.nb++; per.set(r.file, e); }
console.log(`TAP rows ${rows.length}, summed ${(rows.reduce((a, r) => a + (r.ms || 0), 0) / 1000).toFixed(0)} s; files ${files.length}, files with rows ${per.size}; rows placed by title ${rows.filter((r) => r.how === 'title').length}, by neighbour ${rows.filter((r) => r.how === 'neighbour').length}`);
console.log(`rows whose title matches only an EARLIER file (order broken): ${back.length}`); back.slice(0, 15).forEach((b) => console.log('  ' + JSON.stringify(b)));
const none = files.filter((f) => !per.has(f)); console.log(`files with no row: ${none.length}`); none.forEach((f) => console.log('  ' + f));
const nbFiles = [...per].filter(([, e]) => e.nb).sort((a, b) => b[1].nb - a[1].nb); console.log('files holding neighbour-placed rows:'); nbFiles.slice(0, 40).forEach(([f, e]) => console.log(`  ${f}: ${e.nb} of ${e.n}`));
// override, checked by hand: test/core_water.test.js names its tests from a list (test(c.name, ...)), so the walk left its 16 rows on the file before it;
// its source holds "TEST 5a", "SHOCK" and "ENERGY" and core_valuesat.test.js holds none (grep -c: 5 and 0)
for (const r of rows) if (r.file === 'test/core_valuesat.test.js' && r.how === 'neighbour') { r.file = 'test/core_water.test.js'; r.how = 'override (core_water names its tests from a list)'; }
fs.writeFileSync('rows.json', JSON.stringify(rows));
console.log('after the override: core_water rows', rows.filter((r) => r.file === 'test/core_water.test.js').length);
