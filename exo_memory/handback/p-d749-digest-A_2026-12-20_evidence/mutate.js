// D749 digest (A): mutants on the digest gate's changed lines in mcp.rs, run against every test named `digest`, so each
// result names which tests caught it. Each mutant is one or more exact, unique replacements. The file is restored
// byte-equal after each and checked at the end. DRY=1 prints each anchor's count and runs nothing; ONLY=M1,M2 runs those.
const fs = require('fs');
const { spawnSync } = require('child_process');
const crypto = require('crypto');
const SRC = 'C:/consonance-scratch/a-d749-digest/consonance/src-tauri/src/mcp.rs';
const CWD = 'C:/consonance-scratch/a-d749-digest/consonance/src-tauri';
const OUT = 'C:/consonance-scratch/a-d749-digest-ev/mutant-out';
const CARGO = 'C:/Users/nname/.cargo/bin/cargo.exe';
fs.mkdirSync(OUT, { recursive: true });
const orig = fs.readFileSync(SRC, 'utf8');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const origSha = sha(orig);

const mutants = [
  ['M1 no pointer is ever absolute', [['let drive_abs = p.as_bytes()', 'let drive_abs = false && p.as_bytes()']]],
  ['M2 a second colon in an absolute pointer is allowed', [["let bad_form = if drive_abs { p[3..].contains(':') }", 'let bad_form = if drive_abs { false }']]],
  ['M3 a leading slash is no longer refused', [["} else { p.starts_with('/') || p.contains(':') };", "} else { p.contains(':') };"]]],
  ['M4 inside is decided on the spelled path, not the resolved one', [['let (f, d) = (std::fs::canonicalize(file).ok()?, std::fs::canonicalize(dir).ok()?);', 'let (f, d) = (file.to_path_buf(), dir.to_path_buf());']]],
  // M5 (resolved_inside takes a directory) survived the first run: the check was dead weight, and it was removed.
  ['M6 the worktree list is never read', [['Ok(o) if o.code == 0 => o\n            .stdout\n            .lines()\n            .filter_map(|l| l.strip_prefix("worktree "))', 'Ok(o) if false => o\n            .stdout\n            .lines()\n            .filter_map(|l| l.strip_prefix("worktree "))']]],
  // first run: a guarded arm left the match non-exhaustive (compile error); the filter keeps it a match on an Option
  ['M7 an absolute pointer into the checkout skips the committed blob', [['match resolved_inside(abs, root) {', 'match resolved_inside(abs, root).filter(|_| false) {']]],
  ['M8 an absolute pointer takes the first worktree, inside or not', [['.find(|w| resolved_inside(abs, w).is_some())', '.find(|_| true)']]],
  ['M9 the relative search does not check the file is inside its worktree', [['if resolved_inside(&f, &w).is_none() {\n                            continue;', 'if false {\n                            continue;']]],
  ['M10 two different files in two worktrees: the first is hashed', [['if found.iter().any(|(_, i, _)| *i != id) {', 'if false {']]],
  ['M11 the relative search is never made (the old refusal)', [['let mut found: Vec<(std::path::PathBuf, String, u64)> = Vec::new();\n                    for w in worktrees_of(git) {', 'let mut found: Vec<(std::path::PathBuf, String, u64)> = Vec::new();\n                    for w in Vec::<std::path::PathBuf>::new() {']]],
];

if (process.env.ONLY) mutants.splice(0, mutants.length, ...mutants.filter(([n]) => process.env.ONLY.split(',').includes(n.split(' ')[0])));
const count = (from) => orig.split(from).length - 1;
if (process.env.DRY) {
  for (const [name, pairs] of mutants) console.log(pairs.map(([from]) => count(from)).join('+'), name);
  process.exit(0);
}
const results = [];
let applied = 0, caught = 0, notApplied = 0;
try {
  for (const [name, pairs] of mutants) {
    const counts = pairs.map(([from]) => count(from));
    if (counts.some((n) => n !== 1)) { notApplied++; results.push(`${name}: NOT APPLIED, anchor found ${counts.join('+')} times`); continue; }
    let m = orig;
    for (const [from, to] of pairs) m = m.replace(from, () => to); // a function, so a `$` in `to` is not a replacement pattern
    fs.writeFileSync(SRC, m);
    applied++;
    const r = spawnSync(CARGO, ['test', '--bin', 'consonance', 'digest'], { cwd: CWD, encoding: 'utf8', maxBuffer: 1 << 28 });
    const log = (r.stdout || '') + (r.stderr || '');
    const tag = name.split(' ')[0];
    fs.writeFileSync(`${OUT}/${tag}.out`, log);
    const summary = (log.match(/test result: .*/) || ['(no test result line: compile error?)'])[0];
    const failed = (log.match(/^test .* FAILED$/gm) || []).map((l) => l.replace(/^test mcp::/, '').replace(/ \.\.\. FAILED$/, ''));
    const red = r.status !== 0 && /test result: FAILED/.test(log);
    if (red) caught++;
    const verdict = red ? 'CAUGHT' : (/error\[/.test(log) ? 'COMPILE ERROR' : 'SURVIVED');
    results.push(`${name}: ${verdict} (exit ${r.status}) ${summary} | by ${failed.join(', ') || '-'}`);
    console.error(results[results.length - 1]);
    fs.writeFileSync(SRC, orig);
  }
} finally {
  fs.writeFileSync(SRC, orig);
}
const back = sha(fs.readFileSync(SRC, 'utf8'));
results.push(`applied ${applied} / caught ${caught} / NOT APPLIED ${notApplied}`);
results.push(`restored: ${back === origSha ? 'byte-equal' : 'DIFFERS'} sha256 ${back}`);
console.log(results.join('\n'));
