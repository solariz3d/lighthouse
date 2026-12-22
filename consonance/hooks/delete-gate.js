// delete-gate.js - G2, JUNCTIONS BEFORE A DELETE (D248; C's CLAUDE.md audit, exo_memory/handback/p-claudemd-C_2026-10-06.md "GATES"; the keeper delegated, the
// librarian ruled BUILD).
//
// A PreToolUse hook on Bash and PowerShell. When the command deletes a tree, `git worktree remove <path>`, `rm` with -r / -R / --recursive, or `Remove-Item` (or
// rm / ri / del / rd / rmdir, its PowerShell aliases) with -Recurse, it walks each target WITHOUT following links and DENIES the command when the target is, or
// contains, a reparse point: a junction or a symbolic link. The deny names each one and where it points.
//
// WHY: memory `worktree-remove-follows-junctions` (main). On 2026-09-28 a worktree removal followed a junction and emptied the shared t180 `reads/` it pointed at.
// "copy-only worktrees, no junctions" was a rule, and it still needed a written memory after the fact: a remember-to-check rule, the class the D210 census
// measured near 0. Removing the LINK alone is safe (rmdir <link>, Remove-Item <link> without -Recurse), so the reason says to do that first.
//
// The walk is capped (200,000 entries) and inside the hook's 8 s watchdog. A tree too big to finish is ALLOWED and logged as unfinished: the gate fails open on
// its own limits, as on any error of its own. Every decision with a target is logged to <data dir>/delete-gate.jsonl.
//
// Read as the command runs (the fix lap, from A's look, exo_memory/handback/p-gates-A_2026-10-06.md): a relative target is resolved against the `cd` /
// `Set-Location` earlier in the same command (F1); a wildcard in a target's last part checks only the entries it matches (F2); heredoc and here-string BODIES
// are text, not commands, and are skipped (F3).
//
// L363 part C (D714), A HOLD: each target is also asked of scratch.js's holdOf() (exo_memory/third_place/plan_sealed_scratch_2026-12-13.md). A
// target that is held (a LAP.json hold on it, on a folder above it, or on a folder anywhere inside it; a LAP.json that is not valid counts) is
// REFUSED, naming the reason and the LAP.json: on 2026-12-13 three folders a hand-back said to leave were thinned by a hand pass. The walk below a
// target shares the gate's limits (HOLD_MS, WALK_MAX); past them it is unfinished and allowed, as G2's own walk is. No scratch.js beside the hook:
// no hold check, recorded as `holdCheck: unavailable`.
//
// NOT CAUGHT, and said so: a delete inside a script or a `node -e` string; a variable the command itself sets (`d=x; rm -rf $d`: environment variables ARE
// expanded, $env:NAME, ${NAME}, $NAME); cmd's `rmdir /s`; other deleting tools (robocopy /MIR, rimraf, fs.rmSync in code). A wildcard in an EARLIER part of a
// target checks the deepest folder above it. A chain that removes a link and then the tree in ONE command is refused (it is checked before any part runs).
'use strict';

if (process.env.CONSONANCE_DREAM) process.exit(0);   // THE DREAM GATE (dream-gate.test.js): the gap-dream gets no hooks

const fs = require('fs');
const os = require('os');
const path = require('path');

const LEDGER = 'delete-gate.jsonl';
const WATCHDOG_MS = 8000, WALK_MS = 6000, WALK_MAX = 200000, HOLD_MS = 3000;
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);

function dataDir() {
  const env = (process.env.CONSONANCE_DATA || '').trim();
  if (env) return env;
  try { const d = String((JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '')) || {}).data_dir || '').trim(); if (d) return d; } catch (_) { /* no config */ }
  return path.join(os.homedir(), '.consonance');   // D454: the app's third step (main.rs default_data), so a new user's default Data folder has this gate's record
}
function record(dir, row) {
  if (!dir) return false;
  try { fs.mkdirSync(dir, { recursive: true }); const fd = fs.openSync(path.join(dir, LEDGER), 'a'); fs.writeSync(fd, JSON.stringify({ t: new Date().toISOString(), ...row }) + '\n'); fs.fsyncSync(fd); fs.closeSync(fd); return true; } catch (_) { return false; }
}

