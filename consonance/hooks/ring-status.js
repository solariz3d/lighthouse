// ring-status.js - the STATUS gate on a pane's hand-back ring (L304, item 3 of his 12-02 approval, the SMALL form only;
// exo_memory/loop/handoff_lighthouse_2026-12-02-L.md:53-54, scoped in exo_memory/handback/p-l304-scope-A_2026-12-06.md).
//
// A PreToolUse hook on mcp__consonance__call_librarian only: the verb a pane hands back with. The ring must carry one line
//   STATUS: done | partial | blocked | not-run
// and every hand-back file it names (a path containing exo_memory/handback/... .md) must exist. Where: a relative path is
// looked up under the checkouts on the ring's BASE: lines, under the room's repository (~/.consonance.json room_path), and
// under the hook's cwd; an absolute path is taken as written, or by its exo_memory/... tail under those same roots.
// A ring that names no hand-back file is not refused for that: a blocked or not-run ring may have none.
//
// NOT the full header (status, files, checked/inferred, NEXT) the item first named: NEXT is mcp.rs trailer_gate's, SOURCES is
// sources-gate.js's, BASE is mcp.rs map_gate's, and a "files" list would be a hand-made copy of map_gate's diff. This gate
// checks only what none of them checks. Its sibling sources-gate.js runs on the same verb, in parallel; either can deny.
//
// Same contract as sources-gate.js, by gates_mode in ~/.consonance.json: strict (the default) DENIES in the same turn with the
// reason, so the seat fixes the line and re-sends; light writes a warn row and delivers. It DENIES ONLY AFTER ITS LEDGER ROW
// IS ON DISK, and FAILS OPEN on any error, any unknown shape, and a hang (an 8 s watchdog under the registered 10 s).
// It requires ./sources-gate.js (gates_mode, the GATES.md path, the secret scrub), so it installs into the SAME directory.
'use strict';

// THE DREAM GATE, the same one every hook here carries (dream-gate.test.js polices it): the gap-dream is an anti-instruction and gets no hooks.
if (process.env.CONSONANCE_DREAM) process.exit(0);

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const TOOL = 'mcp__consonance__call_librarian';
const RUN_ENV = 'CONSONANCE_SECOND_READER_RUN';
const LEDGER = 'ring-status.jsonl';
const WATCHDOG_MS = 8000;
const VALUES = ['done', 'partial', 'blocked', 'not-run'];
const FORMAT = 'STATUS: done|partial|blocked|not-run   (one line, above the SOURCES: line)';

let G = null, LOAD_ERR = null;
try { G = require('./sources-gate.js'); } catch (e) { LOAD_ERR = String((e && e.code) || (e && e.message) || e).slice(0, 80); }

const clip = (s, n) => (s.length > n ? s.slice(0, n) + '…' : s);

/** The same data-dir rule as sources-gate.js and reply-slot.js (main.rs default_data as the third step). */
function dataDir() {
  const env = (process.env.CONSONANCE_DATA || '').trim();
  if (env) return env;
  try {
    const d = String((JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^\uFEFF/, '')) || {}).data_dir || '').trim();
    if (d) return d;
  } catch (_) { /* no config: the default below */ }
  return path.join(os.homedir(), '.consonance');
}
function record(dir, row) {
  try { fs.appendFileSync(path.join(dir, LEDGER), JSON.stringify({ ts: new Date().toISOString(), ...row }) + '\n'); return true; } catch (_) { return false; }
}

// ------------------------------------------------------------------ the ring's lines (pure)

