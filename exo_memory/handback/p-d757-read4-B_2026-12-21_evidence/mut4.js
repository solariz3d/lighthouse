// mut4.js <tree> <out-dir> [ids...] — B's D757 read4: my own mutants on the merged tree, ONE AT A TIME.
// Each: the site must match exactly once or the mutant is "does not apply"; the file's sha1 is taken before and must
// match after the restore, or the script stops. Runs its own command per mutant; rc 0 = SURVIVED, else KILLED.
// Not a test file and requires none. Run it under heavy-run.js (it holds no lock itself).
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const [tree, out, ...only] = process.argv.slice(2);
const CARGO = '%USERPROFILE%/.cargo/bin/cargo.exe';
const RS = 'consonance/src-tauri/src/main.rs';
const rust = (filter) => ({ cwd: 'consonance/src-tauri', cmd: CARGO, args: ['test', '--bin', 'consonance', '--', ...filter] });
const RF = ['usb_mode_removed', 'leave_wiring', 'leave_tests', 'sync_launch', 'launch_stamp'];
const M = [
  { id: 'R1', name: 'the stamp is written BEFORE the resolver (lands in the default data dir)', file: RS,
    from: '            set_dirs(&get_state()); // resolve configurable dirs before anything reads them\n',
    to: '            launch_stamp_at_launch(); // MUTANT-R1\n            set_dirs(&get_state()); // resolve configurable dirs before anything reads them\n',
    also: { from: '            // D757: the launch stamp, after the resolver so it lands in the configured data dir (see LAUNCH_STAMP_FILE).\n            launch_stamp_at_launch();\n', to: '' },
    run: rust(RF) },
  { id: 'R2', name: 'the stamp is written in place, not temp-then-rename', file: RS,
    from: '    sync_launch::write_json_atomic(&data.join(LAUNCH_STAMP_FILE), &serde_json::json!({ "at": at, "pid": pid }))\n',
    to: '    std::fs::write(data.join(LAUNCH_STAMP_FILE), serde_json::to_string_pretty(&serde_json::json!({ "at": at, "pid": pid })).unwrap()).map_err(|e| e.to_string()) // MUTANT-R2\n',
    run: rust(RF) },
  { id: 'R3', name: 'the launch stamps pid 0, not its own pid', file: RS,
    from: '    if let Err(e) = write_launch_stamp(&data_dir(), app_started_at(), std::process::id()) {\n',
    to: '    if let Err(e) = write_launch_stamp(&data_dir(), app_started_at(), 0 /* MUTANT-R3 */) {\n',
    run: rust(RF) },
  { id: 'R4', name: 'the close no longer kills the seats before it waits on them', file: RS,
    from: '        let _ = s.killer.kill();\n        seats.push(sync_launch::SeatProc { pane, pid: s.pid, image: s.image.take() });\n',
    to: '        // MUTANT-R4 no kill\n        seats.push(sync_launch::SeatProc { pane, pid: s.pid, image: s.image.take() });\n',
    run: rust(RF) },
  { id: 'R5', name: 'the close never exits the app', file: RS,
    from: 'exit as an ordinary close always has.\n    app.exit(0);\n}\n',
    to: 'exit as an ordinary close always has.\n    let _ = app; // MUTANT-R5\n}\n',
    run: rust(RF) },
  { id: 'R6', name: 'the launch starts the waiter BEFORE its verdict (outside the row\'s region), name split', file: RS,
    from: '            launch_stamp_at_launch();\n            // L052: FILL',
    to: '            launch_stamp_at_launch();\n            if let Some(w) = repo_root().map(|r| r.join("dev").join(concat!("stick-", "waiter", ".js"))) { let _ = std::process::Command::new("node").arg(&w).spawn(); } // MUTANT-R6\n            // L052: FILL',
    run: rust(RF) },
  ...(() => { // B3 and B4 alone, their strings read out of B's own mutate757.js (sliced, never required)
    const t = fs.readFileSync(path.join(__dirname, '..', 'b-d757-read-usb-ev', 'mutate757.js'), 'utf8');
    const i = t.indexOf('const M = [');
    const BM = new Function(t.slice(i, t.indexOf('];', i) + 2) + '; return M;')();
    return BM.filter(([n]) => /^B[34]/.test(n)).map(([n, from, to]) => ({ id: n.slice(0, 2), name: n, file: RS, from, to, run: rust(RF) }));
  })(),
  { id: 'J1', name: 'janitor no longer refuses D:', file: 'consonance/tools/janitor.js',
    from: "  if (driveOf(a) === 'D:\\\\') throw new Error(`janitor: refusing ${a}: D: is the USB stick`);\n",
    to: "  // MUTANT-J1\n",
    run: { cwd: '.', cmd: process.execPath, args: ['--test', 'consonance/tools/janitor.test.js'] } },
  { id: 'J2', name: 'launch.ps1 no longer treats a windowless holder as its own case (falls to the generic skip)', file: 'consonance/launch.ps1',
    from: "    if ($holder.State -eq 'ghost') {\n",
    to: "    if ($holder.State -eq 'ghost-MUTANT-J2') {\n",
    run: { cwd: '.', cmd: process.execPath, args: ['--test', 'consonance/launch.park.test.js', 'consonance/launch.fuse.test.js', 'consonance/tools/guard-census.test.js'] } },
  { id: 'J3', name: 'state-manifest loses the app-started.json row', file: 'consonance/state-manifest.json',
    fromRe: /\n    \{ "glob": "app-started\.json"[^\n]*/,
    run: { cwd: '.', cmd: process.execPath, args: ['--test', 'consonance/tools/state-manifest.test.js', 'consonance/tools/state-sync.test.js', 'consonance/tools/gen-consumer.test.js'] } },
];
const sha = (f) => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');
fs.mkdirSync(out, { recursive: true });
if (process.env.TOGETHER) { // the named Rust survivors applied together, then the WHOLE bin once
  const file = path.join(tree, RS);
  const before = sha(file);
  const orig = fs.readFileSync(file);
  let src = orig.toString('utf8');
  for (const m of M.filter((x) => only.includes(x.id))) {
    const n = src.split(m.from).length - 1;
    if (n !== 1) { console.error(`${m.id}: site matched ${n}, nothing written`); process.exit(1); }
    src = src.replace(m.from, m.to);
  }
  fs.writeFileSync(file, src);
  let r;
  try {
    r = spawnSync(CARGO, ['test', '--bin', 'consonance', '--no-fail-fast'], { cwd: path.join(tree, 'consonance/src-tauri'), encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, CARGO_TARGET_DIR: 'C:/consonance-scratch/b-d739-target' } });
  } finally { fs.writeFileSync(file, orig); }
  if (sha(file) !== before) { console.error('RESTORE FAILED'); process.exit(3); }
  const log = (r.stdout || '') + (r.stderr || '');
  fs.writeFileSync(path.join(out, `together-${only.join('-')}.txt`), log);
  console.log(`together ${only.join('+')}: rc ${r.status} | ${(log.match(/test result: [^\n]*/g) || []).pop()} | failed: ${[...log.matchAll(/^test (\S+) \.\.\. FAILED$/gm)].map((x) => x[1]).join('; ')}`);
  console.log('restored: ' + before);
  process.exit(0);
}
const rows = [];
for (const m of M) {
  if (only.length && !only.includes(m.id)) continue;
  const file = path.join(tree, m.file);
  const before = sha(file);
  const src = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const crlf = fs.readFileSync(file, 'utf8').includes('\r\n');
  let next;
  if (m.fromRe) {
    const hits = src.match(new RegExp(m.fromRe.source, 'g')) || [];
    if (hits.length !== 1) { rows.push(`${m.id} | ${m.name} | does not apply (matched ${hits.length})`); continue; }
    next = src.replace(m.fromRe, '');
  } else {
    const n = src.split(m.from).length - 1;
    if (n !== 1) { rows.push(`${m.id} | ${m.name} | does not apply (matched ${n})`); continue; }
    next = src.replace(m.from, m.to);
    if (m.also) {
      const k = next.split(m.also.from).length - 1;
      if (k !== 1) { rows.push(`${m.id} | ${m.name} | does not apply (also matched ${k})`); continue; }
      next = next.replace(m.also.from, m.also.to);
    }
  }
  if (process.env.DRY) { rows.push(`${m.id} | applies`); continue; }
  const orig = fs.readFileSync(file);
  fs.writeFileSync(file, crlf ? next.replace(/\n/g, '\r\n') : next);
  let r;
  try {
    r = spawnSync(m.run.cmd, m.run.args, { cwd: path.join(tree, m.run.cwd), encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, CARGO_TARGET_DIR: 'C:/consonance-scratch/b-d739-target' } });
  } finally {
    fs.writeFileSync(file, orig);
  }
  if (sha(file) !== before) { console.error(`RESTORE FAILED for ${m.file}`); process.exit(3); }
  const log = (r.stdout || '') + (r.stderr || '') + (r.error ? '\nSPAWN ERROR ' + r.error.message : '');
  fs.writeFileSync(path.join(out, `mutant-${m.id}.txt`), log);
  const failed = [...log.matchAll(/^test (\S+) \.\.\. FAILED$/gm)].map((x) => x[1]).concat([...log.matchAll(/^not ok \d+ - (.*)$/gm)].map((x) => x[1]));
  const summary = (log.match(/test result: [^\n]*/g) || []).pop() || (log.match(/^# (pass|fail) \d+/gm) || []).join(' ');
  const verdict = r.error ? 'NOT RUN' : r.status === 0 ? 'SURVIVED' : /error\[E\d+\]/.test(log) ? 'does not compile' : 'KILLED';
  rows.push(`${m.id} | ${m.name} | ${verdict} (rc ${r.status}) | ${summary} | ${failed.slice(0, 3).join('; ')}`);
  console.log(rows[rows.length - 1]);
}
fs.writeFileSync(path.join(out, 'mut4-table.txt'), rows.join('\n') + '\n');
console.log('\n' + rows.join('\n'));
