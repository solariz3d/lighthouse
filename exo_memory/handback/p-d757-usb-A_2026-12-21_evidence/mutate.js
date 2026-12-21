'use strict';
// D757 A: mutation runs over the stale-key guard. Each mutant is applied to main.rs in the worktree, the stale-key
// module is run, and main.rs is restored byte for byte (checked) before the next. Usage: node mutate.js <worktree> <outdir>
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const [wt, out] = process.argv.slice(2);
if (!wt || !out) { console.error('usage: node mutate.js <worktree> <outdir>'); process.exit(2); }
const src = path.join(wt, 'consonance', 'src-tauri', 'src', 'main.rs');
const cwd = path.join(wt, 'consonance', 'src-tauri');
const CARGO = '<home>/.cargo/bin/cargo.exe';
const original = fs.readFileSync(src);
const text = original.toString('utf8');

const K = 'usb' + '_mode';
const MUTANTS = [
  ['M1 the stale key is named as a config problem',
    '    // L397: api_credit_helpers is a boolean; anything else present is named and reads as OFF (the safe side)\n',
    `    if v.get("${K}").is_some() { bad.push("${K}".to_string()); }\n    // L397: api_credit_helpers is a boolean; anything else present is named and reads as OFF (the safe side)\n`],
  ['M2 the Settings tab owns the key again',
    '"ambient_tz", "run_preset", "api_credit_helpers"];',
    `"ambient_tz", "${K}", "run_preset", "api_credit_helpers"];`],
  ['M3 a save strips the stale key',
    '    let owned = serde_json::to_value(cfg)',
    `    obj.remove("${K}");\n    let owned = serde_json::to_value(cfg)`],
  ['M4 a stale true turns a setting on (the key has an effect)',
    '        api_credit_helpers: matches!(v.get("api_credit_helpers"), Some(serde_json::Value::Bool(true))),',
    `        api_credit_helpers: matches!(v.get("api_credit_helpers"), Some(serde_json::Value::Bool(true))) || matches!(v.get("${K}"), Some(serde_json::Value::Bool(true))),`],
];

const rows = [];
try {
  for (const [name, from, to] of MUTANTS) {
    const n = text.split(from).length - 1;
    if (n !== 1) { rows.push(`${name}: ANCHOR FOUND ${n} TIMES, not run`); continue; }
    fs.writeFileSync(src, text.replace(from, to));
    const r = spawnSync(CARGO, ['test', '--bin', 'consonance', 'usb_mode_removed'], { cwd, encoding: 'utf8', env: process.env, maxBuffer: 64 << 20 });
    const log = (r.stdout || '') + (r.stderr || '');
    const file = path.join(out, 'mutant-' + name.split(' ')[0] + '.txt');
    fs.writeFileSync(file, log);
    const failed = (log.match(/^test usb_mode_removed_tests::\S+ \.\.\. FAILED$/gm) || []).map((l) => l.split('::')[1].split(' ')[0]);
    const compiled = /test result:/.test(log);
    rows.push(`${name}: exit ${r.status}, ${compiled ? (failed.length ? 'CAUGHT by ' + failed.join(', ') : 'SURVIVED') : 'DID NOT COMPILE'}`);
    fs.writeFileSync(src, original);
  }
} finally {
  fs.writeFileSync(src, original);
  const back = fs.readFileSync(src);
  rows.push('main.rs restored byte for byte: ' + back.equals(original));
}
console.log(rows.join('\n'));
