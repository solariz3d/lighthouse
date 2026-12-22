#!/usr/bin/env node
'use strict';
// tier-gate.mutants.js - run with: node consonance/tools/tier-gate.mutants.js [--only <n> | <n>,<m> | <n>-<m>]     (D688; holds the heavy-run lock itself)
//
// A GATE THAT MISFIRES BLOCKS SEATS SILENTLY, AND ONE THAT GOES SLACK LETS THE HOURS BACK IN. Each line of tier-gate.js that refuses, allows, reads
// the packet or fails open is broken here one at a time, and tier-gate.test.js must go red.
//
// THE TRACKED SOURCES ARE NEVER WRITTEN. A temp tree mirrors what the suite reads (the hook, its test, and the D688 packet its row 15 reads); the
// copy is mutated, the copy's suite runs, the tree is removed. Every anchor must occur EXACTLY ONCE or the row is NOT APPLIED (counted as such,
// never as a catch). The frame is janitor.mutants.js's.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const HERE = __dirname, REPO = path.resolve(HERE, '..', '..');
const SRC = 'tier-gate.js', SUITE = 'tier-gate.test.js';
const COPY = [['consonance/hooks', [SRC, SUITE]], ['consonance/tools', ['scratch.js', 'tier-time.js', 'tier-time.test.js']],
  ['exo_memory/loop', ['packet_room_tier_gate_2026-12-02.md', 'packet_room_pinned_carry_2026-12-02.md']]];
// Amended 11:4x: where each mutated file lives, and the suite that must go red for it (tier-time.js's falsifier has its own)
const HOME = { 'tier-gate.js': ['consonance/hooks', SUITE], 'tier-time.js': ['consonance/tools', 'tier-time.test.js'] };

