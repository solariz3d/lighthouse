// A port of the verdict gate's three readers (verdict_shaped before and after, brief_problem), run over every hand-back in a folder.
// usage: node handback_sweep.cjs <handback folder>
const fs = require('fs'), path = require('path');
const MARKS = /^[\s*_>#\-+|`]+/;
function head(line) {
  let t = line.replace(MARKS, '');
  const d = /^\d+/.exec(t);
  if (d && /^[.)]/.test(t.slice(d[0].length))) t = t.slice(d[0].length + 1).replace(MARKS, '');
  if (t.slice(0, 7).toLowerCase() !== 'verdict') return null;
  return { word: t.slice(0, 7), rest: t.slice(7).replace(/^[\s*_`]+/, '') };
}
const shapedOld = (l) => { const h = head(l); return !!h && h.rest.startsWith(':'); };
const opens = (r) => /^[A-Za-z0-9_{<*]/.test(r);
// a verdict word (green, hold, red, any case) standing as a word of its own, not the name after a '::'
const statesAVerdict = (s) => { const re = /[A-Za-z0-9_]+/g; for (let m; (m = re.exec(s));) if (/^(?:green|hold|red)$/i.test(m[0]) && !s.slice(0, m.index).endsWith('::')) return true; return false; };
function codePath(rest) {
  if (!rest.startsWith(':')) return false;
  const value = rest.slice(1);
  if (value.startsWith(':')) return opens(value.slice(1));
  let path = false;
  for (let k = value.indexOf('Verdict::'); k >= 0; k = value.indexOf('Verdict::', k + 9)) if (opens(value.slice(k + 9))) path = true;
  return path && !statesAVerdict(value);
}
const shapedNew = (l) => { const h = head(l); return !!h && h.rest.startsWith(':') && !(h.word !== 'VERDICT' && codePath(h.rest)); };
function brief(text) {
  const lines = text.split('\n');
  const i = lines.findIndex((l) => l.startsWith('BRIEF:'));
  if (i < 0) return 'none';
  const rest = lines[i].slice(6).trim();
  const held = /^held(?![A-Za-z0-9_])/i.test(rest);
  const what = /^wrong:/i.test(rest) ? rest.slice(6).trim() : null;
  const wrong = what !== null && what !== '' && !(what.startsWith('<') && what.endsWith('>'));
  return held || wrong ? 'ok' : 'bad:' + (i + 1) + ':' + lines[i];
}
// controls: the Rust tests' own strings must read the same here
const must = (c, m) => { if (!c) { console.error('CONTROL FAILED: ' + m); process.exit(2); } };
must(!shapedNew('  - `Verdict::Migrate { why:` built: 0.') && shapedOld('  - `Verdict::Migrate { why:` built: 0.'), 'code quote');
for (const l of ['VERDICT:: HOLD', 'verdict :: hold', 'Verdict::', '**Verdict**:: RED', 'VERDICT::HOLD', '10. **Verdict:** hold', '+1.VERDICT: HOLD']) must(shapedNew(l), l);
for (const l of ['    verdict: Verdict::Pass,', '+    verdict: Verdict::Pass,', '    verdict: Some(Verdict::Hold),', '    verdict: &Verdict::Red,', '- `verdict: Verdict::Pass` in x.rs']) must(!shapedNew(l) && shapedOld(l), l);
for (const l of ['    verdict: r.unwrap_or(Verdict::Pass),', '    verdict: if ok { Verdict::Pass } else { Verdict::Hold },', '    verdict: vec![Verdict::Pass],']) must(!shapedNew(l) && shapedOld(l), l);
for (const l of ['Verdict: BLOCKED (graph_gates::scope is not run)', 'verdict: partial, see scope::allow', 'Verdict: waiting on mcp::digest_gate']) must(shapedNew(l), l);
for (const l of ['Verdict: HOLD(graph_gates::scope is red)', 'verdict: hold(Verdict::Hold)', '**Verdict: RED(scope::allow)**', 'Verdict: HOLD::see below', 'Verdict: see graph_gates::verdict, HOLD']) must(shapedNew(l), l);
for (const l of ['verdict: hold (Verdict::Hold)', 'Verdict: HOLD, see graph_gates::verdict', 'VERDICT: Verdict::Hold', 'verdict: red; Verdict::Red in x.rs']) must(shapedNew(l), l);
for (const l of ['Verdict::Hold => red(),', '    verdict::word(line)', '> Verdict::<T>', '1. The verdict: none.', '2026 verdict: pending']) must(!shapedNew(l), l);
for (const b of ['BRIEF: held', 'BRIEF: held.', 'BRIEF:held', 'BRIEF: Held (x)', 'BRIEF: WRONG: row 4, a.rs:1']) must(brief('x\n' + b + '\n') === 'ok', b);
for (const b of ['BRIEF:', 'BRIEF: wrong', 'BRIEF: wrong:  ', 'BRIEF: wrong: <what in this packet, path>', 'BRIEF: heldover', 'BRIEF: mostly held']) must(brief('x\n' + b + '\n').startsWith('bad'), b);
for (const b of ['Brief: the chair', '**BRIEF:** held', '- BRIEF: held', '  BRIEF: held']) must(brief('x\n' + b + '\n') === 'none', b);

const dir = process.argv[2];
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));
let withBrief = 0, briefOk = 0; const briefBad = [], changed = [];
for (const f of files) {
  const text = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n').replace(/^\uFEFF/, '');
  const b = brief(text);
  if (b !== 'none') { withBrief++; if (b === 'ok') briefOk++; else briefBad.push(f + ' ' + b); }
  text.split('\n').forEach((l, i) => { if (shapedOld(l) !== shapedNew(l)) changed.push(`${f}:${i + 1}: ${l.trim().slice(0, 110)}`); });
}
console.log(`hand-backs ${files.length}; with a BRIEF: machine line ${withBrief}; of those in a passing form ${briefOk}; in neither form ${briefBad.length}`);
briefBad.forEach((b) => console.log('  neither form: ' + b));
console.log(`lines the gate no longer reads as a verdict line: ${changed.length}`);
changed.forEach((c) => console.log('  ' + c));
