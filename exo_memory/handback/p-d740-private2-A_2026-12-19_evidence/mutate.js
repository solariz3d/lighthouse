// D740 private2 (A): mutants over points_into_private's normalisation, the Deliver arm's fixed line, and guard 3's call. Each
// mutant is one exact, unique replacement in mcp.rs; the rows run are the filter set below; the file is restored byte-equal after
// each, and checked at the end.
const fs = require('fs');
const { spawnSync } = require('child_process');
const crypto = require('crypto');
const SRC = 'C:/consonance-scratch/a-d740-private2/consonance/src-tauri/src/mcp.rs';
const CWD = 'C:/consonance-scratch/a-d740-private2/consonance/src-tauri';
const OUT = 'C:/consonance-scratch/a-d740-private2-evidence/mutant-out';
const CARGO = 'C:/Users/nname/.cargo/bin/cargo.exe';
const FILTERS = ['private_spelling_tests', 'a_pointer_into_private', 'd476_review_c_tests', 'every_gate_row_a_third_place'];
fs.mkdirSync(OUT, { recursive: true });
const orig = fs.readFileSync(SRC, 'utf8');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const origSha = sha(orig);

const mutants = [
  ['M1 backslash not read as a separator', `.replace("%2f", "/").replace('\\\\', "/");`, `.replace("%2f", "/");`],
  ['M2 case not folded', 'let t = text.to_lowercase().replace("%5c"', 'let t = text.to_string().replace("%5c"'],
  ['M3 %5c not decoded', '.replace("%5c", "/")', ''],
  ['M4 %2f not decoded', '.replace("%2f", "/")', ''],
  ['M5 runs of separators kept', '.filter(|s| !s.is_empty()).collect();', '.filter(|_s| true).collect();'],
  ['M6 no trailing trim (so `.` segments kept)', "{ s.trim_end_matches(&['.', ' '][..]) }", '{ s }'],
  ['M7 trailing space not trimmed', "s.trim_end_matches(&['.', ' '][..])", "s.trim_end_matches(&['.'][..])"],
  ['M8 trailing dot not trimmed', "s.trim_end_matches(&['.', ' '][..])", "s.trim_end_matches(&[' '][..])"],
  ['M9 `..` trimmed away like a name', 'map(|s| if s == ".." { s } else {', 'map(|s| if false { s } else {'],
  ['M10 `..` not resolved', 'if *s == ".." { resolved.pop(); }', 'if *s == ".." { resolved.push(s); }'],
  ['M11 `..` clears the whole path', 'if *s == ".." { resolved.pop(); }', 'if *s == ".." { resolved.clear(); }'],
  ['M12 only the resolved form tested', '[segs.join("/"), resolved.join("/")]', '[resolved.join("/")]'],
  ['M13 only the `..`-kept form tested', '[segs.join("/"), resolved.join("/")]', '[segs.join("/")]'],
  ['M14 the relative needle dropped', ' || t.contains("private/third_place"))', ')'],
  ['M15 over-broad: both words anywhere', 't.contains("consonance/private") ||', '(t.contains("consonance") && t.contains("private")) ||'],
  ['M16 the Deliver line says computed again', '"call_librarian from the Third Place: the digest gate noted its ring (its words are not echoed)"',
    '"call_librarian from the Third Place: its pointer\'s digest was computed at ring (the path is not echoed)"'],
  ['M17 guard 3 never taken in call_librarian', 'if self.seat() == "third_place" && points_into_private(&text) {', 'if false && self.seat() == "third_place" && points_into_private(&text) {'],
];

if (process.env.DRY) {
  for (const [name, from] of mutants) console.log(orig.split(from).length - 1, name);
  process.exit(0);
}
const results = [];
try {
  for (const [name, from, to] of mutants) {
    const n = orig.split(from).length - 1;
    if (n !== 1) { results.push(`${name}: ANCHOR FOUND ${n} TIMES, not run`); continue; }
    fs.writeFileSync(SRC, orig.replace(from, to));
    const r = spawnSync(CARGO, ['test', '--bin', 'consonance', '--', ...FILTERS], { cwd: CWD, encoding: 'utf8', maxBuffer: 1 << 28 });
    const log = (r.stdout || '') + (r.stderr || '');
    const tag = name.split(' ')[0];
    fs.writeFileSync(`${OUT}/${tag}.out`, log);
    const summary = (log.match(/test result: .*/) || ['(no test result line: compile error?)'])[0];
    const failed = (log.match(/^test .* FAILED$/gm) || []).map((l) => l.replace(/^test mcp::/, '').replace(/ \.\.\. FAILED$/, ''));
    const caught = r.status !== 0 && /test result: FAILED/.test(log);
    results.push(`${name}: ${caught ? 'CAUGHT' : (/error\[/.test(log) ? 'COMPILE ERROR' : 'SURVIVED')} (exit ${r.status}) ${summary} by ${failed.join(', ') || '-'}`);
    console.error(results[results.length - 1]);
    fs.writeFileSync(SRC, orig);
  }
} finally {
  fs.writeFileSync(SRC, orig);
}
const back = sha(fs.readFileSync(SRC, 'utf8'));
results.push(`restored: ${back === origSha ? 'byte-equal' : 'DIFFERS'} sha256 ${back}`);
console.log(results.join('\n'));
