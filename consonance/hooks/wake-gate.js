#!/usr/bin/env node
/* wake-gate.js — Lap W, W4: the librarian's FIRST call_chair after a wake is refused until today's note and the other machine's newest handoffs have
 * been opened WHOLE since that wake (exo_memory/loop/wake_level2_2026-11-13/00_lap_w_spec.md:386-456, first_dispatch_gate.md; ruling 2 of
 * loop/plan_room_stretch_2026-11-13.md:96: "The wake gate refuses, for the librarian seat only, on D").
 *
 * WHY. At 14:46:27Z on 2026-11-13 the librarian rang the chair 3 min 40 s after a resume, having grepped and cut its own note and sed-cut L's
 * dreamzone3 handoff, and cat'ed only L's lighthouse handoff. The room's existing gate fired on that ring and WARNED (sources-gate.jsonl, light);
 * 1,783 warnings had reached no seat. A note opened whole is in the window; a grep of it is not.
 *
 * SCOPE. The librarian only: CONSONANCE_PANE is the librarian's session id (main.rs LIBRARIAN_SID), or the cwd is the librarian's folder. A call that
 * carries agent_id (a subagent: a workflow's agents inherit the pane id and are offered call_chair) is refused, not exempted. Under CONSONANCE_DREAM,
 * nothing. Other seats are never gated.
 *
 * THE WAKE: the last `compact_boundary` system row, or SessionStart `hook_success` attachment, in FILE order. The FIRST dispatch: no call_chair since
 * the wake already delivered. REQUIRED: required()'s `need` below (the block sessionstart-body.js (W3) shares): on D the dated note alone, the
 * other machine's handoffs not asked for there (the ceremony cut, 2026-12-20: 45 of 51 refusals named them, none caught); off D the note and the
 * other machine's newest handoffs. OPENED WHOLE: a Read with
 * no offset and no limit (allow_large fine), or a shell segment that is one stage (no `|`, no stdout redirect) of cat / type / Get-Content / gc naming
 * the file (by its path, or by its name after a cd into its folder) with no -TotalCount, -Head, -Tail, -First or -Last; in both cases a result without the <persisted-output> tag. Paths are compared with
 * backslashes as slashes, case-folded. On a RESUME wake an open after the last compaction counts when the file's mtime is older than the open (the
 * conversation still holds it); on a COMPACT wake nothing before the wake counts. `[interrupt]` in the ring's text passes and is recorded.
 *
 * DECISION: deny on D; on any other machine it warns and records (not ruled for L). It fails OPEN on any error of its own, writes its ledger row
 * before any deny, and allows when that row cannot be written. A replay over a transcript: node wake-gate.js --replay <jsonl> (counts only).
 */
'use strict';

if (process.env.CONSONANCE_DREAM) process.exit(0);   // THE DREAM GATE (dream-gate.test.js): the gap-dream gets no hooks

const fs = require('fs');
const path = require('path');

const LIBRARIAN_SID = '0c0c0c0b-0000-4000-8000-00000000115b';   // consonance/src-tauri/src/main.rs, const LIBRARIAN_SID
const GATED_TOOL = 'mcp__consonance__call_chair';
const LEDGER = 'wake-gate.jsonl';
const WATCHDOG_MS = 8000;
const TAIL_START = 4 * 1024 * 1024, TAIL_MAX = 64 * 1024 * 1024;
const PERSISTED = '<persisted-output>';
const WHOLE_READERS = new Set(['cat', 'type', 'get-content', 'gc']);
const PARTIAL_FLAGS = /^-(totalcount|head|tail|first|last)$/i;

const dataDir = () => require('./here.js').dataDir();
const roomRepo = () => require('./here.js').room();
const now = () => { const e = process.env.WAKE_NOW; const t = e ? new Date(e) : new Date(); return Number.isNaN(t.getTime()) ? new Date() : t; };
const tpNorm = (cwd) => { let c = String(cwd || ''); if (c && path.isAbsolute(c)) c = path.resolve(c); return c.replace(/(?:[\\/]+\.)+[\\/]*$/, '').replace(/[\\/]+$/, ''); };
const isLibrarianCwd = (cwd) => { const c = tpNorm(cwd); return /[\\/]librarian$/i.test(c) && !/[\\/]exo_memory[\\/]librarian$/i.test(c); };