/** Shell-ish words of one segment: a word is a run of quoted and unquoted pieces with no space between them (`"a b"/*` is ONE word, `a b/*`), quotes stripped. */
function words(seg) { return (String(seg).match(/(?:"[^"]*"|'[^']*'|[^\s"'])+/g) || []).map((w) => w.replace(/"([^"]*)"|'([^']*)'/g, (_, a, b) => (a !== undefined ? a : b))); }
/** A path as written in the command, made one this process can open: environment variables, ~, and Git Bash's MSYS form (nativePath, expandEnv below). */
function toPath(p, own) { return nativePath(expandEnv(p, own).replace(/^~(?=$|[\\/])/, os.homedir())); }
/**
 * The command with heredoc and here-string BODIES taken out (A's F3: `cat > f.sh <<'EOF' … rm -rf … EOF` is a script being written, not a delete). Bash `<<WORD`,
 * `<<'WORD'`, `<<-WORD` (the body ends at a line that is the word, leading tabs allowed for <<-); PowerShell `@'` / `@"` at a line's end (the body ends at a line
 * starting '@ / "@, whose rest is a command again). The same function as push-gate.js.
 */
function stripHeredocs(command) {
  const lines = String(command || '').split('\n'), out = [];
  for (let i = 0; i < lines.length;) {
    const l = lines[i++]; out.push(l);
    for (const m of l.matchAll(/<<(-?)\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\2/g)) { while (i < lines.length && (m[1] ? lines[i].replace(/^\t+/, '') : lines[i]).replace(/\r$/, '') !== m[3]) i++; i++; }
    const ps = /@(['"])\s*$/.exec(l);
    if (ps) { while (i < lines.length && !lines[i].startsWith(ps[1] + '@')) i++; if (i < lines.length) out.push(lines[i++].slice(2)); }
  }
  return out.join('\n');
}
/**
 * The command's segments in order, each with the directory it runs in (A's F1: the Bash tool resets its cwd every call, so `cd <dir> && rm -rf build` is how a
 * seat deletes, and `build` is the cd's, not the session's). A `cd` / `pushd` / `Set-Location` / `sl` / `chdir` moves the segments after it. Split on && || ; |
 * and newlines, INSIDE quotes too: a quoted string may be a `bash -c` / `pwsh -c` script, and Bash, PowerShell and a `#` comment pair quotes differently, so
 * the gate does not read quotes (a split that read them let through deletes this one refused; a grep whose pattern spells a delete is refused).
 *
 * Then the command is read a SECOND time, for the deletes the first reading cannot see as commands: one that opens a quoted string (`pwsh -c 'Remove-Item
 * -Recurse x'`), sits inside $( ) / `…` / { }, or follows a lone & (Bash's background, PowerShell's call). In the second reading a command may START after
 * any quote, backtick, bracket, brace or &, as well as where a segment starts. More segments, never fewer: the first reading is the split as it always was.
 * Each reading starts from the session's cwd and follows its own cds.
 *
 * The second reading finds where a command starts. It does NOT cut the command's words there: each word is read WHOLE from the text as written (wholeWords).
 * A part of a path names the folder ABOVE the one meant. When this reading cut words at every quote and brace and kept the part before the cut,
 * `rm -rf ~/"a b"` was refused as a delete of the home folder, for the junctions every Windows profile holds, with a reason telling the seat to remove them;
 * and `cd "<dir>"` read as a bare cd, which is home. So the rule for a reading added here: it may add a command the first reading missed, never a target or
 * a folder that no whole word of the command names.
 *
 * A cd the second reading finds inside ( ), $( ), backticks or a quoted string moves the commands after it in there, and no further: a subshell, or the
 * process a -c string runs in, gives the folder back when it ends, and `(cd sub && npm run build) && rm -rf node_modules` deletes in the session's folder.
 * So the reading keeps a frame for each of those it is inside, and leaves the innermost one, back to the folder it was entered with, at its own closing
 * character. Inside single quotes nothing else opens or closes; inside double quotes only $( and a backtick do, and a quote after a backslash or a
 * backtick is an escaped one; inside $( ) the quotes pair afresh, as the shells have it. A cd inside { } stays in force after the brace, as it does in both
 * shells. A cd the FIRST reading follows too (one at a segment's start) is never undone here, so the two readings agree on every cd the gate always
 * followed; but when the closing character of the frame it is in ends that cd (`grep -E "cd|pushd" f`, `(make; cd sub)`), it goes with the frame. Frames place hidden
 * commands and decide nothing else: every start is still read, and a frame read wrongly (an apostrophe in a comment) leaves a hidden cd in force for
 * longer, as it was before there were frames.
 *
 * A quoted string after ssh, docker, podman or kubectl runs on another machine or in a container, where this machine's folders are not: the second reading
 * reads nothing inside it. A line ending in a backslash goes on in the next line: the second reading joins the two before it splits.
 *
 * The second reading stops adding past READ_MAX characters read: a line built so that thousands of starts each read far would otherwise hold the hook for
 * many seconds, and the watchdog cannot stop a loop that never yields. What both readings found up to there stands: the gate fails open on its own limits.
 */
const SEP = /&&|\|\||[;|\n]/, STARTS = /[`(){}&'"]/g, READ_MAX = 2000000;
const CD = ['cd', 'pushd', 'set-location', 'sl', 'chdir'], REMOTE = ['ssh', 'docker', 'podman', 'kubectl'];
/** At a start of the second reading: is the first word there, as written, one this gate acts on? Only then is the command read (a line of 100,000 characters holds thousands of starts). */
const LEAD = /\s*["']?(?:cd|pushd|set-location|sl|chdir|git|rm|\/bin\/rm|\/usr\/bin\/rm|remove-item|ri|del|erase|rd|rmdir)["']?(?=\s|$)/iy;
/**
 * The variables a command sets itself: `name=` (the shell's, by its exact name) and `$name =` (PowerShell's, in any case). Such a name is the command's own,
 * whatever the environment holds under it: `tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT` does not delete the machine's TEMP folder, though Windows has a
 * TMP and matches names without case.
 */
function assigned(text) {
  return { sh: new Set([...text.matchAll(/(?:^|[\s;&|(){}'"`])([A-Za-z_][A-Za-z0-9_]*)=/g)].map((m) => m[1])),
    ps: new Set([...text.matchAll(/\$([A-Za-z_][A-Za-z0-9_]*)\s*=(?!=)/g)].map((m) => m[1].toLowerCase())) };
}
/**
 * One command's words in the second reading, read whole from `from` in a segment: { words, end }. `end` is where the reading stopped. The character before
 * `from` is what opened this command (a quote, a backtick, a bracket), when anything did. `top` is the closing character of the innermost frame the command is in
 * (segments, below): '"' inside a double-quoted string, "'", '`', ')', or '' outside all of them.
 *   - A quote with a partner later in the segment is read with it, as one piece of the word it is in: `~/"a b"` is `~/a b`, as the first reading has it.
 *   - A quote that closes the string the command is in, or has no partner in the segment, closes the command: `bash -c 'rm -rf wt'` ends at wt. When text
 *     follows that quote with no space (`'rm -rf ~/'"$X"`: the shell joins the two), the word goes on to the next space and the command ends there.
 *   - Inside a double-quoted string, `\"` (or PowerShell's backtick and quote) is an escaped quote: it is read with the next one of its kind when there is
 *     one (`bash -c "rm -rf \"a b\""` is `a b`), else as any other quote (`pwsh -c "Remove-Item -Recurse C:\x\"` ends at C:\x\).
 *   - `${NAME}` is a variable, read as part of its word. Any other ( or {, or a backtick with a partner, opens what this reader cannot follow ($( ), a brace
 *     list, a script block): the word it is in is kept as written up to the next space, which names no folder that is there, and the command ends. The
 *     text inside is a command start of its own.
 *   - ) } & and the backtick that closes the command's own substitution close the command. After a backslash they are part of the word (`R\&D`), and
 *     so is a lone backtick with text right after it (PowerShell's escape, as in a folder named `$id): a word is never cut there and left naming the
 *     folder above.
 *   - A word that begins with a backslash and no name after it (`\`, `\.`, `\*`, `\$x`) is an escaped character, in a search pattern or a script's text,
 *     and not a path from the drive's root: it is not kept.
 */
