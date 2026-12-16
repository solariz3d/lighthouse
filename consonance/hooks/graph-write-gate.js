// graph-write-gate.js - L370 piece 1, THE SECOND BELT: once a lap's graph is registered, no seat but the chair writes it.
//
// A PreToolUse hook on the file tools and the two shell tools (MATCHER below, anchored).
//
// WHY: a graph file (exo_memory/loop/graph_<lap>.json) says which pane's work goes to which pane next, so it is an address table, and
// panes can write files (C's read, handback/p-graph-read-C_2026-12-14.md §1). The first belt is the app's: register_graph records the
// file's git-blob ("digest") in <data>/graph-registry.jsonl, and hand_on refuses a graph whose blob has changed. This hook stops the write itself,
// so a pane's edit is refused when it is made, not found later as a red edge.
//
// WHAT IT DECIDES:
//   Write / Edit / MultiEdit / NotebookEdit   denied when the target path ends in a REGISTERED graph's repo-relative path (any checkout or
//                                             worktree, either slash, any case). An unregistered graph_*.json is the chair's draft: passed.
//   Bash / PowerShell                         denied when the command names a registered graph's file name (or a graph_* glob while any
//                                             graph is registered) AND one of its clauses writes it (writesGraph): a clause carries a
//                                             write-shaped word from WRITES (a redirect, cp/mv/rm, sed -i, tee, an interpreter, a git verb that
//                                             rewrites the tree, the PowerShell file cmdlets) and names the graph, or can REACH it unnamed (an
//                                             interpreter, a tree-wide git verb, a variable or glob, a recursive flag, a directory moved). A
//                                             redirect to /dev/null, $null or NUL or into another stream writes nothing. A command that only
//                                             names the file (cat, grep, git show, git merge-base) is a read and passes. Until D729 any write word
//                                             anywhere in the command refused it, and `cat graph_D726.json` was refused for a clause it did not
//                                             share.
//   the chair                                 allowed: the hook input's session_id AND the env CONSONANCE_PANE are both MAIN_SID (the app passes
//                                             both at spawn, main.rs spawn_claude_pane; either alone is not the chair). The chair replans by
//                                             rewriting the graph and registering it again.
// HONEST LIMIT: the shell half reads words. A write that never spells the file's name (a variable, a path built at run time) passes it;
// the digest belt still refuses that graph at hand_on. It leans to refusing: a write word in the graph's own clause refuses it whatever
// the word's target (`cat graph_L370.json > copy.json`, a `>` inside quotes), an interpreter anywhere in the command refuses it (`node -e`
// reading the JSON), and so does a clause that writes through a variable (`cp $f ...`). Read a graph with the Read tool or `git show`.
//
// FAILS CLOSED FOR A GRAPH FILE, OPEN FOR EVERYTHING ELSE. It sits on every Write and every shell call, so a fault that blocked them all
// would stop every seat; a fault only refuses a call that names a graph file. A registry that cannot be read (not missing: missing is
// nothing registered), an unreadable registry row, its own error and its watchdog all refuse such a call.
//
// LEDGER: one row per decision about a graph file in <data dir>/graph-write-gate.jsonl: the tool, the decision, why, the path or the
// command (cut at 160 characters).
'use strict';

if (process.env.CONSONANCE_DREAM) process.exit(0);   // THE DREAM GATE (dream-gate.test.js): the gap-dream gets no hooks

const fs = require('fs');
const os = require('os');
const path = require('path');

