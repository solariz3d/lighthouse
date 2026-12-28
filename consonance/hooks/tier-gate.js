// tier-gate.js - DENY a lap packet that does not state its tier, or that carries checks its tier does not allow. (D688, 2026-12-02)
//
// WHY. The three tiers (just do it / check it / prove it, decided by "would a mistake be seen at once, and is it cheap to undo?") are written in
// consonance/src-tauri/brief/COMMITTEE.md and the global CLAUDE.md, and were broken at the dispatch eight times, most recently on 2026-12-02 (D687:
// a visible drawing handed a five-track check set and picture rounds; cut at 10:32, live at 10:35). Prose did not hold, so the sizing is chosen
// once, in the packet, and this gate keeps it. The keeper, 2026-12-02 10:37: "it isnt dont do tests, its not take up 2-4 hours doing one damn
// thing that could be done in 5 mins". Packet: exo_memory/loop/packet_room_tier_gate_2026-12-02.md.
//
// WHAT IT GATES. A Write, Edit or MultiEdit of exo_memory/loop/packet_*.md (judged by the file it would leave), and a git commit that carries one
// (a staged packet, one the same command stages first, or a packet named on the command line that differs from HEAD). Packets dated before 2026-12-02 by their file name are not
// held to it, so a commit touching an old packet is not refused for a rule it predates.
//
// THE RULE (decide):
// - Near the top (the first 15 lines): `TIER: just do it | check it | prove it (<what it touches>) — seen at once: yes/no; cheap to undo: yes/no`.
// - PROVE IT NAMES WHAT IT TOUCHES (packets from NAMED_SINCE): the name in brackets is from CATEGORIES, whatever the two answers say. Without
//   one the packet is refused and told the line that would pass: check it, or the name. A packet that cannot name one is check it, so check it
//   may carry a "no"; just do it may not. Removing code is not on the list.
// - A TITLE THAT NAMES geometry, stored data, deletes or concurrency has named what it touches: with a "no", check it is refused (TITLE_NAMES).
// - Packets that exist under an earlier date keep the rule they were written under: a "no" in either answer is prove it, a lower tier with a
//   "no" is refused, and prove it with two "yes" answers stands only by its category (ruled 11:0x).
// - Escalate on failure, never by default. A section headed "Amended" may carry a new TIER line, with a sentence saying what went wrong, and
//   that raise is allowed whatever the answers and without a name (his "if its wrong do more tests"); a name it does give is held to the list.
// - just do it carries no heavy check: a check set, a picture round to the librarian, mutants or a mutation harness, a full suite, a step that waits
//   on a review. check it may name one or two test files and no harness. prove it carries anything. A heavy check that is negated on its line
//   ("no check set") or sits inside quotation marks (his words) does not count.
// - UNDER-TIERING (Amended 11:4x; his 11:40, "we cant let it erode our build quality over time"): just do it or check it is refused when it touches
//   a prove-it area (AREAS: src/export/, src/core/, a saved-track format, install, push, release, credentials, a hook or gate), by a path in the
//   body or the area's word in the title's subject. A path cited at a line, on a BASE:/SOURCES:/Evidence: line, negated, quoted, or a test file's
//   is read or run, not touched. The one override is a `TOUCHES: <area> — seen at once: …; cheap to undo: …` line in an Amended section.
// - THE REVIEW NET: a release packet (a "release 0.4.43" title, or a prove-it category naming release) carries a `REVIEW: <a .md> — … since <sha,
//   date or version>` line, its review of the just-do-it and check-it diffs since the last review (COMMITTEE.md:103).
//
// THE LAP RULE (L306, 2026-12-06): the same packets also name their lap, and one whose lap is not in the open set is refused; see decideLap.
// THE SPLIT RULE (D729, 2026-12-16): and they carry a SPLIT line (each builder's piece, or why none; the four, and a resting pane only on the keeper's dated word); see decideSplit.
// THE ONE-LANDING RULE: a landing packet for a lap that has already had a landing carries a MID-LAP LANDING line; see decideLanding.
// THE READ FIRST RULE: its READ FIRST list names research, or says none was found and what was searched; see decideReadFirst.
// THE LEDGER'S OWN WRITE: LAP.md is judged too, when it is written or committed: no second open row on a machine, no parallel row without the
// words that asked for it; see ledgerRefusal.
// A DATE EXEMPTS ONLY A PACKET THAT EXISTS: a new one is judged whatever date its name carries. At a commit, a packet not at HEAD may be an
// older one reaching its first commit, so there the date decides alone.
// A commit is judged in the dir it runs in: a `cd`, or PowerShell's Set-Location/Push-Location and their aliases, earlier in the command moves it.
//
// DENY, NOT ASK: bypass-permissions mode overrides "ask" (dispatch-gate.js, KNOWN LIMIT), and the deny carries the reason and the line.
// FAILS OPEN, as dispatch-gate does: an unreadable payload, a file it cannot read, an Edit it cannot apply, a git error, a throw: allow. The gate
// may only refuse a packet it has read whole.
'use strict';
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

if (process.env.CONSONANCE_DREAM) process.exit(0);   // the dream gets no hooks (dispatch-gate.js, THE DREAM GATE)