function wholeWords(seg, from, top) {
  const w = []; let own = from > 0 ? seg[from - 1] : '', cur = null, tail = false, i = from;
  const keep = () => { if (cur !== null && !/^\\(?![A-Za-z0-9\\])/.test(cur)) w.push(cur); cur = null; };
  for (; i < seg.length; i++) {
    const c = seg[i], next = seg[i + 1];
    if (/\s/.test(c)) { if (tail) break; keep(); continue; }
    if (c === '\\' && next !== undefined && '`(){}&'.includes(next)) { cur = (cur || '') + c + next; i++; continue; }
    if (top === '"' && next === '"' && (c === '\\' || (c === '`' && c !== own))) {
      const k = seg.indexOf(c + next, i + 2);
      if (k >= 0) { cur = (cur || '') + seg.slice(i + 2, k); i = k + 1; continue; }
    }
    if (c === '"' || c === "'") {
      const j = c === own || c === top ? -1 : seg.indexOf(c, i + 1);
      if (j >= 0) { cur = (cur || '') + seg.slice(i + 1, j); i = j; continue; }
      if (next === undefined || /[\s<>]/.test(next)) break;
      own = top = ''; tail = true; continue;
    }
    if (c === '{' && seg[i - 1] === '$') {
      let e = i + 1; while (e < seg.length && seg[e] !== '}' && !/\s/.test(seg[e])) e++;
      if (seg[e] === '}') { cur = (cur || '') + seg.slice(i, e + 1); i = e; continue; }
    }
    if (c === '`' && (c === own || c === top)) break;
    if (c === '`' && next !== undefined && !/\s/.test(next) && seg.indexOf('`', i + 1) < 0) { cur = (cur || '') + c; continue; }
    if (c === '(' || c === '{' || (c === '`' && seg.indexOf('`', i + 1) >= 0)) {
      let e = i; while (e < seg.length && !/\s/.test(seg[e])) e++;
      cur = (cur || '') + seg.slice(i, e); i = e; break;
    }
    if (c === ')' || c === '}' || c === '&' || c === '`') break;
    cur = (cur || '') + c;
  }
  keep();
  return { words: w, end: i };
}
/** The folder a cd's words name, as written: the value of -Path, else the first word that is no flag. null: a bare cd. `-` counts as a word only where asked. */
function cdArg(w, dash) {
  for (let i = 1; i < w.length; i++) { if (/^-(?:path|literalpath|lp)$/i.test(w[i])) return w[i + 1]; if (!w[i].startsWith('-') || (dash && w[i] === '-')) return w[i]; }
  return null;
}
function segments(command, cwd, own) {
  const out = [], text = stripHeredocs(command), start = path.resolve(cwd || process.cwd());
  own = own || assigned(text);
  let dir = start;
  for (const seg of text.split(SEP)) {
    const w = words(seg.trim()); if (!w.length) continue;
    if (!CD.includes(w[0].toLowerCase())) { out.push({ words: w, dir }); continue; }
    const arg = cdArg(w, false);   // `cd -` reads as a bare cd here, which is home: as this reading always had it
    if (arg === null) dir = os.homedir(); else if (arg !== '-') dir = path.resolve(dir, toPath(arg, own));
  }
  if (text.search(STARTS) < 0 && !/\\\r?\n/.test(text)) return out;
  const at = { dir: start, prev: null }, frames = [], joined = text.replace(/\\\r?\n/g, ' '); let read = 0, remote = 0, ticks = joined.split('`').length - 1;
  for (const seg of joined.split(SEP)) {
    const lead = (words(seg.trim())[0] || '').toLowerCase().replace(/\.exe$/, '');
    for (const from of [0, ...[...seg.matchAll(STARTS)].map((m) => m.index + 1)]) {
      const ch = from ? seg[from - 1] : '', before = from > 1 ? seg[from - 2] : '';
      let top = frames.length ? frames[frames.length - 1].close : '';
      const escaped = top !== "'" && (before === '\\' || (before === '`' && (ch === '"' || ch === "'")));
      const opens = top === "'" ? false : top === '"' ? (ch === '(' && before === '$') || ch === '`' : ch === '(' || ch === '"' || ch === "'" || ch === '`';
      if (ch === '`') ticks--;   // a backtick opens a substitution only when another one follows somewhere in the command
      if (ch && ch === top && !escaped) { const f = frames.pop(); remote -= f.remote; at.dir = f.dir; at.prev = f.prev; }
      else if (opens && !escaped && (ch !== '`' || ticks > 0)) {
        const f = { close: ch === '(' ? ')' : ch, dir: at.dir, prev: at.prev, remote: ch !== '(' && ch !== '`' && REMOTE.includes(lead) ? 1 : 0 };
        frames.push(f); remote += f.remote;
      }
      top = frames.length ? frames[frames.length - 1].close : '';
      LEAD.lastIndex = from; if (remote || !LEAD.test(seg)) continue;
      if (read > READ_MAX) return out;
      const { words: w, end } = wholeWords(seg, from, top); read += end - from;
      if (!w.length) continue;
      if (!CD.includes(w[0].toLowerCase())) { out.push({ words: w, dir: at.dir }); continue; }
      const arg = cdArg(w, true), to = arg === '-' ? at.prev || at.dir : arg === null ? os.homedir() : path.resolve(at.dir, toPath(arg, own));
      at.prev = at.dir; at.dir = to;
      if (!from && CD.includes(lead) && !(top && seg[end] === top)) for (const f of frames) { f.dir = at.dir; f.prev = at.prev; }
    }
  }
  return out;
}
/**
 * The trees a command deletes recursively: [{ how, target, base }]. `base` is the directory a relative target is read from: the segment's cd, then `git -C`.
 * A target both readings of segments() find is listed once.
 */