const LEDGER = 'graph-write-gate.jsonl';
const REGISTRY = 'graph-registry.jsonl';
const WATCHDOG_MS = 8000;
const MATCHER = '^(Write|Edit|MultiEdit|NotebookEdit|Bash|PowerShell)$';
const FILE_TOOLS = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit']);
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);
const MAIN_SID = '0c0c0c0a-0000-4000-8000-000000000a01';   // main.rs MAIN_SID; a test row pins it to the source
const GRAPH_FILE = /(^|\/)exo_memory\/loop\/graph_[^/]*\.json$/i;
const GRAPH_GLOB = /graph_[^\s'"]*[*?[]/i;
// The interpreters and the git verbs that rewrite the tree: each can reach a graph in a clause that never spells its name (D729).
const INTERPRETERS = '\\b(perl|python\\d*|py|node|ruby|deno|bun)\\b';
// git's own options may come before the verb (`git -C <dir> checkout`, passed until D729); merge-base and merge-tree are reads.
const GIT_TREE = '\\bgit(?:\\s+-\\S+(?:\\s+[^-\\s]\\S*)?)*\\s+(checkout|restore|reset|stash|apply|am|cherry-pick|merge(?!-(?:base|tree)\\b)|rebase|pull|mv|rm|revert|switch)\\b';
const WRITES = new RegExp([
  '>', '\\btee\\b', '\\bsed\\b[^|;&]*\\s-i', '\\b(cp|mv|rm|touch|truncate|dd|ln|install)\\b', INTERPRETERS, GIT_TREE,
  '\\b(Set-Content|Add-Content|Out-File|Clear-Content|Remove-Item|Move-Item|Copy-Item|New-Item|Rename-Item)\\b', '\\[(System\\.)?IO\\.File\\]',
  '\\b(sc|ac|ri|del|erase|copy|move|ren|rni|mi|cpi|ni)\\b',
].join('|'), 'i');
// A redirect that writes no file: to /dev/null, PowerShell's $null, cmd's NUL, or into another stream (2>&1, >&2). Taken out before WRITES
// is read, so `cat graph_L370.json 2>/dev/null` is a read (D729). Nothing may follow the null name that would make it a path.
const HARMLESS = /[0-9*&]?>>?\s*(?:\/dev\/null|\$null|nul)(?![\w.\/\\:-])|[0-9*]?>&[0-9-]/gi;
// A write in a clause that does not name the graph still counts when it can reach one without naming it: an interpreter, a git verb that
// rewrites the tree, a variable, a command substitution or a glob, xargs or -exec, a recursive flag, a directory moved or deleted whole.
const REACH = new RegExp([
  INTERPRETERS, GIT_TREE, '\\[(System\\.)?IO\\.File\\]', '[$`*?]', '%\\w+%', '\\bxargs\\b', '\\s-exec\\b',
  '(?:^|\\s)(?:-[a-z]*r[a-z]*|--recursive)(?=\\s|$)', '\\b(mv|move|mi|ren|rni|Move-Item|Rename-Item|del|erase)\\b',
].join('|'), 'i');

/** The command's top-level clauses: split at `;`, `&&`, `||` and line ends outside quotes; a pipeline stays one clause, and an escaped line
 *  end (\ in Bash, ` in PowerShell) does not split. A here-document's body is split as its lines: each write there keeps its target. */
function clauses(cmd, tool) {
  const esc = tool === 'PowerShell' ? '`' : '\\';
  const out = [];
  let cur = '', q = null;
  for (let i = 0; i < cmd.length; i++) {
    const c = cmd[i], two = cmd.slice(i, i + 2);
    if (c === esc && q !== "'" && i + 1 < cmd.length) { cur += two; i++; continue; }
    if (q) { if (c === q) q = null; cur += c; continue; }
    if (c === "'" || c === '"') { q = c; cur += c; continue; }
    if (two === '&&' || two === '||') { out.push(cur); cur = ''; i++; continue; }
    if (c === ';' || c === '\n') { out.push(cur); cur = ''; continue; }
    cur += c;
  }
  out.push(cur);
  return out.filter((s) => s.trim());
}

/** Does the shell command write a registered graph? A clause writes one when, with its harmless redirects taken out, it carries a word from
 *  WRITES and either names one of `names` (the registered graphs' file names it was found to name) or a graph_ glob, or can REACH one. */
function writesGraph(cmd, tool, names) {
  return clauses(cmd, tool).some((c) => {
    const s = c.replace(HARMLESS, ' ');
    if (!WRITES.test(s)) return false;
    const lc = norm(s);
    return names.some((n) => lc.includes(n)) || GRAPH_GLOB.test(lc) || REACH.test(s);
  });
}

function dataDir() {
  const env = (process.env.CONSONANCE_DATA || '').trim();
  if (env) return env;
  try { const d = String((JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '')) || {}).data_dir || '').trim(); if (d) return d; } catch (_) { /* no config */ }
  return path.join(os.homedir(), '.consonance');
}
function record(row) {
  try { const dir = dataDir(); fs.mkdirSync(dir, { recursive: true }); fs.appendFileSync(path.join(dir, LEDGER), JSON.stringify({ t: new Date().toISOString(), ...row }) + '\n'); } catch (_) { /* the gate's job is the decision, not the bookkeeping */ }
}

// The registry's rows: { rows: [{lap, path (lower case, / separators), digest}], bad: <unreadable rows> }. A missing file is nothing
// registered; any other read error throws (the caller refuses a graph-file call on it).
function readRegistry(dir) {
  let text;
  try { text = fs.readFileSync(path.join(dir, REGISTRY), 'utf8'); } catch (e) { if (e && e.code === 'ENOENT') return { rows: [], bad: 0 }; throw e; }
  const rows = [];
  let bad = 0;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    let r = null;
    try { r = JSON.parse(line); } catch (_) { r = null; }
    if (r && typeof r.path === 'string' && r.path && typeof r.lap === 'string') rows.push({ lap: r.lap, path: r.path.replace(/\\/g, '/').toLowerCase(), digest: String(r.digest || '') });
    else bad++;
  }
  return { rows, bad };
}

const norm = (p) => String(p).replace(/\\/g, '/').toLowerCase();
const isChair = (payload, env) => payload.session_id === MAIN_SID && String(env.CONSONANCE_PANE || '').trim() === MAIN_SID;

