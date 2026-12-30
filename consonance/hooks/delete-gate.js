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
// FAILS CLOSED FOR A DELETE. The walk is capped (200,000 entries, 6 s). A tree too big to finish, an error of the gate's own, and holds that cannot be asked
// REFUSE the delete and say why: a delete cannot be taken back, and over its first 1,315 deletes the gate met one such tree (the whole temp folder) and no
// error, so refusing costs almost nothing. What is not a delete, or names nothing that is there, passes. Every decision with a target is logged to
// <data dir>/delete-gate.jsonl. When this script does not run at all (it cannot start, or takes over 20 s), the guard in its registered command stops
// the delete, and only a delete (dev/shell/install.ps1, $gateGuard; gate-front.test.js).
//
// Read as the command runs (the fix lap, from A's look, exo_memory/handback/p-gates-A_2026-10-06.md): a relative target is resolved against the `cd` /
// `Set-Location` earlier in the same command (F1); a wildcard in a target's last part checks only the entries it matches (F2); heredoc and here-string BODIES
// are text, not commands, and are skipped (F3).
//
// L363 part C (D714), A HOLD: each target is also asked of scratch.js's holdOf() (exo_memory/third_place/plan_sealed_scratch_2026-12-13.md). A
// target that is held (a LAP.json hold on it, on a folder above it, or on a folder anywhere inside it; a LAP.json that is not valid counts) is
// REFUSED, naming the reason and the LAP.json: on 2026-12-13 three folders a hand-back said to leave were thinned by a hand pass. The walk below a
// target shares the gate's limits (HOLD_MS, WALK_MAX); past them it is unfinished and refused, as G2's own walk is. No scratch.js beside the hook:
// no hold can be asked about, so a delete of something that is there is refused.
//
// A BOX NOBODY IS THERE TO PRESS (D986): Claude Code itself stops at some `rm` and `rmdir` commands and asks a person, and a seat stands until somebody presses.
// In a room seat (CONSONANCE_PANE is set) such a command is refused first, naming the target and the rewrite. box-shapes.js knows the shapes; it reads
// nested commands too, unlike this file. It approves nothing: what it misses still brings the box. A session outside the room is untouched, and so is
// PowerShell, whose check denies by itself. No box-shapes.js beside the hook, or an error in it: the command goes on to the box, as before.
//
// NOT CAUGHT, and said so: a delete inside a script or a `node -e` string; a variable the command itself sets (`d=x; rm -rf $d`: environment variables ARE
// expanded, $env:NAME, ${NAME}, $NAME); cmd's `rmdir /s`; other deleting tools (robocopy /MIR, rimraf, fs.rmSync in code). A wildcard in an EARLIER part of a
// target checks the deepest folder above it. A chain that removes a link and then the tree in ONE command is refused (it is checked before any part runs).
//
// NOT CAUGHT, A NAMED GAP: a delete NESTED in the command. The reading is flat: a segment counts only when its FIRST word is the delete. So `(rm -rf x)`,
// `{ rm -rf x; }`, `$(rm -rf x)`, a Bash backtick, `bash -c "rm -rf x"`, `pwsh -Command "..."`, PowerShell's `if (Test-Path x) { Remove-Item -Recurse x }`,
// and a delete after `then`, `do`, `env`, `time`, `xargs` or a lone `&` are not seen. Two attempts to read them were dropped: each needed its own reading of
// quotes, escapes, comments and cd for two shells, and each refused harmless commands this reading allows. Write a delete as its own command.
'use strict';

if (process.env.CONSONANCE_DREAM) process.exit(0);   // THE DREAM GATE (dream-gate.test.js): the gap-dream gets no hooks

const fs = require('fs');
const os = require('os');
const path = require('path');

const LEDGER = 'delete-gate.jsonl';
const WALK_MS = 6000, WALK_MAX = 200000, HOLD_MS = 3000;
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
function toPath(p) { return nativePath(expandEnv(p).replace(/^~(?=$|[\\/])/, os.homedir())); }
/**
 * Does this line go on in the next one? Bash: an odd number of backslashes at its very end; PowerShell: of backticks, a CR after them or not. Not when a comment
 * stands in it, which ends with its line. Each shell by its own sign only: `cd C:\x\` ends a PowerShell line, and a Bash one may end with a closing backtick.
 */