const MUTANTS = [
  // ---- the top TIER line ----
  ['every packet is dated before the gate', SRC, "const GATE_SINCE = '2026-12-02';", "const GATE_SINCE = '2099-01-01';"],
  ['a TIER line anywhere counts as near the top', SRC, 'const TOP_LINES = 15;', 'const TOP_LINES = 100000;'],
  ['no TIER line is allowed', SRC, 'if (!topLine) return refuse(', "if (!topLine) return { decision: 'allow' }; if (0) return refuse("],
  ['a TIER line in the wrong form is allowed', SRC, 'if (!t0) return refuse(`Its TIER line is not', "if (!t0) return { decision: 'allow' }; if (0) return refuse(`Its TIER line is not"],
  ['any line starting "tier" is a TIER line', SRC, String.raw`const TIER_START = /^\s*(?:[-*>]\s*)?(?:\*\*)?TIER(?:\*\*)?\s*:/i;`, String.raw`const TIER_START = /^\s*(?:[-*>]\s*)?(?:\*\*)?TIER\b/i;`],
  ['"seen at once" is not read', SRC, "seen: m[3].toLowerCase(), cheap", "seen: 'yes', cheap"],
  ['prove it by category: any named category passes', SRC, '.every(isCategory);', '.every(() => true);'],
  ['prove it by category: the category is not read', SRC, "  if (!anyNo(t0) && t0.tier === 'prove it' && !namesCategory(t0.category)) return refuse(", "  if (!anyNo(t0) && t0.tier === 'prove it') return refuse("],
  ['a lower tier with a "no" is allowed', SRC, "  if (anyNo(t0) && t0.tier !== 'prove it') return refuse(", "  if (false) return refuse("],
  ['prove it by default is allowed', SRC, "  if (!anyNo(t0) && t0.tier === 'prove it' && !namesCategory(t0.category)) return refuse(", "  if (false) return refuse("],
  // ---- Amended ----
  ['an Amended TIER line is ignored', SRC, '      tierNow = t;\n', ''],
  ['a raise that does not say what went wrong is allowed', SRC, '      if (rank(t.tier) > rank(tierNow.tier) && said.length === 0) return refuse(', '      if (false) return refuse('],
  ['an Amended lowering with a "no" is allowed', SRC, "      if (rank(t.tier) < rank(tierNow.tier) && anyNo(t) && (byName ? t.tier === 'just do it' : t.tier !== 'prove it')) return refuse(", '      if (false) return refuse('],   // re-anchored: the naming rule's line
  // ---- just do it ----
  ['just do it: a check set is allowed', SRC, String.raw`  ['a check set', /\bcheck[- ]sets?\b/i],` + '\n', ''],
  ['just do it: a picture round is allowed', SRC, "  ['a picture round',", "  ['a picture round', /$^/], ['x',"],
  ['just do it: mutants are allowed', SRC, String.raw`  ['mutants', /\bmutants?\b|\bmutation\b/i],` + '\n' + String.raw`  ['a full suite', /\b(?:full|whole|entire)\s+(?:test\s+)?suite\b/i],` + '\n  [\'a wait', String.raw`  ['a full suite', /\b(?:full|whole|entire)\s+(?:test\s+)?suite\b/i],` + '\n  [\'a wait'],
  ['just do it: a full suite is allowed', SRC, String.raw`  ['a full suite', /\b(?:full|whole|entire)\s+(?:test\s+)?suite\b/i],` + '\n  [\'a wait', "  ['a wait"],
  ['just do it: a wait on a review is allowed', SRC, "  ['a wait on a review',", "  ['a wait on a review', /$^/], ['x',"],
  ['a negated check counts', SRC, '        if (!NEGATION.test(line.slice(0, m.index)) && !NOT_THIS_LAP', '        if (!NOT_THIS_LAP'],   // re-anchored (Amended 11:4x): areasTouched has the same opening
  ['the landing\'s own suite counts as this lap\'s', SRC, ' && !NOT_THIS_LAP.test(line.slice(m.index + m[0].length))', ''],
  ['quoted words count as steps', SRC, '    const line = unquoted(raw);\n    for (const [what, re] of patterns) {', '    const line = raw;\n    for (const [what, re] of patterns) {'],   // re-anchored (Amended 11:4x): areasTouched has the same line
  ['a struck step counts', SRC, '|“[^”]*”|~~.*?~~/g', '|“[^”]*”/g'],
  ['wrapped lines are read one by one', SRC, '  const body = logical(lines.filter(', '  const body = (lines.filter('],
  // ---- check it ----
  ['check it: a harness is allowed', SRC, String.raw`  ['a harness', /\bharness(?:es)?\b/i],` + '\n', ''],
  ['check it: three test files are allowed', SRC, 'if (files.length > 2) return refuse(', 'if (files.length > 3) return refuse('],
  ['check it: a hand-back\'s evidence test file counts', SRC, String.raw`.filter((p) => !/(?:^|[\\/])handback[\\/]/i.test(p))`, ''],
  // ---- the hook ----
  ['no file is a packet', SRC, String.raw`return /(?:^|\/)exo_memory\/loop\/packet_[^/]*\.md$/i.test(n);`, 'return false;'],
  ['every file is a packet', SRC, String.raw`return /(?:^|\/)exo_memory\/loop\/packet_[^/]*\.md$/i.test(n);`, 'return true;'],
  ['an Edit is judged by the file before it', SRC, '    text = e.replace_all ? text.split(e.old_string).join(e.new_string) : text.replace(e.old_string, () => e.new_string);\n', ''],
  ['an Edit of a file it cannot read fails closed', SRC, "let text; try { text = fs.readFileSync(file, 'utf8'); } catch (_) { return null; }", "let text; try { text = fs.readFileSync(file, 'utf8'); } catch (_) { return ''; }"],
  ['an Edit whose old text is missing fails closed', SRC, " || !text.includes(e.old_string)) return null;", ') return null;'],
  ['an unreadable payload fails closed', SRC, "let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return process.exit(0); }", "let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return emitDeny('unreadable'); }"],
  ['a deny is not written', SRC, "  if (denials.length) return emitDeny(denials.join('\\n\\n'));", '  if (denials.length) return process.exit(0);'],
  ['the ledger is not written', SRC, "if (dir) fs.appendFileSync(path.join(dir, 'tier-gate.jsonl')", "if (false) fs.appendFileSync(path.join(dir, 'tier-gate.jsonl')"],
  // ---- the commit ----
  ['a staged packet is not read', SRC, ".split('\\0').filter((p) => judged(p) && ", ".split('\\0').filter((p) => false && "],
  ['a packet named on the command line is not read', SRC, '    for (const p of named) out.push(', '    for (const p of []) out.push('],
  ['git -C is not followed', SRC, '    if (c) dir = path.resolve(', '    if (false) dir = path.resolve('],
  ['a named path unchanged from HEAD is read too', SRC, "      .filter((p) => gitOut(top, ['status', '--porcelain', '--', p]).trim() !== '');", ''],
  // ---- Amended 11:4x: under-tiering ----
  ['under-tiering is not checked', SRC, "  if (tierNow.tier !== 'prove it') {\n    const open = areasTouched(", "  if (false) {\n    const open = areasTouched("],
  ['src/export/ in a path is not an area', SRC, "  ['src/export/', /\\bsrc[\\\\/]export[\\\\/]/i,", "  ['src/export/', /$^/,"],
  ['a hook file is not an area', SRC, "/\\bconsonance[\\\\/]hooks[\\\\/][\\w.-]+\\.js\\b|", "/"],
  ['a saved-track format phrase is not an area', SRC, "  ['a saved-track format', /\\bsaved?[- ]track (?:files?|formats?)\\b|", "  ['a saved-track format', /$^|"],
  ['.env is not an area', SRC, "  ['credentials', /(?:^|[\\s(`'\"\\\\/])\\.env\\b|", "  ['credentials', /$^|"],
  ['install in the subject is not an area', SRC, "/\\binstall(?:s|ed|ing|er)?\\b/i, /install/i],", "/$^/, /install/i],"],
  ['the subject is not read', SRC, "    if (subject && inTitle && inTitle.test(subject)) {", "    if (false) {"],
  ['a subject that only dates the work counts', SRC, ".replace(/\\b(?:after|before|since|until|from)\\s+(?:the\\s+|his\\s+|an?\\s+|its\\s+)?[\\w.-]+/gi, ' ');", ";"],
  ['a path cited at a line counts as touched', SRC, " && !/:\\d/.test(tok) &&", " &&"],
  ['a test file counts as touched', SRC, " && !/(?:\\.test|\\.spec|\\.mutants|_test)\\.[cm]?[jt]s$/i.test(tok)) { hit", ") { hit"],
  ['a BASE line counts as touched', SRC, "      if (CITED.test(raw)) continue;\n", ""],
  ['a negated area counts as touched', SRC, "        if (!NEGATION.test(line.slice(0, m.index)) && !/:\\d/", "        if (!/:\\d/"],
  ['any override covers every area', SRC, ".filter((h) => !overrides.some((o) => AREAS.find((a) => a[0] === h.area)[3].test(o)));", ".filter((h) => !overrides.length);"],
  ['an override with "no" for a reason counts', SRC, "        if (o && !NOT_A_REASON.test(o[2].trim()) && !NOT_A_REASON.test(o[3].trim())) overrides.push(o[1]);", "        if (o) overrides.push(o[1]);"],
  // ---- Amended 11:4x: the review net ----
  ['a release packet needs no review', SRC, "    if (!lines.some((l) => REVIEW_RE.test(unquoted(l)))) return refuse(", "    if (false) return refuse("],
  ['a review need not say what it covered', SRC, "\\.md\\b.*?\\bsince\\s+(?:[0-9a-f]{7,40}\\b|\\d{4}-\\d{2}-\\d{2}\\b|v?\\d+\\.\\d+(?:\\.\\d+)?\\b)/i;", "\\.md\\b/i;"],
  ['the release category does not make a release packet', SRC, " || releaseByTier) {", ") {"],
  ['any title mentioning a release is a release packet', SRC, "const RELEASE_TITLE = /\\brelease\\s+v?\\d+\\.\\d+(?:\\.\\d+)?\\b/i;", "const RELEASE_TITLE = /\\brelease/i;"],
  // ---- Amended 11:4x: tier-time.js, the registered falsifier ----
  ['a fix sentence is not needed', 'tier-time.js', "        if (!FIX.test(s)) continue;\n", ""],
  ['a lap that never landed counts as wrong', 'tier-time.js', "if (y && y.landedAt != null && y.landedAt < r.ts && y.wrongTier === undefined)", "if (y && y.wrongTier === undefined)"],
  ['the line moves at 1 in 5 exactly', 'tier-time.js', "j.wrong / j.landed > WRONG_MAX;", "j.wrong / j.landed >= WRONG_MAX;"],
  ['the line moves only past 1 in 2', 'tier-time.js', "const WRONG_MAX = 1 / 5;", "const WRONG_MAX = 1 / 2;"],
  ['the tier is the first dispatch, not the one that landed', 'tier-time.js', "      cur.pending = dispatchTier(body, readPacket) || cur.pending;", "      cur.pending = cur.pending || dispatchTier(body, readPacket);"],
  ['the tier is set at the first landing only (D686 hides as unknown)', 'tier-time.js', "      v.tier = v.pending || v.tier;", "      if (v.landedAt == null) v.tier = v.pending || v.tier;"],
  ['a wrong lap counts at the tier it has at the end, not when the fix came', 'tier-time.js', "    const c = out[(wrong ? v.wrongTier : v.tier) || 'unknown'];", "    const c = out[v.tier || 'unknown'];"],
  // ---- prove it names what it touches; a date exempts only a packet that exists ----
  ["the naming rule holds no dated packet", SRC, "const NAMED_SINCE = '2026-12-22';", "const NAMED_SINCE = '2099-01-01';"],
  ["a new packet given an earlier date is not held to naming", SRC, "  const byName = !(d && d < NAMED_SINCE && prior !== null);", "  const byName = !(d && d < NAMED_SINCE);"],
  ["an existing earlier packet is re-judged by the naming rule", SRC, "  const byName = !(d && d < NAMED_SINCE && prior !== null);", "  const byName = true;"],
  ["a date before the gate exempts a new packet", SRC, "  if (d && d < GATE_SINCE && prior !== null) return { decision: 'allow', why: 'dated before the gate' };", "  if (d && d < GATE_SINCE) return { decision: 'allow', why: 'dated before the gate' };"],
  ["prove it need not name what it touches", SRC, "    if (t0.tier === 'prove it' && !namesCategory(t0.category)) {", "    if (false) {"],
  ["brackets holding only a separator name something", SRC, "categoryParts(c).length > 0 && categoryParts(c).every(isCategory);", "categoryParts(c).every(isCategory);"],
  ["deletes is not on the list", SRC, "'stored data', 'deletes', 'install'", "'stored data', 'install'"],
  ["the singular of a plural name is not read", SRC, " || CATEGORIES.includes(w + 's');", ";"],
  ["a hook is not read as a gate", SRC, ".replace(/^hooks?$/, 'gate');", ";"],
  ["names joined by \"or\", \";\" or \"&\" are not split", SRC, "(?:,|;|&|\\band\\b|\\bor\\b|\\+|\\/)", "(?:,|\\band\\b|\\+|\\/)"],
  ["just do it with a \"no\" is allowed from that day", SRC, "    if (anyNo(t0) && t0.tier === 'just do it') return refuse(", "    if (false) return refuse("],
  ["check it with a \"no\" is still refused from that day", SRC, "    if (anyNo(t0) && t0.tier === 'just do it') return refuse(", "    if (anyNo(t0) && t0.tier !== 'prove it') return refuse("],
  ["an Amended cut-down to check it with a \"no\" is refused from that day", SRC, "(byName ? t.tier === 'just do it' : t.tier !== 'prove it')", "(t.tier !== 'prove it')"],
  ["a wrong name in an Amended raise passes", SRC, "      if (byName && t.tier === 'prove it' && t.category && !namesCategory(t.category)) return refuse(", "      if (false) return refuse("],
  ["the refusal does not say to write it as check it", SRC, "asCheck = `write it as check it:\\n  TIER: check it — seen at once: ${t0.seen}; cheap to undo: ${t0.cheap}`;", "asCheck = '';"],
  ["a packet that touches a prove-it area is told check it all the same", SRC, "        : touched.length ? ", "        : false ? "],
  ["a wrong name is told check it first", SRC, "        : (t0.category ? `Either ${nameIt}", "        : (false ? `Either ${nameIt}"],
  ["a heavy check is not named in the advice", SRC, "          + (heavy ? ", "          + (false ? "],
  ["the hook does not pass the prior to the tier rule", SRC, "    const d = decide(c.text, { name: c.name, prior: dated });", "    const d = decide(c.text, { name: c.name });"],
  ["at a commit a packet not at HEAD is judged as new", SRC, "    const dated = fromCommit && c.prior === null ? undefined : c.prior;", "    const dated = c.prior;"],
  // ---- a title that names what only prove it covers ----
  ["check it with a \"no\" passes whatever its title names", SRC, "  if (byName && tierNow.tier === 'check it' && anyNo(tierNow) && titled) {", "  if (false) {"],
  ["check it with two \"yes\" answers is refused for its title", SRC, "  if (byName && tierNow.tier === 'check it' && anyNo(tierNow) && titled) {", "  if (byName && tierNow.tier === 'check it' && titled) {"],
  ["a quoted word in the title counts", SRC, "re.test(unquoted(title))", "re.test(title)"],
  ["an unnamed prove it is told check it, whatever its title names", SRC, "      const advice = titled ? ", "      const advice = false ? "],
  // ---- the READ FIRST rule ----
  ["the hook does not refuse for the READ FIRST rule", SRC, "    if (f.decision === 'deny') denials.push(f.reason);", ""],
  ["the research index counts as research", SRC, " && !/^index\\.md$/i.test(file); };", "; };"],
  ["none found passes without what was searched", SRC, "  return (where.match(/\\w/g) || []).length >= 3 && !SPLIT_EMPTY.test(where);", "  return NONE_FOUND.test(l);"],
  ["a list written before the READ FIRST rule is re-judged", SRC, "  if (prior != null && !passes(prior)) return", "  if (false) return"],
  ["a fenced list counts", SRC, "    if (!fence && !/^\\s*>/.test(l)) said.push(l);", "    if (!/^\\s*>/.test(l)) said.push(l);"],
  ["the list's heading is read in upper case only", SRC, "(?:\\*\\*)?READ FIRST\\b/i;", "(?:\\*\\*)?READ FIRST\\b/;"],
  ["none found and what was searched must share a line", SRC, "block.some((l) => NONE_FOUND.test(unquoted(l))) && block.some((l) => {", "block.some((l) => { if (!NONE_FOUND.test(unquoted(l))) return false;"],
  ["quoted words say none was found", SRC, "block.some((l) => NONE_FOUND.test(unquoted(l)))", "block.some((l) => NONE_FOUND.test(l))"],
  ["only the first READ FIRST list is read", SRC, "readFirstBlocks(t).some((block) => namesResearch(block) || saysNoneFound(block));", "readFirstBlocks(t).slice(0, 1).some((block) => namesResearch(block) || saysNoneFound(block));"],
  // ---- second round: a new packet written already Amended; the advice names a third test file ----
  ["a new packet may be written already Amended to an unnamed prove it", SRC, "      if (byName && prior === null && t.tier === 'prove it' && rank(t.tier) > rank(tierNow.tier) && !namesCategory(t.category)) return refuse(", "      if (false) return refuse("],
  ["a raise after a miss on a packet that exists must name one too", SRC, "      if (byName && prior === null && t.tier === 'prove it' && rank(t.tier) > rank(tierNow.tier) && !namesCategory(t.category)) return refuse(", "      if (byName && t.tier === 'prove it' && rank(t.tier) > rank(tierNow.tier) && !namesCategory(t.category)) return refuse("],
  ["three test files are not named in the advice", SRC, "          + (run.length > 2 ? ", "          + (false ? "],
];

