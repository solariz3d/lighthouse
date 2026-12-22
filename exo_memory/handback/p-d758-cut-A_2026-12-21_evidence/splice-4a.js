// splice-4a.js <main.rs> [--write] — removes append_synced_tail (its doc and body) and its three tests, by text anchors.
// Dry by default: prints the line ranges and counts. Each anchor must match exactly once.
'use strict';
const fs = require('fs');
const [file, write] = process.argv.slice(2);
const raw = fs.readFileSync(file, 'utf8');
const crlf = raw.includes('\r\n');
let s = raw.replace(/\r\n/g, '\n');
const once = (needle) => {
  const n = s.split(needle).length - 1;
  if (n !== 1) throw new Error(`anchor matched ${n} times: ${JSON.stringify(needle.slice(0, 60))}`);
  return s.indexOf(needle);
};
const cut = (fromNeedle, toNeedle, label) => {
  const a = once(fromNeedle);
  const b = once(toNeedle);
  if (!(a < b)) throw new Error(`${label}: anchors out of order`);
  const gone = s.slice(a, b);
  console.log(`${label}: ${gone.split('\n').length - 1} lines, first: ${JSON.stringify(gone.split('\n')[0])}, last: ${JSON.stringify(gone.split('\n').slice(-2)[0])}`);
  s = s.slice(0, a) + s.slice(b);
};
cut('/// After a migrate, a fixed-id seat spawns FRESH and its window is empty.', '/// THE TWO HALVES OF ONE MORNING, D 2026-09-09, made executable.', 'append_synced_tail');
cut('    /// **ABSENT IS NOT SILENT.** The arm that could not read the tail must do what the arm that', '}\n\n#[cfg(test)]\nmod sync_launch_wiring_tests {', 'its three tests');
// the blank line that preceded the removed tests now precedes the module's closing brace
s = s.replace('        let _ = fs::remove_dir_all(&root);\n    }\n\n}\n\n#[cfg(test)]\nmod sync_launch_wiring_tests {', '        let _ = fs::remove_dir_all(&root);\n    }\n}\n\n#[cfg(test)]\nmod sync_launch_wiring_tests {');
if (write === '--write') {
  fs.writeFileSync(file, crlf ? s.replace(/\n/g, '\r\n') : s);
  console.log('written', crlf ? '(CRLF)' : '(LF)');
} else console.log('dry run, nothing written', crlf ? '(CRLF)' : '(LF)');
