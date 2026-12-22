// prune.js <main.rs>: removes the named tests; each cut is checked to be the exact span expected, or nothing is written.
const fs = require('fs');
const file = process.argv[2];
let s = fs.readFileSync(file, 'utf8');
if (s.includes('\r\n')) throw new Error('CRLF: this script expects LF');
const before = (s.match(/#\[test\]/g) || []).length;
function cut(startMarker, endMarker, expectTests, label) {
  const a = s.indexOf(startMarker);
  if (a < 0 || s.indexOf(startMarker, a + 1) >= 0) throw new Error(label + ': start marker not found exactly once');
  const b = s.indexOf(endMarker, a);
  if (b < 0) throw new Error(label + ': end marker not found');
  const span = s.slice(a, b + endMarker.length);
  const n = (span.match(/#\[test\]/g) || []).length;
  if (n !== expectTests) throw new Error(`${label}: span holds ${n} tests, expected ${expectTests}`);
  s = s.slice(0, a) + s.slice(b + endMarker.length);
  console.log(`${label}: cut ${span.split('\n').length - 1} lines, ${n} test(s)`);
}
// 1. the six rows on the "already running" dialog's sentences (the whole module, with the cfg line above it)
cut('#[cfg(test)]\nmod second_instance_tests {\n', '\n        assert_eq!(title, "Consonance - already running", "the title is not part of this change");\n    }\n}\n\n', 6, 'second_instance_tests');
// 2. the shutdown screen's reason
cut('    /// D758 (B\'s read): the reason Windows shows on the shutdown screen says what the app is doing now, closing its seats.\n    #[test]\n    fn the_shutdown_block_reason_says_the_app_is_closing_its_seats() {\n',
    'the shutdown screen\'s reason is not the close\'s own words");\n    }\n\n', 1, 'the_shutdown_block_reason');
// 3. the stick wiring module (one absence row, and its helper)
cut('#[cfg(test)]\nmod stick_wiring_tests {\n', '            assert!(!body.contains(needle), "the launch itself reaches for `{needle}`");\n        }\n    }\n\n}\n\n', 1, 'stick_wiring_tests');
// 4. the fresh-line absence row
cut('    /// The 150,000 line is gone from the app, not only unread: no constant left for a later edit to wire back.\n    #[test]\n    fn the_fresh_line_figure_is_gone() {\n',
    '                assert!(!t.contains(gone), "{f} still has {gone}");\n            }\n        }\n    }\n\n', 1, 'the_fresh_line_figure_is_gone');
// 5. the retired runner's arguments
cut('    use super::jev_shadow_args;\n\n    /// D104: the runner lives exactly as long as the app, so the one thing it must be told is the app\'s pid.\n    #[test]\n    fn the_runner_is_told_the_app_pid_and_nothing_else() {\n',
    '        assert_eq!(jev_shadow_args(4321), vec!["--app-pid".to_string(), "4321".to_string()]);\n    }\n\n', 1, 'the_runner_is_told_the_app_pid');
const after = (s.match(/#\[test\]/g) || []).length;
if (before - after !== 10) throw new Error(`removed ${before - after} tests, expected 10`);
fs.writeFileSync(file, s);
console.log(`tests in file: ${before} -> ${after}`);
