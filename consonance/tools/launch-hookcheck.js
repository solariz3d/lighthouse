// launch-hookcheck.js - the launch's hook check (L304, item 4b of his 12-02 approval, the check only; the approval wrapper is NOT built).
// exo_memory/loop/handoff_lighthouse_2026-12-02-L.md:55, scoped in exo_memory/handback/p-l304-scope-A_2026-12-06.md ("4b").
//
// launch.ps1 runs this once the app has started. It runs the two read-only checks this machine already has and prints ONLY what is not
// clean, so a launch on a clean machine prints nothing:
//   - dev/shell/install.ps1 -Check: DRIFT and ABSENT copies, HOLD EXPIRED, and the registration lists DECLARED, NOT REGISTERED and
//     EXCLUDED BUT LIVE (the two that say a hook runs, or does not run, against the repo's word);
//   - consonance/tools/landed-live.js --all: its failing states, OWED, NEW, HOLD EXPIRED and LOCAL EDIT (landed-live.js:15-17).
// It WARNS AND NEVER BLOCKS: it writes nothing, exits 0 on every path (a check it could not run is one line saying so), and each check is
// bounded. Why at launch: 7 of 9 recorded returns of drift were a hook change that landed with no install step (landed-live.js:6-7), and
// nothing ran either check at launch before this.
//
//   node consonance/tools/launch-hookcheck.js [--repo <path>]
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const BOUND_MS = 45000;
const CHECK_TOP = /^(DRIFT|ABSENT|HOLD EXPIRED)\s+(\S.*?)\s*$/;
const REG_HEAD = /^\s+(\d+) (DECLARED, NOT REGISTERED|EXCLUDED BUT LIVE)\b/;
const REG_ITEM = /^\s+([A-Za-z]+)\s+(\S+)/;
const LANDED_FAIL = /^(OWED|NEW|HOLD EXPIRED|LOCAL EDIT)\s+(\S+)/;

/** install.ps1 -Check's text -> [{ from: 'check', kind, item }]. Top-level DRIFT/ABSENT/HOLD EXPIRED lines, and the N lines under each
 *  non-zero DECLARED, NOT REGISTERED / EXCLUDED BUT LIVE heading (an item line is `<event> <path> ...`; its `live as:` follow-on is skipped). */
function checkFindings(text) {
  const lines = String(text == null ? '' : text).split(/\r?\n/), out = [];
  for (let i = 0; i < lines.length; i++) {
    const top = lines[i].match(CHECK_TOP);
    if (top) { out.push({ from: 'check', kind: top[1], item: top[2].split(/\s{2,}/)[0] }); continue; }
    const head = lines[i].match(REG_HEAD);
    if (!head) continue;
    let want = Number(head[1]);
    for (let j = i + 1; j < lines.length && want > 0; j++) {
      if (/^\s+live as:/.test(lines[j])) continue;
      const it = lines[j].match(REG_ITEM);
      if (!it || REG_HEAD.test(lines[j]) || /^\s+\d+ /.test(lines[j])) break;
      out.push({ from: 'check', kind: head[2], item: it[1] + ' ' + it[2] }); want--;
    }
  }
  return out;
}

/** landed-live.js --all's text -> [{ from: 'landed', kind, item }] for its failing states only. */
function landedFindings(text) {
  const out = [];
  for (const l of String(text == null ? '' : text).split(/\r?\n/)) { const m = l.match(LANDED_FAIL); if (m) out.push({ from: 'landed', kind: m[1], item: m[2] }); }
  return out;
}

/** The warning text, or '' when there is nothing to say. `errors` are the checks that could not run. */
function report(findings, errors = []) {
  if (!findings.length && !errors.length) return '';
  const lines = ['The hooks this machine runs are not what the repository declares. Nothing was changed; this is a warning only.'];
  const check = findings.filter((f) => f.from === 'check'), landed = findings.filter((f) => f.from === 'landed');
  if (check.length) { lines.push('', 'install.ps1 -Check:'); for (const f of check) lines.push(`  ${f.kind.padEnd(24)} ${f.item}`); }
  if (landed.length) { lines.push('', 'landed-live.js --all:'); for (const f of landed) lines.push(`  ${f.kind.padEnd(24)} ${f.item}`); }
  for (const e of errors) lines.push('', 'Could not run: ' + e);
  lines.push('', 'To see it whole: dev\\shell\\install.ps1 -Check, and node consonance\\tools\\landed-live.js --all --explain');
  return lines.join('\n');
}

function run(label, file, args, cwd, script) {
  if (!fs.existsSync(script)) return { text: '', error: `${label}: not found at ${script}` };
  const r = spawnSync(file, args, { cwd, encoding: 'utf8', timeout: BOUND_MS, windowsHide: true, maxBuffer: 1 << 24 });
  if (r.error) return { text: '', error: `${label}: ${r.error.code || r.error.message}` };
  return { text: (r.stdout || '') + '\n' + (r.stderr || ''), error: null };
}

function main(argv) {
  const i = argv.indexOf('--repo');
  const repo = i >= 0 && argv[i + 1] ? argv[i + 1] : path.join(__dirname, '..', '..');
  const errors = [];
  const install = path.join(repo, 'dev', 'shell', 'install.ps1'), landed = path.join(repo, 'consonance', 'tools', 'landed-live.js');
  const chk = run('install.ps1 -Check', 'powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', install, '-Check'], repo, install);
  if (chk.error) errors.push(chk.error);
  const ll = run('landed-live.js --all', process.execPath, [landed, '--all'], repo, landed);
  if (ll.error) errors.push(ll.error);
  const text = report([...checkFindings(chk.text), ...landedFindings(ll.text)], errors);
  if (text) process.stdout.write(text + '\n');
}

if (require.main === module) { try { main(process.argv.slice(2)); } catch (e) { process.stdout.write('Could not run the hook check: ' + String(e && e.message || e).slice(0, 120) + '\n'); } process.exitCode = 0; }

module.exports = { checkFindings, landedFindings, report };
