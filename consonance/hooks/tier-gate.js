// tier-gate.js - DENY a lap packet that does not state its tier, or that carries checks its tier does not allow. (D688, 2026-12-02)
//
// WHY. The three tiers (just do it / check it / prove it, decided by "would a mistake be seen at once, and is it cheap to undo?") are written in
// consonance/src-tauri/brief/COMMITTEE.md and the global CLAUDE.md, and were broken at the dispatch eight times, most recently on 2026-12-02 (D687:
// a visible drawing handed a five-track check set and picture rounds; cut at 10:32, live at 10:35). Prose did not hold, so the sizing is chosen
// once, in the packet, and this gate keeps it. The keeper, 2026-12-02 10:37: "it isnt dont do tests, its not take up 2-4 hours doing one damn
// thing that could be done in 5 mins". Packet: exo_memory/loop/packet_room_tier_gate_2026-12-02.md.
//
// WHAT IT GATES. A Write, Edit or MultiEdit of exo_memory/loop/packet_*.md (judged by the file it would leave), and a git commit that carries one
// (a staged packet, or a packet named on the command line that differs from HEAD). Packets dated before 2026-12-02 by their file name are not
// held to it, so a commit touching an old packet is not refused for a rule it predates.
//
// THE RULE (decide):
// - Near the top (the first 15 lines): `TIER: just do it | check it | prove it — seen at once: yes/no; cheap to undo: yes/no`.
// - A "no" in either answer is prove it; a lower tier with a "no" is refused.
// - prove it with two "yes" answers is refused at the top unless it names its prove-it category, `prove it (install)` (ruled 11:0x): escalate on
//   failure, never by default. A section headed "Amended" may carry a new TIER
//   line, with a sentence saying what went wrong, and that raise is allowed whatever the answers (his "if its wrong do more tests").
// - just do it carries no heavy check: a check set, a picture round to the librarian, mutants or a mutation harness, a full suite, a step that waits
//   on a review. check it may name one or two test files and no harness. prove it carries anything. A heavy check that is negated on its line
//   ("no check set") or sits inside quotation marks (his words) does not count.
//
// DENY, NOT ASK: bypass-permissions mode overrides "ask" (dispatch-gate.js, KNOWN LIMIT), and the deny carries the reason and the line.
// FAILS OPEN, as dispatch-gate does: an unreadable payload, a file it cannot read, an Edit it cannot apply, a git error, a throw: allow. The gate
// may only refuse a packet it has read whole.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

if (process.env.CONSONANCE_DREAM) process.exit(0);   // the dream gets no hooks (dispatch-gate.js, THE DREAM GATE)

const GATE_SINCE = '2026-12-02';
const TOP_LINES = 15;
const FORM = 'TIER: just do it | check it | prove it — seen at once: yes/no; cheap to undo: yes/no';
const TIERS = ['just do it', 'check it', 'prove it'];
const TIER_RE = /^\s*(?:[-*>]\s*)?(?:\*\*)?TIER:?(?:\*\*)?:?\s*(just do it|check it|prove it(?:\s*\(([^)]*)\))?)\s*(?:\*\*)?\s*[—–-]+\s*seen at once:\s*(yes|no)\b(?:\s*\([^)]*\))?\s*[;,]\s*cheap to undo:\s*(yes|no)\b/i;
// Ruled 11:0x (packet_room_tier_gate_2026-12-02.md): prove it with "yes; yes" stands when the line names its prove-it category, because the
// CLAUDE.md tiers put installs, pushes and releases in prove it by category even when a backup makes them cheap to undo.
const CATEGORIES = ['export', 'geometry', 'stored data', 'install', 'push', 'release', 'credentials', 'concurrency', 'gate'];
const isCategory = (s) => {
  const w = String(s).trim().toLowerCase().replace(/^(?:an?|the)\s+/, '');
  return CATEGORIES.includes(w) || CATEGORIES.includes(w.replace(/s$/, '')) || CATEGORIES.includes(w.replace(/es$/, ''));   // "gates", "pushes"
};
const namesCategory = (c) => c != null && c.trim() !== '' && c.split(/\s*(?:,|\band\b|\+|\/)\s*/).filter(Boolean).every(isCategory);
const TIER_START = /^\s*(?:[-*>]\s*)?(?:\*\*)?TIER(?:\*\*)?\s*:/i;
const AMENDED = /^\s*#{1,6}\s*Amended\b/i;
const HEADING = /^\s*#{1,6}\s/;