const GATE_SINCE = '2026-12-02';
const TOP_LINES = 15;
const FORM = 'TIER: just do it | check it | prove it (<what it touches>) — seen at once: yes/no; cheap to undo: yes/no';
const TIERS = ['just do it', 'check it', 'prove it'];
const TIER_RE = /^\s*(?:[-*>]\s*)?(?:\*\*)?TIER:?(?:\*\*)?:?\s*(just do it|check it|prove it(?:\s*\(([^)]*)\))?)\s*(?:\*\*)?\s*[—–-]+\s*seen at once:\s*(yes|no)\b(?:\s*\([^)]*\))?\s*[;,]\s*cheap to undo:\s*(yes|no)\b/i;
// Ruled 11:0x (packet_room_tier_gate_2026-12-02.md): prove it with "yes; yes" stands when the line names its prove-it category, because the
// CLAUDE.md tiers put installs, pushes and releases in prove it by category even when a backup makes them cheap to undo.
const CATEGORIES = ['export', 'geometry', 'stored data', 'deletes', 'install', 'push', 'release', 'credentials', 'concurrency', 'gate'];
// From this day "prove it" names what it touches from CATEGORIES, whatever its two answers say, and a packet that cannot name one is check it.
// The rule in prose had been written five times and had not held: a "no" in either answer let any packet through as prove it. A packet that
// exists under an earlier date keeps the rule it was written under; a new packet is judged whatever date its name carries.
const NAMED_SINCE = '2026-12-22';
// From this day a packet that is not prove it orders no test run: a piece's tests run once, at its landing (COMMITTEE.md, "One run").
const ONE_RUN_SINCE = '2026-12-25';
const NAMED_FORM = 'TIER: prove it (<what it touches>) — seen at once: yes/no; cheap to undo: yes/no';
const isCategory = (s) => {
  // "stored-data" is stored data, and the room says "a hook" for a gate it installs (the under-tiering area is "a hook or gate")
  const w = String(s).trim().toLowerCase().replace(/^(?:an?|the)\s+/, '').replace(/-/g, ' ').replace(/^hooks?$/, 'gate');
  return CATEGORIES.includes(w) || CATEGORIES.includes(w.replace(/s$/, '')) || CATEGORIES.includes(w.replace(/es$/, '')) || CATEGORIES.includes(w + 's');   // "gates", "pushes", "a delete"
};
const categoryParts = (c) => String(c == null ? '' : c).split(/\s*(?:,|;|&|\band\b|\bor\b|\+|\/)\s*/).filter(Boolean);
// at least one name: brackets that hold only a separator name nothing
const namesCategory = (c) => categoryParts(c).length > 0 && categoryParts(c).every(isCategory);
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
// what neither may carry since ONE_RUN_SINCE. A line that names a bug may name its test: that is the one new test a builder writes
const TEST_RUN = [['a test run', /\b(?:re-?)?runs?\b(?:(?!\bno\b)[^.;])*\btests?\b/i], ['a test file', /\b[\w-]+(?:\.test|\.spec|_test|_mutation)\.(?:js|cjs|mjs|ts|rs|py)\b/i]];
// Amended 11:4x (his 11:40, "we cant let it erode our build quality over time"): UNDER-tiering is refused too. A just-do-it or check-it packet whose
// named files or subject touch a prove-it area is refused with the area named. [area, in the body (paths and the few phrases specific enough to
// name a file), in the subject (the title line), what an Amended TOUCHES line must say to name it]. The body is read for paths only, never for the
// bare words: nearly every packet says "push" or "install" about its landing, and that is not what the lap touches. A path cited at a line
// (src/export/layouts.js:76) is read, not touched, and so is a BASE:/SOURCES: line.
const AREAS = [
  ['src/export/', /\bsrc[\\/]export[\\/]/i, /\bexport(?:s|ed|ing|er)?\b/i, /export/i],
  ['src/core/', /\bsrc[\\/]core[\\/]/i, null, /\bcore\b/i],
  // the phrases only: a saved track's file name or its format's version string (t180b.core/7) names an input, not a change to the format,
  // which lives in src/core/ (calibration, packet_t180_undo_ghost_A and pickup_on_D)
  ['a saved-track format', /\bsaved?[- ]track (?:files?|formats?)\b|\btrack[- ]file formats?\b|\bsave (?:file )?formats?\b/i, /\bsaved?[- ]track (?:files?|formats?)\b|\bsave (?:file )?formats?\b|\bfile formats?\b/i, /saved?[- ]track|format/i],
  ['install', /\binstall\.ps1\b|\binstall-[\w-]+\.(?:js|ps1)\b|\binstaller\b/i, /\binstall(?:s|ed|ing|er)?\b/i, /install/i],
  ['push', /\bpush-gate\.js\b|\blanding-train\.js\b/i, /\bpush(?:es|ed|ing)?\b/i, /push/i],
  ['release', /\brelease[\w-]*\.(?:js|cjs|ps1|ya?ml)\b/i, /\breleas(?:e|es|ed|ing)\b/i, /releas/i],
  ['credentials', /(?:^|[\s(`'"\\/])\.env\b|\bcredentials?\.json\b|\.pem\b|\bid_rsa\b/i, /\bcredentials?\b|\bsecrets?\b|\bpasswords?\b|\bapi[- ]keys?\b/i, /credential/i],
  ['a hook or gate', /\bconsonance[\\/]hooks[\\/][\w.-]+\.js\b|\bdev[\\/]shell[\\/]hooks[\\/]|\b[\w-]+-gate\.js\b/i, /\bhooks?\b|\bgates?\b/i, /hook|gate/i],
];
// The names on CATEGORIES that have no AREAS row. A title that says one is a packet that can name what it touches, so with a "no" in its answers
// check it is refused. The title only: a body says "delete" of any line it takes out.
const TITLE_NAMES = [['geometry', /\bgeometr(?:y|ies|ic|ical)\b/i], ['stored data', /\bstored[- ]data\b/i], ['deletes', /\bdelet(?:e|es|ed|ing|ion|ions)\b/i], ['concurrency', /\bconcurren(?:cy|t|tly)\b/i]];
const titleNames = (title) => (title ? TITLE_NAMES.filter(([, re]) => re.test(unquoted(title))).map(([name]) => name).join(', ') : '');
// The only override: a line in an Amended section saying why the touched part is visible and cheap to undo.
const TOUCHES_FORM = 'TOUCHES: <area> — seen at once: <why it is visible>; cheap to undo: <why it is cheap to undo>';
const TOUCHES_RE = /^\s*(?:[-*>]\s*)?(?:\*\*)?TOUCHES(?:\*\*)?\s*:\s*(.+?)\s*[—–-]+\s*seen at once:\s*(.+?)\s*;\s*cheap to undo:\s*(.+?)\s*$/i;
const NOT_A_REASON = /^(?:no\b|yes\.?$|n\/a\b|-+$)/i;
const CITED = /^BASE:|^SOURCES:|^\s*-?\s*Evidence:/i;
// The review net (COMMITTEE.md:103): a release packet names its review of every just-do-it and check-it diff since the last one.
const RELEASE_TITLE = /\brelease\s+v?\d+\.\d+(?:\.\d+)?\b/i;
const REVIEW_FORM = 'REVIEW: <the review, a .md path> — the just-do-it and check-it diffs since <sha, date or version>';
const REVIEW_RE = /^\s*(?:[-*>]\s*)?(?:\*\*)?REVIEW(?:\*\*)?\s*:.*?[\w./\\-]+\.md\b.*?\bsince\s+(?:[0-9a-f]{7,40}\b|\d{4}-\d{2}-\d{2}\b|v?\d+\.\d+(?:\.\d+)?\b)/i;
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

/** The prove-it areas a packet touches: [{ area, line }], each area once. title: the subject line or null; body: its logical lines (no TIER or
 * TOUCHES lines). A body match counts unless it is negated earlier on its line, sits in quotes or a strike, is a path cited at a line, or is on
 * a BASE:/SOURCES:/Evidence: line. */
function areasTouched(title, body) {
  const out = [];
  for (const [area, inBody, inTitle] of AREAS) {
    // a subject word that only dates the work ("after the install", packet_t180_theme_colours_A) is not the subject
    const subject = title && unquoted(title).replace(/\b(?:after|before|since|until|from)\s+(?:the\s+|his\s+|an?\s+|its\s+)?[\w.-]+/gi, ' ');
    if (subject && inTitle && inTitle.test(subject)) { out.push({ area, line: title.trim() }); continue; }
    let hit = null;
    for (const raw of body) {
      if (CITED.test(raw)) continue;
      const line = unquoted(raw);
      const g = new RegExp(inBody.source, inBody.flags.includes('g') ? inBody.flags : inBody.flags + 'g');
      for (let m; (m = g.exec(line));) {
        const tok = /^[^\s`'"()\],;]*/.exec(line.slice(m.index))[0];
        // a test file's path is run, not touched (a check-it lap runs a hook's own tests)
        if (!NEGATION.test(line.slice(0, m.index)) && !/:\d/.test(tok) && !/(?:\.test|\.spec|\.mutants|_test)\.[cm]?[jt]s$/i.test(tok)) { hit = raw.trim(); break; }
        if (m[0].length === 0) g.lastIndex++;
      }
      if (hit) break;
    }
    if (hit) out.push({ area, line: hit });
  }
  return out;
}

/** The test files a body names, each once by its base name; a row taken from a hand-back's evidence is cited, not run. */
const testFilesIn = (body) => [...new Set(body.map(unquoted).flatMap((l) => (l.match(TEST_FILE) || []).filter((p) => !/(?:^|[\\/])handback[\\/]/i.test(p))).map((f) => path.basename(f.replace(/\\/g, '/'))))];

/** The date in a packet's file name (YYYY-MM-DD), or null. */
const dateOf = (name) => { const m = /(\d{4}-\d{2}-\d{2})/.exec(String(name || '')); return m ? m[1] : null; };

/**
 * The rule. text: the packet as it would be; name: its file name. Returns { decision: 'allow' | 'deny', reason?, tier?, why? }.
 * Pure: no file system, no clock.
 */
function decide(text, { name, prior } = {}) {
  const d = dateOf(name);
  // prior: the packet's text before this write, null for a new packet, left out when not said (the date then decides alone). A date exempts
  // only a packet that exists: a new one is judged whatever date its name carries.
  if (d && d < GATE_SINCE && prior !== null) return { decision: 'allow', why: 'dated before the gate' };
  const byName = !(d && d < NAMED_SINCE && prior !== null);
  const lines = String(text).split(/\r?\n/);
  const refuse = (msg) => ({ decision: 'deny', reason: `tier gate (D688): ${name || 'this packet'} is refused. ${msg}\nWhy: consonance/src-tauri/brief/COMMITTEE.md, the tiers; the packet states its tier once, and the gate keeps it.` });

  // the top TIER line
  const top = lines.slice(0, TOP_LINES);
  const topLine = top.find((l) => TIER_START.test(l));
  if (!topLine) return refuse(`It has no TIER line in its first ${TOP_LINES} lines. Add one near the top:\n  ${FORM}`);
  const t0 = parseTier(topLine);
  if (!t0) return refuse(`Its TIER line is not in the form the gate reads:\n  ${topLine.trim()}\nWrite it as:\n  ${FORM}`);
  const anyNo = (t) => t.seen === 'no' || t.cheap === 'no';
  const body = logical(lines.filter((l) => !TIER_START.test(l) && !/^\s*(?:[-*>]\s*)?(?:\*\*)?TOUCHES(?:\*\*)?\s*:/i.test(l)));
  const titleLine = lines.slice(0, TOP_LINES).find((l) => /^\s*#\s/.test(l)) || null;
  const titled = titleNames(titleLine);
  const proveTitled = (t) => `TIER: prove it (${titled}) — seen at once: ${t.seen}; cheap to undo: ${t.cheap}`;
  if (byName) {
    if (t0.tier === 'prove it' && !namesCategory(t0.category)) {
      const said = t0.category ? `It says prove it (${t0.category}), and "${t0.category}" is not on the list of what prove it is for` : 'It says prove it, and names nothing it touches from the list of what prove it is for';
      // the advice is the line that would pass: check it is refused for a prove-it area, and may carry no harness
      const touched = areasTouched(titleLine, body), heavy = firstHit(body, HARNESS), run = testFilesIn(body);
      const nameIt = `name what it touches:\n  ${NAMED_FORM}`, asCheck = `write it as check it:\n  TIER: check it — seen at once: ${t0.seen}; cheap to undo: ${t0.cheap}`;
      const advice = titled ? `Its title names ${titled}, so write it as:\n  ${proveTitled(t0)}`
        : touched.length ? `It touches a prove-it area (${touched.map((h) => h.area).join(', ')}), which check it may not, so ${nameIt}`
        : (t0.category ? `Either ${nameIt}\nor, if it touches none of them, ${asCheck}` : `Either ${asCheck}\nor, if it does touch one of those, ${nameIt}`)
          + (heavy ? `\nAs check it, it drops ${heavy.what} (check it runs the touched files' own tests, one or two):\n  ${heavy.line}` : '')
          + (run.length > 2 ? `\nAs check it, it names one or two test files, not ${run.length} (${run.join(', ')}).` : '');
      return refuse(`${said}: ${CATEGORIES.join(', ')}.\n  ${t0.line}\n${advice}\nRemoving code is not on the list; deletes are deletes of data.${prior === null ? '' : ' After a miss, a section headed "Amended" may raise the tier, saying what went wrong.'}`);
    }
    if (anyNo(t0) && t0.tier === 'just do it') return refuse(`It says "just do it", but a mistake that is not seen at once or not cheap to undo is check it:\n  ${t0.line}\nIt is prove it only when it touches one of: ${CATEGORIES.join(', ')}.`);
  } else {
    if (anyNo(t0) && t0.tier !== 'prove it') return refuse(`It says "${t0.tier}", but a mistake that is not seen at once or not cheap to undo is prove it:\n  ${t0.line}`);
    if (!anyNo(t0) && t0.tier === 'prove it' && t0.category != null && !namesCategory(t0.category)) return refuse(`It says prove it (${t0.category}), and "${t0.category}" is not a prove-it category. With "seen at once: yes; cheap to undo: yes", prove it stands only by its category, one of: ${CATEGORIES.slice(0, -1).join(', ')}, a gate (~/.claude/CLAUDE.md, the tiers):\n  ${t0.line}`);
    if (!anyNo(t0) && t0.tier === 'prove it' && !namesCategory(t0.category)) return refuse(`It says prove it, yet a mistake would be seen at once and is cheap to undo:\n  ${t0.line}\nEscalate on failure, never by default: start at just do it or check it, and raise it in a section headed "Amended" that says what went wrong. Prove it by category (export, geometry, stored data, install, push, release, credentials, concurrency, a gate) names it: TIER: prove it (install) — seen at once: yes; cheap to undo: yes`);
  }

  // Amended sections: the last TIER line in them is the tier now; a TOUCHES line in them is the under-tiering override
  let tierNow = t0, amendedAt = lines.findIndex((l) => AMENDED.test(l));
  const overrides = [];
  if (amendedAt >= 0) {
    for (let i = amendedAt; i < lines.length; i++) {
      if (!AMENDED.test(lines[i])) continue;
      let end = lines.findIndex((l, j) => j > i && HEADING.test(l) && !/^\s*#{4,6}\s/.test(l));
      if (end < 0) end = lines.length;
      const sec = lines.slice(i + 1, end);
      for (const l of sec) {
        const o = TOUCHES_RE.exec(unquoted(l));
        if (o && !NOT_A_REASON.test(o[2].trim()) && !NOT_A_REASON.test(o[3].trim())) overrides.push(o[1]);
      }
      const tl = sec.find((l) => TIER_START.test(l));
      if (!tl) continue;
      const t = parseTier(tl);
      if (!t) return refuse(`Its Amended TIER line is not in the form the gate reads:\n  ${tl.trim()}\nWrite it as:\n  ${FORM}`);
      const said = sec.filter((l) => l.trim() && !TIER_START.test(l));
      if (rank(t.tier) > rank(tierNow.tier) && said.length === 0) return refuse(`Its Amended section raises the tier to ${t.tier} without saying what went wrong. A raise follows a miss: name it.`);
      if (rank(t.tier) < rank(tierNow.tier) && anyNo(t) && (byName ? t.tier === 'just do it' : t.tier !== 'prove it')) return refuse(`Its Amended section lowers the tier to ${t.tier}, but says a mistake is not seen at once or not cheap to undo:\n  ${t.line}`);
      // a raise without a name follows a miss, and a new packet has had none
      if (byName && prior === null && t.tier === 'prove it' && rank(t.tier) > rank(tierNow.tier) && !namesCategory(t.category)) return refuse(`Its Amended section raises it to prove it${t.category ? ` (${t.category})` : ''}, and names nothing from the list of what prove it is for: ${CATEGORIES.join(', ')}.\n  ${t.line}\nA raise without a name follows a miss, and a new packet has had none. Name what it touches, or leave it ${tierNow.tier}.`);
      // on a packet that exists, a raise after a miss needs no name; a name it does give is held to the list
      if (byName && t.tier === 'prove it' && t.category && !namesCategory(t.category)) return refuse(`Its Amended section says prove it (${t.category}), and "${t.category}" is not on the list of what prove it is for: ${CATEGORIES.join(', ')}.\n  ${t.line}\nName one of those, or leave the brackets out: a raise after a miss says what went wrong, and needs no name.`);
      tierNow = t;
    }
  }

  // Amended 11:4x: under-tiering. A prove-it area touched by a lower tier is refused unless an Amended TOUCHES line names it with both reasons.
  if (tierNow.tier !== 'prove it') {
    const open = areasTouched(titleLine, body).filter((h) => !overrides.some((o) => AREAS.find((a) => a[0] === h.area)[3].test(o)));
    if (open.length) {
      const named = open.map((h) => h.area).join(', ');
      return refuse(`It is ${tierNow.tier}, and it touches a prove-it area: ${named}.\n${open.map((h) => `  ${h.area}: ${h.line}`).join('\n')}\nRaise it to prove it, naming what it touches (one of: ${CATEGORIES.join(', ')}):\n  ${NAMED_FORM}\nor, if the touched part is genuinely visible and cheap to undo, say why in a section headed "Amended":\n  ${TOUCHES_FORM.replace('<area>', open[0].area)}`);
    }
  }

  // the names with no area to under-tier: the title's own word, beside a "no", is what prove it is for
  if (byName && tierNow.tier === 'check it' && anyNo(tierNow) && titled) {
    return refuse(`It is check it with a "no" in its answers, and its title names ${titled}, which prove it is for:\n  ${titleLine.trim()}\n  ${tierNow.line}\nWrite it as:\n  ${proveTitled(tierNow)}`);
  }

  // Amended 11:4x: the review net. A release packet names its review of the just-do-it and check-it diffs since the last review.
  const releaseByTier = [t0, tierNow].some((t) => t.category && categoryParts(t.category).some((c) => isCategory(c) && /releas/i.test(c)));
  if ((titleLine && RELEASE_TITLE.test(unquoted(titleLine))) || releaseByTier) {
    if (!lines.some((l) => REVIEW_RE.test(unquoted(l)))) return refuse(`It is a release packet and names no review of the just-do-it and check-it diffs since the last review (COMMITTEE.md:103). Add:\n  ${REVIEW_FORM}\nThe release still runs the full suite once.`);
  }

  if (tierNow.tier !== 'prove it' && !(d && d < ONE_RUN_SINCE)) {
    const hit = firstHit(body.filter((l) => !/\bbugs?\b/i.test(l) && !/(?:^|[\\/])handback[\\/]/i.test(l)), TEST_RUN);
    if (hit) return refuse(`It is ${tierNow.tier}, and orders ${hit.what}:\n  ${hit.line}\nTake the line out. The builder builds it and looks at it once; its tests run one time, at Harmonia's landing. A test for a bug that was found may stay, on a line that says "bug".`);
  }
  if (tierNow.tier === 'just do it') {
    const hit = firstHit(body, HEAVY);
    if (hit) return refuse(`It is just do it, and carries ${hit.what}:\n  ${hit.line}\nA just-do-it lap is made, looked at and handed back; heavier checks come after a miss, in an Amended section that raises the tier. A step kept as a trace can be struck through (~~…~~).`);
  } else if (tierNow.tier === 'check it') {
    const hit = firstHit(body, HARNESS);
    if (hit) return refuse(`It is check it, and carries ${hit.what}:\n  ${hit.line}\nCheck it runs the touched files' own tests, one or two, and no harness.`);
    const files = testFilesIn(body);
    if (files.length > 2) return refuse(`It is check it, and names ${files.length} test files (${files.join(', ')}); check it runs one or two, the touched files' own.`);
  }
  return { decision: 'allow', tier: tierNow.tier };
}

// ── THE LAP RULE (L306, 2026-12-06) ────────────────────────────────────────────────────────────────────────────────────
// WHY. His rule (12-06 02:52; exo_memory/loop/LAP.md): a lap is one substantial chunk of a project, only one is open at a time, and the panes
// work it as mini laps. That night L302 to L305 ran at once, one per pane, and the rule held in memory did not hold, so it goes where the tier
// rule went. Packet: exo_memory/loop/packet_room_lap_gate_2026-12-06.md ("A — the packet gate"); the fix round is the librarian's 05:0x rulings on
// O's second read (exo_memory/librarian/2026-12-06.laptop.md; exo_memory/handback/p-l306-read-O_2026-12-06.md §3).
// THE RULE (decideLap). A packet dated LAP_SINCE or later by its file name carries `LAP: <id> — <chunk>` in its first 15 lines (C's lapLine,
// consonance/tools/lap-open.js). Its lap id must be in the OPEN SET: C's openSet(repoDir, machine) over the room's checkout, the rows of this
// machine that are `open`, `parallel` (F2), or landed and not yet on origin/main. A lap id not in the set is refused, also when the set is empty
// ("open its row in LAP.md first"; F3), so the window after a landing does not let two laps start. A lap whose row is `parallel` passes only
// with his words on the packet's line `PARALLEL: "<his words>" (<date>, <path>)` (LAP.md: parallel is "written only with his words on the
// packet's PARALLEL: line"); any quote pair closing right before " (" carries them (F6), and a line inside a fenced block does not count (F7).
// An edit or commit that keeps the lap id the packet already had (on disk, or at HEAD) is not judged again: it was admitted when written, and a
// landed lap's packet can still be amended.
// FAILS OPEN, with an allow-error row AND one visible line ("LAP gate off: cannot load lap-open.js (<path>)"), when the room's lap-open.js cannot
// be loaded, has no openSet or lapLine, or throws: the gate is never silently absent. The room is repoRoot() (FERRY_REPO, else room_path), never
// the pane's cwd; the machine is CONSONANCE_MACHINE, else machine_tag, else none, never the host name. With none, C's openSet reads each
// machine's newest open row plus every parallel row (F12): not "fail closed" both ways, since an untagged seat admits the other machine's open
// lap too; the refusal says the read was room-wide (B3). F10: while C's ledgerFaults(repoDir, machine) reports a row whose status the ledger does not define,
// every lap is refused, naming the row and the word, so a typo cannot open a lap.
const LAP_SINCE = '2026-12-06';
const PARALLEL_FORM = 'PARALLEL: "<his words>" (<YYYY-MM-DD>, <the path that records them>)';
// B4: a ">"-quoted line is not read (F4's rule for LAP lines); B5: the colon inside or outside the bold, as TIER_RE reads TIER
const PARALLEL_START = /^\s*(?:[-*]\s*)?(?:\*\*)?PARALLEL(?::(?:\*\*)?|(?:\*\*)?\s*:)\s*/i;
// F6: the date and path in parentheses after the words; greedy, so the LAST " (date, …)" on the line closes the words
const PARALLEL_TAIL = /^(.*)\s\(\s*(\d{4}-\d{2}-\d{2})\b[^,()]*,\s*([^()]+?)\s*\)/;
const QUOTE_PAIRS = [['"', '"'], ['“', '”'], ["'", "'"], ['‘', '’'], ['«', '»']];
const FENCE = /^\s*(`{3,}|~{3,})/;   // B6: a fence closes only on its own kind, at least as long as its opener
const sameLap = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
/** Whether a packet's name dates it on or after LAP_SINCE, or not at all (as the tier rule holds undated packets). B1: the date exempts only a
 * packet that already exists (prior on disk, or at HEAD for a commit); decideLap and the hook check that. */
const lapDue = (name) => { const d = dateOf(name); return !(d && d < LAP_SINCE); };

/** The packet's PARALLEL line outside fenced blocks: { ok, line } (ok when his words sit in a quote pair that closes right before " (", and the
 * date and path are given), or null when it has none. */
function parallelLine(lines) {
  const at = [];
  let fence = null;   // the open fence's run of marks, or null
  for (const l of lines) {
    const f = FENCE.exec(l);
    if (f && !fence) { fence = f[1]; continue; }
    if (f && f[1][0] === fence[0] && f[1].length >= fence.length) { fence = null; continue; }
    if (!fence && PARALLEL_START.test(l)) at.push(l);
  }
  for (const l of at) {
    const m = PARALLEL_TAIL.exec(l.replace(PARALLEL_START, ''));
    if (!m || !/[\\/]|\.md\b/i.test(m[3])) continue;
    const words = m[1];
    if (QUOTE_PAIRS.some(([o, c]) => words.length > 2 && words.startsWith(o) && words.endsWith(c) && /[A-Za-z]/.test(words.slice(1, -1)))) return { ok: true, line: l.trim() };
  }
  return at.length ? { ok: false, line: at[0].trim() } : null;
}

/**
 * The lap rule. text: the packet as it would be; name: its file name; set: openSet's answer (the open rows here, [{ id, status, chunk }]);
 * lapLine: C's reader; prior: the packet's text before this write (null for a new packet); machine: the machine the set was read for, null when
 * none is set (the set is then each machine's newest open row plus every parallel row, and the refusal says so; B3, F12), omitted when not
 * said; faults: ledgerFaults's answer ([{ id, machine, word, row }], F10), each refusing every lap. Returns { decision: 'allow' | 'deny', reason?, lap?,
 * why? }. Pure.
 */
function decideLap(text, { name, set, lapLine, prior, machine, faults } = {}) {
  if (!lapDue(name) && prior != null) return { decision: 'allow', why: 'dated before the lap gate' };
  const lap = lapLine(String(text));
  const refuse = (msg) => ({ decision: 'deny', lap: lap ? lap.id : null, reason: `lap gate (L306): ${name || 'this packet'} is refused. ${msg}\nWhy: exo_memory/loop/LAP.md; one lap is open at a time on a machine, and the panes work it as mini laps (his rule, 2026-12-06 02:52).` });
  const open = Array.isArray(set) ? set : [];
  const named = open.map((r) => `${r.id}${r.status === 'parallel' ? ' (parallel)' : ''}${r.chunk ? ` — ${r.chunk}` : ''}`);
  const openSays = (!open.length ? 'no lap is open here' : open.length === 1 ? `${open[0].id} is open here (${named[0]})` : `${open.map((r) => r.id).join(' and ')} are open here (${named.join('; ')})`)
    + (machine === null ? ' (no machine set: CONSONANCE_MACHINE or machine_tag; read room-wide)' : '');
  if (!lap) return refuse(`It has no LAP line in its first ${TOP_LINES} lines. Add one near the top, naming the lap it is a piece of:\n  LAP: <id> — <the chunk>\nNow ${openSays}.`);
  const bad = Array.isArray(faults) ? faults : [];
  if (bad.length) return refuse(`LAP.md has a fault: ${bad.map((f) => (f.id ? `row ${f.id} has the status "${f.word}", a word the ledger does not define (open, parallel, landed, dropped)` : `a row with no id${f.word ? ` (status "${f.word}")` : ''}`)).join('; ')}. Every lap is refused until the row is fixed, so a broken row opens nothing (F10).`);
  const was = prior == null ? null : lapLine(String(prior));
  if (was && sameLap(was.id, lap.id)) return { decision: 'allow', lap: lap.id, why: 'lap id unchanged' };
  const row = open.find((r) => sameLap(r.id, lap.id));
  const openRow = open.find((r) => String(r.status).toLowerCase() !== 'parallel');   // A7: the open lap, not whichever row the set lists first
  if (!row) return refuse(`It is for ${lap.id}; ${openSays}, and ${lap.id} is not: open its row in LAP.md first. A packet while a lap is open is a mini lap of that lap${openRow ? ` (write LAP: ${openRow.id})` : ''}. A second lap at once is his to ask for: a \`parallel\` row in LAP.md, with his words on this packet's line\n  ${PARALLEL_FORM}`);
  if (String(row.status).toLowerCase() !== 'parallel') return { decision: 'allow', lap: lap.id };
  const par = parallelLine(String(text).split(/\r?\n/));
  if (par && par.ok) return { decision: 'allow', lap: lap.id, why: 'parallel' };
  if (par) return refuse(`Its row is parallel, and its PARALLEL line is not in the form the gate reads (his words in a quote pair that closes right before " (", the date, the path):\n  ${par.line}\nWrite it as:\n  ${PARALLEL_FORM}`);
  return refuse(`Its row is parallel, and a parallel lap carries his words (LAP.md). Add, outside any fenced block:\n  ${PARALLEL_FORM}`);
}

// ── THE SPLIT RULE (D729, 2026-12-16) ──────────────────────────────────────────────────────────────────────────────────
// WHY. Three times (09-27, 12-06, 12-16) a lap went out to two panes while the rest sat idle; the rule lived in memory and did not fire at dispatch
// (librarian/2026-12-16.laptop.md:111). The split is the chair's (:113), so the line is in the chair's packets, and this gate keeps it there.
// THE RULE (decideSplit). A packet carries, anywhere outside a fenced block and not ">"-quoted, `SPLIT: <each of the four builders: its piece, or why none>`,
// with something said: an empty line or a bare placeholder (none, n/a, -, TBD, the form's own <…>) is refused. Packets written before the gate
// are not re-judged: one whose text before this write (prior on disk, or at HEAD for a commit) had no SPLIT line is allowed. The date is not
// read, so a new packet given an old date is judged (the lap rule's B1).
const SPLIT_FORM = 'SPLIT: <each of the four builders: its piece, or why none>';
const SPLIT_START = /^\s*(?:[-*]\s*)?(?:\*\*)?SPLIT(?::(?:\*\*)?|(?:\*\*)?\s*:)\s*/i;
const SPLIT_EMPTY = /^(?:[-–—?.\s]*|n\/?a|none|tbd|todo|<[^>]*>)\.?$/i;
/** The packet's SPLIT lines outside fenced blocks: [{ said, line }]. */
function splitLines(lines) {
  const at = [];
  let fence = null;
  for (const l of lines) {
    const f = FENCE.exec(l);
    if (f && !fence) { fence = f[1]; continue; }
    if (f && f[1][0] === fence[0] && f[1].length >= fence.length) { fence = null; continue; }
    if (!fence && SPLIT_START.test(l)) at.push({ said: l.replace(SPLIT_START, '').replace(/\*\*/g, '').trim(), line: l.trim() });
  }
  return at;
}
/** The split rule. text: the packet as it would be; name: its file name; prior: its text before this write (null for a new packet). Pure. */
function decideSplit(text, { name, prior } = {}) {
  const refuse = (msg) => ({ decision: 'deny', reason: `split gate (D729): ${name || 'this packet'} is refused. ${msg}\nWhy: librarian/2026-12-16.laptop.md:111-113; every lap is split across the four builders, and the chair's packet says how.` });
  if (prior != null && !splitLines(String(prior).split(/\r?\n/)).length) return { decision: 'allow', why: 'written before the split gate' };
  const at = splitLines(String(text).split(/\r?\n/));
  if (!at.length) return refuse(`It has no SPLIT line. Add one, outside any fenced block, naming each builder's piece or why it has none:\n  ${SPLIT_FORM}`);
  if (at.every((s) => SPLIT_EMPTY.test(s.said))) return refuse(`Its SPLIT line says nothing:\n  ${at[0].line}\nName each builder's piece, or why it has none:\n  ${SPLIT_FORM}`);
  return { decision: 'allow' };
}

// ── THE ONE-LANDING RULE ───────────────────────────────────────────────────────────────────────────────────────────────
// WHY. One landing per lap, at its end: green work waits on its branch and the lander lands once. The rule was prose, and one removal took seven
// passes and six full landings in a day. A landing before the lap's end says who needs it on main, on the packet that orders it.
// WHAT IT READS. The app has no notion of a landing packet, so the gate reads the room's own convention: a packet named
// packet_<lap>_land<n>_… (or _reland<n>_), the landing straight after the lap id, whose title is addressed to the lander.
// A LAP HAS HAD A LANDING when, in the packet's own tree, (1) another landing packet carries the same lap id, or (2) a landing hand-back of that
// lap is in (handback/p-<lap>-land<n>-<seat>_<date>.md) that is not this packet's own. Its own is read from its file name:
// packet_<lap>_land<n>_… hands back as p-<lap>-land<n>-<seat>, on or after the packet's date. A landing that carries the MID-LAP LANDING
// line, and its hand-back, do not count against the lap's one. A packet whose own hand-back is in has landed and is not judged again; nor is
// an edit to a packet that was already the lap's landing, for (1): a later sibling does not un-admit the first.
// ITS OTHER WORK IS STILL OUT when a landing packet is written NEW into a pass this machine's ledger shows as partly in and partly out: the
// graph registered last for the lap, read as the app reads it (passState). The packet written as a pass opens passes: nothing is in yet. One
// written when the pass is over passes too.
// WHAT IT CANNOT KNOW, AND ALLOWS. A landing ordered by a message, by a section inside a lap packet, or by a landed packet used again, writes
// no landing packet. A pass on the other machine is not in this ledger. Whether a hand-back that is in says the landing was held: a verdict
// line of HOLD has been written over a landing that was pushed, so the gate reads names only, and a retry goes on the landing's own packet.
const LANDING_SINCE = '2026-12-22';
const MIDLAP_FORM = 'MID-LAP LANDING: <who> needs <what> on main, because <why>';
const LANDING_NAME = /^packet_([a-z]+\d+[a-z0-9]*)_((?:re)?land\d*)[_.]/i;
const LANDER = /\bharmonia\b|\bthe lander\b/i;
const MIDLAP_START = /^\s*(?:[-*]\s*)?(?:\*\*)?MID-LAP LANDING(?::(?:\*\*)?|(?:\*\*)?\s*:)\s*/i;
// "on origin/main" is read, and so are words between "main" and "because"
const MIDLAP_RE = /^(.+?)\s+needs?\s+(.+?)\s+on\s+(?:origin\/)?main\b.*?\bbecause\s+(.+)$/i;
const landingDue = (name) => { const d = dateOf(name); return !(d && d < LANDING_SINCE); };
/** Whether a packet is a landing packet: named so, and its title (its first # heading near the top, else the first line that says anything)
 * addressed to the lander. */
const isLanding = (name, text) => {
  if (!LANDING_NAME.test(String(name || ''))) return false;
  const lines = String(text).split(/\r?\n/);
  return LANDER.test(lines.slice(0, TOP_LINES).find((l) => /^\s*#\s/.test(l)) || lines.find((l) => l.trim()) || '');
};
/** The packet's MID-LAP LANDING lines outside fenced blocks: { ok, line } (ok when who, what and why are each said), or null when it has none. */
function midLapLine(lines) {
  const said = [];
  let fence = null;
  for (const l of lines) {
    const f = FENCE.exec(l);
    if (f && !fence) { fence = f[1]; continue; }
    if (f && f[1][0] === fence[0] && f[1].length >= fence.length) { fence = null; continue; }
    if (!fence && MIDLAP_START.test(l)) said.push(l);
  }
  for (const l of said) {
    const m = MIDLAP_RE.exec(l.replace(MIDLAP_START, '').replace(/\*\*/g, '').trim());
    if (m && m.slice(1).every((part) => !SPLIT_EMPTY.test(part.trim().replace(/\.+$/, '')))) return { ok: true, line: l.trim() };
  }
  return said.length ? { ok: false, line: said[0].trim() } : null;
}
/** A landing read from a hand-back's file name: { stem, lap, date }, lower case, for p-<lap>-land<n>-<seat>_<date>.md or a re-landing; null
 * for any other file or folder. The seat is one letter straight after it, so a piece whose name starts the same way (landing-<piece>,
 * land-read-<seat>, landmark) is not one. */
function landingOf(file) {
  const m = /^(p-([a-z]+\d+[a-z0-9]*)-(?:re)?land\d*-[a-z])(?![a-z0-9])(?:_(\d{4}-\d{2}-\d{2}))?[^/\\-]*\.md$/i.exec(String(file || ''));
  return m ? { stem: m[1].toLowerCase(), lap: m[2].toLowerCase(), date: m[3] || null } : null;
}
/** Whether a landing hand-back is a landing packet's own, by the packet's file name. One dated before the packet is an earlier landing's. */
const ownLanding = (name) => {
  const m = LANDING_NAME.exec(String(name || '')), since = dateOf(name);
  if (!m) return () => false;
  const stem = new RegExp(`^p-${m[1].toLowerCase()}-${m[2].toLowerCase()}-[a-z]$`);
  return (h) => stem.test(h.stem) && !(h.date && since && h.date < since);
};

/**
 * The one-landing rule. text: the packet as it would be; name: its file name; prior: its text before this write (null for a new packet, left
 * out when not said); lapLine: the room's reader; others: the landing-named packets in its folder, [{ name, text }]; handbacks: the file names
 * in the hand-back folder of its tree; pass: the lap's pass in this machine's ledger, { in: [pieces], out: [pieces] }, or null when it is not
 * known. Returns { decision: 'allow' | 'deny', reason?, lap?, why? }. Pure.
 */
function decideLanding(text, { name, prior, lapLine, others, handbacks, pass } = {}) {
  if (!isLanding(name, text)) return { decision: 'allow', why: 'not a landing packet' };
  if (!landingDue(name) && prior !== null) return { decision: 'allow', why: 'dated before the rule' };
  const lap = typeof lapLine === 'function' ? lapLine(String(text)) : null;
  if (!lap) return { decision: 'allow', why: 'no lap read' };
  const mid = midLapLine(String(text).split(/\r?\n/));
  if (mid && mid.ok) return { decision: 'allow', lap: lap.id, why: 'mid-lap landing, named' };
  const landed = (Array.isArray(handbacks) ? handbacks : []).map(landingOf).filter(Boolean);
  // a new file cannot have landed yet: a hand-back that reads as its own is an earlier landing's
  if (prior !== null && landed.some(ownLanding(name))) return { decision: 'allow', lap: lap.id, why: 'its own landing is in' };
  const beside = (Array.isArray(others) ? others : [])
    .filter((o) => o && String(o.name).toLowerCase() !== String(name || '').toLowerCase() && isLanding(o.name, o.text))
    .filter((o) => { const l = lapLine(String(o.text)); return l && sameLap(l.id, lap.id); })
    .map((o) => ({ name: o.name, named: !!(midLapLine(String(o.text).split(/\r?\n/)) || {}).ok, own: ownLanding(o.name) }));
  const was = prior == null ? null : lapLine(String(prior));
  const admitted = !!was && sameLap(was.id, lap.id) && isLanding(name, prior) && !(midLapLine(String(prior).split(/\r?\n/)) || {}).ok;
  const had = [];
  if (!admitted) had.push(...beside.filter((o) => !o.named).map((o) => o.name));
  had.push(...landed.filter((h) => h.lap === lap.id.toLowerCase() && !beside.some((o) => o.named && o.own(h))).map((h) => `the hand-back ${h.stem}`));
  // written new into a pass that is partly in: a landing now is before the lap's end
  const early = prior === null && pass && Array.isArray(pass.in) && Array.isArray(pass.out) && pass.in.length > 0 && pass.out.length > 0;
  if (!had.length && !early) return { decision: 'allow', lap: lap.id };
  const why = had.length ? `${lap.id} has already had a landing (${had.join(', ')}).` : `${lap.id}'s other work is still out (out: ${pass.out.join(', ')}; in: ${pass.in.join(', ')}).`;
  const form = mid ? `Its MID-LAP LANDING line is not in the form the gate reads (who, what and why, each said):\n  ${mid.line}\nWrite it as:` : 'A landing before the lap\'s end says who needs it. Add, outside any fenced block:';
  const where = had.length && beside.some((o) => !o.named) ? '\non this packet, or on the earlier landing\'s packet if that one was the early landing.' : (had.length ? '' : '\nor write the lap\'s landing packet when the rest is in.');
  return { decision: 'deny', lap: lap.id, reason: `landing gate: ${name || 'this packet'} is refused. ${why} One landing per lap, at its end: green work waits on its branch and the lander lands once. ${form}\n  ${MIDLAP_FORM}${where}\nWhy: consonance/GATES.md, "The packet gate".` };
}
/** What decideLanding reads from a packet's own tree: the landing-named packets in its folder and the hand-back folder's file names. A folder
 * it cannot read gives none (the rule then allows). */
function landingContext(loopDir) {
  const others = [], handbacks = [];
  try {
    for (const f of fs.readdirSync(loopDir)) {
      if (!LANDING_NAME.test(f)) continue;
      try { others.push({ name: f, text: fs.readFileSync(path.join(loopDir, f), 'utf8') }); } catch (_) { /* unread: not counted */ }
    }
  } catch (_) { /* no folder: none beside it */ }
  try { handbacks.push(...fs.readdirSync(path.join(loopDir, '..', 'handback'))); } catch (_) { /* no hand-backs */ }
  return { others, handbacks };
}
/** The id the app's ledger files a packet's pass under: its LEDGER ID where the packet gives one near the top, else its lap id. */
const ledgerId = (text, lapId) => (/\bLEDGER ID:\s*\**\s*([A-Za-z]+\d+[A-Za-z0-9]*)/.exec(String(text).split(/\r?\n/).slice(0, TOP_LINES).join('\n')) || [null, lapId])[1];
/** A lap's pass as this machine's ledger has it, read as the app reads it: { in, out } over the pieces of the graph registered last for the
 * lap. in: the pieces that have handed on under that registration, green or red. out: the pieces the pass still waits for: no hand-on under
 * that registration or one it extends, and not below a red (what sits below a red never hands on, and the app does not wait for it). null when
 * it cannot be read: no data folder, no room, no registration here, or a graph file that is not the one registered (the rule then allows). */
function passState(id) {
  try {
    const data = dataDir(), room = repoRoot();
    if (!data || !room || !id) return null;
    const rows = (file, has) => fs.readFileSync(path.join(data, file), 'utf8').split('\n').filter((l) => l.includes(has))
      .map((l) => { try { return JSON.parse(l); } catch (_) { return null; } }).filter((r) => r && sameLap(r.lap, id));
    const registered = rows('graph-registry.jsonl', '"digest"'), last = registered[registered.length - 1];
    if (!last || typeof last.path !== 'string' || !last.digest) return null;
    const raw = fs.readFileSync(path.join(room, last.path));
    // a registration's digest is its graph file's git blob id: a file saved since, and not yet registered, is not this pass's graph
    if (crypto.createHash('sha1').update(`blob ${raw.length}\0`).update(raw).digest('hex') !== String(last.digest)) return null;
    const graph = JSON.parse(raw.toString('utf8'));
    const pieces = (graph.nodes || []).map((n) => n && n.id).filter((n) => typeof n === 'string');
    if (!pieces.length) return null;
    const digests = new Set([last.digest]);
    for (let r = last; r && r.extends && !digests.has(r.extends);) { digests.add(r.extends); r = registered.find((x) => x.digest === r.extends); }
    const handed = rows('lap.jsonl', '"graph-edge"').filter((r) => r.chain === 'graph-edge' && digests.has(r.digest) && pieces.includes(r.from));
    const red = new Set(handed.filter((r) => r.ok === false).map((r) => r.from)), below = new Set();
    for (let grew = true; grew;) {
      grew = false;
      for (const e of graph.edges || []) if (e && (red.has(e.from) || below.has(e.from)) && !below.has(e.to)) { below.add(e.to); grew = true; }
    }
    const now = new Set(handed.filter((r) => r.digest === last.digest).map((r) => r.from)), ever = new Set(handed.map((r) => r.from));
    return { in: pieces.filter((n) => now.has(n)), out: pieces.filter((n) => !ever.has(n) && !below.has(n)) };
  } catch (_) { return null; }
}

// ── THE READ FIRST RULE ────────────────────────────────────────────────────────────────────────────────────────────────
// WHY. A builder that is not handed what is already known works it out again, or builds against it. The research a packet rests on is named in
// its READ FIRST list, by whoever writes the packet, before a pane gets it.
// THE RULE (decideReadFirst). The packet has a READ FIRST list: a heading (its block runs to the next heading of its own level or above, so a
// sub-heading stays inside it), else a line "READ FIRST: …" (its block runs to a blank line or a heading; a bare "READ FIRST:" starts at its
// first line that says anything). The block names research: a file in research/ that is not its index, a web address, or an arXiv id.
// Or the list says none was found and what was searched, on one line or as two of its items. The name is read in any case ("Read first"),
// after a list number, and as a bold line of its own. Fenced and ">"-quoted lines are shown, not said, as in the other rules.
// NOT RE-JUDGED: a packet that exists under an earlier date, and one whose text before this write the rule would itself have refused.
// WHAT IT CANNOT KNOW, AND ALLOWS. Whether the research named is the right research, or exists; whether the search was made.
const READ_SINCE = '2026-12-22';
const NONE_FORM = 'READ FIRST: no research found — searched: <where, and for what>';
const READ_HEAD = /^\s*#{1,6}\s*(?:\d+[.)]\s*)?(?:\*\*)?READ FIRST\b/i;
// "READ FIRST, every seat: …" is a list too; "READ FIRST opened: …" is what a hand-back answers
const READ_LINE = /^\s*(?:[-*]\s*|\d+[.)]\s*)?(?:\*\*)?READ FIRST\b(?!\s+opened)(?:[^:]{0,60}:|\s*\*\*\s*$)/i;
const RESEARCH_FILE = /(?:^|[\s`"'“‘(\[/\\])research[/\\]([^\s`"'“”‘’()\[\]<>|]+?\.md)\b/gi;
// the folder, then its files by their bare names: "in exo_memory/research/: a.md, b.md"
const RESEARCH_FOLDER = /(?:^|[\s`"'“‘(\[/\\])research[/\\][`"'”’]?\s*:(.*)$/i;
const PAPER = /\bhttps?:\/\/\w|\barXiv(?::\s*|\s+)\d+\.\d+/i;
// none found is said of the search: "nothing" alone counts only as the whole answer after a colon or a dash ("…: nothing."), never mid-sentence
const NONE_FOUND = /\bno\s+research\b|\bnone\s+in\b[^.;]{0,60}\bresearch\b|\bno\b[^.;]{0,80}\bresearch\b[^.;]{0,80}\b(?:found|exists?)\b|\b(?:nothing|none)\s+(?:was\s+|were\s+)?found\b|\bfound\s+(?:nothing|none)\b|\bturned\s+up\s+(?:nothing|none)\b|[:;,—–-]\s*(?:nothing|none)\s*\.?\s*$/i;
const SEARCHED = /\b(?:searched|searches|search\s+of|looked\s+(?:in|at|for|through)|grepped)\b[\s:]*(.*)$/i;
/** The packet's READ FIRST lists, each as its lines with wrapped lines joined: every heading of that name and every line that opens one. A line
 * that only starts with the words is read as a list too, and names nothing, so every list is read and one that passes is enough. [] for none. */
function readFirstBlocks(text) {
  const said = [];
  let fence = null;
  for (const l of String(text).split(/\r?\n/)) {
    const f = FENCE.exec(l);
    if (f && !fence) { fence = f[1]; continue; }
    if (f && f[1][0] === fence[0] && f[1].length >= fence.length) { fence = null; continue; }
    if (!fence && !/^\s*>/.test(l)) said.push(l);
  }
  const blocks = [];
  said.forEach((l, at) => {
    const head = READ_HEAD.test(l);
    if (!head && !READ_LINE.test(l)) return;
    const level = head ? /#+/.exec(l)[0].length : 7, bare = !head && !l.replace(READ_LINE, '').trim();
    let end = said.length, begun = !bare;
    for (let i = at + 1; i < said.length; i++) {
      const h = /^\s*(#{1,6})\s/.exec(said[i]);
      if (h ? h[1].length <= level : !head && !said[i].trim() && begun) { end = i; break; }
      if (said[i].trim()) begun = true;
    }
    blocks.push(logical(said.slice(at, end)));
  });
  return blocks;
}
const isResearch = (p) => { const file = path.basename(p.replace(/\\/g, '/')); return /\w[^.]*\.md$/.test(file) && !/^index\.md$/i.test(file); };
const namesResearch = (block) => block.some((l) => PAPER.test(l) || [...l.matchAll(RESEARCH_FILE)].some((m) => isResearch(m[1]))
  || ((RESEARCH_FOLDER.exec(l) || ['', ''])[1].match(/(?<![\w./\\-])[\w.-]+\.md\b/g) || []).some(isResearch));
// the two may be one line of the list or two of its items: what counts is that the list says both. Quoted words say neither.
const saysNoneFound = (block) => block.some((l) => NONE_FOUND.test(unquoted(l))) && block.some((l) => {
  const m = SEARCHED.exec(l), where = m ? m[1].replace(/<[^>]*>/g, ' ').trim() : '';
  return (where.match(/\w/g) || []).length >= 3 && !SPLIT_EMPTY.test(where);
});
/** The READ FIRST rule. text: the packet as it would be; name: its file name; prior: its text before this write (null for a new packet, left out
 * when not said: the date then decides alone). Pure. */
function decideReadFirst(text, { name, prior } = {}) {
  const passes = (t) => readFirstBlocks(t).some((block) => namesResearch(block) || saysNoneFound(block));
  const d = dateOf(name);
  if (d && d < READ_SINCE && prior !== null) return { decision: 'allow', why: 'dated before the rule' };
  if (passes(text)) return { decision: 'allow' };
  if (prior != null && !passes(prior)) return { decision: 'allow', why: 'written before the rule' };
  const block = readFirstBlocks(text)[0];
  const what = block ? `Its READ FIRST list names no research:\n  ${block[0].trim().slice(0, 200)}` : 'It has no READ FIRST list, so it names no research.';
  return { decision: 'deny', reason: `read-first gate: ${name || 'this packet'} is refused. ${what}\nName in that list, outside any fenced block, the research the work rests on (exo_memory/research/<file>.md, a web address or an arXiv id), or say that none was found and what was searched:\n  ${NONE_FORM}\nWhy: consonance/GATES.md, "The packet gate".` };
}

// ── THE LEDGER'S OWN WRITE ─────────────────────────────────────────────────────────────────────────────────────────────
// WHY. One lap is open at a time on a machine, and the open set keeps only the newest open row, so a second open row shut the first lap: its
// orders were refused later, by gates that could not say why. The row is refused where it is written instead.
// THE RULE is the room reader's (lap-open.js, rowWriteFaults): a write may not open a row while another is open on its machine, nor make a row
// parallel without the words that asked for it. Judged on a Write, an Edit and a MultiEdit of the ledger, by the file before and after, and on a
// commit that carries it, by HEAD and what the commit would leave.
/** The refusal of a ledger write, from rowWriteFaults's answer (not empty): each row, what stands in its way, and what would pass. Pure. */
function ledgerRefusal(faults) {
  const second = faults.filter((f) => f.kind === 'second-open'), bare = faults.filter((f) => f.kind !== 'second-open');
  const says = [...second.map((f) => `It opens ${f.id} while ${f.other} is already open${f.machine ? ` on ${f.machine}` : ''}.`), ...bare.map((f) => `${f.id} is parallel, and its row does not carry the words that asked for it.`)];
  const worded = `in the row:\n  ${PARALLEL_FORM}`;
  const ways = [...(second.length ? [`Close the open row first, in this write or before it (landed <sha>, or dropped); or, for a lap he asked to run beside it, give the new row the status parallel, with his words ${worded}`] : []), ...(bare.length && !second.length ? [`Write his words ${worded}`] : [])];
  return `lap ledger gate: LAP.md is refused. ${says.join(' ')} One lap is open at a time on a machine.\n${ways.join('\n')}\nWhy: consonance/GATES.md, "The packet gate".`;
}

// ── the hook ───────────────────────────────────────────────────────────────────────────────────────────────────────

const isPacket = (p) => { const n = String(p || '').replace(/\\/g, '/'); return /(?:^|\/)exo_memory\/loop\/packet_[^/]*\.md$/i.test(n); };

const isLedger = (p) => /(?:^|\/)exo_memory\/loop\/LAP\.md$/i.test(String(p || '').replace(/\\/g, '/'));

function dataDir() {
  const env = (process.env.CONSONANCE_DATA || '').trim();
  if (env) return env;
  try {
    const raw = fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '');
    const d = String((JSON.parse(raw) || {}).data_dir || '').trim();
    if (d) return d;
  } catch (_) { /* no config: the app's default folder */ }
  return path.join(os.homedir(), '.consonance');   // the app's own last step (main.rs default_data)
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

/** The stretches of a command that are shown and not run, as [from, to]: quoted text, the body of a heredoc or a here-string, a comment. */
const SHOWN = /"\$\(cat\s+<<-?\s*(['"]?)([A-Za-z_]\w*)\1[^\n]*\n[^]*?\n[ \t]*\2\s*\)"|<<-?\s*(['"]?)([A-Za-z_]\w*)\3[^\n]*\n(?:[^]*?\n)?[ \t]*\4(?=\s|$)|@(['"])\r?\n[^]*?\n\5@|(?<=^|\s)#[^\n]*|'[^']*'|"(?:[^"\\]|\\[^])*"|\\./g;
const shownIn = (command) => [...command.matchAll(SHOWN)].map((m) => [m.index + (m[4] ? m[0].indexOf('\n') : 1), m.index + m[0].length]);
/** The words of a git command's arguments, unquoted, up to a pipe, a redirection, a comment or a closing bracket. */
function argWords(text) {
  const out = [];
  for (const w of text.match(/(?:"(?:[^"\\]|\\.)*"?|'[^']*'?|[^\s"'])+/g) || []) {
    if (/^(?:\d*[<>|]|[&#)}])/.test(w)) break;
    out.push(w.replace(/["']/g, '').replace(/[)}]+$/, ''));
  }
  return out;
}
// what may stand before git in a part that runs it: brackets, PowerShell's `if ($?) {`, a keyword, a variable set for it
const RUNS_GIT = /^[\s({&!]*(?:if\s*\([^)]*\)\s*\{\s*)?(?:(?:[A-Za-z_]\w*=\S*|time|command|then|do|else)\s+)*git\b/;
const short = (w, letter, takesValue) => { const m = /^-([A-Za-z]+)/.exec(w); return !!m && m[1].replace(takesValue, '').includes(letter); };
/** What a `git add` puts in the index: { specs, tracked }, tracked for -u (no new files). null when it stages nothing, or not in a way read here. */
function addArgs(text) {
  const words = argWords(text), end = words.indexOf('--'), opts = (end < 0 ? words : words.slice(0, end)).filter((w) => w.startsWith('-'));
  if (opts.some((w) => /^--(?:dry-run|intent-to-add|patch|interactive|edit|refresh|pathspec-from-file)/.test(w) || ['n', 'N', 'p', 'i', 'e'].some((c) => short(w, c, '')))) return null;
  const specs = words.filter((w, i) => w && w !== '--' && ((end >= 0 && i > end) || !w.startsWith('-'))).map((w) => w.replace(/^\/([a-z])\//i, '$1:/'));
  const tracked = opts.some((w) => w === '--update' || short(w, 'u', '')), all = opts.some((w) => w === '--all' || short(w, 'A', ''));
  return specs.length || tracked || all ? { specs: specs.length ? specs : [':/'], tracked } : null;
}
/** How a `git commit` chooses: { all } for -a, { only } when it names paths and so leaves the rest of the index behind. */
function commitArgs(text) {
  let all = false, include = false, only = false, dry = false;
  const words = argWords(text);
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w === '--') { only = only || i + 1 < words.length; break; }
    if (!w.startsWith('-')) { only = only || w !== ''; continue; }
    if (w === '--dry-run') dry = true;   // nothing is committed, so nothing it would stage is judged
    if (w === '--all' || short(w, 'a', /[mFCctSu].*$/)) all = true;
    if (w === '--include' || short(w, 'i', /[mFCctSu].*$/)) include = true;
    if (/^--(?:message|file|author|date|template|reuse-message|reedit-message|fixup|squash|cleanup|trailer|pathspec-from-file)$/.test(w) || /^-[A-Za-z]*[mFCct]$/.test(w)) {
      i++;
      if (/^<<|^\$\(/.test(words[i] || '')) break;   // the message is text from elsewhere, and its words are not this command's
    }
  }
  return { all: all && !dry, only: dry || (only && !include) };
}
/** The packets and the ledger among what git status lists as changed for these paths, still on disk, from the top of the repo. */
const changedPackets = (dir, specs, tracked) => gitOut(dir, ['--no-optional-locks', 'status', '--porcelain', '-z', '--no-renames', tracked ? '--untracked-files=no' : '--untracked-files=all', '--', ...specs])
  .split('\0').filter((l) => l && l[1] !== ' ' && l[1] !== 'D').map((l) => l.slice(3)).filter((p) => isPacket(p) || isLedger(p));
// a command that may write, move or delete the file it names, so what is on disk now is not what it will commit
const MAY_WRITE = />|\b(?:sed|perl|py|python3?|node|cp|mv|tee|copy-item|move-item|set-content|add-content|out-file|rm|del|erase|ri|unlink|remove-item)\b/i;

/** For a command that commits: [{ name, text }] for each packet it would carry, and the lap ledger. [] when none; throws on what it cannot read (the caller fails open). */
function packetsInCommit(command, cwd) {
  const out = [], shown = shownIn(command);
  const before = [];
  let added = [], from = 0;   // added: { top, path } of what an earlier `git add` in this command stages, which the index does not hold yet
  for (const part of command.split(/(&&|\|\||;|\r?\n)/)) {
    const at = from; from += part.length;
    if (/^(?:&&|\|\||;|\r?\n)?$/.test(part)) continue;
    const seg = part, live = !shown.some(([a, b]) => at >= a && at < b), runs = live && RUNS_GIT.test(seg);
    // D729: PowerShell's Set-Location (sl, chdir) and Push-Location (pushd), with or without -Path/-LiteralPath, move it as cd does (F9)
    const cd = /^\s*(?:cd|chdir|sl|set-location|pushd|push-location)\s+(?:-(?:literal)?path\s+)?(?:"([^"]+)"|'([^']+)'|(\S+))\s*$/i.exec(seg);
    if (cd) { const d = cd[1] || cd[2] || cd[3]; cwd = path.resolve(cwd, d.replace(/^\/([a-z])\//i, '$1:/')); continue; }
    const dirOf = (opts) => {
      let dir = cwd;
      const c = /-C\s+(?:"([^"]+)"|'([^']+)'|(\S+))/.exec(opts);
      if (c) dir = path.resolve(cwd, (c[1] || c[2] || c[3]).replace(/^\/([a-z])\//i, '$1:/'));
      return dir;
    };
    // what this part stages: judged with the commit after it, by the file on disk. Not judged when an earlier part may write that file.
    const stage = (dir, top, specs, tracked) => {
      try {
        for (const p of changedPackets(dir, specs, tracked)) if (!before.some((b) => b.includes(path.posix.basename(p)) && MAY_WRITE.test(b))) added.push({ top, path: p });
      } catch (e) { record({ decision: 'allow-error', error: `what the command stages: ${String(e && e.message || e).slice(0, 120)}` }); }
    };
    const s = runs && /\bgit\b((?:\s+-C\s+(?:"[^"]+"|'[^']+'|\S+)|\s+-c\s+\S+)*)\s+(add|stage|reset|restore|stash|rm)\b(.*)$/.exec(seg);
    if (s) {
      const args = /^(?:add|stage)$/.test(s[2]) ? addArgs(s[3]) : null;
      if (args) { try { stage(dirOf(s[1]), gitOut(dirOf(s[1]), ['rev-parse', '--show-toplevel']).trim(), args.specs, args.tracked); } catch (_) { /* no repo there: nothing is staged */ } }
      else if (!/^(?:add|stage)$/.test(s[2])) added = [];   // it may take back what was staged
      continue;
    }
    const m = /\bgit\b((?:\s+-C\s+(?:"[^"]+"|'[^']+'|\S+)|\s+-c\s+\S+)*)\s+commit\b(.*)$/.exec(seg);
    if (!m) { if (live) before.push(seg); continue; }
    const dir = dirOf(m[1]);
    const top = gitOut(dir, ['rev-parse', '--show-toplevel']).trim();
    const judged = (p) => isPacket(p) || isLedger(p);
    // a commit that names its files after "--" leaves what else is staged behind: a staged ledger is not in it
    const naming = /\s--\s/.test(m[2].replace(/"[^"]*"|'[^']*'/g, 'q'));
    const how = runs ? commitArgs(m[2]) : { all: false, only: false };
    if (how.all) stage(top, top, [':/'], true);
    const carried = how.only || !runs ? [] : [...new Set(added.filter((a) => a.top === top).map((a) => a.path))];
    const staged = gitOut(top, ['diff', '--cached', '--name-only', '-z']).split('\0').filter((p) => judged(p) && !(naming && isLedger(p)));
    const named = (m[2].match(/(?:"[^"]+"|'[^']+'|\S+)/g) || []).map((w) => w.replace(/^["']|["']$/g, '')).filter(judged)
      .map((p) => path.relative(top, path.resolve(dir, p)).replace(/\\/g, '/'))
      .filter((p) => gitOut(top, ['status', '--porcelain', '--', p]).trim() !== '');
    const atHead = (p) => { try { return gitOut(top, ['show', `HEAD:${p}`]); } catch (_) { return null; } };   // the lap rule's prior (L306)
    for (const p of carried) if (!named.includes(p)) named.push(p);
    for (const p of named) out.push({ name: path.basename(p), text: fs.readFileSync(path.join(top, p), 'utf8'), prior: atHead(p), dir: path.dirname(path.join(top, p)) });
    for (const p of staged) if (!named.includes(p)) out.push({ name: path.basename(p), text: gitOut(top, ['show', `:${p}`]), prior: atHead(p), dir: path.dirname(path.join(top, p)) });
  }
  return out;
}

/** The room's repository, dispatch-gate.js's repoRoot(): env FERRY_REPO, else ~/.consonance.json room_path (<repo>/exo_memory/BOOT.md) two
 * directories up; null rather than a guess. Never the pane's cwd: a worktree's LAP.md is only as new as its branch (L306, the librarian's ruling
 * on C's §4 item 2). */
function repoRoot() {
  const env = (process.env.FERRY_REPO || '').trim();
  if (env) return env;
  try {
    const raw = fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '');
    const room = String((JSON.parse(raw) || {}).room_path || '').trim();
    if (room) return path.dirname(path.dirname(room));
  } catch (_) { /* an unreadable config is not a repo path */ }
  return null;
}
/** The open lap, read once per run: C's lap-open.js loaded from the room's checkout by its resolved path (the installed hook runs from
 * ~/.claude/shell, which has no tools folder; C's §4 item 1) and asked there. { open, lapLine } or { error, off } (the caller fails open and
 * prints `off`, so the gate is never silently absent). Asked through openSet(room, machine) since the 05:0x rulings (F2). */
/** The machine to pass openSet: CONSONANCE_MACHINE, else ~/.consonance.json machine_tag, else undefined: openSet then reads each machine's newest
 * open row plus every parallel row (room-wide; F12: that admits the other machine's open lap, so it is not "fail closed" both ways). Never the
 * host name: it matches no row, so every lap would read closed and the gate would fail open (C's §5 hole 1, ruled
 * 11:08Z; handoff-check keeps its host-name fallback for its display line only). */
function machineTag() {
  const env = (process.env.CONSONANCE_MACHINE || '').trim();
  if (env) return env;
  try {
    const v = (JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '')) || {}).machine_tag;
    if (typeof v === 'string' && v.trim()) return v.trim();
  } catch (_) { /* no config: no machine */ }
  return undefined;
}
let LAP_STATE = null;
function lapState() {
  if (LAP_STATE) return LAP_STATE;
  const room = repoRoot();
  const file = room ? path.join(room, 'consonance', 'tools', 'lap-open.js') : 'no room: set FERRY_REPO, or room_path in ~/.consonance.json';
  let mod;
  try {
    if (!room) throw new Error(file);
    mod = require(file);
    if (typeof mod.openSet !== 'function' || typeof mod.lapLine !== 'function' || typeof mod.ledgerFaults !== 'function') throw new Error('it has no openSet, lapLine or ledgerFaults');
  } catch (e) {
    return (LAP_STATE = { error: String(e && e.message || e).slice(0, 160), off: `LAP gate off: cannot load lap-open.js (${file})` });
  }
  try {
    const machine = machineTag();
    const set = mod.openSet(room, machine);
    if (!Array.isArray(set)) throw new Error('openSet returned no list');
    const faults = mod.ledgerFaults(room, machine);
    if (!Array.isArray(faults)) throw new Error('ledgerFaults returned no list');
    // a row with no id is a ledger fault, as the dispatch gate reads it (C's read of E, §4): it refuses every lap rather than turning the rule off
    const noId = set.filter((r) => !r || typeof r.id !== 'string' || !r.id.trim());
    LAP_STATE = { set: set.filter((r) => !noId.includes(r)), machine, faults: faults.concat(noId.map((r) => ({ id: null, machine: r && r.machine, word: r && r.status != null ? String(r.status) : '', row: r }))), lapLine: mod.lapLine };
  } catch (e) {
    LAP_STATE = { error: String(e && e.message || e).slice(0, 160), off: `LAP gate off: lap-open.js could not read the open lap (${file})` };
  }
  return LAP_STATE;
}

/** The ledger write's faults, asked of the room's reader: { faults } or { error, off } (the caller fails open and prints off). */
function ledgerFaultsOf(before, after) {
  const room = repoRoot(), at = room ? path.join(room, 'consonance', 'tools', 'lap-open.js') : 'no room: set FERRY_REPO, or room_path in ~/.consonance.json';
  try {
    if (!room) throw new Error(at);
    const faults = require(at).rowWriteFaults(before, after);
    if (!Array.isArray(faults)) throw new Error('rowWriteFaults returned no list');
    return { faults };
  } catch (e) {
    return { error: String(e && e.message || e).slice(0, 160), off: `LAP ledger gate off: lap-open.js could not judge the write (${at})` };
  }
}

let OFF_NOTE = null;   // the lap rule's visible line when it is off (L306); rides on whatever the hook prints
function emitDeny(reason) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason }, ...(OFF_NOTE ? { systemMessage: OFF_NOTE } : {}) }), () => process.exit(0));
}
/** A visible line with no decision: the lap rule is off (L306). */
function emitNote(note) { process.stdout.write(JSON.stringify({ systemMessage: note }), () => process.exit(0)); }

function main() {
  let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return process.exit(0); }
  const tool = payload && payload.tool_name, input = (payload && payload.tool_input) || {};
  let cases = [];
  if (tool === 'Write' || tool === 'Edit' || tool === 'MultiEdit') {
    const ledger = isLedger(input.file_path), rule = ledger ? { rule: 'lap-row' } : {};
    if (!ledger && !isPacket(input.file_path)) return process.exit(0);
    const text = tool === 'Write' ? (typeof input.content === 'string' ? input.content : null)
      : applyEdits(input.file_path, tool === 'Edit' ? [input] : (Array.isArray(input.edits) ? input.edits : []));
    if (text === null) { record({ tool, file: path.basename(input.file_path), ...rule, decision: 'allow-unread' }); return process.exit(0); }
    let prior = null; try { prior = fs.readFileSync(input.file_path, 'utf8'); } catch (_) { /* a new packet */ }
    // a ledger that is there and cannot be read: its open rows would all look new
    if (ledger && prior === null && fs.existsSync(input.file_path)) { record({ tool, file: path.basename(input.file_path), ...rule, decision: 'allow-unread' }); return process.exit(0); }
    cases = [{ name: path.basename(input.file_path), text, prior, dir: path.dirname(input.file_path) }];
  } else if (tool === 'Bash' || tool === 'PowerShell') {
    const command = input.command;
    if (typeof command !== 'string' || !/\bgit\b/.test(command) || !/\bcommit\b/.test(command)) return process.exit(0);
    try { cases = packetsInCommit(command, payload.cwd || process.cwd()); } catch (e) { record({ tool, decision: 'allow-error', error: String(e && e.message || e).slice(0, 160) }); return process.exit(0); }
    if (!cases.length) return process.exit(0);
  } else return process.exit(0);

  const denials = [];
  // A date exempts only a packet that exists. On a Write, one not on disk is new. On a commit, one not at HEAD may be an older packet reaching
  // its first commit, so there the date decides alone.
  const fromCommit = tool === 'Bash' || tool === 'PowerShell';
  const isRows = (c) => /^LAP\.md$/i.test(c.name);
  for (const c of cases.filter((x) => !isRows(x))) {
    const dated = fromCommit && c.prior === null ? undefined : c.prior;
    const d = decide(c.text, { name: c.name, prior: dated });
    record({ tool, file: c.name, decision: d.decision, tier: d.tier || null, ...(d.why ? { why: d.why } : {}) });
    if (d.decision === 'deny') denials.push(d.reason);
    const s = decideSplit(c.text, { name: c.name, prior: c.prior });   // D729
    record({ tool, file: c.name, rule: 'split', decision: s.decision, ...(s.why ? { why: s.why } : {}) });
    if (s.decision === 'deny') denials.push(s.reason);
    const f = decideReadFirst(c.text, { name: c.name, prior: dated });
    record({ tool, file: c.name, rule: 'read-first', decision: f.decision, ...(f.why ? { why: f.why } : {}) });
    if (f.decision === 'deny') denials.push(f.reason);
    if (!lapDue(c.name) && c.prior != null) continue;   // B1: an earlier date exempts only an existing packet
    const L = lapState();
    if (L.error) { record({ tool, file: c.name, rule: 'lap', decision: 'allow-error', error: L.error }); OFF_NOTE = L.off; continue; }
    const l = decideLap(c.text, { name: c.name, set: L.set, lapLine: L.lapLine, prior: c.prior, machine: L.machine == null ? null : L.machine, faults: L.faults });
    record({ tool, file: c.name, rule: 'lap', decision: l.decision, lap: l.lap || null, open: L.set.map((r) => r.id).join(',') || null, machine: L.machine || null, ...(l.why ? { why: l.why } : {}) });
    if (l.decision === 'deny') denials.push(l.reason);
    if (!isLanding(c.name, c.text)) continue;
    const fresh = !fromCommit && c.prior === null;   // a Write of a file not on disk: the one moment a landing packet is new
    const n = decideLanding(c.text, { name: c.name, prior: dated, lapLine: L.lapLine, ...landingContext(c.dir), pass: fresh ? passState(ledgerId(c.text, (L.lapLine(c.text) || {}).id)) : null });
    record({ tool, file: c.name, rule: 'landing', decision: n.decision, lap: n.lap || null, ...(n.why ? { why: n.why } : {}) });
    if (n.decision === 'deny') denials.push(n.reason);
  }
  for (const c of cases.filter(isRows)) {
    const w = ledgerFaultsOf(c.prior === null ? '' : c.prior, c.text);
    record({ tool, file: c.name, rule: 'lap-row', decision: w.error ? 'allow-error' : w.faults.length ? 'deny' : 'allow', ...(w.error ? { error: w.error } : w.faults.length ? { rows: w.faults.map((f) => `${f.id} ${f.kind}`).join(', ') } : {}) });
    if (w.error) OFF_NOTE = OFF_NOTE ? `${OFF_NOTE}\n${w.off}` : w.off;
    else if (w.faults.length) denials.push(ledgerRefusal(w.faults));
  }
  if (denials.length) return emitDeny(denials.join('\n\n'));
  if (OFF_NOTE) return emitNote(OFF_NOTE);
  return process.exit(0);
}

if (require.main === module) { try { main(); } catch (e) { record({ decision: 'allow-error', error: String(e && e.message || e).slice(0, 160) }); process.exit(0); } }

module.exports = { decide, decideLap, decideSplit, decideReadFirst, decideLanding, isLanding, midLapLine, landingContext, passState, MIDLAP_FORM, NAMED_FORM, NAMED_SINCE, LANDING_SINCE, SPLIT_FORM, lapDue, parallelLine, isPacket, applyEdits, packetsInCommit, parseTier, firstHit, FORM, GATE_SINCE, TOP_LINES, LAP_SINCE, PARALLEL_FORM };