function deleteTargets(command, cwd, own) {
  const out = [];
  own = own || assigned(stripHeredocs(command));
  for (const s of segments(command, cwd, own)) {
    const w = s.words, lead = w[0].toLowerCase();
    // git [-C dir] worktree remove [-f|--force] <path>
    if (lead === 'git') {
      let i = 1, base = s.dir;
      while (i < w.length && w[i].startsWith('-')) { if (w[i] === '-C' && w[i + 1]) { base = path.resolve(s.dir, toPath(w[i + 1], own)); i += 2; } else i++; }
      if (w[i] === 'worktree' && w[i + 1] === 'remove') for (const a of w.slice(i + 2)) if (!a.startsWith('-')) out.push({ how: 'git worktree remove', target: a, base });
      continue;
    }
    // POSIX rm with a recursive flag (rm -r, -R, -rf, -fr, --recursive)
    if (lead === 'rm' || lead === '/bin/rm' || lead === '/usr/bin/rm') {
      const flags = w.slice(1).filter((a) => a.startsWith('-'));
      const posixRecursive = flags.some((f) => f === '--recursive' || (/^-[a-zA-Z]+$/.test(f) && /[rR]/.test(f)));
      const psRecursive = flags.some((f) => /^-rec(?:u(?:r(?:s(?:e)?)?)?)?$/i.test(f));   // PowerShell's rm is Remove-Item
      if (posixRecursive || psRecursive) for (const a of w.slice(1)) if (!a.startsWith('-')) out.push({ how: psRecursive ? 'Remove-Item -Recurse' : 'rm -r', target: a, base: s.dir });
      continue;
    }
    // PowerShell Remove-Item and its aliases, with -Recurse (any unique prefix: -r is ambiguous in PowerShell, so it is not counted; -rec and longer are)
    if (['remove-item', 'ri', 'del', 'erase', 'rd', 'rmdir'].includes(lead)) {
      const recursive = w.slice(1).some((a) => /^-rec(?:u(?:r(?:s(?:e)?)?)?)?$/i.test(a));
      if (!recursive) continue;
      for (let i = 1; i < w.length; i++) {
        const a = w[i];
        if (/^-(?:path|literalpath|lp)$/i.test(a) && w[i + 1]) { for (const p of w[i + 1].split(',')) if (p.trim()) out.push({ how: 'Remove-Item -Recurse', target: p.trim(), base: s.dir }); i++; continue; }
        if (a.startsWith('-')) { if (/^-(?:filter|include|exclude)$/i.test(a)) i++; continue; }
        for (const p of a.split(',')) if (p.trim()) out.push({ how: 'Remove-Item -Recurse', target: p.trim(), base: s.dir });
      }
    }
  }
  const seen = new Set();
  return out.filter((t) => { const k = `${t.how}\0${t.target}\0${t.base}`; if (seen.has(k)) return false; seen.add(k); return true; });
}
/**
 * The paths a target names (A's F2: `rm -rf logs/*.log` was refused for an unrelated junction elsewhere in logs/). A wildcard in the LAST part is matched against
 * that folder's entries, dot-entries included (PowerShell's * matches them), and only the matches are checked. A wildcard in an earlier part checks the deepest
 * folder above it, as before: rare, and the safe direction.
 */