// heavy checks a "just do it" packet may not carry
const HEAVY = [
  ['a check set', /\bcheck[- ]sets?\b/i],
  ['a picture round', /\bpicture (?:rounds?|reviews?)\b|\bpictures?\b[^.;]*\b(?:to|for|before)\s+(?:the\s+)?(?:librarian|review)\b/i],
  ['mutants', /\bmutants?\b|\bmutation\b/i],
  ['a full suite', /\b(?:full|whole|entire)\s+(?:test\s+)?suite\b/i],
  ['a wait on a review', /\bwait(?:s|ing)?\s+(?:for|on)\s+(?:a\s+|the\s+|his\s+|its\s+)?(?:review|read(?:er|ing)?|librarian)\b|\breviews?\s+between\b/i],
];
// what a "check it" packet may not carry
const HARNESS = [
  ['a harness', /\bharness(?:es)?\b/i],
  ['mutants', /\bmutants?\b|\bmutation\b/i],
  ['a full suite', /\b(?:full|whole|entire)\s+(?:test\s+)?suite\b/i],
];
const TEST_FILE = /[\w./\\-]*\b[\w-]+(?:\.test|\.spec|_test|_mutation)\.(?:js|cjs|mjs|ts|rs|py)\b/gi;
const NEGATION = /\b(?:no|not|without|never|nor|skip|skips|skipped|drop|dropped|cut|instead of)\b[^.;:]*$/i;
// after the match, in the same clause: the landing's or a release's own run (the landing pane runs the suite, not the lap; COMMITTEE.md), or a
// statement that it did not run
const NOT_THIS_LAP = /^[^.;]*?(?:\b(?:at|on|for|in|by)\s+(?:the\s+|a\s+|each\s+)?(?:landing|release)\b|\b(?:has|have|had|did|does|was|is)\s+not\b|\bhasn't\b|\bdidn't\b)/i;

const rank = (t) => TIERS.indexOf(t);
const parseTier = (line) => {
  const m = TIER_RE.exec(line);
  if (!m) return null;
  const tier = /^prove it/i.test(m[1]) ? 'prove it' : m[1].toLowerCase();
  return { tier, category: m[2] == null ? null : m[2].trim(), seen: m[3].toLowerCase(), cheap: m[4].toLowerCase(), line: line.trim() };
};

/** Text with its quoted and struck spans blanked: his words (and any quotation) are not the packet's own steps, and a step struck through (~~…~~)
 * is kept as a trace, not run, which is how a packet cut down to just do it keeps its old steps legible. */
const unquoted = (line) => line.replace(/"[^"]*"|“[^”]*”|~~.*?~~/g, (q) => ' '.repeat(q.length));

/** Lines with markdown's wrapped continuations joined, so a clause split across a line break is read whole ("the whole suite once at the
 landing"). */