const machineTag = () => require('./here.js').machine();

// W3/W4 required: begin
/** What the librarian is held to at a wake (W4) and pointed at (W3), by the date in each name, none more than a day ahead of `today`. A note is
 * YYYY-MM-DD.md or YYYY-MM-DD.<machine word>.md; the newest date wins, and on a tie this machine's own (L writes .laptop.md; D's plain name, and its
 * older .desktop.md, are D's), then a plain name, then by name. The same text is
 * in wake-gate.js and sessionstart-body.js; wake-gate.test.js compares the two and feeds both one repo. `need` is what the gate holds the seat
 * to: on D, D's files only (the note; the other machine's handoffs stay a pointer, never a requirement there); elsewhere the note and handoffs. */
function required(repo, machine, today) {
  const dated = (dir, re) => { try { return fs.readdirSync(path.join(repo, dir)).map((n) => ({ n, m: re.exec(n) })).filter((x) => x.m); } catch (_) { return []; } };
  const limit = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() + 1)).toISOString().slice(0, 10);
  const own = machine === 'L' ? ['laptop'] : machine === 'D' ? ['', 'desktop'] : [];
  const rank = (x) => { const w = x.m[2] || '', i = own.indexOf(w); return i >= 0 ? i : own.length + (w ? 1 : 0); };
  const notes = dated('exo_memory/librarian', /^(\d{4}-\d{2}-\d{2})(?:\.([a-z]+))?\.md$/).filter((x) => x.m[1] <= limit)
    .sort((a, b) => (a.m[1] !== b.m[1] ? (a.m[1] < b.m[1] ? 1 : -1) : rank(a) - rank(b) || (a.n < b.n ? -1 : 1)));
  const other = machine === 'D' ? 'L' : machine === 'L' ? 'D' : null;
  const offs = other ? dated('exo_memory/loop', /^handoff_.+_(\d{4}-\d{2}-\d{2})-([A-Z])\.md$/).filter((x) => x.m[2] === other && x.m[1] <= limit) : [];
  const newest = offs.reduce((d, x) => (x.m[1] > d ? x.m[1] : d), '');
  const skips = [];
  if (!notes.length) skips.push('no-note');
  if (!other) skips.push('no-machine'); else if (!newest) skips.push('no-handoff');
  const note = notes.length ? `exo_memory/librarian/${notes[0].n}` : null;
  const handoffs = offs.filter((x) => x.m[1] === newest).map((x) => `exo_memory/loop/${x.n}`).sort();
  return { note, other, handoffs, need: [note, ...(machine === 'D' ? [] : handoffs)].filter(Boolean), skips };
}
// W3/W4 required: end