function expandTarget(t, base, own) {
  const p = path.resolve(base || process.cwd(), toPath(t, own));
  const wild = (s) => /[*?]/.test(s.replace(/\$\{[^}]*\}/g, ''));   // the ? in ${NAME:?} is the shell's guard against an unset name, not a wildcard
  if (!wild(p)) return [p];
  const dir = path.dirname(p), leaf = path.basename(p);
  if (wild(dir)) { let d = dir; while (wild(d)) d = path.dirname(d); return [d]; }
  const re = new RegExp('^' + leaf.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
  let names; try { names = fs.readdirSync(dir); } catch (_) { return []; }
  return names.filter((n) => re.test(n)).map((n) => path.join(dir, n));
}
const isLink = (st) => st.isSymbolicLink();   // node reports a Windows JUNCTION as a symbolic link from lstat, as it does a symlink
const linkTarget = (p) => { try { return fs.readlinkSync(p); } catch (_) { return '?'; } };
/** Walk `root` without following links: the reparse points in it (the root itself included), or { unfinished } past the cap or the time. */
function reparsePoints(root, t0 = Date.now()) {
  const found = []; let seen = 0;
  let st; try { st = fs.lstatSync(root); } catch (_) { return { found, missing: true }; }
  if (isLink(st)) return { found: [{ path: root, to: linkTarget(root) }] };
  if (!st.isDirectory()) return { found };
  const stack = [root];
  while (stack.length) {
    if (++seen > WALK_MAX || Date.now() - t0 > WALK_MS) return { found, unfinished: true };
    const d = stack.pop(); let ents;
    try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { continue; }
    for (const e of ents) {
      const p = path.join(d, e.name);
      if (e.isSymbolicLink()) { found.push({ path: p, to: linkTarget(p) }); continue; }
      if (e.isDirectory()) stack.push(p);
    }
  }
  return { found };
}
/**
 * Where to look for Git's cygpath: on PATH first, then under THIS machine's Program Files folders, read from the variables Windows sets (D273 devreds: this was
 * two literal `C:/Program Files...` paths, which portable-paths.js flags because a Program Files on another drive would never be found). Same candidates, in the
 * same order, on a machine whose Program Files is on C:; no variable set means PATH only, never an invented drive.
 */