/** The LAST line that starts with STATUS: (markdown emphasis tolerated). { present, raw, value } - value is one of VALUES or null. */
function parseStatus(text) {
  const lines = String(text == null ? '' : text).split(/\r?\n/);
  for (let i = lines.length - 1; i >= 0; i--) {
    const m = lines[i].match(/^\s*[*_>\-\s]*STATUS[*_]*\s*:[*_]*\s*(.*)$/);
    if (!m) continue;
    const raw = m[1].trim();
    const w = raw.replace(/^[`*_]+/, '').toLowerCase().replace(/^not[ _]run\b/, 'not-run').match(/^[a-z-]+/);
    const value = w && VALUES.includes(w[0]) ? w[0] : null;
    return { present: true, raw, value };
  }
  return { present: false, raw: '', value: null };
}

/** Every hand-back file the ring names, as written: a token holding exo_memory/handback/ (either slash) and ending .md. */
function handbackPaths(text) {
  const out = [];
  const re = /[^\s`'"()<>,;|*\[\]]*exo_memory[\\/]handback[\\/][^\s`'"()<>,;|*\[\]]*?\.md(?![\w])/g;
  for (const m of String(text == null ? '' : text).matchAll(re)) if (!out.includes(m[0])) out.push(m[0]);
  return out;
}

/** The checkout paths on the ring's BASE: lines (`BASE: <path> <sha>`; the path may hold spaces). */
function baseRoots(text) {
  const out = [];
  for (const line of String(text == null ? '' : text).split(/\r?\n/)) {
    const m = line.match(/^\s*[*_>\-\s]*BASE[*_]*\s*:[*_]*\s*(.+?)\s+[0-9a-f]{7,40}\b/i);
    if (m) out.push(m[1].replace(/^[`"']+|[`"']+$/g, ''));
  }
  return out;
}

/** The room's repository from room_path (<repo>/exo_memory/BOOT.md), or '' . */
function roomRepoFrom(roomPath) {
  const rp = String(roomPath || '').trim();
  if (!rp) return '';
  const dir = path.dirname(rp);
  return path.basename(dir).toLowerCase() === 'exo_memory' ? path.dirname(dir) : '';
}
function roomRepo() {
  try { return roomRepoFrom((JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^\uFEFF/, '')) || {}).room_path); } catch (_) { return ''; }
}

/** A path as this OS can open it: /c/x -> C:/x on Windows. */
function osPath(p) {
  const s = String(p);
  return process.platform === 'win32' ? s.replace(/^\/([a-zA-Z])\//, (_, d) => d.toUpperCase() + ':/') : s;
}
const isAbsLike = (p) => /^[A-Za-z]:[\\/]/.test(p) || /^\/[a-zA-Z]\//.test(p) || path.isAbsolute(p);

/** Does the named hand-back exist? Absolute as written, else its exo_memory/... tail under each root. */
function found(p, roots, exists) {
  if (isAbsLike(p) && exists(osPath(p))) return true;
  const at = p.replace(/\\/g, '/').search(/exo_memory\/handback\//);
  const tail = at >= 0 ? p.replace(/\\/g, '/').slice(at) : p;
  return roots.some((r) => r && exists(path.join(osPath(r), tail)));
}

/** The whole decision, no I/O but `exists`. Returns { decision, kind, status, paths, missing, reason }. */
function decide(text, roots, exists, ledgerPath = LEDGER, ringSha = '', gates = 'consonance/GATES.md') {
  const s = parseStatus(text);
  const paths = handbackPaths(text);
  const tail = ` This ring was NOT delivered. Its pointer is logged (${ledgerPath}, ring ${String(ringSha).slice(0, 12)}), so nothing is lost: fix it and re-send the same ring in this turn. Format: ${FORMAT}. How this gate works: ${gates}, section 9 (STATUS).`;
  if (!s.present) return { decision: 'deny', kind: 'missing', status: null, paths, missing: [], reason: 'STATUS gate: the ring has no STATUS: line. Say where the work stands: done, partial, blocked or not-run.' + tail };
  if (!s.value) return { decision: 'deny', kind: 'invalid', status: null, paths, missing: [], reason: `STATUS gate: "${clip(s.raw, 60)}" is not one of done, partial, blocked, not-run.` + tail };
  const missing = paths.filter((p) => !found(p, roots, exists));
  if (missing.length) {
    return { decision: 'deny', kind: 'no-file', status: s.value, paths, missing, reason: `STATUS gate: ${missing.length} of ${paths.length} hand-back file(s) the ring names do not exist (looked for under ${roots.filter(Boolean).length} root(s): the BASE: checkouts, the room's repository, the cwd): ${missing.map((m) => '"' + clip(m, 160) + '"').join(' ; ')}. Write the file, or fix the path.` + tail };
  }
  return { decision: 'allow', kind: paths.length ? 'ok' : 'ok-no-path', status: s.value, paths, missing: [], reason: '' };
}

// ------------------------------------------------------------------ the hook

function emitDeny(reason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }), () => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}

function main() {
  if (process.env[RUN_ENV] === '1') return process.exit(0);
  setTimeout(() => process.exit(0), WATCHDOG_MS).unref();   // fail OPEN on a hang

  let payload;
  try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return process.exit(0); }
  if (!payload || payload.tool_name !== TOOL) return process.exit(0);
  const dir = dataDir();
  const seat = (process.env.CONSONANCE_PANE || '').trim() || null;
  const text = payload.tool_input && payload.tool_input.text;
  if (!G) { record(dir, { seat, decision: 'error', error: 'require sources-gate: ' + LOAD_ERR }); return process.exit(0); }
  if (typeof text !== 'string' || !text.trim()) { record(dir, { seat, ringSha: null, decision: 'skipped-no-text' }); return process.exit(0); }
  const ringSha = crypto.createHash('sha256').update(text).digest('hex');

  const roots = [...baseRoots(text), roomRepo(), String(payload.cwd || '')].filter(Boolean);
  let d;
  try { d = decide(text, roots, fs.existsSync, path.join(dir, LEDGER), ringSha, G.gatesDoc()); }
  catch (e) { record(dir, { seat, ringSha, decision: 'error', error: 'decide: ' + String(e && e.message || e).slice(0, 80) }); return process.exit(0); }

  const mode = G.gatesMode();
  const base = { seat, ringSha, sessionId: payload.session_id || null, kind: d.kind, status: d.status, nPaths: d.paths.length, nRoots: roots.length, ...(mode === 'light' ? { mode } : {}) };
  if (d.decision === 'allow') { record(dir, { ...base, decision: 'allow' }); return process.exit(0); }
  const missing = d.missing.slice(0, 12).map((x) => clip(G.scrub(x), 200));
  if (mode === 'light') { record(dir, { ...base, decision: 'warn', missing }); return process.exit(0); }
  const first = text.split(/\r?\n/).find((l) => l.trim()) || '';
  if (!record(dir, { ...base, decision: 'deny', missing, pointer: clip(G.scrub(first.trim()), 400) })) return process.exit(0);   // could not record: allow
  return emitDeny(d.reason);
}

if (require.main === module) { try { main(); } catch (_) { process.exit(0); } }   // fail OPEN, without exception

module.exports = { TOOL, LEDGER, VALUES, parseStatus, handbackPaths, baseRoots, roomRepoFrom, found, decide };