function tree() {
  const dir = require('./scratch.js').mkdtemp('tier-mut-');
  for (const [rel, files] of COPY) { fs.mkdirSync(path.join(dir, rel), { recursive: true }); for (const f of files) fs.copyFileSync(path.join(REPO, rel, f), path.join(dir, rel, f)); }
  return dir;
}
function run(dir, suiteRel = path.join('consonance', 'hooks', SUITE)) {
  const env = { ...process.env }; for (const k of Object.keys(env)) if (/^CONSONANCE_/.test(k) && k !== 'CONSONANCE_HEAVY_RUN_TOKEN' && k !== 'CONSONANCE_OS_TMP') delete env[k];
  const r = spawnSync(process.execPath, ['--test', '--test-concurrency=1', path.join(dir, suiteRel)], { encoding: 'utf8', env, timeout: 180 * 1000, windowsHide: true });
  const o = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, ''), n = (k) => Number((o.match(new RegExp(`^ℹ ${k} (\\d+)`, 'm')) || [])[1]);
  return { pass: n('pass'), fail: n('fail'), hung: r.status === null || !Number.isFinite(n('pass')) };
}

function main() {
  require('./heavy-run.js').hold({ cmd: 'tier-gate.mutants' });   // ONE HEAVY RUNNER PER TREE
  const onlyAt = process.argv.indexOf('--only'), onlyArg = onlyAt > 0 ? String(process.argv[onlyAt + 1]) : null;
  // one row, a list or a range: 64, 64,70 or 64-83
  const only = onlyArg == null ? null : new Set(onlyArg.split(',').flatMap((p) => { const [a, b = a] = p.split('-').map(Number); return Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i); }));
  const read = (f) => fs.readFileSync(path.join(REPO, HOME[f][0], f), 'utf8').replace(/\r\n/g, '\n');
  // the control runs every suite a mutant is judged by (Amended 11:4x: tier-time.test.js too), each on an unmutated copy
  for (const [dir, suite] of [...new Set(Object.values(HOME).map((h) => h.join('/')))].map((s) => s.split(/\/(?=[^/]+$)/))) {
    const control = (() => { const d = tree(); try { return run(d, path.join(dir, suite)); } finally { fs.rmSync(d, { recursive: true, force: true }); } })();
    console.log(`control (unmutated copy) ${suite.padEnd(39)} pass ${control.pass} fail ${control.fail}`);
    if (!(control.fail === 0 && control.pass > 0)) { console.log('CONTROL NOT GREEN - no mutant result means anything'); process.exitCode = 1; return; }
  }
  let applied = 0, caught = 0, notApplied = 0;
  MUTANTS.forEach(([name, file, anchor, repl], i) => {
    if (only != null && !only.has(i + 1)) return;
    const src = read(file), hits = src.split(anchor).length - 1, label = `${String(i + 1).padStart(2)} ${name}`.padEnd(80);
    if (hits !== 1) { notApplied++; console.log(`${label} NOT APPLIED (anchor found ${hits} times)`); return; }
    applied++;
    const d = tree();
    try {
      fs.writeFileSync(path.join(d, HOME[file][0], file), src.replace(anchor, () => repl));
      const r = run(d, path.join(HOME[file][0], HOME[file][1])), ok = r.fail > 0 || r.hung; if (ok) caught++;
      console.log(`${label} pass ${r.pass} fail ${r.fail}  ${ok ? (r.hung ? 'CAUGHT (the suite hung or crashed)' : 'CAUGHT') : 'SURVIVED'}`);
    } finally { fs.rmSync(d, { recursive: true, force: true }); }
  });
  console.log(`\napplied ${applied} / caught ${caught} / NOT APPLIED ${notApplied}   (${applied - caught} survived)`);
  if (applied - caught > 0 || notApplied > 0) process.exitCode = 1;
}

main();
