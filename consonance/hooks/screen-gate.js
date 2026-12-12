// screen-gate.js - THE SCREEN GATE (L361, piece 1 of exo_memory/loop/plan_volume_gates_2026-12-12.md; his 15:20: "well how the fk can we put the volume problem
// solution into consonance?").
//
// A PreToolUse hook on Bash and PowerShell. A command that would put a window on his screen is REFUSED unless the same command names a headless check of
// it: a still or a check output file, written with `screen-check: <path>` (as a `#` comment, in either shell), that exists, is not empty, and is newer
// than the start of this turn (the seat's last prompt in its own transcript). Nothing else exempts a window, a window he asked for included: that one
// also needs its check named (the plan: "Exempt: a window he asked for that has a check named; nothing else").
//
// WHY: the volume problem (third_place/2026-12-12.laptop.md:134-170): with nothing in front saying otherwise, a seat does what there was most of in what it
// was made from, and a recited rule is lost at composition. An ACTION can be gated (PreToolUse); prose cannot. Today's two misses, both replayed red in
// screen-gate.test.js: the librarian's white MIRROR viewer, opened in his Chrome unchecked (15:1x, librarian/2026-12-09.laptop.md "15:13"), and P's four
// hub windows on his unlocked desktop (handback/p-l361-install-P_2026-12-12.md:58), started by a node script that spawns the installed hub's exe.
//
// WHAT COUNTS AS A WINDOW (decide, commandWindows, sourceWindows):
//   - a browser (BROWSERS) run without --headless, directly, through start / Start-Process, or spawned by a script;
//   - start / Start-Process / saps / Invoke-Item / ii of a URL (http:, file:, steam: ...), a document (DOC_EXT), a folder, or a GUI program (GUI_PROGRAMS:
//     the hub's exe, Consonance, AC and Content Manager, Steam, Explorer ...). -WindowStyle Hidden does not exempt these: a GUI app may show itself anyway;
//   - start / Start-Process of any other program WITHOUT -WindowStyle Hidden, -NoNewWindow or cmd's /b: a new console window;
//   - a GUI program run directly, `tauri dev`, `electron`;
//   - inside a script the command runs (node <file>, node -e, python, powershell -File / -Command / -EncodedCommand, bash -c, cmd /c, one level of
//     file each): a spawn / execFile / fork of a browser or a GUI program (the program read from the call's first argument or the variable it names),
//     an exec of a command string that is itself a window, `headless: false`, os.startfile, webbrowser.open, shell.openExternal, the `open` package.
//
// NOT CAUGHT, and said so: a window opened by a script the script runs (one level only); a program held in a variable the command itself sets
// ($exe = ...; Start-Process $exe); a browser started by puppeteer or playwright with no `headless` key (their default is headless); a script larger than
// SCRIPT_MAX; whether the check file is a check OF this window (the gate sees that it exists and is fresh, not what it shows).
//
// MODE (gate-mode.test.js, D277): gates_mode "light" in ~/.consonance.json WARNS (systemMessage, the command runs) with the same ledger row; anything else
// REFUSES. A warning arrives after the window is already up, which is the miss this gate exists to stop; see the hand-back p-l361-screen-A_2026-12-12.md.
//
// FAILS OPEN on its own errors (its siblings' rule: it may stop one command, never remove the ability to work): bad input, a dependency it cannot load
// (one visible line says so), an error, its watchdog. A transcript it cannot read gives no turn start, and the check file must then be newer than
// FALLBACK_MS before now (logged as turn "fallback"). Every window it sees is logged to <data dir>/screen-gate.jsonl.
'use strict';

if (process.env.CONSONANCE_DREAM) process.exit(0);   // THE DREAM GATE (dream-gate.test.js): the gap-dream gets no hooks

const fs = require('fs');
const os = require('os');
const path = require('path');

let D = null, G = null, LOAD_ERR = null;
try { D = require('./delete-gate.js'); G = require('./sources-gate.js'); } catch (e) { LOAD_ERR = String((e && e.code) || (e && e.message) || e).slice(0, 80); }