// ── the transcript ──
const textOf = (c) => (typeof c === 'string' ? c : Array.isArray(c) ? c.map((x) => (x && typeof x.text === 'string' ? x.text : '')).join('\n') : '');
/** The rows the gate needs, in file order: wakes, and calls with their results (de-duplicated by tool id). Subagent rows are not the seat's. */
function rowsOf(entries) {
  const out = [], byId = new Map();
  for (const e of entries) {
    if (!e || e.isSidechain) continue;
    if (e.type === 'system' && e.subtype === 'compact_boundary') { out.push({ wake: 'compact', t: e.timestamp || null }); continue; }
    if (e.type === 'attachment' && e.attachment && e.attachment.type === 'hook_success' && e.attachment.hookEvent === 'SessionStart') {
      const src = String(e.attachment.hookName || '').split(':')[1] || 'unknown';
      out.push({ wake: src === 'compact' ? 'compact' : src, t: e.timestamp || null, hook: true }); continue;
    }
    const m = e.message; if (!m || !Array.isArray(m.content)) continue;
    for (const p of m.content) {
      if (!p) continue;
      if (p.type === 'tool_use' && p.id && !byId.has(p.id)) { const c = { id: p.id, name: p.name, input: p.input || {}, t: e.timestamp || null, done: false, err: false, result: '' }; byId.set(p.id, c); out.push(c); }
      else if (p.type === 'tool_result' && byId.has(p.tool_use_id) && !byId.get(p.tool_use_id).done) Object.assign(byId.get(p.tool_use_id), { done: true, err: !!p.is_error, result: textOf(p.content) });
    }
  }
  return out;
}
/** The wake: { i, kind, t, lastCompact } (the index of the last compaction at or before it), or null when no wake is in view. */
function wakeIndex(rows) {
  let w = null, lastCompact = -1;
  rows.forEach((r, i) => {
    if (!r.wake) return;
    if (r.wake === 'compact') { if (!r.hook) lastCompact = i; w = { i, kind: 'compact', t: r.t, lastCompact }; }
    else w = { i, kind: r.wake, t: r.t, lastCompact };
  });
  return w;
}
const normP = (p) => String(p || '').replace(/^["']|["']$/g, '').replace(/\\/g, '/').replace(/\/+/g, '/').toLowerCase();
const names = (p, rel) => { const n = normP(p), r = normP(rel); return n === r || n.endsWith('/' + r); };
/** A command's segments, each as { seg, dir }: the folder a cd earlier in the same command left it in, or null when that is not known: before any
 * cd, and after one that is not a plain cd to a spelled folder. A command with || runs only some of its segments, so there it is never known. */
function inFolders(command) {
  const known = !command.includes('||');
  let dir = null;
  return command.split(/&&|\|\||;|\r?\n/).map((seg) => {
    const out = { seg, dir };
    if (!/(^|[\s({&])(cd|chdir|sl|pushd|popd|(set|push|pop)-location)(?=$|[\s)}&|])/i.test(seg)) return out;
    const m = /^\s*(?:cd|chdir|sl|set-location)\s+(?:-(?:literal)?path\s+)?("[^"]+"|'[^']+'|[^\s"']+)\s*$/i.exec(seg), to = m && normP(m[1]);
    if (!known || !to || /^-|[()|&<>*?;`{}]/.test(to) || (to.includes('$') && to.includes('..'))) { dir = null; return out; }
    dir = /^([a-z]:|[/~$])/.test(to) ? to : dir === null ? (to.startsWith('.') ? null : to) : path.posix.normalize(dir + '/' + to);
    return out;
  });
}
/** Does a word of a segment name the file: by its path, or relative to the folder the segment runs in? */
const namesIn = (word, dir, rel) => names(word, rel) || (dir !== null && !/^([a-z]:|[/~$])/.test(normP(word)) && names(path.posix.normalize(dir + '/' + normP(word)), rel));
/* THE BAR, RULED 2026-11-13 (exo_memory/loop/plan_room_stretch_2026-11-13.md:215; registered in handback/p-wakegate-S-register-P_2026-11-13.md):
 * what counts is the LINES A CALL RETURNED, never the call's form. At the librarian's 16:46 wake a Read with no offset or limit returned lines
 * 1-183 of 754 and v1 counted the note whole. A Read's result carries each returned line's number (`N\t`, from line 1 or from its offset); a
 * persisted result carries none, so it returns nothing. A shell read (one stage of cat / type / Get-Content / gc naming the file, no pipe after
 * it, no redirect, no partial flag) returns the longest run of the file's own lines, in order from line 1, that its result holds: so a cat after
 * another stage still counts for what it printed, and a cut result counts only for the part that came back. */
function returnedLines(rel, call, fileLines) {
  const out = new Set();
  if (!call || call.err) return out;   // a call with no result on disk yet has an empty result, so it returns no lines by construction
  const res = String(call.result || '');
  if (res.includes(PERSISTED)) return out;
  const i = call.input || {};
  if (call.name === 'Read') {
    if (!names(i.file_path, rel)) return out;
    for (const l of res.split('\n')) { const m = /^\s*(\d+)\t/.exec(l); if (m) out.add(Number(m[1])); }
    return out;
  }
  if (call.name !== 'Bash' && call.name !== 'PowerShell') return out;
  const reads = inFolders(String(i.command || '')).some(({ seg, dir }) => {
    if (seg.includes('|') || /(^|[^2&])>/.test(seg) || /\b(out-file|set-content|add-content|tee-object)\b/i.test(seg)) return false;
    const w = (seg.match(/"[^"]*"|'[^']*'|\S+/g) || []);
    if (!w.length || !WHOLE_READERS.has(w[0].toLowerCase()) || w.some((x) => PARTIAL_FLAGS.test(x))) return false;
    return w.slice(1).some((x) => !x.startsWith('-') && namesIn(x, dir, rel));
  });
  if (!reads || !fileLines || !fileLines.length) return out;
  const got = res.replace(/\r\n/g, '\n').split('\n');
  let best = 0;
  for (let j = 0; j < got.length; j++) {
    if (got[j] !== fileLines[0]) continue;
    let k = 0; while (k < fileLines.length && j + k < got.length && got[j + k] === fileLines[k]) k++;
    if (k > best) best = k;
  }
  for (let k = 1; k <= best; k++) out.add(k);
  return out;
}
/** Lines from `start` to `n` not in `have`, as "a-b, c" ranges ('' when none). */
function rangesMissing(have, start, n) {
  const out = [];
  for (let a = start; a <= n; a++) { if (have.has(a)) continue; let b = a; while (b + 1 <= n && !have.has(b + 1)) b++; out.push(a === b ? `${a}` : `${a}-${b}`); a = b; }
  return out.join(', ');
}

/**
 * The decision for one call_chair. `files` maps each required repo-relative path to { lines (the file's lines now), mtime, start (S: the first
 * line owed, 1 for whole), unreadable }. Returns { decision: 'allow'|'deny', kind, missing, unreadable, ranges, start, satisfied, ownAppend, skips, wake }.
 */
function decide({ rows, need, skips = [], files = {}, toolUseId = null, agentId = null, text = '' }) {
  if (agentId) return { decision: 'deny', kind: 'subagent', missing: [], satisfied: [], skips, wake: null };
  if (/\[interrupt\]/i.test(String(text))) return { decision: 'allow', kind: 'interrupt', missing: [], satisfied: [], skips, wake: null };
  const w = wakeIndex(rows);
  if (!w) return { decision: 'allow', kind: 'no-wake', missing: [], satisfied: [], skips, wake: null };
  const after = rows.slice(w.i + 1).filter((r) => r.id && r.id !== toolUseId);
  if (after.some((r) => r.name === GATED_TOOL && r.done && !r.err && !/^\s*refused/i.test(r.result)))
    return { decision: 'allow', kind: 'not-first', missing: [], satisfied: [], skips, wake: w };
  if (!need.length) return { decision: 'allow', kind: 'nothing-required', missing: [], satisfied: [], skips, wake: w };
  // the opens the conversation still holds from before the wake: those after the last compaction. On a COMPACT wake that window runs from the
  // compaction to the wake and holds no call, so nothing before a compact wake counts (the summary dropped it).
  const before = rows.slice(w.lastCompact + 1, w.i).filter((r) => r.id);
  const missing = [], satisfied = [], unreadable = [], ownAppend = [], ranges = {}, start = {};
  for (const rel of need) {
    const f = files[rel] || {}, lines = f.lines || [], n = lines.length, s = f.start && f.start >= 1 ? f.start : 1;
    start[rel] = s;
    if (f.unreadable) { unreadable.push(rel); continue; }   // the gate could not look: let through, as its other errors are, and said in the row
    const have = new Set(), calls = [...before, ...after];
    let lastAt = 0;
    for (const c of calls) { const got = returnedLines(rel, c, lines); if (got.size) { for (const x of got) have.add(x); lastAt = Math.max(lastAt, c.t ? Date.parse(c.t) : 0); } }
    const gap = rangesMissing(have, s, n);
    if (!gap) { satisfied.push(rel); continue; }
    missing.push(rel); ranges[rel] = gap;
    // every missing line after the last line returned, and the file written after the last read that returned any: the seat's own append, a
    // FALSE refusal by design (first_dispatch_gate.md section 6). Recorded by name: past 1 refusal in 5, the registered answer is an exception.
    const maxHave = have.size ? Math.max(...have) : 0, firstGap = Number(gap.split(/[-,]/)[0]);
    if (maxHave && firstGap > maxHave && f.mtime && lastAt && f.mtime > lastAt) ownAppend.push(rel);
  }
  const kind = !missing.length ? (unreadable.length ? 'unreadable' : 'opened') : ownAppend.length === missing.length ? 'own-append' : 'missing';
  return { decision: missing.length ? 'deny' : 'allow', kind, missing, unreadable, ranges, start, satisfied, ownAppend, skips, wake: w };
}
const reasonOf = (d) => `wake gate (W4, the librarian's first call_chair after a wake): since your ${d.wake.kind} wake${d.wake.t ? ` at ${d.wake.t}` : ''}, `
  + `these lines were not returned to you:\n${d.missing.map((m) => `  ${m}: lines ${d.ranges[m]}`).join('\n')}\n`
  + 'Read them (an offset and a limit are fine: what counts is the lines a read returns); then ring in a LATER message (this one is not sent). '
  + 'A stop or hold that cannot wait: put [interrupt] in the text. Why: consonance/GATES.md, the wake gate.';
/** S for the dated note: the body hook's row at this seat's PREVIOUS wake (same session, same note, more than 10 s before this wake), plus one;
 * 1 (the whole note) when there is none, or when that count is beyond the note now (it was not appended to). Read from <data>/sessionstart-body.jsonl. */
function startLine(dir, session, note, wakeT, n) {
  if (!session || !note || !wakeT) return 1;
  let rows = [];
  try { rows = fs.readFileSync(path.join(dir, 'sessionstart-body.jsonl'), 'utf8').split('\n').map((l) => { try { return JSON.parse(l); } catch (_) { return null; } }).filter(Boolean); } catch (_) { return 1; }
  const cut = Date.parse(wakeT) - 10000;
  const prev = rows.filter((r) => r.session === session && r.note === note && Number.isFinite(r.note_lines) && Date.parse(r.ts) < cut)
    .sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts)).pop();
  if (!prev || prev.note_lines > n) return 1;
  return prev.note_lines + 1;
}
const fileLines = (abs) => { const t = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n'); const l = t.split('\n'); if (l.length && l[l.length - 1] === '') l.pop(); return l; };

function readEntries(file) {
  if (!file || !fs.existsSync(file)) throw new Error('no-transcript');
  const size = fs.statSync(file).size, fd = fs.openSync(file, 'r');
  try {
    for (let want = TAIL_START; ; want *= 2) {
      const start = Math.max(0, size - want), buf = Buffer.alloc(size - start);
      fs.readSync(fd, buf, 0, buf.length, start);
      let text = buf.toString('utf8'); if (start > 0) { const nl = text.indexOf('\n'); text = nl >= 0 ? text.slice(nl + 1) : ''; }
      const out = []; for (const l of text.split('\n')) { if (!l.trim()) continue; try { out.push(JSON.parse(l)); } catch (_) { /* partial */ } }
      const w = wakeIndex(rowsOf(out));
      if ((w && (w.kind === 'compact' || w.lastCompact >= 0)) || start === 0 || want >= TAIL_MAX) return out;
    }
  } finally { fs.closeSync(fd); }
}
function record(dir, row) { try { fs.mkdirSync(dir, { recursive: true }); fs.appendFileSync(path.join(dir, LEDGER), JSON.stringify({ ts: new Date().toISOString(), ...row }) + '\n'); return true; } catch (_) { return false; } }
function emitDeny(reason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }), () => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}

function main() {
  setTimeout(() => process.exit(0), WATCHDOG_MS).unref();   // fail OPEN on a hang
  let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return process.exit(0); }
  if (!payload || payload.tool_name !== GATED_TOOL) return process.exit(0);
  const pane = (process.env.CONSONANCE_PANE || '').trim();
  if (pane !== LIBRARIAN_SID && !isLibrarianCwd(payload.cwd)) return process.exit(0);   // other seats are never gated
  const dir = dataDir(), machine = machineTag(), repo = roomRepo();
  const text = String((payload.tool_input && payload.tool_input.text) || '');
  const base = { session: payload.session_id || null, machine, toolUseId: payload.tool_use_id || null };
  if (!repo) { record(dir, { ...base, decision: 'allow', kind: 'no-repo' }); return process.exit(0); }
  let d;
  try {
    const r = required(repo, machine, now());
    const need = r.need;
    const rows = rowsOf(readEntries(payload.transcript_path)), w = wakeIndex(rows);
    const files = {};
    for (const rel of need) {
      let lines = [], mtime = null, unreadable = false; try { lines = fileLines(path.join(repo, rel)); } catch (_) { unreadable = true; }
      try { mtime = fs.statSync(path.join(repo, rel)).mtimeMs; } catch (_) { /* its time is not known */ }
      files[rel] = { lines, mtime, unreadable, start: rel === r.note ? startLine(dir, payload.session_id, rel, w && w.t, lines.length) : 1 };
    }
    d = decide({ rows, need, skips: r.skips, files, toolUseId: payload.tool_use_id || null, agentId: payload.agent_id || null, text });
  } catch (e) { record(dir, { ...base, decision: 'error', error: String(e && e.message || e).slice(0, 80) }); return process.exit(0); }
  const refuses = machine === 'D';
  const row = { ...base, kind: d.kind, wake: d.wake ? { kind: d.wake.kind, t: d.wake.t } : null, missing: d.missing, unreadable: d.unreadable || [], ranges: d.ranges || {}, start: d.start || {}, satisfied: d.satisfied, ownAppend: d.ownAppend || [], skips: d.skips };
  if (d.decision === 'allow') { record(dir, { ...row, decision: 'allow' }); return process.exit(0); }
  if (!refuses) { record(dir, { ...row, decision: 'warn' }); return process.exit(0); }
  if (!record(dir, { ...row, decision: 'deny' })) return process.exit(0);   // a deny that cannot be recorded is not given
  return emitDeny(d.kind === 'subagent' ? 'wake gate (W4): a subagent may not ring the chair for the librarian; ring from the seat itself.' : reasonOf(d));
}

/** --replay <jsonl>: every call_chair in a transcript, judged as at its own moment against today's tree (mtimes unknown). Counts only. */
function replay(file, repo, machine) {
  const seen = [], tally = {};
  let entries = [];
  const rl = require('readline').createInterface({ input: fs.createReadStream(file) });
  rl.on('line', (l) => {   // streamed: a librarian transcript is hundreds of MB; only the rows since the last compaction are kept
    if (!l.trim()) return; let e; try { e = JSON.parse(l); } catch (_) { return; }
    if (e.type === 'system' && e.subtype === 'compact_boundary') entries = [];
    entries.push(e);
    const m = e.message;
    const ring = m && Array.isArray(m.content) && m.content.find((p) => p && p.type === 'tool_use' && p.name === GATED_TOOL);
    if (!ring || e.isSidechain) return;
    const r = required(repo, machine, new Date(e.timestamp || Date.now()));
    const need = r.need, files = {};
    for (const rel of need) { try { files[rel] = { lines: fileLines(path.join(repo, rel)), mtime: null, start: 1 }; } catch (_) { files[rel] = { lines: [], mtime: null, start: 1, unreadable: true }; } }   // the replay has no ledger: whole
    const d = decide({ rows: rowsOf(entries), need, skips: r.skips, files, toolUseId: ring.id, text: String((ring.input && ring.input.text) || '') });
    const k = `${d.decision} ${d.kind}`; tally[k] = (tally[k] || 0) + 1; seen.push({ t: e.timestamp, decision: d.decision, kind: d.kind, missing: d.missing.length });
  });
  return new Promise((ok) => rl.on('close', () => ok({ rings: seen.length, tally, rows: seen })));
}

module.exports = { LIBRARIAN_SID, GATED_TOOL, rowsOf, wakeIndex, returnedLines, rangesMissing, startLine, required, decide, reasonOf, replay, isLibrarianCwd, machineTag };

if (require.main === module) {
  if (process.argv[2] === '--replay') {
    replay(process.argv[3], roomRepo(), machineTag()).then((out) => console.log(JSON.stringify({ rings: out.rings, tally: out.tally })));
  } else { try { main(); } catch (_) { process.exit(0); } }
}
