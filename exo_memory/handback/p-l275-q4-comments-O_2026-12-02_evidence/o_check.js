// o_check.js (pane O, L275 Q4; scratch): THE PROOF. For every file changed in <tree> against <base> (or the files named),
// the file with its comments stripped (o_strip.js strip(): each comment replaced by one space, or by one newline when it
// spans lines; trailing whitespace cut; whitespace-only lines dropped) must be byte-equal before and after. JS files must
// also still parse (node's own parser, vm). Exit 1 on any failure.
//   usage: node o_check.js <tree> <base-sha> [--files <list-file>] [--json out]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const { strip, langOf } = require('./o_strip.js');
const [tree, base, ...flags] = process.argv.slice(2);
const git = (...a) => execFileSync('git', ['-C', tree, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
let files = git('diff', '--name-only', base, '--', 'src', 'app', 'test', 'scripts', 'src-tauri/src').split('\n').filter(Boolean);
const fi = flags.indexOf('--files');
if (fi >= 0) { const want = new Set(fs.readFileSync(flags[fi + 1], 'utf8').split('\n').filter(Boolean)); files = files.filter((f) => want.has(f)); }
const parses = (src) => { const body = src.replace(/^#!.*/, ''); try { new vm.Script('(function(){' + body + '\n})'); return true; } catch (e) { /* */ }
  try { new vm.SourceTextModule(body); return true; } catch (e) { /* */ } try { new vm.Script(body); return true; } catch (e) { return false; } };
const rows = [];
for (const f of files) {
  const ext = path.extname(f);
  if (!['.js', '.cjs', '.rs', '.css', '.html'].includes(ext)) { rows.push({ f, ok: false, why: 'not a file the proof covers (' + ext + ')' }); continue; }
  let before, after;
  try { before = git('show', `${base}:${f}`); } catch (e) { rows.push({ f, ok: false, why: 'not in base' }); continue; }
  after = fs.readFileSync(path.join(tree, f), 'utf8').split('\r\n').join('\n'); // git's autocrlf normalises CRLF to LF on commit
  let a, b; try { a = strip(before, langOf(f)); b = strip(after, langOf(f)); } catch (e) { rows.push({ f, ok: false, why: 'lex: ' + e.message }); continue; }
  const eq = a === b; let why = eq ? '' : 'stripped text differs';
  if (!eq) { const A = a.split('\n'), B = b.split('\n'); let k = 0; while (k < A.length && A[k] === B[k]) k++; why += ` at stripped line ${k + 1}: ${JSON.stringify((A[k] || '').slice(0, 120))} vs ${JSON.stringify((B[k] || '').slice(0, 120))}`; }
  const p = (ext === '.js' || ext === '.cjs') ? parses(after) : null;
  if (p === false) why += (why ? '; ' : '') + 'no longer parses';
  if (/\r/.test(after)) why += (why ? '; ' : '') + 'a lone CR remains';
  rows.push({ f, ok: eq && p !== false && !/lone CR/.test(why), why });
}
const bad = rows.filter((r) => !r.ok);
console.log(JSON.stringify({ base, changedFiles: rows.length, byteEqualStripped: rows.filter((r) => r.ok).length, failed: bad }, null, 1));
const ji = flags.indexOf('--json'); if (ji >= 0) fs.writeFileSync(flags[ji + 1], JSON.stringify(rows, null, 1));
process.exit(bad.length ? 1 : 0);
