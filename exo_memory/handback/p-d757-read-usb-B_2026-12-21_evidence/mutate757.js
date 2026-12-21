// mutate757.js <main.rs> apply|check — B's D757 read: four mutants on the dormant USB paths of A's branch, applied together.
// Each site must match exactly once, or nothing is written. `check` prints which mutants are present.
'use strict';
const fs = require('fs');
const [file, mode] = process.argv.slice(2);
const M = [
  ['B1 the close looks for a stick again (the deleted volume enumeration, inlined)',
    '    let find = sync_launch::StickFind::None;\n',
    '    let find = sync_launch::find_stick(&sysinfo::Disks::new_with_refreshed_list().list().iter().map(|d| d.mount_point().to_path_buf()).collect::<Vec<_>>()); // MUTANT-B1\n'],
  ['B2 stick_state says held, so the setup window opens at every launch',
    'serde_json::json!({ "held": false, "read_only": ro, "stick": "none"',
    'serde_json::json!({ "held": true /* MUTANT-B2 */, "read_only": ro, "stick": "none"'],
  ['B3 the launch withholds every seat',
    '    (sync_launch::Verdict::Standalone { why: "no launch sync: moving seats between computers was removed".to_string() }, Vec::new())\n}\n',
    '    SEATS_WITHHELD.store(true, Ordering::Relaxed); // MUTANT-B3\n    (sync_launch::Verdict::Standalone { why: "no launch sync: moving seats between computers was removed".to_string() }, Vec::new())\n}\n'],
  ['B4 the launch starts the exit waiter again, under no named function',
    '            let (launch_verdict, retired) = sync_at_launch();\n',
    '            let (launch_verdict, retired) = sync_at_launch();\n            if let Some(w) = repo_root().map(|r| r.join("dev").join("stick-waiter.js")) { let _ = Command::new("node").arg(&w).args(sync_launch::waiter_args(&data_dir(), std::process::id(), app_started_at())).creation_flags(NO_WINDOW | CREATE_NEW_PROCESS_GROUP).spawn(); } // MUTANT-B4\n'],
];
let src = fs.readFileSync(file, 'utf8');
if (mode === 'check') { for (const [n] of M) console.log((src.includes('MUTANT-' + n.slice(0, 2)) ? 'present ' : 'absent  ') + n); process.exit(0); }
if (mode !== 'apply') { console.error('usage: mutate757.js <main.rs> apply|check'); process.exit(2); }
for (const [name, from, to] of M) {
  const n = src.split(from).length - 1;
  if (n !== 1) { console.error(`${name}: site matched ${n} times, nothing written`); process.exit(1); }
  src = src.replace(from, to);
}
fs.writeFileSync(file, src);
console.log('applied ' + M.length + ' mutants');