const LEDGER = 'screen-gate.jsonl';
const WATCHDOG_MS = 8000;
const SCRIPT_MAX = 512 * 1024;
const NEST_MAX = 3;
const FALLBACK_MS = 10 * 60 * 1000;
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);
const PLAN = 'exo_memory/loop/plan_volume_gates_2026-12-12.md';
const BROWSERS = new Set(['chrome', 'msedge', 'firefox', 'brave', 'chromium', 'opera', 'iexplore', 'google-chrome', 'microsoft-edge']);
const GUI_PROGRAMS = new Set(['t180-track-builder', 'consonance', 'acs', 'acs_x86', 'assettocorsa', 'content manager', 'steam', 'explorer', 'notepad', 'mspaint', 'code', 'electron']);
const DOC_EXT = new Set(['.html', '.htm', '.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.svg', '.pdf', '.txt', '.md', '.mp4', '.webm', '.lnk', '.url']);
const START = new Set(['start', 'start-process', 'saps']);
const OPEN_ITEM = new Set(['invoke-item', 'ii']);
const PREFIX = new Set(['&', 'exec', 'nohup', 'env', 'time', 'call']);
// Start-Process parameters that take a value (so the value is not read as the program)
const PS_VALUED = new Set(['-filepath', '-argumentlist', '-args', '-windowstyle', '-workingdirectory', '-verb', '-redirectstandardoutput', '-redirectstandarderror', '-redirectstandardinput', '-environment', '-credential']);
const CMD_VALUED = new Set(['/d', '/affinity', '/node']);

function dataDir() {
  const env = (process.env.CONSONANCE_DATA || '').trim();
  if (env) return env;
  try { const d = String((JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '')) || {}).data_dir || '').trim(); if (d) return d; } catch (_) { /* no config */ }
  return path.join(os.homedir(), '.consonance');
}
function record(dir, row) {
  if (!dir) return false;
  try { fs.mkdirSync(dir, { recursive: true }); const fd = fs.openSync(path.join(dir, LEDGER), 'a'); fs.writeSync(fd, JSON.stringify({ t: new Date().toISOString(), ...row }) + '\n'); fs.fsyncSync(fd); fs.closeSync(fd); return true; } catch (_) { return false; }
}

