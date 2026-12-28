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
//                                             worktree, either slash, any case). An unregistered graph_*.json is the chair's draft: passed,
//                                             unless it lists the `tests` gate (TESTS_GATE): a piece's tests run once, at its landing.
//   Bash / PowerShell                         denied when the command names a registered graph's file name (or a glob that can match one)
//                                             AND one of its clauses WRITES a registered graph (writesGraph). What a clause writes is read
//                                             from its words: a redirect's file; tee's, touch's, `sed -i`'s, `perl -i`'s and the PowerShell
//                                             content cmdlets' files; cp's destination (and the file it puts in a directory); what rm, mv,
//                                             del and Remove-Item take, a directory with what is in it; the paths of git checkout, restore,
//                                             rm, mv, merge-file and clean; an inline interpreter's write call (writeFileSync, open(…,'w'),
//                                             shutil, [IO.File]::Write…) whose first argument names the graph. A variable set in the same
//                                             command is read through. A write whose file cannot be read from the words (xargs, find -exec,
//                                             a backtick, an unset variable or %VAR% as the file's own name, a cmdlet fed by a pipe, `.`) is
//                                             still refused. A here-document is data unless a shell or an interpreter reads it. Until D749
//                                             any interpreter, any `$`, `*` or glob-like `graph_…[` beside a write word refused the command:
//                                             42 refusals to 12-20, 0 of them writes (the ceremony cut, item 6).
//   register_graph                            denied when a piece goes to a pane that rests (`reserve_panes`) and its packet has no dated word of the
//                                             keeper's (restingPane).
//   the chair                                 allowed: the hook input's session_id AND the env CONSONANCE_PANE are both MAIN_SID (the app passes
//                                             both at spawn, main.rs spawn_claude_pane; either alone is not the chair). The chair replans by
//                                             rewriting the graph and registering it again.
// HONEST LIMIT: the shell half reads words, and since D749 it leans to passing what it cannot show is a write. It does not see a script
// file's code (`node fix.js`), a write call whose path is built at run time, a tree-wide git verb with no path (pull, stash, reset
// --hard, switch, a branch checkout), a command substitution's own writes, or a write of a file of the same name outside an
// exo_memory/loop tail (`/tmp/graph_L370.json`). The first belt, the digest at hand_on, still refuses a registered graph whose file
// changed by any of these.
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
const path = require('path');