function cygpathCandidates(env = process.env) {
  const dirs = [env.ProgramFiles, env['ProgramFiles(x86)'], env.ProgramW6432].filter(Boolean);
  return ['cygpath', ...[...new Set(dirs)].map((d) => path.win32.join(d, 'Git', 'usr', 'bin', 'cygpath.exe'))];
}
/**
 * A path as the Bash tool writes it, made one a native Windows process can open (the live check of push-gate.js on 2026-10-06 found `/tmp/x` read as C:\tmp\x
 * and the gate failing open; this gate resolves the same way): /c/Users/... is C:/Users/...; any other absolute MSYS path goes through Git's own cygpath -w.
 * Elsewhere, and on any failure, as written.
 */
function nativePath(p) {
  if (process.platform !== 'win32' || typeof p !== 'string' || !p.startsWith('/')) return p;
  const drive = /^\/([a-zA-Z])(\/.*)?$/.exec(p); if (drive) return `${drive[1].toUpperCase()}:${drive[2] || '/'}`;
  for (const exe of cygpathCandidates()) {
    try { const r = require('child_process').spawnSync(exe, ['-w', p], { encoding: 'utf8', timeout: 2000, windowsHide: true }); if (r.status === 0 && r.stdout.trim()) return r.stdout.trim(); } catch (_) { /* try the next */ }
  }
  return p;
}
/**
 * Environment variables in a target, expanded from the hook's own environment (the same user's): PowerShell's $env:NAME and the shell's ${NAME} and $NAME.
 * Found live on 2026-10-06: `Remove-Item -Recurse "$env:TEMP\x"` was read as a literal path that did not exist, and allowed unchecked. A variable the command
 * itself sets (`d=...; rm -rf $d`) is not in the environment and stays as written (NOT CAUGHT, in the header), also when the environment holds a variable
 * of that name: `own` is what assigned() found in the command. $env:NAME is always the environment's.
 */
