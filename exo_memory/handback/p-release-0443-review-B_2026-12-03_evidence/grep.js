// grep.js: pane C, 0.4.43 review R5. My own scan (not P's grep275b.js or ngram.js): the added lines of 2406936..ccd7791, the five commit messages and P's notes
// file, against lap/work ids, room paths, Seat/pane/keeper/user words, his name and account outside the repository URL, email shapes; each pattern with a planted
// control that must be caught. Then a 5-word net against every quoted run of 5+ words in the room's t180 briefs (his words are kept there verbatim).
'use strict';
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), G = 'C:/Users/zackn/Downloads/t180-track-builder';
const diff = execFileSync('git', ['-C', G, 'diff', '-U0', '--no-color', '2406936', 'ccd7791'], { encoding: 'utf8', maxBuffer: 1 << 27 });
const items = []; let file = '';
for (const l of diff.split('\n')) { if (l.startsWith('+++ ')) { file = l.slice(6); continue; } if (l.startsWith('+') && !l.startsWith('+++')) items.push({ where: `added ${file}`, t: l.slice(1).replace(/\r$/, '') }); }
const nAdded = items.length;
for (const c of ['d560451', '9687119', 'd6664bf', 'cd630a5', 'ccd7791']) execFileSync('git', ['-C', G, 'log', '-1', '--format=%B', c], { encoding: 'utf8' }).split('\n').forEach((t) => items.push({ where: `message ${c}`, t }));
const notes = 'C:/Consonance/lighthouse/exo_memory/handback/p-release-0443-P_2026-12-02_evidence/notes_v0.4.43.md';
fs.readFileSync(notes, 'utf8').split('\n').forEach((t) => items.push({ where: 'notes', t: t.replace(/\r$/, '') }));
const P = [
  ['work id', /\b[LDKQ]\d{3}[a-z]?\b/, 'see L283 here'], ['room path', /exo_memory|lighthouse|consonance|handback|packet_|briefs\/|loop\//i, 'in exo_memory/handback'],
  ['Seat line', /Seat:/i, 'Seat: pane A'], ['pane', /\bpanes?\b/i, 'pane B said'], ['keeper', /\bkeeper\b/i, 'the keeper'], ['the user', /\bthe user\b/i, 'the user asked'],
  ['name', /\bzac[hk]\b/i, 'Zach said'], ['account', /solariz3d/i, 'by solariz3d'], ['email', /[\w.+-]+@[\w-]+\.[\w.]+/, 'a@b.co'],
  ['chat words', /\b(his word|he said|he asked|his drawing|his track|lap id|librarian|chair)\b/i, 'his drawing'],
];
for (const [name, re, ctl] of P) { if (!re.test(ctl)) { console.log('CONTROL NOT CAUGHT', name); process.exitCode = 1; } }
console.log(`scanned: ${nAdded} added lines, ${items.length - nAdded} message and notes lines; controls caught ${P.length} of ${P.length}`);
const hits = [];
for (const it of items) for (const [name, re] of P) if (re.test(it.t)) hits.push(`${name} | ${it.where} | ${it.t.slice(0, 200)}`);
console.log(`hits ${hits.length}`); hits.forEach((h) => console.log('  ' + h));
// 5-word net
const B = 'C:/Consonance/lighthouse/exo_memory/briefs'; const quotes = [];
for (const f of fs.readdirSync(B).filter((f) => /^t180.*\.md$/.test(f))) { const s = fs.readFileSync(path.join(B, f), 'utf8'); for (const m of s.matchAll(/["“]([^"”]{20,}?)["”]/g)) quotes.push(m[1]); }
const words = (s) => s.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);
const grams = new Set(); for (const q of quotes) { const w = words(q); for (let i = 0; i + 5 <= w.length; i++) grams.add(w.slice(i, i + 5).join(' ')); }
let g5 = 0; const shared = [];
for (const it of items) { const w = words(it.t); for (let i = 0; i + 5 <= w.length; i++) { g5++; const k = w.slice(i, i + 5).join(' '); if (grams.has(k)) shared.push(`${k} | ${it.where} | ${it.t.slice(0, 160)}`); } }
console.log(`5-word net: ${quotes.length} quoted runs from the t180 briefs, ${grams.size} five-word runs; ${g5} runs scanned; shared ${shared.length}`); shared.forEach((x) => console.log('  ' + x));
// control for the net: a run taken from the first quote
const w0 = words(quotes.find((q) => words(q).length >= 5)); console.log('net control caught:', grams.has(w0.slice(0, 5).join(' ')));