function logical(lines) {
  const out = [];
  for (const l of lines) {
    const starts = !l.trim() || /^\s*(?:[-*+>|#]|\d+[.)]\s)/.test(l) || /^\s*(?:\*\*)?[A-Z][\w ]{0,30}:/.test(l);
    if (out.length && !starts && out[out.length - 1].trim()) out[out.length - 1] += ' ' + l.trim(); else out.push(l);
  }
  return out;
}

/** The first un-negated match of any pattern in the lines, as { what, line } or null. */
function firstHit(lines, patterns) {
  for (const raw of lines) {
    const line = unquoted(raw);
    for (const [what, re] of patterns) {
      const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
      for (let m; (m = g.exec(line));) {
        if (!NEGATION.test(line.slice(0, m.index)) && !NOT_THIS_LAP.test(line.slice(m.index + m[0].length))) return { what, line: raw.trim() };
        if (m[0].length === 0) g.lastIndex++;
      }
    }
  }
  return null;
}

/** The date in a packet's file name (YYYY-MM-DD), or null. */
const dateOf = (name) => { const m = /(\d{4}-\d{2}-\d{2})/.exec(String(name || '')); return m ? m[1] : null; };

/**
 * The rule. text: the packet as it would be; name: its file name. Returns { decision: 'allow' | 'deny', reason?, tier?, why? }.
 * Pure: no file system, no clock.
 */
function decide(text, { name } = {}) {
  const d = dateOf(name);
  if (d && d < GATE_SINCE) return { decision: 'allow', why: 'dated before the gate' };
  const lines = String(text).split(/\r?\n/);
  const refuse = (msg) => ({ decision: 'deny', reason: `tier gate (D688): ${name || 'this packet'} is refused. ${msg}\nWhy: consonance/src-tauri/brief/COMMITTEE.md, the tiers; the packet states its tier once, and the gate keeps it.` });

  // the top TIER line
  const top = lines.slice(0, TOP_LINES);
  const topLine = top.find((l) => TIER_START.test(l));
  if (!topLine) return refuse(`It has no TIER line in its first ${TOP_LINES} lines. Add one near the top:\n  ${FORM}`);
  const t0 = parseTier(topLine);
  if (!t0) return refuse(`Its TIER line is not in the form the gate reads:\n  ${topLine.trim()}\nWrite it as:\n  ${FORM}`);
  const anyNo = (t) => t.seen === 'no' || t.cheap === 'no';
  if (anyNo(t0) && t0.tier !== 'prove it') return refuse(`It says "${t0.tier}", but a mistake that is not seen at once or not cheap to undo is prove it:\n  ${t0.line}`);
  if (!anyNo(t0) && t0.tier === 'prove it' && t0.category != null && !namesCategory(t0.category)) return refuse(`It says prove it (${t0.category}), and "${t0.category}" is not a prove-it category. With "seen at once: yes; cheap to undo: yes", prove it stands only by its category, one of: ${CATEGORIES.slice(0, -1).join(', ')}, a gate (~/.claude/CLAUDE.md, the tiers):\n  ${t0.line}`);
  if (!anyNo(t0) && t0.tier === 'prove it' && !namesCategory(t0.category)) return refuse(`It says prove it, yet a mistake would be seen at once and is cheap to undo:\n  ${t0.line}\nEscalate on failure, never by default: start at just do it or check it, and raise it in a section headed "Amended" that says what went wrong. Prove it by category (export, geometry, stored data, install, push, release, credentials, concurrency, a gate) names it: TIER: prove it (install) — seen at once: yes; cheap to undo: yes`);

  // Amended sections: the last TIER line in them is the tier now
  let tierNow = t0, amendedAt = lines.findIndex((l) => AMENDED.test(l));
  if (amendedAt >= 0) {
    for (let i = amendedAt; i < lines.length; i++) {
      if (!AMENDED.test(lines[i])) continue;
      let end = lines.findIndex((l, j) => j > i && HEADING.test(l) && !/^\s*#{4,6}\s/.test(l));
      if (end < 0) end = lines.length;
      const sec = lines.slice(i + 1, end);
      const tl = sec.find((l) => TIER_START.test(l));
      if (!tl) continue;
      const t = parseTier(tl);
      if (!t) return refuse(`Its Amended TIER line is not in the form the gate reads:\n  ${tl.trim()}\nWrite it as:\n  ${FORM}`);
      const said = sec.filter((l) => l.trim() && !TIER_START.test(l));
      if (rank(t.tier) > rank(tierNow.tier) && said.length === 0) return refuse(`Its Amended section raises the tier to ${t.tier} without saying what went wrong. A raise follows a miss: name it.`);
      if (rank(t.tier) < rank(tierNow.tier) && anyNo(t) && t.tier !== 'prove it') return refuse(`Its Amended section lowers the tier to ${t.tier}, but says a mistake is not seen at once or not cheap to undo:\n  ${t.line}`);
      tierNow = t;
    }
  }

  const body = logical(lines.filter((l) => !TIER_START.test(l)));
  if (tierNow.tier === 'just do it') {
    const hit = firstHit(body, HEAVY);
    if (hit) return refuse(`It is just do it, and carries ${hit.what}:\n  ${hit.line}\nA just-do-it lap is made, looked at and handed back; heavier checks come after a miss, in an Amended section that raises the tier. A step kept as a trace can be struck through (~~…~~).`);
  } else if (tierNow.tier === 'check it') {
    const hit = firstHit(body, HARNESS);
    if (hit) return refuse(`It is check it, and carries ${hit.what}:\n  ${hit.line}\nCheck it runs the touched files' own tests, one or two, and no harness.`);
    const files = [...new Set(body.map(unquoted).flatMap((l) => (l.match(TEST_FILE) || []).filter((p) => !/(?:^|[\\/])handback[\\/]/i.test(p))).map((f) => path.basename(f.replace(/\\/g, '/'))))];
    if (files.length > 2) return refuse(`It is check it, and names ${files.length} test files (${files.join(', ')}); check it runs one or two, the touched files' own.`);
  }
  return { decision: 'allow', tier: tierNow.tier };
}

// ── the hook ───────────────────────────────────────────────────────────────────────────────────────────────────────

const isPacket = (p) => { const n = String(p || '').replace(/\\/g, '/'); return /(?:^|\/)exo_memory\/loop\/packet_[^/]*\.md$/i.test(n); };

function dataDir() {
  const env = (process.env.CONSONANCE_DATA || '').trim();
  if (env) return env;
  try {
    const raw = fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '');
    const d = String((JSON.parse(raw) || {}).data_dir || '').trim();
    if (d) return d;
  } catch (_) { /* no config: no ledger */ }
  return null;
}
function record(row) {
  try { const dir = dataDir(); if (dir) fs.appendFileSync(path.join(dir, 'tier-gate.jsonl'), JSON.stringify({ ts: new Date().toISOString(), seat: (process.env.CONSONANCE_PANE || '').trim() || null, ...row }) + '\n'); } catch (_) { /* the gate's job is the decision */ }
}

/** The packet text an Edit or MultiEdit would leave, or null when it cannot be applied (fail open). */
function applyEdits(file, edits) {
  let text; try { text = fs.readFileSync(file, 'utf8'); } catch (_) { return null; }
  for (const e of edits) {
    if (!e || typeof e.old_string !== 'string' || typeof e.new_string !== 'string' || !text.includes(e.old_string)) return null;
    text = e.replace_all ? text.split(e.old_string).join(e.new_string) : text.replace(e.old_string, () => e.new_string);
  }
  return text;
}

const gitOut = (cwd, args) => execFileSync('git', args, { cwd, encoding: 'utf8', timeout: 5000, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 16 * 1024 * 1024 });

/** For a command that commits: [{ name, text }] for each packet it would carry. [] when none; throws on what it cannot read (the caller fails open). */
function packetsInCommit(command, cwd) {
  const out = [];
  for (const seg of command.split(/&&|\|\||;|\r?\n/)) {
    const cd = /^\s*cd\s+(?:"([^"]+)"|'([^']+)'|(\S+))\s*$/.exec(seg);
    if (cd) { const d = cd[1] || cd[2] || cd[3]; cwd = path.resolve(cwd, d.replace(/^\/([a-z])\//i, '$1:/')); continue; }
    const m = /\bgit\b((?:\s+-C\s+(?:"[^"]+"|'[^']+'|\S+)|\s+-c\s+\S+)*)\s+commit\b(.*)$/.exec(seg);
    if (!m) continue;
    let dir = cwd;
    const c = /-C\s+(?:"([^"]+)"|'([^']+)'|(\S+))/.exec(m[1]);
    if (c) dir = path.resolve(cwd, (c[1] || c[2] || c[3]).replace(/^\/([a-z])\//i, '$1:/'));
    const top = gitOut(dir, ['rev-parse', '--show-toplevel']).trim();
    const staged = gitOut(top, ['diff', '--cached', '--name-only', '-z']).split('\0').filter(isPacket);
    const named = (m[2].match(/(?:"[^"]+"|'[^']+'|\S+)/g) || []).map((w) => w.replace(/^["']|["']$/g, '')).filter(isPacket)
      .map((p) => path.relative(top, path.resolve(dir, p)).replace(/\\/g, '/'))
      .filter((p) => gitOut(top, ['status', '--porcelain', '--', p]).trim() !== '');
    for (const p of named) out.push({ name: path.basename(p), text: fs.readFileSync(path.join(top, p), 'utf8') });
    for (const p of staged) if (!named.includes(p)) out.push({ name: path.basename(p), text: gitOut(top, ['show', `:${p}`]) });
  }
  return out;
}

function emitDeny(reason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }), () => process.exit(0));
}

function main() {
  let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return process.exit(0); }
  const tool = payload && payload.tool_name, input = (payload && payload.tool_input) || {};
  let cases = [];
  if (tool === 'Write' || tool === 'Edit' || tool === 'MultiEdit') {
    if (!isPacket(input.file_path)) return process.exit(0);
    const text = tool === 'Write' ? (typeof input.content === 'string' ? input.content : null)
      : applyEdits(input.file_path, tool === 'Edit' ? [input] : (Array.isArray(input.edits) ? input.edits : []));
    if (text === null) { record({ tool, file: path.basename(input.file_path), decision: 'allow-unread' }); return process.exit(0); }
    cases = [{ name: path.basename(input.file_path), text }];
  } else if (tool === 'Bash' || tool === 'PowerShell') {
    const command = input.command;
    if (typeof command !== 'string' || !/\bgit\b/.test(command) || !/\bcommit\b/.test(command)) return process.exit(0);
    try { cases = packetsInCommit(command, payload.cwd || process.cwd()); } catch (e) { record({ tool, decision: 'allow-error', error: String(e && e.message || e).slice(0, 160) }); return process.exit(0); }
    if (!cases.length) return process.exit(0);
  } else return process.exit(0);

  const denials = [];
  for (const c of cases) {
    const d = decide(c.text, { name: c.name });
    record({ tool, file: c.name, decision: d.decision, tier: d.tier || null, ...(d.why ? { why: d.why } : {}) });
    if (d.decision === 'deny') denials.push(d.reason);
  }
  if (denials.length) return emitDeny(denials.join('\n\n'));
  return process.exit(0);
}

if (require.main === module) { try { main(); } catch (e) { record({ decision: 'allow-error', error: String(e && e.message || e).slice(0, 160) }); process.exit(0); } }

module.exports = { decide, isPacket, applyEdits, packetsInCommit, parseTier, firstHit, FORM, GATE_SINCE, TOP_LINES };
