// launch-hookcheck.js - the launch's hook check: install what is only behind, then say what is left.
//
// launch.ps1 starts this right after the pull and reads its answer once the app has started. First launch-selfinstall.js puts live every hook
// that landed on main and that nobody changed here (its header has the rules). Then it runs the two read-only checks this machine already has
// and prints ONLY what is still not clean, so a launch that could settle everything prints nothing:
//   - dev/shell/install.ps1 -Check: DRIFT and ABSENT copies, HOLD EXPIRED, and the registration lists DECLARED, NOT REGISTERED and
//     EXCLUDED BUT LIVE (the two that say a hook runs, or does not run, against the repo's word);
//   - consonance/tools/landed-live.js --all: its failing states, OWED, NEW, HOLD EXPIRED and LOCAL EDIT (landed-live.js:15-17).
// IT NEVER BLOCKS: it exits 0 on every path, an install or a check that failed is one line saying so, each child is bounded, and the whole run
// ends by TOTAL_MS, inside launch.ps1's own bound. Why at launch: 7 of 9 recorded returns of drift were a hook change that landed with no
// install step (landed-live.js:6-7).
//
//   node consonance/tools/launch-hookcheck.js [--repo <path>]          what a launch runs. IT INSTALLS; launch-selfinstall.js alone only says
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const BOUND_MS = 45000;
const TOTAL_MS = 105000;   // launch.ps1 stops this at 120 s; ending by itself first is what lets a failure be reported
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

/** The findings a person has to look at, each with the reason the self-install left it. A copy that a ruling keeps from running, and that nothing
 *  here runs, is dropped: there is nothing to do about it. `entries` is launch-selfinstall.js's plan. */
function settle(findings, entries) {
  const leaf = (p) => p.split('\\').pop(), out = [];
  for (const f of findings) {
    const bytes = /^(DRIFT|ABSENT|OWED|NEW|LOCAL EDIT)$/.test(f.kind), item = f.item.toLowerCase();
    const e = bytes && entries.find((x) => (f.from === 'check' ? x.file.toLowerCase() === item : leaf(x.file.toLowerCase()) === item));
    if (e && e.quiet) continue;
    const why = !e ? null : e.action === 'leave' ? e.why : f.kind === 'DRIFT' && (e.action === 'same' || e.done) ? 'the checkout holds an uncommitted edit; the installed copy is the committed one' : null;
    out.push(why ? { ...f, item: `${f.item}   (${why})` } : f);
  }
  // neither check reads a matcher, so a registration that is not main's is named here
  for (const e of entries) if (e.note) out.push({ from: 'registration', kind: 'NOT AS DECLARED', item: `${e.file}   (${e.note})` });
  return out;
}

/** The warning text, or '' when there is nothing to say. `errors` are the installs and checks that failed; `installed` went in at this launch. */
function report(findings, errors = [], { installed = [], skipped = null } = {}) {
  if (!findings.length && !errors.length) return '';
  const lines = ['The hooks this machine runs are not what the repository declares. ' + (installed.length
    ? `Installed at this launch: ${installed.join(', ')}. What is listed below was left alone.` : 'Nothing was changed; this is a warning only.')];
  if (skipped) lines.push(`Nothing could be installed: ${skipped}.`);
  const check = findings.filter((f) => f.from === 'check'), landed = findings.filter((f) => f.from === 'landed'), reg = findings.filter((f) => f.from === 'registration');
  if (check.length) { lines.push('', 'install.ps1 -Check:'); for (const f of check) lines.push(`  ${f.kind.padEnd(24)} ${f.item}`); }
  if (landed.length) { lines.push('', 'landed-live.js --all:'); for (const f of landed) lines.push(`  ${f.kind.padEnd(24)} ${f.item}`); }
  if (reg.length) { lines.push('', 'settings.json:'); for (const f of reg) lines.push(`  ${f.kind.padEnd(24)} ${f.item}`); }
  for (const e of errors) lines.push('', 'Could not run: ' + e);
  lines.push('', 'To see it whole: dev\\shell\\install.ps1 -Check, and node consonance\\tools\\landed-live.js --all --explain');
  return lines.join('\n');
}

function run(label, file, args, cwd, script, until) {
  if (!fs.existsSync(script)) return { text: '', error: `${label}: not found at ${script}` };
  const r = spawnSync(file, args, { cwd, encoding: 'utf8', timeout: Math.max(1000, Math.min(BOUND_MS, until - Date.now())), windowsHide: true, maxBuffer: 1 << 24 });
  if (r.error) return { text: '', error: `${label}: ${r.error.code || r.error.message}` };
  return { text: (r.stdout || '') + '\n' + (r.stderr || ''), error: null };
}

function main(argv) {
  const i = argv.indexOf('--repo');
  const repo = i >= 0 && argv[i + 1] ? argv[i + 1] : path.join(__dirname, '..', '..');
  const until = Date.now() + TOTAL_MS, home = os.homedir(), errors = [];
  let plan = {}, did = {};
  try {
    const S = require('./launch-selfinstall.js');
    plan = S.plan({ repo, home, until });
    if (!plan.skipped) did = S.install(plan, { home, until });
  } catch (e) { errors.push(`the self-install: ${String(e && e.message || e).slice(0, 200)}`); }
  for (const f of did.failed || []) errors.push(`installing ${f.file}: ${f.why}`);
  if (did.note) errors.push(`the self-install: ${did.note}`);
  const install = path.join(repo, 'dev', 'shell', 'install.ps1'), landed = path.join(repo, 'consonance', 'tools', 'landed-live.js');
  const chk = run('install.ps1 -Check', 'powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', install, '-Check'], repo, install, until);
  if (chk.error) errors.push(chk.error);
  const ll = run('landed-live.js --all', process.execPath, [landed, '--all'], repo, landed, until);
  if (ll.error) errors.push(ll.error);
  const text = report(settle([...checkFindings(chk.text), ...landedFindings(ll.text)], plan.entries || []), errors, { installed: did.installed, skipped: plan.skipped });
  if (text) process.stdout.write(text + '\n');
}

if (require.main === module) { try { main(process.argv.slice(2)); } catch (e) { process.stdout.write('Could not run the hook check: ' + String(e && e.message || e).slice(0, 120) + '\n'); } process.exitCode = 0; }

module.exports = { checkFindings, landedFindings, settle, report };
