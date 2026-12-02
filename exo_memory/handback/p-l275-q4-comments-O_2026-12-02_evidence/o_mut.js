// o_mut.js (scratch): mutants of the PROOF, not of the builder. Each mutant edits one file of the worktree in one way,
// runs o_check.js, records whether it failed, and restores the file byte for byte. Code mutants must be caught (check
// fails); comment mutants must pass. A mutant whose find-string is absent is NOT APPLIED.  usage: node o_mut.js <tree> <base>
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const [tree, base] = process.argv.slice(2);
const M = [
  // [file, find, replace, expect]   expect: 'caught' (code changed) or 'pass' (comment only)
  ['src/core/even.js', 'const ', 'let ', 'caught'],                                   // an identifier/keyword
  ['app/core/panel.js', "'width m'", "'width  m'", 'caught'],                          // inside a string literal
  ['app/core/panel.js', '= `within', '= ` within', 'caught'],                                        // inside a template literal
  ['src/core/document.js', '/^', '/^ ?', 'caught'],                                    // inside a regex literal
  ['src-tauri/src/lib.rs', '"', '" ', 'caught'],                                       // a Rust string
  ['app/themes/aqua.css', '#ffffff', '#fffffe', 'caught'],                             // a CSS value
  ['app/index.html', "root.setAttribute('data-theme'", "root.setAttribute('data-themes'", 'caught'],                         // HTML/JS outside comments
  ['src/core/even.js', '\r\n', '\r\n\r\n', 'pass'],                                    // a blank line only
  ['app/index.html', 'D381, ', '', 'pass'],                                            // inside a block comment in <script>
  ['app/themes/aqua.css', 'AQUA: ', 'AQUA SKIN: ', 'pass'],                            // inside a CSS comment
  ['src-tauri/src/lib.rs', '// ', '// X ', 'pass'],                                    // inside a Rust comment
  ['app/core/panel.js', '// ', '// a\r\n// ', 'pass'],                                 // one comment line become two
];
const out = { applied: 0, asExpected: 0, notApplied: 0, rows: [] };
for (const [f, find, rep, expect] of M) {
  const p = path.join(tree, f), orig = fs.readFileSync(p);
  const t = orig.toString('utf8'), k = t.indexOf(find);
  if (k < 0) { out.notApplied++; out.rows.push({ f, find, result: 'NOT APPLIED' }); continue; }
  fs.writeFileSync(p, t.slice(0, k) + rep + t.slice(k + find.length));
  const r = spawnSync(process.execPath, ['--experimental-vm-modules', '--no-warnings', path.join(__dirname, 'o_check.js'), tree, base], { encoding: 'utf8' });
  fs.writeFileSync(p, orig);
  const got = r.status === 1 ? 'caught' : r.status === 0 ? 'pass' : 'error ' + r.status;
  out.applied++; if (got === expect) out.asExpected++;
  out.rows.push({ f, find: JSON.stringify(find), expect, got });
}
console.log(JSON.stringify(out, null, 1));
