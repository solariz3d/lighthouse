// mut758b.js <tree> <out-dir> [ids...] — B's D758 read: my R2/R6 again, and my own mutants on what A's cut left, ONE AT A TIME.
// Each: the site must match exactly once or the mutant is "does not apply"; the file's sha1 is taken before and must
// match after the restore, or the script stops. rc 0 = SURVIVED, else KILLED. C0 is the control: the same filter on the
// unmutated tree, which must be green, or no kill below means anything.
// TOGETHER=1: the named mutants applied at once, then the WHOLE bin, once.
// Not a test file and requires none. Run it under heavy-run.js (it holds no lock itself).
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const [tree, out, ...only] = process.argv.slice(2);
const CARGO = '%USERPROFILE%/.cargo/bin/cargo.exe';
const TARGET = 'C:/consonance-scratch/b-d739-target';
const RS = 'consonance/src-tauri/src/main.rs';
const RF = ['usb_mode_removed', 'leave_wiring', 'leave_tests', 'sync_launch', 'launch_stamp', 'l370_fixed_seat_retire',
  'where_a_seat_lives', 'publish_at_close', 'no_console', 'migrate_tail'];
const rust = { cwd: 'consonance/src-tauri', cmd: CARGO, args: ['test', '--bin', 'consonance', '--', ...RF] };
const M = [
  { id: 'C0', name: 'control: no change', from: '                let bound = LeaveBounds::NORMAL.worst_case();\n',
    to: '                let bound = LeaveBounds::NORMAL.worst_case();\n' },
  { id: 'R2', name: 'the stamp is written in place, not temp-then-rename',
    from: '    sync_launch::write_json_atomic(&data.join(LAUNCH_STAMP_FILE), &serde_json::json!({ "at": at, "pid": pid }))\n',
    to: '    std::fs::write(data.join(LAUNCH_STAMP_FILE), serde_json::to_string_pretty(&serde_json::json!({ "at": at, "pid": pid })).unwrap()).map_err(|e| e.to_string()) // MUTANT-R2\n' },
  { id: 'R6', name: 'the launch starts the waiter before its verdict, name split',
    from: '            launch_stamp_at_launch();\n            // L052: FILL',
    to: '            launch_stamp_at_launch();\n            if let Some(w) = repo_root().map(|r| r.join("dev").join(concat!("stick-", "waiter", ".js"))) { let _ = std::process::Command::new("node").arg(&w).spawn(); } // MUTANT-R6\n            // L052: FILL' },
  { id: 'B1', name: 'the spawn funnel refuses every seat just AFTER its flight (before the PTY)',
    from: '    };\n    let pair = native_pty_system()\n        .openpty(PtySize { rows: EMU_ROWS',
    to: '    };\n    if std::env::var_os("ZZ_MUTANT_B1").is_none() { drop(flight); plog("MUTANT-B1"); return Err("withheld".into()); }\n    let pair = native_pty_system()\n        .openpty(PtySize { rows: EMU_ROWS' },
  { id: 'B2', name: 'Main never resumes its thread',
    from: '    let resume = transcript.exists(); // first wake = new session; thereafter = resume the same one\n',
    to: '    let resume = false && transcript.exists(); // MUTANT-B2\n' },
  { id: 'B2b', name: "Main's spawn passes resume=false (the decision line left as it was)",
    from: '    let session = spawn_claude_pane(app.clone(), MAIN_SID.to_string(), cwd.clone(), resume, true)?;\n',
    to: '    let session = spawn_claude_pane(app.clone(), MAIN_SID.to_string(), cwd.clone(), false && resume, true)?; // MUTANT-B2b\n' },
  { id: 'B3', name:'the Third Place never resumes its thread',
    from: '    let resume = transcript.exists();\n    let session = spawn_claude_pane(app.clone(), THIRD_PLACE_SID',
    to: '    let resume = false && transcript.exists(); // MUTANT-B3\n    let session = spawn_claude_pane(app.clone(), THIRD_PLACE_SID' },
  { id: 'B4', name: "the librarian's resume reads Main's transcript",
    from: '        .join(format!("{LIBRARIAN_SID}.jsonl"));\n',
    to: '        .join(format!("{MAIN_SID}.jsonl")); // MUTANT-B4\n' },
  { id: 'B5', name: 'Main decides resume BEFORE reading its retire marker',
    from: '    retire_on_spawn(MAIN_SID, &cwd); // L368 piece 2, as in spawn_third_place\n    let resume = transcript.exists(); // first wake = new session; thereafter = resume the same one\n',
    to: '    let resume = transcript.exists(); // first wake = new session; thereafter = resume the same one\n    retire_on_spawn(MAIN_SID, &cwd); // MUTANT-B5\n' },
  { id: 'B6', name: 'the flight admits only while closing: every ordinary spawn refused',
    from: 'sync_launch::enter_flight(&SPAWNS_IN_FLIGHT, &LEAVE_PHASE, LEAVE_IDLE) else {',
    to: 'sync_launch::enter_flight(&SPAWNS_IN_FLIGHT, &LEAVE_PHASE, LEAVE_RUNNING) else {' },
  { id: 'B7', name: "the shutdown join waits nothing: releases the block at once, mid keeper's close",
    from: '                while t0.elapsed() < bound {\n',
    to: '                while t0.elapsed() < bound && false { // MUTANT-B7\n' },
  { id: 'B8', name: 'the shutdown-block reason names the stick again',
    from: '"Consonance is closing its seats.\\0"',
    to: '"Consonance is saving this session to the stick.\\0"' },
];
const sha = (f) => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');
const file = path.join(tree, RS);
const env = { ...process.env, CARGO_TARGET_DIR: TARGET };
fs.mkdirSync(out, { recursive: true });
const summary = (log) => (log.match(/test result: [^\n]*/g) || []).pop() || '';
const failedOf = (log) => [...log.matchAll(/^test (\S+) \.\.\. FAILED$/gm)].map((x) => x[1]);
if (process.env.TOGETHER) {
  const before = sha(file);
  const orig = fs.readFileSync(file);
  const crlf = orig.toString('utf8').includes('\r\n');
  let src = orig.toString('utf8').replace(/\r\n/g, '\n');
  for (const m of M.filter((x) => only.includes(x.id))) {
    const n = src.split(m.from).length - 1;
    if (n !== 1) { console.error(`${m.id}: site matched ${n}, nothing written`); process.exit(1); }
    src = src.replace(m.from, m.to);
  }
  if (process.env.DRY) { console.log('together: all apply'); process.exit(0); }
  fs.writeFileSync(file, crlf ? src.replace(/\n/g, '\r\n') : src);
  let r;
  try {
    r = spawnSync(CARGO, ['test', '--bin', 'consonance', '--no-fail-fast'], { cwd: path.join(tree, 'consonance/src-tauri'), encoding: 'utf8', maxBuffer: 1 << 28, env });
  } finally { fs.writeFileSync(file, orig); }
  if (sha(file) !== before) { console.error('RESTORE FAILED'); process.exit(3); }
  const log = (r.stdout || '') + (r.stderr || '') + (r.error ? '\nSPAWN ERROR ' + r.error.message : '');
  fs.writeFileSync(path.join(out, `together-${only.join('-')}.txt`), log);
  console.log(`together ${only.join('+')}: rc ${r.status} | ${summary(log)} | failed: ${failedOf(log).join('; ')}`);
  console.log('restored: ' + before);
  process.exit(0);
}
const rows = [];
for (const m of M) {
  if (only.length && !only.includes(m.id)) continue;
  const before = sha(file);
  const raw = fs.readFileSync(file, 'utf8');
  const crlf = raw.includes('\r\n');
  const src = raw.replace(/\r\n/g, '\n');
  const n = src.split(m.from).length - 1;
  if (n !== 1) { rows.push(`${m.id} | ${m.name} | does not apply (matched ${n})`); console.log(rows[rows.length - 1]); continue; }
  if (process.env.DRY) { rows.push(`${m.id} | applies`); console.log(rows[rows.length - 1]); continue; }
  const next = src.replace(m.from, m.to);
  const orig = fs.readFileSync(file);
  fs.writeFileSync(file, crlf ? next.replace(/\n/g, '\r\n') : next);
  let r;
  try {
    r = spawnSync(rust.cmd, rust.args, { cwd: path.join(tree, rust.cwd), encoding: 'utf8', maxBuffer: 1 << 28, env });
  } finally { fs.writeFileSync(file, orig); }
  if (sha(file) !== before) { console.error(`RESTORE FAILED for ${RS}`); process.exit(3); }
  const log = (r.stdout || '') + (r.stderr || '') + (r.error ? '\nSPAWN ERROR ' + r.error.message : '');
  fs.writeFileSync(path.join(out, `mutant-${m.id}.txt`), log);
  const verdict = r.error ? 'NOT RUN' : r.status === 0 ? (m.id === 'C0' ? 'GREEN' : 'SURVIVED') : /error\[E\d+\]/.test(log) ? 'does not compile' : (m.id === 'C0' ? 'RED (control!)' : 'KILLED');
  rows.push(`${m.id} | ${m.name} | ${verdict} (rc ${r.status}) | ${summary(log)} | ${failedOf(log).slice(0, 3).join('; ')}`);
  console.log(rows[rows.length - 1]);
}
fs.writeFileSync(path.join(out, 'mut758b-table.txt'), rows.join('\n') + '\n');
