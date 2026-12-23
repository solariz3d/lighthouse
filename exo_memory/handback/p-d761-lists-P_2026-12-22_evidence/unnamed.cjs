// node unnamed.cjs <checkout>: every tracked script that no other tracked code file or brief names. A tool's own tests and mutant files do not count as callers
// (they are listed). Callers are looked for by file name, and by name without its ending where it is required or spelled as a word of 6 letters or more.
const { execFileSync: x } = require('child_process'), fs = require('fs'), path = require('path');
const root = process.argv[2], all = x('git', ['-C', root, 'ls-files', '-z'], { maxBuffer: 1e9 }).toString().split('\0').filter(Boolean);
const isTest = (f) => /(\.test\.|\.mutants?\.|_test\.|(^|\/)tests?\/|fixtures?\/|evidence)/i.test(f), script = /\.(js|cjs|mjs|ps1|sh|py|bat|cmd)$/i;
const record = /^(exo_memory\/(?!cards\/|SOURCE|BOOT)|.*CHANGELOG|.*\.baseline\.json)/i;   // journals, hand-backs, packets, maps: they tell what happened, they call nothing
const text = /\.(js|cjs|mjs|ps1|sh|py|bat|cmd|rs|toml|json|html|css|md|yml|yaml|txt|vbs)$/i;
const cand = all.filter((f) => script.test(f) && !isTest(f) && !/^exo_memory\/|vendor|node_modules|\/ui\//.test(f));
const body = new Map(); for (const f of all) if (text.test(f)) { try { const s = fs.readFileSync(path.join(root, f), 'utf8'); if (s.length < 3e6) body.set(f, s); } catch (e) { console.error('unread', f, e.code); } }
const out = [];
for (const f of cand) { const base = path.basename(f), stem = base.replace(/\.[^.]+$/, ''), esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?<![\\w-])${esc(base)}(?![\\w-])` + `|require\\([^)]*[\\/'"]${esc(stem)}['"]\\)|from ['"][^'"]*\\/${esc(stem)}['"]`), same = all.filter((g) => path.basename(g) === base && g !== f);
  const code = [], docs = [], tests = [], rec = [];
  for (const [g, s] of body) { if (g === f || !re.test(s)) continue; if (record.test(g)) rec.push(g); else if (isTest(g)) tests.push(g); else if (/(^|\/)(MAP|README|OWED|GATES)\.md$|\.md$/i.test(g) && !/brief|cards|GATES/.test(g)) docs.push(g); else code.push(g); }
  out.push({ f, lines: body.get(f).split('\n').length, code, docs, tests, rec: rec.length, same }); }
const un = out.filter((o) => !o.code.length).sort((a, b) => b.lines - a.lines);
console.log(`${cand.length} scripts; ${un.length} that no code or brief names, ${un.reduce((n, o) => n + o.lines, 0)} lines`);
for (const o of un) console.log([o.lines, o.f, 'docs:' + (o.docs.join(',') || '-'), 'tests:' + o.tests.length, 'records:' + o.rec, o.same.length ? 'SAME NAME ' + o.same.join(',') : ''].join('\t'));
fs.writeFileSync('unnamed.json', JSON.stringify(un, null, 1));