const expandEnv = (p, own) => String(p).replace(/\$env:([A-Za-z_][A-Za-z0-9_]*)|\$\{([A-Za-z_][A-Za-z0-9_]*)\}|\$([A-Za-z_][A-Za-z0-9_]*)/gi, (m, a, b, c) => { const k = a || b || c; if (!a && own && (own.sh.has(k) || own.ps.has(k.toLowerCase()))) return m; const v = process.env[k] !== undefined ? process.env[k] : process.env[Object.keys(process.env).find((x) => x.toLowerCase() === k.toLowerCase())]; return v !== undefined ? v : m; });

/** L363 C: scratch.js's holdOf, or null when it is not beside this hook (then no hold is checked, and that is recorded). */
function holdCheckFn() { try { return require('../tools/scratch.js').holdOf; } catch (_) { return null; } }
/** opts.holdCap: the hold walk's entry limit (default WALK_MAX); a test passes a small one to reach the limit. */
function decide(command, cwd, opts = {}) {
  const own = assigned(stripHeredocs(command)), targets = deleteTargets(command, cwd, own);
  if (!targets.length) return { decision: 'not-a-delete' };
  const t0 = Date.now(), hits = [], checked = [], holds = [], holdOf = holdCheckFn();
  for (const t of targets) {
    let stop = false;
    for (const abs of expandTarget(t.target, t.base, own)) {
      const h = holdOf ? holdOf(abs, { cap: opts.holdCap || WALK_MAX, deadline: t0 + HOLD_MS, openOnLimit: true }) : null;
      if (h && !h.unfinished) holds.push({ how: t.how, target: abs, why: h.why, lap: h.lap, where: h.where });
      const r = reparsePoints(abs, t0);
      checked.push({ how: t.how, target: abs, missing: !!r.missing, unfinished: !!r.unfinished, links: r.found.length, held: !!(h && !h.unfinished), ...(h && h.unfinished ? { holdUnfinished: h.why } : {}), ...(holdOf ? {} : { holdCheck: 'unavailable' }) });
      for (const f of r.found) hits.push({ how: t.how, target: abs, link: f.path, to: f.to });
      if (r.unfinished) { stop = true; break; }   // out of walk budget: what was found so far still counts
    }
    if (stop) break;
  }
  if (hits.length || holds.length) return { decision: 'deny', checked, hits, holds };   // a junction or a hold found is refused, whatever a later target's walk could not finish
  return { decision: checked.some((c) => c.unfinished || c.holdUnfinished) ? 'allow-unfinished' : 'allow', checked };
}
const reasonOf = (hits) => `delete refused (G2, junctions before a delete): the tree being removed holds ${hits.length} junction(s) or symlink(s). A recursive delete or \`git worktree remove\` can follow one and empty what it points to (memory worktree-remove-follows-junctions: the shared t180 reads/ was wiped this way on 2026-09-28):\n`
  + hits.slice(0, 12).map((h) => `  ${h.link}  ->  ${h.to}`).join('\n') + (hits.length > 12 ? `\n  … and ${hits.length - 12} more` : '')
  + `\nRemove each LINK first, in its OWN command and without recursing (cmd /c rmdir "<link>", or Remove-Item "<link>" with no -Recurse; the target stays untouched), then delete the tree in the next command. (A chain like \`rmdir link && rm -rf tree\` is checked before any of it runs, while the link is still there, so it is refused too.)`;