/** A program's name as written: the last path part, lower case, without .exe/.cmd/.bat/.com. */
const base = (p) => path.win32.basename(String(p || '').replace(/["']/g, '')).toLowerCase().replace(/\.(?:exe|cmd|bat|com)$/, '');
const toPath = (p) => D.nativePath(D.expandEnv(String(p)).replace(/^~(?=$|[\\/])/, os.homedir()));
const isHeadless = (s) => /(?:^|[\s,'"`=[])--?headless\b/i.test(String(s));
const isUrl = (t) => /^[a-z][a-z0-9+.-]+:/i.test(t) && !/^[a-z]:[\\/]/i.test(t);

/** What a start / Start-Process / Invoke-Item target is: 'browser', 'app', 'url', 'doc', 'dir', or null (any other program). */
function targetKind(t, dir) {
  const s = String(t || '');
  if (!s) return null;
  if (isUrl(s)) return 'url';
  const b = base(s);
  if (BROWSERS.has(b)) return 'browser';
  if (GUI_PROGRAMS.has(b)) return 'app';
  if (DOC_EXT.has(path.extname(b).toLowerCase())) return 'doc';
  if (s === '.' || s === '..') return 'dir';
  try { if (fs.statSync(path.resolve(dir, toPath(s))).isDirectory()) return 'dir'; } catch (_) { /* not there */ }
  return null;
}
/** A script's text, when the path names a readable file no larger than SCRIPT_MAX; null otherwise. */
function readScript(p, dir) {
  try { const f = path.resolve(dir, toPath(p)), st = fs.statSync(f); if (!st.isFile() || st.size > SCRIPT_MAX) return null; return fs.readFileSync(f, 'utf8'); } catch (_) { return null; }
}
/** The words of a segment before its first `#` comment word. */
function uncommented(w) { const i = w.findIndex((x) => x.startsWith('#')); return i < 0 ? w : w.slice(0, i); }

/** start / Start-Process / saps: the windows it opens ([] or one hit). */
function startWindows(args, dir, depth) {
  let target = null, hidden = false, noNew = false, slashB = false; const rest = []; let argList = '';
  for (let i = 0; i < args.length; i++) {
    const a = args[i], low = a.toLowerCase();
    if (/^-[a-z]/i.test(a)) {
      if (low === '-nonewwindow') noNew = true;
      if (PS_VALUED.has(low)) {
        const v = args[++i] || '';
        if (low === '-filepath') target = v;
        else if (low === '-argumentlist' || low === '-args') argList += ' ' + v;
        else if (low === '-windowstyle') hidden = /^hidden$/i.test(v);
      }
      continue;
    }
    if (/^\/[a-z]/i.test(a) && target === null) { if (low === '/b') slashB = true; if (CMD_VALUED.has(low)) i++; continue; }
    if (target === null) { if (a === '' && !rest.length) continue; target = a; continue; }   // cmd's "" title
    rest.push(a);
  }
  argList = (argList + ' ' + rest.join(' ')).trim();
  if (target === null) return [];
  target = D.expandEnv(target);
  const kind = targetKind(target, dir);
  if (kind === 'browser') return isHeadless(argList) ? [] : [{ rule: 'browser', what: `start of ${base(target)} without --headless` }];
  if (kind) return [{ rule: kind === 'app' ? 'gui-app' : 'opens-default-app', what: `start of ${kind === 'app' ? base(target) : 'a ' + kind}: ${target.slice(0, 120)}` }];
  const nested = depth < NEST_MAX ? analyzeWords([target].concat(D.words(argList)), dir, depth + 1) : [];
  if (hidden || noNew || slashB) return nested;
  return [{ rule: 'new-console', what: `start of ${base(target)} with no -WindowStyle Hidden, -NoNewWindow or /b opens a console window` }].concat(nested);
}

/** One segment's words: the windows it opens. */
function analyzeWords(w0, dir, depth) {
  let w = uncommented(w0.slice());
  while (w.length && (PREFIX.has(w[0].toLowerCase()) || /^[A-Za-z_][A-Za-z0-9_]*=/.test(w[0]))) w.shift();
  if (w.length && w[0].toLowerCase() === 'timeout') w = w.slice(/^\d/.test(w[1] || '') ? 2 : 1);
  if (!w.length) return [];
  const p = base(D.expandEnv(w[0])), args = w.slice(1), low = args.map((a) => a.toLowerCase());
  const next = (flags) => { const i = low.findIndex((a) => flags.includes(a)); return i < 0 ? null : (args[i + 1] !== undefined ? args.slice(i + 1) : []); };
  if (START.has(p)) return startWindows(args, dir, depth);
  if (OPEN_ITEM.has(p)) return args.length ? [{ rule: 'opens-default-app', what: `${w[0]} ${args[0].slice(0, 120)}` }] : [];
  if (BROWSERS.has(p)) return isHeadless(args.join(' ')) ? [] : [{ rule: 'browser', what: `${p} without --headless` }];
  if (GUI_PROGRAMS.has(p)) return [{ rule: 'gui-app', what: `${p} run directly` }];
  if (['npm', 'npx', 'pnpm', 'yarn', 'cargo'].includes(p) && /\btauri(?::|\s+)dev\b|\belectron\b/i.test(args.join(' '))) return [{ rule: 'gui-app', what: `${p} ${args.join(' ').slice(0, 80)}` }];
  if (depth >= NEST_MAX) return [];
  if (p === 'cmd') { const r = next(['/c', '//c', '/k', '//k']); return r ? analyzeWords(r, dir, depth + 1) : []; }
  if (p === 'powershell' || p === 'pwsh') {
    let r = next(['-command', '-c']); if (r) return commandWindows(r.join(' '), dir, depth + 1);
    r = next(['-encodedcommand', '-enc', '-ec', '-e']); if (r && r.length) { try { return commandWindows(Buffer.from(r[0], 'base64').toString('utf16le'), dir, depth + 1); } catch (_) { return []; } }
    r = next(['-file', '-f']); const f = r ? r[0] : args.find((a) => /\.ps1$/i.test(a));
    const text = f ? readScript(f, dir) : null; return text ? commandWindows(text, dir, depth + 1) : [];
  }
  if (p === 'bash' || p === 'sh') {
    const r = next(['-c']); if (r) return r.length ? commandWindows(r[0], dir, depth + 1) : [];
    const f = args.find((a) => !a.startsWith('-')); const text = f ? readScript(f, dir) : null; return text ? commandWindows(text, dir, depth + 1) : [];
  }
  if (p === 'node' || p === 'python' || p === 'python3' || p === 'py') {
    const dd = args.indexOf('--'), own = dd < 0 ? args : args.slice(0, dd);   // a wrapper's program after `--` (heavy-run.js --run ... -- <program>) is a segment too
    const wrapped = dd < 0 ? [] : analyzeWords(args.slice(dd + 1), dir, depth + 1);
    const ownLow = own.map((a) => a.toLowerCase()), i = ownLow.findIndex((a) => ['-e', '-p', '--eval', '--print', '-c'].includes(a));
    if (i >= 0) return (own[i + 1] !== undefined ? sourceWindows(own[i + 1], dir, depth + 1) : []).concat(wrapped);
    const f = own.find((a) => !a.startsWith('-')); const text = f ? readScript(f, dir) : null; return (text ? sourceWindows(text, dir, depth + 1) : []).concat(wrapped);
  }
  return [];
}

/** The program a spawn-like call names: its first argument, or the assignment of the variable it names; the last string literal in it. */
function programOf(expr, text) {
  let e = String(expr).trim();
  if (/^[A-Za-z_$][\w$]*$/.test(e)) { const m = new RegExp('\\b' + e.replace(/\$/g, '\\$') + '\\s*=\\s*([^;\\n]+)').exec(text); if (m) e = m[1]; }
  if (/process\.execPath/.test(e)) return 'node';
  const lits = (e.match(/'[^']*'|"[^"]*"|`[^`]*`/g) || []).map((q) => q.slice(1, -1));
  return lits.length ? lits[lits.length - 1] : e;
}
/** A script's or an inline program's text: the windows it opens. */
function sourceWindows(text, dir, depth) {
  const s = String(text || ''), hits = [];
  if (/\bheadless\s*:\s*false\b/.test(s)) hits.push({ rule: 'browser', what: 'a script launching a browser with headless: false' });
  if (/\b(?:webbrowser\.open\w*|os\.startfile|shell\.openExternal)\s*\(|require\(\s*['"]open['"]\s*\)|from\s+['"]open['"]/.test(s)) hits.push({ rule: 'opens-default-app', what: 'a script opening a URL or file in its default app' });
  for (const m of s.matchAll(/\b(?:spawn|spawnSync|execFile|execFileSync|fork)\s*\(\s*([^,)]+)(?:,\s*(\[[^\]]*\]))?/g)) {
    const prog = programOf(m[1], s), b = base(prog), argv = m[2] || '';
    if (BROWSERS.has(b)) { if (!isHeadless(argv) && !isHeadless(s)) hits.push({ rule: 'browser', what: `a script spawning ${b} without --headless` }); }
    else if (GUI_PROGRAMS.has(b)) hits.push({ rule: 'gui-app', what: `a script spawning ${b}` });
    else if (b === 'cmd' && /['"]start['"]/i.test(argv)) hits.push({ rule: 'opens-default-app', what: 'a script running cmd /c start' });
    else if ((b === 'powershell' || b === 'pwsh') && /start-process|\bsaps\b/i.test(argv)) hits.push(...commandWindows(argv.replace(/['"\[\],]/g, ' '), dir, depth + 1));
  }
  for (const m of s.matchAll(/\b(?:exec|execSync)\s*\(\s*(`[^`]*`|'[^']*'|"(?:[^"\\]|\\.)*")/g)) {
    if (depth < NEST_MAX) hits.push(...commandWindows(m[1].slice(1, -1).replace(/\\"/g, '"'), dir, depth + 1));
  }
  return hits;
}

/** A shell command's text: the windows it opens, segment by segment, plus any inline program fed to an interpreter (node -e, a heredoc to node). */
function commandWindows(command, cwd, depth = 0) {
  const c = String(command || ''), hits = [];
  for (const seg of D.segments(c, cwd)) hits.push(...analyzeWords(seg.words, seg.dir, depth));
  // a heredoc body is text, except when it is fed to an interpreter (`node <<'EOF'`, `python - <<EOF`); inline code (node -e "a; b") is cut by the
  // segment split at its ; and |, so it is read again whole
  if (depth < NEST_MAX && /(?:^|[\s;&|(])(?:node|python3?|py)(?:\.exe)?["']?(?:\s[^\n]*)?(?:<<|\s(?:-e|-p|--eval|--print|-c)\s)/.test(c)) hits.push(...sourceWindows(c, cwd, depth + 1));
  const seen = new Set();
  return hits.filter((h) => { const k = h.rule + '|' + h.what; if (seen.has(k)) return false; seen.add(k); return true; });
}

/** The `screen-check: <path>` names in the command. */
function checkNames(command) {
  return [...String(command || '').matchAll(/screen-check:\s*(?:"([^"]+)"|'([^']+)'|(\S+))/gi)].map((m) => m[1] || m[2] || m[3]);
}
/** Is a named check usable: it exists, is a non-empty file, and was written after the turn began. */
function checkFile(name, cwd, turnStart) {
  let f; try { f = path.resolve(cwd || process.cwd(), toPath(name)); } catch (_) { return { name, ok: false, why: 'unreadable path' }; }
  let st; try { st = fs.statSync(f); } catch (_) { return { name, path: f, ok: false, why: 'does not exist' }; }
  if (!st.isFile()) return { name, path: f, ok: false, why: 'is not a file' };
  if (st.size === 0) return { name, path: f, ok: false, why: 'is empty' };
  if (!(st.mtimeMs > turnStart)) return { name, path: f, ok: false, why: `is older than this turn (written ${new Date(st.mtimeMs).toISOString()}, the turn began ${new Date(turnStart).toISOString()})` };
  return { name, path: f, ok: true };
}
/** The turn's start: the timestamp of the seat's last prompt in its transcript entries, or null. */
function turnStartFrom(entries) {
  const live = (entries || []).filter((e) => e && !e.isSidechain);
  for (let i = live.length - 1; i >= 0; i--) if (G.isPrompt(live[i])) { const t = Date.parse(live[i].timestamp); return Number.isFinite(t) ? t : null; }
  return null;
}

/**
 * The decision for one command. opts: { turnStart (ms, required), mode ('strict' | 'light') }.
 * { decision: 'not-a-window' } | { decision: 'allow' | 'deny' | 'warn', hits, checks }
 */
function decide(command, cwd, opts = {}) {
  const hits = commandWindows(command, cwd);
  if (!hits.length) return { decision: 'not-a-window' };
  const turnStart = Number.isFinite(opts.turnStart) ? opts.turnStart : Date.now() - FALLBACK_MS;
  const checks = checkNames(command).map((n) => checkFile(n, cwd, turnStart));
  if (checks.some((k) => k.ok)) return { decision: 'allow', hits, checks };
  return { decision: opts.mode === 'light' ? 'warn' : 'deny', hits, checks, turnStart };
}
function reasonOf(d) {
  const seen = d.hits.slice(0, 4).map((h) => `  ${h.what} (${h.rule})`).join('\n') + (d.hits.length > 4 ? `\n  … and ${d.hits.length - 4} more` : '');
  const named = d.checks && d.checks.length ? '\nThe check named does not count: ' + d.checks.map((k) => `${k.path || k.name} ${k.why}`).join('; ') + '.' : '';
  return `screen refused (the screen gate, L361; ${PLAN} piece 1): this command would put a window on his screen:\n${seen}${named}\n`
    + `Nothing reaches his screen before a headless check shows it working. Make the check first: a headless still (Chrome or puppeteer with --headless, a screenshot) or a check output file. `
    + `Then name it in this same command, as a comment: # screen-check: <path to the still or file>. It must exist, not be empty, and be newer than this turn's start (${new Date(d.turnStart).toISOString()}). `
    + `A browser run with --headless needs no check.`;
}

function emit(obj) {
  process.stdout.write(JSON.stringify(obj), () => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}
function main() {
  setTimeout(() => process.exit(0), WATCHDOG_MS).unref();   // fail OPEN on a hang
  let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return process.exit(0); }
  if (!payload || !SHELL_TOOLS.has(payload.tool_name)) return process.exit(0);
  const command = payload.tool_input && payload.tool_input.command;
  if (typeof command !== 'string' || !command.trim()) return process.exit(0);
  if (LOAD_ERR) return emit({ systemMessage: `SCREEN GATE off: cannot load delete-gate.js or sources-gate.js beside it (${LOAD_ERR}).` });
  const dir = dataDir(), seat = (process.env.CONSONANCE_PANE || '').trim() || null;
  let turnStart = null, turn = 'transcript';
  try { turnStart = turnStartFrom(G.readTurnEntries(payload.transcript_path)); } catch (_) { /* below */ }
  if (turnStart === null) { turnStart = Date.now() - FALLBACK_MS; turn = 'fallback'; }
  const mode = G.gatesMode();
  let d; try { d = decide(command, payload.cwd || process.cwd(), { turnStart, mode }); } catch (e) { record(dir, { seat, decision: 'error', error: String(e && e.message || e).slice(0, 120) }); return process.exit(0); }
  if (d.decision === 'not-a-window') return process.exit(0);
  record(dir, { seat, session: payload.session_id || null, cwd: payload.cwd || null, decision: d.decision, mode, turn, hits: d.hits.slice(0, 10), checks: d.checks.slice(0, 5) });
  if (d.decision === 'allow') return process.exit(0);
  if (d.decision === 'warn') return emit({ systemMessage: 'SCREEN GATE (warning only, gates_mode light): ' + reasonOf(d) });
  return emit({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reasonOf(d) } });
}

if (require.main === module) { try { main(); } catch (_) { process.exit(0); } }   // fail OPEN, without exception

module.exports = { LEDGER, BROWSERS, GUI_PROGRAMS, FALLBACK_MS, targetKind, analyzeWords, startWindows, programOf, sourceWindows, commandWindows, checkNames, checkFile, turnStartFrom, decide, reasonOf };
