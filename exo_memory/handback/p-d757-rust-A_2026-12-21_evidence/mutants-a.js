// mutants-a.js <main.rs> <b-mutate757.js> <out-dir> — D757 piece 3 (A): run each mutant ALONE against main.rs and report
// "does not apply" (its site matches 0 or 2+ times), "does not compile", "killed" (a test failed), or "survives".
// B's four are B's exact strings, read out of B's own script (its `const M = [...]`), not retyped. A's are below.
// Each run: write the mutant, `cargo test --bin consonance -- <filter>`, restore main.rs from the copy taken first, check
// the restore by sha1. The cargo command is the caller's (argv after --), so it can run under heavy-run.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const [file, bScript, outDir, dashdash, ...cmd] = process.argv.slice(2);
if (dashdash !== '--' || !cmd.length) { console.error('usage: mutants-a.js <main.rs> <mutate757.js> <out-dir> -- <cargo test command...>'); process.exit(2); }
const bText = fs.readFileSync(bScript, 'utf8');
const mStart = bText.indexOf('const M = [');
const mEnd = bText.indexOf('\n];', mStart);
const B = new Function(bText.slice(mStart, mEnd + 3) + '\nreturn M;')();
const A = [
  ["A4' the launch starts the exit waiter again, inline, without the removed waiter_args (B4, made to compile)",
    '            let (launch_verdict, retired) = sync_at_launch();\n',
    '            let (launch_verdict, retired) = sync_at_launch();\n            if let Some(w) = repo_root().map(|r| r.join("dev").join("stick-waiter.js")) { let _ = Command::new("node").arg(&w).creation_flags(NO_WINDOW | CREATE_NEW_PROCESS_GROUP).spawn(); } // MUTANT-A4\n'],
  ["A5 the stamp is not written at launch",
    '            launch_stamp_at_launch();\n',
    '            // launch_stamp_at_launch(); MUTANT-A5\n'],
  ["A6 the stamp names its pid otherwise",
    'serde_json::json!({ "at": at, "pid": pid })',
    'serde_json::json!({ "at": at, "app_pid": pid }) /* MUTANT-A6 */'],
  ["A7 a failed stamp write stops the launch",
    '    if let Err(e) = write_launch_stamp(&data_dir(), app_started_at(), std::process::id()) {\n',
    '    write_launch_stamp(&data_dir(), app_started_at(), std::process::id()).unwrap(); // MUTANT-A7\n    if let Err(e) = write_launch_stamp(&data_dir(), app_started_at(), std::process::id()) {\n'],
];
const all = [...B.map(([n, f, t]) => ['B' === n[0] ? n : 'B ' + n, f, t]), ...A];
fs.mkdirSync(outDir, { recursive: true });
const orig = fs.readFileSync(file, 'utf8');
const sha = (s) => crypto.createHash('sha1').update(s).digest('hex');
const before = sha(orig);
const rows = [];
try {
  for (const [name, from, to] of all) {
    const n = orig.split(from).length - 1;
    if (n !== 1) { rows.push(`${name}: does not apply (site matched ${n} times)`); console.log(rows[rows.length - 1]); continue; }
    fs.writeFileSync(file, orig.replace(from, to));
    const tag = name.split(' ')[0].replace(/[^A-Za-z0-9]/g, '');
    const r = spawnSync(cmd[0], cmd.slice(1), { encoding: 'utf8', maxBuffer: 1 << 28 });
    const out = (r.stdout || '') + (r.stderr || '');
    fs.writeFileSync(path.join(outDir, `mutant-${tag}.txt`), out);
    fs.writeFileSync(file, orig);
    let verdict;
    if (/error\[E\d+\]|could not compile/.test(out)) verdict = 'does not compile';
    else if (r.status !== 0) {
      const failed = [...out.matchAll(/^test (\S+) \.\.\. FAILED/gm)].map((m) => m[1]);
      verdict = `killed (rc ${r.status}; failed: ${failed.join(', ') || 'none named'})`;
    } else {
      const sum = (out.match(/test result: .*$/m) || [''])[0];
      verdict = `SURVIVES (${sum})`;
    }
    rows.push(`${name}: ${verdict}`);
    console.log(rows[rows.length - 1]);
  }
} finally {
  fs.writeFileSync(file, orig);
  const after = sha(fs.readFileSync(file, 'utf8'));
  console.log(`restored: ${after === before ? 'OK' : 'MISMATCH'} sha1 ${after}`);
}
fs.writeFileSync(path.join(outDir, 'mutants-summary.txt'), rows.join('\n') + '\n');