const holdReasonOf = (holds) => `delete refused (L363, a hold): ${holds.length === 1 ? 'the folder being removed is' : holds.length + ' targets are'} HELD, and a held folder is kept by every tool:\n`
  + holds.slice(0, 12).map((h) => `  ${h.target}  (${h.where === 'here' ? 'held itself' : h.where === 'above' ? 'inside a held folder' : 'holds a held folder'}): ${h.why}${h.lap ? `  [${h.lap}]` : ''}`).join('\n')
  + `\nA hold is released only by the seat that placed it, by editing that LAP.json's hold list and saying so in a hand-back. Leave the folder.`;

function emitDeny(reason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }), () => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}
function main() {
  setTimeout(() => process.exit(0), WATCHDOG_MS).unref();   // fail OPEN on a hang
  let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return process.exit(0); }
  if (!payload || !SHELL_TOOLS.has(payload.tool_name)) return process.exit(0);
  const command = payload.tool_input && payload.tool_input.command;
  if (typeof command !== 'string' || !/\b(?:rm|worktree|remove-item|ri|del|erase|rd|rmdir)\b/i.test(command)) return process.exit(0);
  const dir = dataDir(), seat = (process.env.CONSONANCE_PANE || '').trim() || null;
  let d; try { d = decide(command, payload.cwd || process.cwd()); } catch (e) { record(dir, { seat, decision: 'error', error: String(e && e.message || e).slice(0, 120) }); return process.exit(0); }
  if (d.decision === 'not-a-delete') return process.exit(0);
  record(dir, { seat, session: payload.session_id || null, cwd: payload.cwd || null, decision: d.decision, checked: d.checked.slice(0, 20), ...(d.hits && d.hits.length ? { hits: d.hits.slice(0, 50) } : {}), ...(d.holds && d.holds.length ? { holds: d.holds.slice(0, 50) } : {}) });
  if (d.decision !== 'deny') return process.exit(0);
  return emitDeny([d.holds && d.holds.length ? holdReasonOf(d.holds) : null, d.hits && d.hits.length ? reasonOf(d.hits) : null].filter(Boolean).join('\n\n'));
}

if (require.main === module) { try { main(); } catch (_) { process.exit(0); } }   // fail OPEN, without exception

module.exports = { LEDGER, WALK_MAX, HOLD_MS, holdReasonOf, words, stripHeredocs, segments, deleteTargets, expandTarget, reparsePoints, decide, reasonOf, nativePath, cygpathCandidates, expandEnv };
