// D752 o-gates (O): mutation runs. Each mutant swaps one exact string in one source (it must occur exactly once), runs the named WHOLE test file,
// records the failed rows, and puts the source back byte-equal (checked). argv[2] = worktree root; optional argv[3] = ids (comma list of the leading ids).
const fs = require('fs'), cp = require('child_process'), path = require('path');
const root = process.argv[2], ev = __dirname;
const DG = 'consonance/hooks/delete-gate.js', PG = 'consonance/hooks/push-gate.js', TT = 'consonance/tools/touched-tests.js';
const DGT = 'consonance/hooks/delete-gate.test.js', TTT = 'consonance/tools/touched-tests.test.js';
const M = [
  ['D1 the old quote-blind split back in segments', DG, 'for (const seg of splitOutsideQuotes(stripHeredocs(command))) {', 'for (const seg of stripHeredocs(command).split(/&&|\\|\\||[;|\\n]/)) {', DGT],
  ['D2 the wrapper splits quote-blind', DG, "function splitOutsideQuotes(text) { return require('./push-gate.js').splitOutsideQuotes(text); }", "function splitOutsideQuotes(text) { return text.split(/&&|\\|\\||[;|\\n]/); }", DGT],
  ['D3 push-gate stops exporting the split', PG, 'pushTargets, segments, splitOutsideQuotes, stripHeredocs,', 'pushTargets, segments, stripHeredocs,', DGT],
  ['T1 #[cfg(test)] never seen', TT, "if (/^#\\[cfg\\(test\\)\\]/.test(lines[k].trim())) test = true;", "if (false) test = true;", TTT],
  ['T2 every mod block is a test module', TT, 'if (test) out.push({ name: m[1], start: i + 1, end: j + 1 });', 'if (true) out.push({ name: m[1], start: i + 1, end: j + 1 });', TTT],
  ['T3 a block closes at any lone }', TT, "while (j < lines.length && !/^\\}\\s*$/.test(lines[j])) j++;", "while (j < lines.length && !/^\\s*\\}\\s*$/.test(lines[j])) j++;", TTT],
  ['T4 a deletion is its line, not its gap', TT, 'out.push(d === 0 ? [c, c + 1] : [c, c + d - 1]);', 'out.push(d === 0 ? [c, c] : [c, c + d - 1]);', TTT],
  ['T5 a hunk is its first line', TT, 'out.push(d === 0 ? [c, c + 1] : [c, c + d - 1]);', 'out.push(d === 0 ? [c, c + 1] : [c, c]);', TTT],
  ['T6 hunk modules never added', TT, 'for (const m of mods) if (m.start <= hi && lo <= m.end) addTarget(', 'for (const m of mods) if (false) addTarget(', TTT],
  ['T7 a hunk past its module end is not outside', TT, 'if (!m || hi > m.end) outside.push(lo);', 'if (!m) outside.push(lo);', TTT],
  ['T8 all-inside main.rs left unread', TT, "      else rustCovered.add(c.path);\n", "\n", TTT],
  ['T9 a naming module adds no filter', TT, "if (m) { addTarget({ args: ['--bin', CRATE_BIN], filter: m.name + '::' }); rustCovered.add(c.path); }", "if (m) { rustCovered.add(c.path); }", TTT],
  ['T10 a naming module does not cover the file', TT, "if (m) { addTarget({ args: ['--bin', CRATE_BIN], filter: m.name + '::' }); rustCovered.add(c.path); }", "if (m) { addTarget({ args: ['--bin', CRATE_BIN], filter: m.name + '::' }); }", TTT],
  ['T11 a name outside a module is dropped', TT, 'else outsideLines.push(i + 1);', 'else {}', TTT],
  ['T12 a backtick span is a read', TT, "return new RegExp('\"(?:[^\"\\\\n]*[/\\\\\\\\])?' + esc(path.posix.basename(rel)) + '\"');", 'return namePattern(rel);', TTT],
  ['T13 the old whole-crate rule for main.rs', TT, "else if (c.path === MAIN_RS && c.status !== 'D' && mainLines) {", "else if (false) {", TTT],
  ['P1 quotes not honoured', PG, `if (c === '"' || c === "'") { q = c; cur += c; continue; }`, `if (false) { q = c; cur += c; continue; }`, DGT],
  ['P2 no fallback on a quote left open', PG, `if (q) return text.split(/&&|\\|\\||[;|\\n]/);`, `if (false) return text.split(/&&|\\|\\||[;|\\n]/);`, DGT],
  ['P3 no escape outside quotes', PG, "if ((c === '\\\\' || c === '`') && /[\"'\\\\]/.test(text[i + 1] || '')) {", "if (false && /[\"'\\\\]/.test(text[i + 1] || '')) {", DGT],
  ['P4 no escape inside a string', PG, "if ((c === '\\\\' || c === '`') && i + 1 < text.length) cur += text[++i]; else if (c === '\"') q = null;", "if (c === '\"') q = null;", DGT],
  ['P5 no backtick escape inside a string', PG, "if ((c === '\\\\' || c === '`') && i + 1 < text.length) cur += text[++i];", "if ((c === '\\\\') && i + 1 < text.length) cur += text[++i];", DGT],
  ['P6 a single quote never closes', PG, `if (q === "'") { cur += c; if (c === "'") q = null; continue; }`, `if (q === "'") { cur += c; continue; }`, DGT],
  ['P7 && is not a separator', PG, 'const sep = /^(?:&&|\\|\\||[;|\\n])/.exec(text.slice(i, i + 2));', 'const sep = /^(?:\\|\\||[;|\\n])/.exec(text.slice(i, i + 2));', DGT],
  ['E1 nested (indented) mod read as top-level', TT, "const m = /^(?:pub(?:\\([a-z]+\\))? )?mod ([A-Za-z_][A-Za-z0-9_]*)\\s*\\{/.exec(lines[i]);", "const m = /^\\s*(?:pub(?:\\([a-z]+\\))? )?mod ([A-Za-z_][A-Za-z0-9_]*)\\s*\\{/.exec(lines[i]);", TTT],
  ['E2 hunk lines from the BASE side', TT, "/^@@ -\\d+(?:,\\d+)? \\+(\\d+)(?:,(\\d+))? @@/gm", "/^@@ -(\\d+)(?:,(\\d+))? \\+\\d+(?:,\\d+)? @@/gm", TTT],
  ['E3 backtick no longer escapes outside quotes', PG, "if ((c === '\\\\' || c === '`') && /[\"'\\\\]/.test(text[i + 1] || '')) {", "if ((c === '\\\\') && /[\"'\\\\]/.test(text[i + 1] || '')) {", DGT],
];
module.exports = { M };
if (require.main !== module) return;
const only = process.argv[3] ? process.argv[3].split(',') : null;
const sel = M.filter((m) => !only || only.includes(m[0].split(' ')[0]));
const rows = [];
const run = (t) => { const r = cp.spawnSync(process.execPath, t.endsWith('touched-tests.test.js') ? [t] : ['--test', '--test-concurrency=1', t], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 900000 }); const s = String(r.stdout || '').replace(/\x1b\[[0-9;]*m/g, ''); return { status: r.status, s }; };
const sum = (s) => /touched-tests-self: .*/.test(s) ? s.match(/touched-tests-self: .*/)[0] : ['tests', 'pass', 'fail'].map((k) => (s.match(new RegExp('^ℹ ' + k + ' \\d+', 'm')) || ['?'])[0]).join(', ');
for (const t of [...new Set(sel.map((m) => m[4]))]) { const r = run(t); rows.push(`BASE ${t}\texit ${r.status}; ${sum(r.s)}`); if (r.status !== 0) { console.log(rows.join('\n')); throw new Error('baseline red: ' + t); } }
for (const [name, rel, from, to, t] of sel) {
  const f = path.join(root, rel), orig = fs.readFileSync(f);
  const text = orig.toString('utf8'), n = text.split(from).length - 1;
  if (n !== 1) { rows.push(`${name}\tANCHOR ${n} times: not run`); continue; }
  fs.writeFileSync(f, text.replace(from, () => to));
  let r; try { r = run(t); } finally { fs.writeFileSync(f, orig); }
  if (!fs.readFileSync(f).equals(orig)) throw new Error('restore not byte-equal: ' + rel);
  const failed = [...r.s.matchAll(/^✖ (.*?)(?: \(\d[\d.]*ms\))?$|^  FAIL (.*)$/gm)].map((m) => m[1] || m[2]).filter((x) => x !== 'failing tests:');
  rows.push(`${name}\t${r.status !== 0 ? 'CAUGHT' : 'SURVIVED'}\t${sum(r.s)}\t${[...new Set(failed)].slice(0, 3).join(' | ')}`);
}
console.log(rows.join('\n'));
fs.writeFileSync(path.join(ev, 'mutants-' + (only ? only.join('_') : 'all') + '.txt'), rows.join('\n') + '\n');