// The decision, pure: { decision: 'pass' | 'allow' | 'deny', why, lap?, target }. 'pass' = the call names no graph file (not recorded).
// `registry` is readRegistry's result, or an Error when it could not be read.
function decide(payload, registry, env) {
  if (!payload || typeof payload !== 'object' || typeof payload.tool_name !== 'string') return { decision: 'pass', why: 'no tool' };
  const tool = payload.tool_name;
  const input = payload.tool_input && typeof payload.tool_input === 'object' ? payload.tool_input : {};
  let target = null;
  let hits = [];
  const rowsOr = () => { if (registry instanceof Error) throw registry; return registry; };
  if (FILE_TOOLS.has(tool)) {
    const p = typeof input.file_path === 'string' ? input.file_path : typeof input.notebook_path === 'string' ? input.notebook_path : null;
    if (!p || !GRAPH_FILE.test(norm(p))) return { decision: 'pass', why: 'not a graph file' };
    target = p;
    let reg;
    try { reg = rowsOr(); } catch (e) { return { decision: 'deny', why: `the registry could not be read (${String(e.message || e).slice(0, 80)})`, target }; }
    if (reg.bad > 0) return { decision: 'deny', why: `the registry has ${reg.bad} unreadable row(s), so it cannot be shown that ${path.basename(p)} is unregistered`, target };
    const t = norm(p);
    hits = reg.rows.filter((r) => t === r.path || t.endsWith('/' + r.path));
  } else if (SHELL_TOOLS.has(tool)) {
    const cmd = typeof input.command === 'string' ? input.command : '';
    const lc = norm(cmd);
    const names = /graph_/i.test(lc);
    if (!names) return { decision: 'pass', why: 'names no graph file' };
    let reg;
    try { reg = rowsOr(); } catch (e) { return { decision: 'deny', why: `the registry could not be read (${String(e.message || e).slice(0, 80)})`, target: cmd }; }
    if (reg.bad > 0 && WRITES.test(cmd)) return { decision: 'deny', why: `the registry has ${reg.bad} unreadable row(s), so a write naming graph_ cannot be shown to miss every registered graph`, target: cmd };
    hits = reg.rows.filter((r) => lc.includes(path.posix.basename(r.path)));
    if (!hits.length && reg.rows.length && GRAPH_GLOB.test(lc)) hits = reg.rows.slice(0, 1);
    if (!hits.length) return { decision: 'pass', why: 'names no registered graph' };
    target = cmd;
    const named = hits.map((r) => path.posix.basename(r.path));
    if (!writesGraph(cmd, tool, named)) return { decision: 'allow', why: 'a read of a registered graph', lap: hits[0].lap, target };
  } else {
    return { decision: 'pass', why: 'not a gated tool' };
  }
  if (!hits.length) return { decision: 'allow', why: 'a graph file that is not registered (the chair\'s draft)', target };
  if (isChair(payload, env)) return { decision: 'allow', why: 'the chair rewrites a registered graph (it registers it again)', lap: hits[0].lap, target };
  return { decision: 'deny', why: 'registered', lap: hits[0].lap, target };
}

function reasonOf(d) {
  if (d.why === 'registered') {
    return `The graph for lap ${d.lap} is registered, so only the chair rewrites it (and registers it again); hand_on refuses a registered graph `
      + 'whose file has changed. If the graph is wrong for your node, say so in your hand-back and ring the chair (mcp__consonance__call_chair) to replan.';
  }
  return `The graph write gate refused this call: ${d.why}. Only the chair writes a registered graph; ring the chair (mcp__consonance__call_chair) if it needs to change.`;
}

function emitDeny(reason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }), () => process.exit(0));
}

let RAW = '';
function main() {
  setTimeout(() => {
    if (!/graph_/i.test(RAW)) process.exit(0);
    record({ decision: 'deny', why: 'watchdog' });
    emitDeny(`The graph write gate did not finish in ${WATCHDOG_MS / 1000} s, so a call naming a graph file is refused rather than let through.`);
  }, WATCHDOG_MS).unref();
  RAW = fs.readFileSync(0, 'utf8');
  let payload = null;
  try { payload = JSON.parse(RAW); } catch (_) { payload = null; }
  let registry;
  try { registry = readRegistry(dataDir()); } catch (e) { registry = e instanceof Error ? e : new Error(String(e)); }
  const d = decide(payload, registry, process.env);
  if (d.decision === 'pass') return process.exit(0);
  record({ seat: (process.env.CONSONANCE_PANE || '').trim() || null, session: (payload && payload.session_id) || null, tool: payload && payload.tool_name, decision: d.decision, why: d.why, lap: d.lap || null, target: String(d.target || '').slice(0, 160) });
  if (d.decision === 'allow') return process.exit(0);
  return emitDeny(reasonOf(d));
}

if (require.main === module) {
  try { main(); } catch (e) {   // closed only for a call that names a graph file: exit 2 is Claude Code's blocking error, its stderr the reason
    if (!/graph_/i.test(RAW)) process.exit(0);
    try { process.stderr.write(`The graph write gate failed (${String(e && e.message || e).slice(0, 80)}), so a call naming a graph file is refused.\n`); } catch (_) { /* nothing left to say it with */ }
    process.exit(2);
  }
}

module.exports = { LEDGER, REGISTRY, MATCHER, MAIN_SID, WRITES, readRegistry, decide, reasonOf, clauses, writesGraph };