const LEDGER = 'graph-write-gate.jsonl';
const REGISTRY = 'graph-registry.jsonl';
const WATCHDOG_MS = 8000;
const MATCHER = '^(Write|Edit|MultiEdit|NotebookEdit|Bash|PowerShell|mcp__consonance__register_graph)$';
const REGISTER = 'mcp__consonance__register_graph';
const FILE_TOOLS = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit']);
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);
const MAIN_SID = '0c0c0c0a-0000-4000-8000-000000000a01';   // main.rs MAIN_SID; a test row pins it to the source
const TESTS_GATE = /"(?:land_)?gates"\s*:\s*\[[^\]]*"tests"/;
const GRAPH_FILE = /(^|\/)exo_memory\/loop\/graph_[^/]*\.json$/i;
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
// ---- What a shell clause WRITES (D749, the ceremony cut, item 6) ----
// The commands whose path arguments are written. TREE: a directory among them takes what is in it (rm -r, mv, del, Remove-Item).
const TREE_CMDS = new Set(['rm', 'rmdir', 'unlink', 'shred', 'del', 'erase', 'rd', 'ri', 'remove-item', 'mv', 'move', 'mi', 'move-item', 'ren', 'rename', 'rni', 'rename-item']);
const FILE_CMDS = new Set(['touch', 'truncate', 'tee', 'tee-object', 'set-content', 'sc', 'add-content', 'ac', 'clear-content', 'clc', 'out-file', 'new-item', 'ni']);
const COPY_CMDS = new Set(['cp', 'copy', 'cpi', 'copy-item', 'install', 'ln']);
const SHELL_CMDS = new Set(['bash', 'sh', 'zsh', 'dash', 'ksh', 'pwsh', 'powershell']);
const INTERP_CMD = /^(perl|python[\d.]*|py|node|ruby|deno|bun)$/;
// git verbs whose path arguments are written; the tree-wide ones (pull, stash, reset, switch, merge, rebase…) are left to the digest belt.
const GIT_PATH_VERBS = new Set(['checkout', 'restore', 'rm', 'mv', 'merge-file', 'clean']);
const LEAD = new Set(['do', 'then', 'else', 'elif', 'if', 'while', 'until', '!', 'time', 'sudo', 'env', 'nohup', 'command', 'exec', 'nice', '{', '(', 'export', 'local', 'declare', 'readonly', 'set']);
const RECURSIVE = /^(-[a-z]*[ra][a-z]*|--recursive|-recurse)$/i;
// An inline interpreter's write calls, each with the argument(s) that name what it writes ('mode': only with a write mode among them).
const CODE_WRITES = [
  [/\b(?:writeFileSync|writeFile|appendFileSync|appendFile|createWriteStream|truncateSync|unlinkSync|rmSync|rmdirSync)\s*\(/g, [0]],
  [/\b(?:copyFileSync|copyFile|cpSync)\s*\(/g, [1]],
  [/\brenameSync\s*\(/g, [0, 1]],
  [/\.(?:rename|unlink|rm|rmdir|truncate)\s*\(/g, [0, 1]],
  [/\.cp\s*\(/g, [1]],
  [/\b(?:os\.(?:remove|unlink|rename|replace)|shutil\.(?:move|rmtree))\s*\(/g, [0, 1]],
  [/\bshutil\.(?:copy|copy2|copyfile|copytree)\s*\(/g, [1]],
  [/\[(?:System\.)?IO\.File\]::(?:WriteAll\w*|AppendAll\w*|Create\w*|Delete|Move|Replace)\s*\(/gi, [0, 1]],
  [/\[(?:System\.)?IO\.File\]::Copy\s*\(/gi, [1]],
  [/\b(?:openSync|open)\s*\(/g, 'mode'],
  [/(\bPath\s*\([^()]*\)|[\w$]+)\s*\.\s*(?:write_text|write_bytes|unlink|touch)\s*\(/g, 'receiver'],
];

/** The command's top-level clauses, as { text, body }: split at `;`, `&&`, `||` and line ends outside quotes; a pipeline stays one clause,
 *  and an escaped line end (\ in Bash, ` in PowerShell) does not split. A Bash here-document's lines are its clause's `body`, not clauses:
 *  they are data unless the clause hands them to a shell or an interpreter. A comment is left out, but only where a `#` can be nothing else:
 *  at the start of a word, outside every quote, bracket and backtick, and in a command with none of the forms in UNSURE. */
const UNSURE = { Bash: /\$'|\$"/, PowerShell: /@['"]|<#|--%|[\u2018-\u201e]/ };   // quoting this reader does not follow, so a # after it may be text
function clauseList(cmd, tool) {
  const ps = tool === 'PowerShell';
  const esc = ps ? '`' : '\\';
  const out = [];
  let cur = { text: '', body: null }, q = null, pending = [];
  let sure = !UNSURE[ps ? 'PowerShell' : 'Bash'].test(cmd), depth = 0, tick = false, fresh = true;   // fresh: the next character starts a word
  const push = () => { if (cur.text.trim()) out.push(cur); cur = { text: '', body: null }; };
  for (let i = 0; i < cmd.length; i++) {
    const c = cmd[i], two = cmd.slice(i, i + 2);
    const starts = fresh;
    fresh = !q && /[ \t\n;&|]/.test(c);
    if (c === esc && q !== "'" && i + 1 < cmd.length) { cur.text += two; i++; continue; }
    if (q) { if (c === q) q = null; cur.text += c; continue; }
    if (c === '#' && starts && sure && depth === 0 && !tick) { while (i + 1 < cmd.length && cmd[i + 1] !== '\n') i++; continue; }
    if (c === '`') tick = !tick;
    if ('({['.includes(c)) depth++;
    if (')}]'.includes(c) && --depth < 0) sure = false;
    if (c === "'" || c === '"') { q = c; cur.text += c; continue; }
    if (!ps && two === '<<' && cmd[i + 2] !== '<') {
      const m = /^<<[-~]?\s*(['"]?)([A-Za-z_][\w.-]*)\1/.exec(cmd.slice(i));
      if (m) { pending.push({ delim: m[2], into: cur }); cur.text += m[0]; i += m[0].length - 1; continue; }
      sure = false;   // a here-document this does not read: its lines are not commands
    }
    if (two === '&&' || two === '||') { push(); i++; fresh = true; continue; }
    if (c === ';' || c === '\n') {
      push();
      if (c === '\n' && pending.length) {
        let j = i + 1;
        for (const h of pending) {
          const lines = [];
          while (j <= cmd.length) {
            let k = cmd.indexOf('\n', j);
            if (k < 0) k = cmd.length;
            const line = cmd.slice(j, k).replace(/\r$/, '');
            j = k + 1;
            if (line.trim() === h.delim) break;
            lines.push(line);
          }
          h.into.body = (h.into.body == null ? '' : h.into.body + '\n') + lines.join('\n');
        }
        i = j - 1;
        pending = [];
        fresh = true;
      }
      continue;
    }
    cur.text += c;
  }
  push();
  return out;
}
const clauses = (cmd, tool) => clauseList(cmd, tool).map((c) => c.text);

/** A clause's words, quotes taken off, and its operators: { w } or { op: '|' | '&' | '>' | '<' | '<<' }. A Bash backtick or $( … ) span
 *  stays inside its word, whole, so a file named by one is seen as not spelled. */
function lex(s, tool) {
  const ps = tool === 'PowerShell';
  const esc = ps ? '`' : '\\';
  const toks = [];
  let w = '', has = false, q = null;
  const end = () => { if (has) toks.push({ w }); w = ''; has = false; };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === q) { q = null; continue; }
      if (q === '"' && c === esc && i + 1 < s.length && (ps || '"\\$`'.includes(s[i + 1]))) { w += s[++i]; continue; }
      w += c; continue;
    }
    if (c === esc && i + 1 < s.length) {
      const n = s[++i];
      if (n === '\n' || n === '\r') end(); else { w += ps ? n : c + n; has = true; }
      continue;
    }
    if (c === "'" || c === '"') { q = c; has = true; continue; }
    if (!ps && (c === '`' || (c === '$' && s[i + 1] === '('))) {   // a substitution: copied whole, to its close
      let j = i + 1, depth = 0;
      if (c === '`') { while (j < s.length && s[j] !== '`') j++; } else {
        for (j = i + 1; j < s.length; j++) { if (s[j] === '(') depth++; else if (s[j] === ')' && --depth === 0) break; }
      }
      w += s.slice(i, j + 1); has = true; i = j; continue;
    }
    if (/\s/.test(c)) { end(); continue; }
    const rd = /^(?:\d+|&|\*)?>>?\|?/.exec(s.slice(i));
    if (rd && rd[0].includes('>') && (c === '>' || !has)) { end(); toks.push({ op: '>' }); i += rd[0].length - 1; continue; }
    if (c === '<') { end(); const h = s.startsWith('<<', i) && s[i + 2] !== '<'; toks.push({ op: h ? '<<' : '<' }); i += s.startsWith('<<<', i) ? 2 : h ? 1 : 0; continue; }
    if (c === '|') { end(); toks.push({ op: '|' }); continue; }
    if (c === '&') { end(); toks.push({ op: '&' }); continue; }
    if (c === '(' || c === ')') { end(); continue; }
    w += c; has = true;
  }
  end();
  return toks;
}

/** A clause's pipeline segments: { words, redirects, piped }. */
function segments(toks) {
  const out = [];
  let cur = { words: [], redirects: [], piped: false };
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.op === '|' || t.op === '&') { out.push(cur); cur = { words: [], redirects: [], piped: t.op === '|' }; continue; }
    if (t.op === '>') { if (toks[i + 1] && toks[i + 1].w != null) cur.redirects.push(toks[++i].w); continue; }
    if (t.op === '<' || t.op === '<<') { if (toks[i + 1] && toks[i + 1].w != null) i++; continue; }
    cur.words.push(t.w);
  }
  out.push(cur);
  return out.filter((g) => g.words.length || g.redirects.length);
}

/** The command's word after its lead words and assignments, lower case, without a directory or .exe; and its arguments. */
function commandOf(words) {
  let i = 0;
  for (;;) {
    const w = words[i];
    if (w == null) return { cmd: '', args: [] };
    if (LEAD.has(w.toLowerCase()) || /^[A-Za-z_]\w*=/.test(w)) { i++; continue; }
    if (/^\$[\w:]+$/.test(w) && words[i + 1] === '=') return { cmd: '', args: [] };   // a PowerShell assignment
    if (/^\$[\w:]+=/.test(w)) return { cmd: '', args: [] };
    break;
  }
  return { cmd: words[i].replace(/\\/g, '/').split('/').pop().toLowerCase().replace(/\.exe$/, ''), args: words.slice(i + 1) };
}

/** The variables a command sets, by name: Bash `f=…`, `for f in a b`, PowerShell `$f = …`. Values are the words, quotes off. */
function assignments(list, tool, vars = new Map()) {
  const add = (k, v) => { const key = k.toLowerCase(); if (!vars.has(key)) vars.set(key, []); vars.get(key).push(v); };
  for (const c of list) {
    for (const g of segments(lex(c.text.replace(HARMLESS, ' '), tool))) {
      const ws = g.words;
      for (let i = 0; i < ws.length; i++) {
        let m;
        if (ws[i] === 'for' && ws[i + 2] === 'in') { for (const v of ws.slice(i + 3)) if (v !== 'do') add(ws[i + 1], v); break; }
        if ((m = /^([A-Za-z_]\w*)=(.*)$/.exec(ws[i]))) { add(m[1], m[2]); continue; }
        if ((m = /^\$(?:env:)?(\w+)$/i.exec(ws[i])) && ws[i + 1] === '=' && ws[i + 2] != null) { add(m[1], ws[i + 2]); break; }
        if ((m = /^\$(?:env:)?(\w+)=(.+)$/i.exec(ws[i]))) { add(m[1], m[2]); break; }
        if (!LEAD.has(ws[i].toLowerCase())) break;
      }
    }
    if (c.body != null && SHELL_CMDS.has(commandOf(segments(lex(c.text, tool))[0]?.words || []).cmd)) assignments(clauseList(c.body, tool), tool, vars);
  }
  return vars;
}

const TEMP = '/tmp/a-folder-mktemp-made';
/** A variable whose one value in the command is a plain mktemp's gets a made-up temp path, so removing it is not a write that cannot be read.
 *  Only when it is set once, as a command of its own, and nothing in the command could set it another way. */
function tempVars(cmd, vars) {
  if (/\b(eval|source|read|mapfile|readarray|printf)\b|(^|[\s;&|(])\.\s|mktemp\s*\(|\bfunction\b|\balias\b/.test(cmd)) return;
  for (const [k, vals] of vars) {
    if (vals.length !== 1 || !/^\$\(\s*mktemp(\s+-d)?\s*\)$/.test(vals[0])) continue;
    const bare = cmd.replace(/\$\{(\w+)\}|\$(\w+)/g, ' ').match(new RegExp('\\b' + k + '\\b', 'gi')) || [];
    if (bare.length === 1 && new RegExp('(^|[;\\n])[ \\t]*' + k + '="?\\$\\(', 'i').test(cmd)) vars.set(k, [TEMP]);
  }
}

/** The values a target can take with the command's own variables put in (at most 16; a variable it does not set stays). */
function expand(t, vars) {
  const rx = /\$\{(\w+)\}|\$(?:env:)?(\w+)|%(\w+)%/gi;
  let out = [t];
  for (let n = 0; n < 4; n++) {
    let changed = false;
    const next = [];
    for (const s of out) {
      let done = false;
      rx.lastIndex = 0;
      for (let m; !done && (m = rx.exec(s));) {
        const vals = vars.get((m[1] || m[2] || m[3]).toLowerCase());
        if (!vals) continue;
        for (const v of vals) next.push(s.slice(0, m.index) + v + s.slice(m.index + m[0].length));
        done = changed = true;
      }
      if (!done) next.push(s);
    }
    out = next.slice(0, 16);
    if (!changed) break;
  }
  return out;
}

/** A shell glob as an anchored, case-blind RegExp (null when it will not compile). */
function globRx(g) {
  let s = '';
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === '*') s += '[^/]*';
    else if (c === '?') s += '[^/]';
    else if (c === '[') {
      const j = g.indexOf(']', i + 2);
      if (j < 0) { s += '\\['; continue; }
      let cls = g.slice(i + 1, j);
      if (cls[0] === '!') cls = '^' + cls.slice(1);
      s += '[' + cls.replace(/\\/g, '\\\\') + ']';
      i = j;
    } else s += c.replace(/[.+^${}()|\\/]/g, '\\$&');
  }
  try { return new RegExp('^' + s + '$', 'i'); } catch (_) { return null; }
}

/** Is `t` (normalised) the same path as `p` by its last segments: `graph_l370.json`, `loop/graph_l370.json` and a checkout's absolute path
 *  all are; `/tmp/graph_l370.json` is not. A glob in `t` is matched, not compared. */
function sameTail(t, p) {
  const ts = t.split('/'), xs = p.split('/');
  const k = Math.min(ts.length, xs.length);
  const a = ts.slice(-k).join('/'), b = xs.slice(-k).join('/');
  if (!/[*?[]/.test(a)) return a === b;
  const rx = globRx(a);
  return !!rx && rx.test(b);
}
const dirsOf = (p) => { const seg = p.split('/'); const out = []; for (let i = 1; i < seg.length; i++) out.push(seg.slice(0, i).join('/')); return out; };

/** What a written target can be: 'graph' (it is, or in mode 'tree' holds, a registered graph), 'none', or 'unknown' (its own name is not
 *  spelled). `paths` are the registry's paths, lower case with / separators. */
function classify(t, mode, ctx) {
  let unknown = false;
  for (const cand of expand(t, ctx.vars)) {
    if (mode === 'file' && /[\\/]$/.test(cand)) continue;   // a directory: what is put in it is its own target
    let c = cand;
    if (/`|\$\(/.test(c)) { unknown = true; continue; }   // a substitution's output is not in the words
    if (/[$`]|%\w+%/.test(c)) {
      const tail = c.split(/[\\/]/).pop();
      if (!tail || /[$`%]/.test(tail)) { unknown = true; continue; }
      c = tail;   // a directory left unread, a file name spelled: the name decides
    }
    const n = norm(c).replace(/\/{2,}/g, '/').replace(/^(\.\/)+/, '').replace(/\/+$/, '');
    if (!n || n === '.' || n === '..' || n === '~' || /\/\.\.?$/.test(n)) { if (mode === 'tree') unknown = true; continue; }
    for (const p of ctx.paths) {
      if (sameTail(n, p)) return 'graph';
      if (mode === 'tree' && dirsOf(p).some((d) => sameTail(n, d))) return 'graph';
    }
  }
  return unknown ? 'unknown' : 'none';
}

/** The text of a call's arguments, split at its top-level commas; `at` is the index just after its `(`. */
function callArgs(code, at) {
  const args = [];
  let depth = 0, cur = '', q = null;
  for (let i = at; i < code.length; i++) {
    const c = code[i];
    if (q) { cur += c; if (c === '\\') { cur += code[++i] || ''; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; cur += c; continue; }
    if ('([{'.includes(c)) depth++;
    if (')]}'.includes(c)) { if (depth === 0) break; depth--; }
    if (c === ',' && depth === 0) { args.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  if (cur.trim()) args.push(cur.trim());
  return args;
}

/** Does an argument's text name a registered graph: by its file name, or through a variable the code or the command sets to one? */
function argNames(arg, code, ctx, depth = 2) {
  const lc = norm(arg);
  if (ctx.names.some((b) => lc.includes(b))) return true;
  const id = arg.trim();
  if (depth <= 0 || !/^\$?[A-Za-z_][\w$]*$/.test(id)) return false;
  const vals = [];
  const rx = new RegExp('(?:^|[^\\w$.])' + id.replace(/\$/g, '\\$') + '\\s*=(?!=)\\s*([^;\\n]+)', 'g');
  for (let m; (m = rx.exec(code));) vals.push(m[1]);
  for (const v of ctx.vars.get(id.replace(/^\$/, '').toLowerCase()) || []) vals.push(v);
  return vals.some((v) => argNames(v, code, ctx, depth - 1));
}

/** Does inline interpreter code (or a PowerShell clause's .NET calls) write a registered graph through a call whose target names it? */
// With `any`, a write call counts whatever it names: the caller has the graph's name from elsewhere (an argument after the code).
function codeWrites(code, ctx, any = false) {
  const named = (a) => any || argNames(a, code, ctx);
  for (const [rx, which] of CODE_WRITES) {
    rx.lastIndex = 0;
    for (let m; (m = rx.exec(code));) {
      if (which === 'receiver') { if (named(m[1])) return true; continue; }
      const args = callArgs(code, m.index + m[0].length);
      if (which === 'mode') {
        const writes = args.some((a) => { const s = /^(['"])(.*)\1$/.exec(a); return !!s && (/^[rwabxt+]+$/.test(s[2]) && /[wax+]/.test(s[2]) || /^\s*(>|\+<)/.test(s[2])); });
        if (writes && args.some(named)) return true;
        continue;
      }
      if (which.some((k) => args[k] != null && named(args[k]))) return true;
    }
  }
  return false;
}

/** One pipeline segment: the targets it writes, as [path, mode], and whether it writes through what the words cannot show. */
function segmentWrites(g, clause, tool, ctx) {
  const out = { targets: g.redirects.map((t) => [t, 'file']), unknown: false, code: [] };
  const { cmd, args } = commandOf(g.words);
  if (!cmd) return out;
  const pos = args.filter((a) => !a.startsWith('-') || a === '-');
  const writer = (c) => TREE_CMDS.has(c) || FILE_CMDS.has(c) || COPY_CMDS.has(c) || c === 'sed' || c === 'dd';
  if (cmd === 'xargs') {
    const inner = args.filter((a, i) => !a.startsWith('-') && !/^-[InPdLsaE]$/.test(args[i - 1] || ''));
    if (inner.length && writer(commandOf(inner).cmd)) out.unknown = true;
    return out;
  }
  if (cmd === 'find') {
    if (args.includes('-delete')) out.unknown = true;
    args.forEach((a, i) => { if (/^-(exec|execdir|ok)$/.test(a) && args[i + 1] && writer(commandOf(args.slice(i + 1)).cmd)) out.unknown = true; });
    return out;
  }
  if (TREE_CMDS.has(cmd) || FILE_CMDS.has(cmd)) {
    const mode = TREE_CMDS.has(cmd) ? 'tree' : 'file';
    for (const a of pos) out.targets.push([a, mode]);
    if (!pos.length && g.piped && cmd !== 'tee') out.unknown = true;   // a cmdlet fed by a pipe: its paths are not in the words
    return out;
  }
  if (COPY_CMDS.has(cmd)) {
    let dest = null;
    const srcs = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (/^(-t|-destination)$/i.test(a)) { dest = args[++i]; continue; }
      if (/^--target-directory=/.test(a)) { dest = a.split('=')[1]; continue; }
      if (!a.startsWith('-')) srcs.push(a);
    }
    if (dest == null) dest = srcs.pop();
    if (dest == null) { if (g.piped) out.unknown = true; return out; }
    out.targets.push([dest, 'file']);
    const intoDir = /[\\/]$/.test(dest) || classify(dest, 'tree', ctx) !== 'none';
    const recursive = args.some((a) => RECURSIVE.test(a));
    for (const s of srcs) {
      for (const e of expand(s, ctx.vars)) {
        const b = e.split(/[\\/]/).filter(Boolean).pop() || '';
        if (intoDir) { if (/[$`%]/.test(b) || !b) out.unknown = true; else out.targets.push([dest + '/' + b, 'file']); }
        if (recursive && b && !/[$`%]/.test(b)) out.targets.push([dest + '/' + b, 'tree']);
      }
    }
    return out;
  }
  if (cmd === 'sed') {
    if (!args.some((a) => /^-[a-zA-Z]*i/.test(a) || a.startsWith('--in-place'))) return out;
    const files = [];
    let script = false;
    for (let i = 0; i < args.length; i++) {
      if (/^(-e|-f|--expression|--file)$/.test(args[i])) { script = true; i++; continue; }
      if (!args[i].startsWith('-')) files.push(args[i]);
    }
    if (!script) files.shift();
    for (const f of files) out.targets.push([f, 'file']);
    return out;
  }
  if (cmd === 'dd') { for (const a of args) if (a.startsWith('of=')) out.targets.push([a.slice(3), 'file']); return out; }
  if (cmd === 'git') {
    let i = 0;
    while (i < args.length && args[i].startsWith('-')) i += /^(-C|-c|--git-dir|--work-tree|--namespace)$/.test(args[i]) ? 2 : 1;
    if (!GIT_PATH_VERBS.has(args[i])) return out;
    const rest = args.slice(i + 1);
    const dd = rest.indexOf('--');
    const paths = (dd >= 0 ? rest.slice(dd + 1) : rest).filter((a) => !a.startsWith('-'));
    for (const p of paths) out.targets.push([p, 'tree']);
    return out;
  }
  if (SHELL_CMDS.has(cmd)) {
    const k = args.findIndex((a) => /^(-c|-command)$/i.test(a));
    if (k >= 0 && args[k + 1] != null) out.code.push(['shell', args[k + 1], /^pw|^powershell/.test(cmd) ? 'PowerShell' : 'Bash']);
    else if (clause.body != null) out.code.push(['shell', clause.body, tool]);
    return out;
  }
  if (INTERP_CMD.test(cmd)) {
    const flags = /^(node|bun)$/.test(cmd) ? /^(-e|--eval|-p|--print|-pe)$/ : /^python|^py$/.test(cmd) ? /^-c$/ : /^-[a-zA-Z]*[eE]$/;
    const code = [];
    const rest = [];
    let i = cmd === 'deno' && args[0] === 'eval' ? 1 : 0;
    if (i === 1) { code.push(args[1] || ''); i = 2; }
    for (; i < args.length; i++) {
      if (flags.test(args[i]) && args[i + 1] != null) { code.push(args[++i]); continue; }
      if (!args[i].startsWith('-') || args[i] === '-') rest.push(args[i]);
    }
    if (!code.length && clause.body != null && (!rest.length || rest[0] === '-')) code.push(clause.body);
    for (const c of code) out.code.push(['code', c]);
    // code that writes a path it is handed (`process.argv[1]`, `sys.argv[1]`), handed a registered graph
    if (code.some((c) => codeWrites(c, ctx, true)) && rest.some((a) => classify(a, 'file', ctx) !== 'none')) out.unknown = true;
    if (/^(perl|ruby)$/.test(cmd) && args.some((a) => /^-[a-zA-Z]*i/.test(a))) for (const f of code.length ? rest : rest.slice(1)) out.targets.push([f, 'file']);
    return out;
  }
  return out;
}

/** Does the shell command write a registered graph? `paths` are the registry's paths. A clause writes one when, with its harmless
 *  redirects taken out, a target it writes is, or (rm, mv, del, a git path) holds, a registered graph; when it writes through what its
 *  words cannot show; or when an inline interpreter's write call names one. */
function writesGraph(cmd, tool, paths, depth = 3) {
  const lower = paths.map((p) => norm(p));
  const list = clauseList(cmd, tool);
  const ctx = { paths: lower, names: lower.map((p) => path.posix.basename(p)), vars: assignments(list, tool) };
  if (tool !== 'PowerShell') tempVars(cmd, ctx.vars);
  for (const c of list) {
    const s = c.text.replace(HARMLESS, ' ');
    if (/\[(System\.)?IO\.File\]::/i.test(s) && codeWrites(s, ctx)) return true;
    for (const g of segments(lex(s, tool))) {
      const w = segmentWrites(g, c, tool, ctx);
      if (w.unknown) return true;
      for (const [t, mode] of w.targets) if (classify(t, mode, ctx) !== 'none') return true;
      for (const [kind, text, sub] of w.code) {
        if (kind === 'code' && codeWrites(text, ctx)) return true;
        if (kind === 'shell' && depth > 0 && writesGraph(text, sub, paths, depth - 1)) return true;
      }
    }
  }
  return false;
}

/** The registered graphs a glob-like token in the command can match (`graph_*.json`, `loop/graph_[L]370.json`). A token like
 *  `graph_gates.rs:2[0-4]` matches none, so it names none. */
function globHits(lc, rows) {
  const toks = lc.split(/[\s'"`;|&<>()=]+/).filter((t) => /graph_/.test(t) && /[*?[]/.test(t));
  return rows.filter((r) => toks.some((t) => sameTail(t.replace(/\/+$/, ''), r.path)));
}

const dataDir = () => require('./here.js').dataDir();   // loaded here and not at the top: without that file this gate still decides, and refuses what it refuses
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
// THE PANES THAT REST. ~/.consonance.json's `reserve_panes` (a list of letters; none: no pane rests) names panes that get a piece only when the keeper
// asks for them. The graph's own schema refuses an unknown key, so his word stands in the piece's packet: a line `RESERVE: <date> "<his words>"`.
// Read at registration, the one door every graph goes through, however its file was written. What cannot be read is the app's to refuse.
const RESERVE_LINE = /^\s*(?:[-*]\s*)?(?:\*\*)?RESERVE:(?:\*\*)?\s*\d{4}-\d{2}-\d{2}\b.*["\u201c][^"\u201c\u201d]{3,}["\u201d]/m;
function restingPane(rel, { room, reserve } = {}) {
  const rest = new Set((Array.isArray(reserve) ? reserve : []).map((x) => String(x).trim().toUpperCase()).filter(Boolean));
  if (!room || !rest.size || typeof rel !== 'string') return null;
  const read = (p) => { try { return fs.readFileSync(path.resolve(room, p), 'utf8').replace(/^\uFEFF/, ''); } catch (_) { return null; } };
  let g; try { g = JSON.parse(read(rel)); } catch (_) { return null; }
  if (!g || !Array.isArray(g.nodes)) return null;
  return g.nodes.find((n) => n && rest.has(String(n.pane || '').trim().toUpperCase()) && !RESERVE_LINE.test(read(String(n.packet || '')) || '')) || null;
}
function decide(payload, registry, env, here = {}) {
  if (!payload || typeof payload !== 'object' || typeof payload.tool_name !== 'string') return { decision: 'pass', why: 'no tool' };
  const tool = payload.tool_name;
  const input = payload.tool_input && typeof payload.tool_input === 'object' ? payload.tool_input : {};
  let target = null;
  let hits = [];
  const rowsOr = () => { if (registry instanceof Error) throw registry; return registry; };
  if (tool === REGISTER) {
    const n = restingPane(input.path, here);
    return n ? { decision: 'deny', why: 'resting', pane: String(n.pane).trim(), node: String(n.id), target: input.path } : { decision: 'pass', why: 'no resting pane' };
  }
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
    if (!hits.length) hits = globHits(lc, reg.rows);
    if (!hits.length) return { decision: 'pass', why: 'names no registered graph' };
    target = cmd;
    if (!writesGraph(cmd, tool, reg.rows.map((r) => r.path))) return { decision: 'allow', why: 'a read of a registered graph', lap: hits[0].lap, target };
  } else {
    return { decision: 'pass', why: 'not a gated tool' };
  }
  if (!hits.length && [input.content, input.new_string, ...(Array.isArray(input.edits) ? input.edits.map((e) => e && e.new_string) : [])].some((t) => typeof t === 'string' && TESTS_GATE.test(t))) return { decision: 'deny', why: 'tests', target };
  if (!hits.length) return { decision: 'allow', why: 'a graph file that is not registered (the chair\'s draft)', target };
  if (isChair(payload, env)) return { decision: 'allow', why: 'the chair rewrites a registered graph (it registers it again)', lap: hits[0].lap, target };
  return { decision: 'deny', why: 'registered', lap: hits[0].lap, target };
}

function reasonOf(d) {
  if (d.why === 'tests') return 'This graph lists the `tests` gate, which runs a piece\'s tests at hand-on, and they run again at the landing. Take "tests" out of `gates` and `land_gates`, and leave each node\'s `tests` empty (COMMITTEE.md, "One run").';
  if (d.why === 'resting') return `This graph gives pane ${d.pane} a piece (${d.node}), and that pane rests: it gets work only when the keeper asks for it. Give the piece to one of the four builders; or, if he asked, put his word in that piece's packet on a line of its own: RESERVE: <YYYY-MM-DD> "<his words>". Then register again. Why: loop/ruling_o_and_p_rest_after_l412_2026-12-28.md.`;
  if (d.why === 'registered') {
    return `The graph for lap ${d.lap} is registered, so only the chair rewrites it (and registers it again); hand_on refuses a registered graph `
      + 'whose file has changed. If the graph is wrong for your node, say so in your hand-back, or raise your hand at the chair (mcp__consonance__raise_pull) if you cannot go on: it replans.';
  }
  return `The graph write gate refused this call: ${d.why}. Only the chair writes a registered graph; raise your hand at it (mcp__consonance__raise_pull) if it needs to change.`;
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
  let here = {}; try { const h = require('./here.js'); here = { room: h.room(), reserve: h.settings().reserve_panes }; } catch (_) { /* without it no pane rests */ }
  const d = decide(payload, registry, process.env, here);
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