function continues(line, tool) {
  const end = (tool === 'PowerShell' ? /(`+)\r?$/ : /(\\+)$/).exec(line);
  return !!end && end[1].length % 2 === 1 && !/(?:^|\s)#/.test(line.replace(/"[^"]*"|'[^']*'/g, '_'));
}
/**
 * The command with heredoc and here-string BODIES taken out (A's F3: `cat > f.sh <<'EOF' … rm -rf … EOF` is a script being written, not a delete). Bash `<<WORD`,
 * `<<'WORD'`, `<<-WORD` (the body ends at a line that is the word, leading tabs allowed for <<-); PowerShell `@'` / `@"` at a line's end (the body ends at a line
 * starting '@ / "@, whose rest is a command again). The same function as push-gate.js.
 * Lines end at LF, CR LF or a lone CR (PowerShell runs what follows one), and a continued line is joined to the next.
 */
function stripHeredocs(command, tool) {
  const lines = String(command || '').split(/\r(?!\n)|\n/), out = [];
  for (let i = 0; i < lines.length;) {
    let l = lines[i++]; while (i < lines.length && continues(l, tool)) l = l.replace(/.\r?$/, tool === 'PowerShell' ? ' ' : '') + lines[i++];
    out.push(l);
    for (const m of l.matchAll(/<<(-?)\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\2/g)) { while (i < lines.length && (m[1] ? lines[i].replace(/^\t+/, '') : lines[i]).replace(/\r$/, '') !== m[3]) i++; i++; }
    const ps = /@(['"])\s*$/.exec(l);
    if (ps) { while (i < lines.length && !lines[i].startsWith(ps[1] + '@')) i++; if (i < lines.length) out.push(lines[i++].slice(2)); }
  }
  return out.join('\n');
}
/**
 * The command's segments in order, each with the directory it runs in (A's F1: the Bash tool resets its cwd every call, so `cd <dir> && rm -rf build` is how a
 * seat deletes, and `build` is the cd's, not the session's). A `cd` / `pushd` / `Set-Location` / `sl` / `chdir` moves the segments after it. Split on && || ; |
 * and newlines, inside quotes too: unlike push-gate.js, which leaves a quoted one alone. Here that can only show the gate more deletes, never fewer.
 */
function segments(command, cwd, tool) {
  const out = []; let dir = path.resolve(cwd || process.cwd());
  for (const seg of stripHeredocs(command, tool).split(/&&|\|\||[;|\n]/)) {
    const w = words(seg.trim()); if (!w.length) continue;
    const lead = w[0].toLowerCase();
    if (['cd', 'pushd', 'set-location', 'sl', 'chdir'].includes(lead)) {
      let arg = null;
      for (let i = 1; i < w.length; i++) { if (/^-(?:path|literalpath|lp)$/i.test(w[i])) { arg = w[i + 1]; break; } if (!w[i].startsWith('-')) { arg = w[i]; break; } }
      if (arg === null) dir = os.homedir(); else if (arg !== '-') dir = path.resolve(dir, toPath(arg));
      continue;
    }
    out.push({ words: w, dir });
  }
  return out;
}
const TWO_WORD = /^--(?:git-dir|work-tree|namespace|super-prefix|config-env|attr-source)$/;   // options of git itself whose value is the next word, as in push-gate.js
/** The trees a command deletes recursively: [{ how, target, base }]. `base` is the directory a relative target is read from: the segment's cd, then `git -C`. */
function deleteTargets(command, cwd, tool) {
  const out = [];
  for (const s of segments(command, cwd, tool)) {
    const w = s.words, lead = w[0].toLowerCase();
    // git [-C dir] worktree remove [-f|--force] <path>
    if (lead === 'git') {
      let i = 1, base = s.dir;
      while (i < w.length && w[i].startsWith('-')) { if (w[i] === '-C' && w[i + 1]) { base = path.resolve(base, toPath(w[i + 1])); i += 2; } else if ((w[i] === '-c' || TWO_WORD.test(w[i])) && w[i + 1]) i += 2; else i++; }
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
    // PowerShell Remove-Item and its aliases, with -Recurse or any prefix of it: PowerShell resolves -r and -re to -Recurse too (no other parameter of
    // Remove-Item starts with r), so `Remove-Item -r x` is a recursive delete.
    if (['remove-item', 'ri', 'del', 'erase', 'rd', 'rmdir'].includes(lead)) {
      const recursive = w.slice(1).some((a) => /^-r(?:e(?:c(?:u(?:r(?:s(?:e)?)?)?)?)?)?$/i.test(a));
      if (!recursive) continue;
      for (let i = 1; i < w.length; i++) {
        const a = w[i];
        // `-Path a, b` reaches here as the word `a,`: its empty last part is no target (it used to be read as the folder the command runs in)
        if (/^-(?:path|literalpath|lp)$/i.test(a) && w[i + 1]) { for (const p of w[i + 1].split(',')) if (p.trim()) out.push({ how: 'Remove-Item -Recurse', target: p.trim(), base: s.dir }); i++; continue; }
        if (a.startsWith('-')) { if (/^-(?:filter|include|exclude)$/i.test(a)) i++; continue; }
        for (const p of a.split(',')) if (p.trim()) out.push({ how: 'Remove-Item -Recurse', target: p.trim(), base: s.dir });
      }
    }
  }
  return out;
}
/**
 * The paths a target names (A's F2: `rm -rf logs/*.log` was refused for an unrelated junction elsewhere in logs/). A wildcard in the LAST part is matched against
 * that folder's entries, dot-entries included (PowerShell's * matches them), and only the matches are checked. A wildcard in an earlier part checks the deepest
 * folder above it, as before: rare, and the safe direction.
 */
function expandTarget(t, base) {
  const p = path.resolve(base || process.cwd(), toPath(t));
  if (!/[*?]/.test(p)) return [p];
  const dir = path.dirname(p), leaf = path.basename(p);
  if (/[*?]/.test(dir)) { let d = dir; while (/[*?]/.test(d)) d = path.dirname(d); return [d]; }
  // A pattern that is no valid class used to throw, and the throw let the WHOLE command through: every other target went unchecked. Now a bracket
  // that is never closed is read as itself (Bash matches `x[1` with `x[*`), and any other pattern that cannot be built (`[z-a]*`) matches nothing.
  // This is not Bash's reading of every bad class (`[[z-a]*`, `x[]*`, `[z-a]x[*` differ); it is enough to keep the other targets checked.
  const pattern = (esc) => new RegExp('^' + leaf.replace(esc, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
  let re; try { re = pattern(/[.+^${}()|\\]/g); } catch (_) { if (/\[[^\]]*$/.test(leaf)) re = pattern(/[.+^${}()|\\[\]]/g); else return []; }
  let names; try { names = fs.readdirSync(dir); } catch (_) { return []; }
  return names.filter((n) => re.test(n)).map((n) => path.join(dir, n));
}
const isLink = (st) => st.isSymbolicLink();   // node reports a Windows JUNCTION as a symbolic link from lstat, as it does a symlink
const linkTarget = (p) => { try { return fs.readlinkSync(p); } catch (_) { return '?'; } };
/** Walk `root` without following links: the reparse points in it (the root itself included), or { unfinished } past the cap or the time. */
function reparsePoints(root, t0 = Date.now(), max = WALK_MAX) {
  const found = []; let seen = 0;
  let st; try { st = fs.lstatSync(root); } catch (_) { return { found, missing: true }; }
  if (isLink(st)) return { found: [{ path: root, to: linkTarget(root) }] };
  if (!st.isDirectory()) return { found };
  const stack = [root];
  while (stack.length) {
    if (++seen > max || Date.now() - t0 > WALK_MS) return { found, unfinished: true };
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
 * itself sets (`d=...; rm -rf $d`) is not in the environment and stays as written (NOT CAUGHT, in the header).
 */
const expandEnv = (p) => String(p).replace(/\$env:([A-Za-z_][A-Za-z0-9_]*)|\$\{([A-Za-z_][A-Za-z0-9_]*)\}|\$([A-Za-z_][A-Za-z0-9_]*)/gi, (m, a, b, c) => { const k = a || b || c, v = process.env[k] !== undefined ? process.env[k] : process.env[Object.keys(process.env).find((x) => x.toLowerCase() === k.toLowerCase())]; return v !== undefined ? v : m; });

/** L363 C: scratch.js's holdOf, or null when it is not beside this hook (then a delete of something that is there is refused). */
function holdCheckFn() { try { return require('../tools/scratch.js').holdOf; } catch (_) { return null; } }
/** opts.holdCap, opts.walkMax: the two walks' entry limits (default WALK_MAX); a test passes a small one to reach the limit. */
function decide(command, cwd, opts = {}) {
  const targets = deleteTargets(command, cwd, opts.tool);
  if (!targets.length) return { decision: 'not-a-delete' };
  const t0 = Date.now(), hits = [], checked = [], holds = [], holdOf = holdCheckFn();
  for (const t of targets) {
    let stop = false;
    for (const abs of expandTarget(t.target, t.base)) {
      const h = holdOf ? holdOf(abs, { cap: opts.holdCap || WALK_MAX, deadline: t0 + HOLD_MS, openOnLimit: true }) : null;
      if (h && !h.unfinished) holds.push({ how: t.how, target: abs, why: h.why, lap: h.lap, where: h.where });
      const r = reparsePoints(abs, t0, opts.walkMax);
      checked.push({ how: t.how, target: abs, missing: !!r.missing, unfinished: !!r.unfinished, links: r.found.length, held: !!(h && !h.unfinished), ...(h && h.unfinished ? { holdUnfinished: h.why } : {}), ...(holdOf ? {} : { holdCheck: 'unavailable' }) });
      for (const f of r.found) hits.push({ how: t.how, target: abs, link: f.path, to: f.to });
      if (r.unfinished) { stop = true; break; }   // out of walk budget: what was found so far still counts
    }
    if (stop) break;
  }
  if (hits.length || holds.length) return { decision: 'deny', checked, hits, holds };   // a junction or a hold found is refused, whatever a later target's walk could not finish
  return { decision: checked.some((c) => !c.missing && notLooked(c)) ? 'deny-unfinished' : 'allow', checked };
}
/** Why a target was not looked at whole, or null. */
const notLooked = (c) => (c.unfinished ? 'too large to look through for junctions' : c.holdUnfinished ? c.holdUnfinished : c.holdCheck ? 'scratch.js is not beside this hook, so holds cannot be asked about (run dev\\shell\\install.ps1 -Only delete-gate.js,scratch.js)' : null);
const unfinishedReasonOf = (checked) => 'delete refused (G2, junctions before a delete): the gate could not look at all of what this would remove, and a delete cannot be taken back:\n'
  + checked.filter((c) => !c.missing && notLooked(c)).slice(0, 12).map((c) => `  ${c.target}: ${notLooked(c)}`).join('\n')
  + '\nIf it is too large, delete the folders inside it one at a time, then the folder itself.';
const errorReasonOf = (msg) => `delete refused (G2, junctions before a delete): the gate itself failed (${msg}), so nothing looked at what this would remove. Write the delete as its own command with a full path, or fix what failed.`;
const reasonOf = (hits) => `delete refused (G2, junctions before a delete): the tree being removed holds ${hits.length} junction(s) or symlink(s). A recursive delete or \`git worktree remove\` can follow one and empty what it points to (memory worktree-remove-follows-junctions: the shared t180 reads/ was wiped this way on 2026-09-28):\n`
  + hits.slice(0, 12).map((h) => `  ${h.link}  ->  ${h.to}`).join('\n') + (hits.length > 12 ? `\n  … and ${hits.length - 12} more` : '')
  + `\nRemove each LINK first, in its OWN command and without recursing (cmd /c rmdir "<link>", or Remove-Item "<link>" with no -Recurse; the target stays untouched), then delete the tree in the next command. (A chain like \`rmdir link && rm -rf tree\` is checked before any of it runs, while the link is still there, so it is refused too.)`;

const holdReasonOf = (holds) => `delete refused (L363, a hold): ${holds.length === 1 ? 'the folder being removed is' : holds.length + ' targets are'} HELD, and a held folder is kept by every tool:\n`
  + holds.slice(0, 12).map((h) => `  ${h.target}  (${h.where === 'here' ? 'held itself' : h.where === 'above' ? 'inside a held folder' : 'holds a held folder'}): ${h.why}${h.lap ? `  [${h.lap}]` : ''}`).join('\n')
  + `\nA hold is released only by the seat that placed it, by editing that LAP.json's hold list and saying so in a hand-back. Leave the folder.`;

/** The refusal for a command that would bring Claude Code's own box in a room seat, with its shapes, or null. */
function boxCheck(payload, command, cwd, seat) {
  if (!seat || payload.tool_name !== 'Bash') return null;
  try { const b = require('./box-shapes.js'), shapes = b.boxShapes(command, cwd); return shapes.length ? { shapes, reason: b.reasonOf(shapes) } : null; } catch (e) { return { error: String(e && e.message || e).slice(0, 120) }; }
}
/** After an error: does the command delete a tree at all? Asked with a folder that is always there, since the call's own may be what failed. */
const mayDelete = (command, tool) => { try { return deleteTargets(command, os.tmpdir(), tool).length > 0; } catch (_) { return true; } };
function emitDeny(reason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }), () => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}
function main() {
  let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return process.exit(0); }
  if (!payload || !SHELL_TOOLS.has(payload.tool_name)) return process.exit(0);
  const command = payload.tool_input && payload.tool_input.command;
  if (typeof command !== 'string' || !/\b(?:rm|worktree|remove-item|ri|del|erase|rd|rmdir)\b/i.test(command)) return process.exit(0);
  const dir = dataDir(), seat = (process.env.CONSONANCE_PANE || '').trim() || null;
  let d; try { d = decide(command, payload.cwd || process.cwd(), { tool: payload.tool_name }); } catch (e) { const msg = String(e && e.message || e).slice(0, 120); if (!mayDelete(command, payload.tool_name)) return process.exit(0); record(dir, { seat, decision: 'deny-error', error: msg }); return emitDeny(errorReasonOf(msg)); }
  const box = d.decision.startsWith('deny') ? null : boxCheck(payload, command, payload.cwd || process.cwd(), seat);
  if (box) record(dir, { seat, session: payload.session_id || null, cwd: payload.cwd || null, decision: box.reason ? 'deny-box' : 'box-error', ...(box.reason ? { shapes: box.shapes.slice(0, 20) } : { error: box.error }) });
  if (box && box.reason) return emitDeny(box.reason);
  if (d.decision === 'not-a-delete') return process.exit(0);
  record(dir, { seat, session: payload.session_id || null, cwd: payload.cwd || null, decision: d.decision, checked: d.checked.slice(0, 20), ...(d.hits && d.hits.length ? { hits: d.hits.slice(0, 50) } : {}), ...(d.holds && d.holds.length ? { holds: d.holds.slice(0, 50) } : {}) });
  if (d.decision === 'deny-unfinished') return emitDeny(unfinishedReasonOf(d.checked));
  if (d.decision !== 'deny') return process.exit(0);
  return emitDeny([d.holds && d.holds.length ? holdReasonOf(d.holds) : null, d.hits && d.hits.length ? reasonOf(d.hits) : null].filter(Boolean).join('\n\n'));
}

if (require.main === module) { try { main(); } catch (_) { process.exit(0); } }   // before the command was read: nothing is known to be a delete

module.exports = { LEDGER, WALK_MAX, HOLD_MS, holdReasonOf, unfinishedReasonOf, words, stripHeredocs, segments, deleteTargets, expandTarget, reparsePoints, decide, reasonOf, nativePath, cygpathCandidates, expandEnv };
