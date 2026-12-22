#!/usr/bin/env node
'use strict';
// janitor.mutants.js - run with: node consonance/tools/janitor.mutants.js [--only <n>]     (D287 part 2; holds the heavy-run lock itself)
//
// A WRONG KEEP-RULE DELETES EVIDENCE. janitor.js removes folders on a schedule, unattended; every line that decides to KEEP something (young,
// cited, locked, unmerged, a main checkout, a link inside, not cargo's, the act's re-check, the refusals of D:, drive roots and the keeper's
// folders, and since D319 every rule that keeps a WORKTREE from removal: unclean, unlanded, locked, linked, young, a live pane's, never --force;
// since L363 part C, the hold, in every class, at the act, and the three ways scratch.js's holdOf() finds one) is broken here one at a time, and janitor.test.js must go RED for each. heavy-run.mutants.js is the pattern.
//
// THE TRACKED SOURCES ARE NEVER WRITTEN. A temp tree mirrors what the suite reads (janitor.js, its test, scratch.js, state-manifest.js, and the
// sources its prefix row reads: gen-consumer.js, the app's own files (app-src.js's list) and mcp.rs); the copy is mutated, the copy's suite runs, the tree is removed. Every anchor
// must occur EXACTLY ONCE or the row is NOT APPLIED (counted as such, never as a catch).
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const HERE = __dirname, REPO = path.resolve(HERE, '..', '..');
const SRC = 'janitor.js', SUITE = 'janitor.test.js';
const COPY = [['consonance/tools', [SRC, SUITE, 'scratch.js', 'state-manifest.js', 'gen-consumer.js']], ['consonance/src-tauri/src', [...require('./app-src.js').APP_FILES, 'mcp.rs']]];

const MUTANTS = [
  // ---- (a) temp ----
  ['(a) TEMP_MIN_AGE is zero: a young folder is deleted', SRC, 'const TEMP_MIN_AGE = 2 * DAY,', 'const TEMP_MIN_AGE = 0,'],
  ['(a) only the folder\'s own mtime counts, not the newest thing inside', SRC, "      if (now - s.newest < TEMP_MIN_AGE) { keep('a', 'young', p); continue; }\n", ''],
  ['(a) a link inside does not keep the folder', SRC, "      if (s.links) { keep('a', 'a link inside', p); continue; }\n      if (now - s.newest < TEMP_MIN_AGE)", '      if (now - s.newest < TEMP_MIN_AGE)'],
  ['(a) any name with a room prefix matches (no mkdtemp suffix shape)', SRC, ' && MKDTEMP_SUFFIX.test(name.slice(p.length))', ''],
  ['(a) the Claude Code temp root is not excluded', SRC, "  if (name === 'claude') return false;", ''],
  // ---- (b) logs ----
  ['(b) LOG_MIN_AGE is zero: a young log is moved', SRC, 'LOG_MIN_AGE = 7 * DAY,', 'LOG_MIN_AGE = 0,'],
  ['(b) a cited log is not kept', SRC, "      if (cited.has(id)) { keep('b', 'cited in exo_memory', p); continue; }\n", ''],
  ['(b) the archive is not written: a log is DELETED, not moved', SRC, '        fs.copyFileSync(x.path, x.to, fs.constants.COPYFILE_EXCL);\n', ''],
  // ---- (c) scratchpad targets ----
  ['(c) SCRATCH_MIN_IDLE is zero: a target in use is deleted', SRC, 'SCRATCH_MIN_IDLE = 2 * DAY,', 'SCRATCH_MIN_IDLE = 0,'],
  ['(c) any target-named folder is a cargo target (cargo\'s tag not read)', SRC, "catch (_) { return false; } };\n/** What lies at the top", "catch (_) { return /^target/.test(path.basename(dir)); } };\n/** What lies at the top"],
  ['(b)(c) every Claude project, not only the room\'s', SRC, "const ROOM_PROJECT = /consonance|claude-instances/i;", 'const ROOM_PROJECT = /./;'],
  // ---- (d) worktree targets ----
  ['(d) WORKTREE_MIN_IDLE is zero', SRC, 'WORKTREE_MIN_IDLE = 1 * DAY;', 'WORKTREE_MIN_IDLE = 0;'],
  ['(d) an unmerged worktree is not kept', SRC, "        : !f.merged ? 'HEAD is not in main'\n", ''],
  ['(d) a held lock does not keep its worktree', SRC, "      const before = lockWhy(locks, wt) || inUse(wt, lap, o.paneDirs, uses());\n      const f = before ? null : (o.worktreeFacts", "      const before = inUse(wt, lap, o.paneDirs, uses());\n      const f = before ? null : (o.worktreeFacts"],
  ['(d)(e) a lock with no tree does not keep anything', SRC, "(locks.untreed ? 'a heavy-run lock records no tree'\n  : ", "("],
  ['(d) a main checkout is not kept', SRC, "        : o.mainCheckouts.concat(f.mainCheckout ? [f.mainCheckout] : []).some((m) => norm(m) === norm(wt)) ? 'a main checkout'\n        : !f.merged", "        : !f.merged"],
  ['(d) idle ignores git: only the target\'s own age counts', SRC, 'const newest = Math.max(s.newest, touched);', 'const newest = s.newest;'],
  ['(d) an unreadable lock is not counted as untreed', SRC, "catch (_) { untreed = true; continue; }", 'catch (_) { continue; }'],
  // ---- (e) worktrees removed (D319) ----
  ['(e) REMOVE_MIN_IDLE is zero: a worktree worked in an hour ago is removed', SRC, 'REMOVE_MIN_IDLE = 1 * DAY;', 'REMOVE_MIN_IDLE = 0;'],
  ['(e) a worktree that is not clean is not kept', SRC, "      : !f.clean ? 'not clean'\n", ''],
  ['(e) untracked files do not count as unclean', SRC, "'--untracked-files=all'", "'--untracked-files=no'"],
  ['(e) a worktree with patches not in main is not kept', SRC, "      : f.unlanded !== 0 ? 'patches not in main'\n", ''],
  ['(e) landed means an ancestor of main only (git cherry not read)', SRC, "      : f.unlanded !== 0 ? 'patches not in main'", "      : !f.merged ? 'patches not in main'"],
  ['(e) a link inside does not keep the worktree', SRC, "      : (s = survey(wt)).links ? 'a link inside'\n      : now", "      : (s = survey(wt)) && now"],
  ['(e) a held or untreed heavy-run lock does not keep it', SRC, "    const before = lockWhy(locks, wt) || inUse(wt, lap, o.paneDirs, uses());\n    const f = before ? null : (o.removalFacts", "    const before = inUse(wt, lap, o.paneDirs, uses());\n    const f = before ? null : (o.removalFacts"],
  ['(e) a main checkout is not kept', SRC, "      : o.mainCheckouts.concat(f.mainCheckout ? [f.mainCheckout] : []).some((m) => norm(m) === norm(wt)) ? 'a main checkout'\n      : !f.clean", "      : !f.clean"],
  ['(e) a live pane does not keep it', SRC, "    const before = lockWhy(locks, wt) || inUse(wt, lap, o.paneDirs, uses());\n    const f = before ? null : (o.removalFacts", "    const before = lockWhy(locks, wt);\n    const f = before ? null : (o.removalFacts"],
  ['(e) the transcripts are not read for the worktree\'s path', SRC, "test(uses.text)) return 'a live pane is working in it';", "test(uses.text)) void 0;"],
  ['(e) status rewrites the index (no --no-optional-locks): the plan makes every worktree young', SRC, "['--no-optional-locks', 'status',", "['status',"],
  ['(e) act: no re-check before the removal', SRC, "        if (changed) { res.skipped.push({ path: x.path, why: 'changed since the plan' }); continue; }", ''],
  ['(e) act: the removal is FORCED', SRC, "'worktree', 'remove', x.path]", "'worktree', 'remove', '--force', x.path]"],
  ['(e) act: a removal is not logged', SRC, "        if (o.dataDir) fs.appendFileSync(path.join(o.dataDir, 'janitor.jsonl'), JSON.stringify({ at: new Date(now).toISOString(), removed_worktree:", "        if (false) fs.appendFileSync(path.join(o.dataDir, 'janitor.jsonl'), JSON.stringify({ at: new Date(now).toISOString(), removed_worktree:"],
  ['(e) strays are not listed', SRC, '    out.strays.push(w);', ''],
  ['(e) a worktree inside an owned folder is listed as a stray too', SRC, '    if (owned.some((d) => within(w.path, d))) continue;\n', ''],
  ['(e) a drive root in the list is owned (not refused)', SRC, '    if (norm(r) === norm(path.parse(r).root)) { notes.push(', '    if (false) { notes.push('],
  ['(e) only the first listed folder is walked', SRC, '  for (const folder of owned) for (const { path: wt, lap }', '  for (const folder of owned.slice(0, 1)) for (const { path: wt, lap }'],
  ['(e) strays are judged against the first folder only', SRC, '    if (owned.some((d) => within(w.path, d))) continue;', "    if (within(w.path, owned[0] || '')) continue;"],
  ['(e) a malformed worktrees_dirs is guessed at, not refused', SRC, ' ? cfg[key].map((x) => String(x).trim()).filter(Boolean) : [];', ' ? cfg[key].map((x) => String(x).trim()).filter(Boolean) : [String(cfg[key])];'],
  // ---- the act ----
  ['act: no re-check (a folder that turned young is deleted)', SRC, "if (s.links || now - s.newest < minAge[cls]) { res.skipped.push", "if (false) { res.skipped.push"],
  ['act (a)(c)(d): the folder is deleted by its path, without the look at what was moved aside', SRC, "        if (!removed(x, removeLooked(x.path, again))) continue;", "        fs.rmSync(x.path, { recursive: true, force: true });"],
  ['act (b): a log that grew while it was archived is removed', SRC, "s.size !== st.size || s.mtimeMs !== st.mtimeMs ? 'written to while it was being archived' : null", "null"],
  ['act (d): the locks are not asked again', SRC, " : lockWhy(locks, x.root) || (!f.git", " : (!f.git"],
  ['act (e): a pane that came since the plan is not asked about', SRC, "if (busy) { skip(x, busy + ' since the plan'); continue; }\n        ledgerOpens();\n        const main", "ledgerOpens();\n        const main"],
  ['act (e)(f): a removal is made though its ledger cannot be written', SRC, "if (!fs.fstatSync(fd).isFile()) throw", "if (false) throw"],
  ['(e) ignored files do not keep the worktree', SRC, "    if (!f.ignored || f.ignored.length) { keep('e'", "    if (false) { keep('e'"],
  ['act: assertSafe is not called', SRC, '      assertSafe(x.path, x.root, roots);\n      if (cls === \'b\') {', "      if (cls === 'b') {"],
  // ---- D762: in use, the build folders outside a worktree, benches and .build, a commit only here ----
  ['in use: a printed name counts again', SRC, "if (typeof j.cwd === 'string') uses.add(j.cwd);", 'uses.add(line);'],
  ['in use: the folder a shell stands in does not count', SRC, "if (typeof j.cwd === 'string') uses.add(j.cwd);", ''],
  ['in use: a command does not count', SRC, "['command', 'file_path',", "['file_path',"],
  ['in use: a written file does not count', SRC, "['command', 'file_path',", "['command',"],
  ['in use: a longer name keeps a shorter one', SRC, "(?![a-z0-9_-])", ''],
  ['in use: a pattern in a command does not count', SRC, 'if (name.startsWith(m[1])) return', 'if (false) return'],
  ['in use: a seat quiet for two days is forgotten', SRC, 'const THREAD_IDLE = 3 * DAY;', 'const THREAD_IDLE = 1 * DAY;'],
  ['in use: only what the current thread did in the last 24 h counts', SRC, 'since === null ? -Infinity : since, true)', 'since === null ? now - REMOVE_MIN_IDLE : since, true)'],
  ['in use: a helper\'s thread is not read', SRC, 'if (e.isDirectory()) { walk(p, written, from); continue; }', "if (e.isDirectory()) { if (e.name !== 'subagents') walk(p, written, from); continue; }"],
  ['in use: a thread set aside is not read', SRC, '  if (atticDir) walk(', '  if (false) walk('],
  ['in use: a half-written line is dropped', SRC, 'catch (_) { uses.add(line); continue; }', 'catch (_) { continue; }'],
  ['in use: an unreadable transcript is passed over', SRC, "if (uses.unread) return", 'if (false) return'],
  ['in use: no transcripts at all is taken for nobody working', SRC, "if (must || e.code !== 'ENOENT') unread = dir;", "if (e.code !== 'ENOENT') unread = dir;"],
  ['(d) a worktree in use: its build folder is not kept', SRC, "      const before = lockWhy(locks, wt) || inUse(wt, lap, o.paneDirs, uses());\n      const f = before ? null : (o.worktreeFacts", "      const before = lockWhy(locks, wt);\n      const f = before ? null : (o.worktreeFacts"],
  ['(d) a loose build folder in use is not kept', SRC, 'looseWhy(t, folder, lap, locks) || inUse(t, lap, o.paneDirs, uses())', 'looseWhy(t, folder, lap, locks)'],
  ['(d) a loose build folder: the lock is not asked', SRC, "  if (held) return held;\n", ''],
  ['(d) another tool\'s marker passes for cargo\'s', SRC, " && t.includes('created by cargo')", ''],
  ['(d) a file cargo did not write does not keep it', SRC, "return notCargos(t) ? 'something in it that cargo did not write' : null;", 'return null;'],
  ['(d) a young loose build folder is not kept', SRC, "    if (now - newest < WORKTREE_MIN_IDLE) { keep('d', 'young', t); return; }\n", ''],
  ['(d) a link inside a loose build folder does not keep it', SRC, "    if (s.links) { keep('d', 'a link inside', t); return; }\n", ''],
  ['act (d) loose: the marker, the lock and the notes are not asked again', SRC, 'x.loose ? looseWhy(x.path, x.root, x.lap, locks)', 'x.loose ? null'],
  ['act (d): work there since the plan is not asked about', SRC, "          if (busy) { skip(x, busy + ' since the plan'); continue; }\n          ledgerOpens();", '          ledgerOpens();'],
  ['act (d): a removal is not ledgered', SRC, "if (cls === 'd' && o.dataDir)", 'if (false)'],
  ['benches and .build: the plan looks inside them', SRC, 'findWork(folder, (p) => standing(p, roots))', 'findWork(folder, () => false)'],
  ['benches and .build: one can be an owned folder', SRC, '    if (standing(r, roots)) { notes.push(', '    if (false) { notes.push('],
  ['benches and .build: the act does not refuse them', SRC, '  if (standing(a, roots)) throw', '  if (false) throw'],
  ['benches: not a standing folder', SRC, "const STANDING = ['benches', '.build'];", "const STANDING = ['.build'];"],
  ['.build: not a standing folder', SRC, "const STANDING = ['benches', '.build'];", "const STANDING = ['benches'];"],
  ['(e) a commit only here does not keep it, at the plan', SRC, "      : f.onlyHere !== 0 ? 'a commit only on this machine'\n", ''],
  ['(e) a commit only here does not keep it, at the act', SRC, ' || f.onlyHere !== 0 || s.links', ' || s.links'],
  // ---- the refusals ----
  ['refusal: D: is allowed', SRC, "if (driveOf(a) === 'D:\\\\') throw new Error(`janitor: refusing ${a}: D: is the USB stick`);", ''],
  ['refusal: a drive root is allowed', SRC, "if (!path.isAbsolute(a) || norm(a) === norm(path.parse(a).root)) throw", 'if (!path.isAbsolute(a)) throw'],
  ['refusal: the keeper\'s folders are allowed', SRC, "if (FORBIDDEN.some((re) => re.test(a))) throw new Error(`janitor: refusing ${a}: the keeper's own folders are never a class`);", ''],
  ['refusal: outside the class root is allowed', SRC, "if (!within(a, root)) throw new Error(`janitor: refusing ${a}: not under its class root ${root}`);", ''],
  // ---- the dry run ----
  ['dry run: plan() deletes what it finds', SRC, "      out.classes.a.push({ path: p, root, bytes: s.bytes, newest: s.newest, act: 'delete' });", "      out.classes.a.push({ path: p, root, bytes: s.bytes, newest: s.newest, act: 'delete' }); fs.rmSync(p, { recursive: true, force: true });"],
  // ---- the hold (L363 part C, D714): a folder with a hold is skipped by every class, at the plan and at the act ----
  ["hold (a): the plan does not ask", SRC, "      if (onHold('a', p)) continue;\n", ""],
  ["hold (b): the plan does not ask", SRC, "      if (onHold('b', p)) continue;\n", ""],
  ["hold (c): the plan does not ask", SRC, "      if (onHold('c', t)) continue;\n", ""],
  ["hold (d): the plan does not ask", SRC, "    if (onHold('d', t)) return;\n", ""],
  ["hold (e): the plan does not ask", SRC, "    if (onHold('e', wt)) continue;\n", ""],
  ["hold, act: a hold placed since the plan is not asked again", SRC, "      if (h) { res.skipped.push({ path: x.path, why: 'a hold: ' + h.why, lap: h.lap }); ledgerHeld(cls, x, h); continue; }\n", ""],
  ["hold, act: a held skip is not ledgered", SRC, "ledgerHeld(cls, x, h); continue; }", "continue; }"],
  ["hold, scratch.js: a LAP.json that is not valid does not hold (fails open)", 'scratch.js', "  if (r.state === 'invalid') return { why: LAP_FILE + ' is not valid (' + r.why + '): held until a seat fixes it', lap: r.file };", "  if (r.state === 'invalid') return null;"],
  ["hold, scratch.js: a hold ABOVE the candidate is not seen", 'scratch.js', "const h = holdIn(d); if (h) return { ...h, where: 'above' };", "void 0;"],
  // ---- (f) the store and (g) idle laps (L363 §4, D714): a wrong keep-rule here deletes the one copy of a hand-back's input ----
  ['(f) a blob a lap still links is not kept', SRC, "      if (st.nlink > 1) { keep('f', 'linked', p); continue; }\n", ''],
  ['(f) a blob a young seal names is not kept', SRC, "      if (store.named.has(e.name)) { keep('f', 'named by a seal younger than ' + store.days + ' days', p); continue; }\n", ''],
  ['(f) the day of grace after a blob\'s last change is gone', SRC, 'STORE_MIN_IDLE = 1 * DAY,', 'STORE_MIN_IDLE = 0,'],
  ['(f) every seal counts, however old (store_days ignored)', SRC, '    if (now - sealed >= days * DAY) continue;\n', ''],
  ['(f) a seal that does not read is skipped (fails open)', SRC, 'if (!rec || !Array.isArray(rec.files) || !Number.isFinite(sealed)) return {', 'if (!rec || !Array.isArray(rec.files) || !Number.isFinite(sealed)) continue; if (0) return {'],
  ['(f) heavy-run.hold is not stood aside for', SRC, "  if (fs.existsSync(path.join(o.dataDir, 'heavy-run.hold'))) return", '  if (false) return'],
  ['(f) an archive that cannot be read is run anyway', SRC, '  if (!ok) return { not:', '  if (false) return { not:'],
  ['(f) no data folder for the ledger is run anyway', SRC, "  if (!o.dataDir) return { not: 'no data folder", "  if (false) return { not: 'no data folder"],
  ['(f) store_days is not checked', SRC, '  if (!Number.isInteger(days) || days < 1) return', '  if (false) return'],
  ['(f) a file not named like a blob is a candidate', SRC, '!BLOB_NAME.test(e.name) || ', ''],
  ['(f) a blob outside its own two-digit folder is a candidate', SRC, ' || !e.name.startsWith(path.basename(sub))) continue;', ') continue;'],
  ['(f) any store subfolder is read, not only two hex digits', SRC, "filter((d) => /^[0-9a-f]{2}$/.test(path.basename(d)))", 'filter(() => true)'],
  ['(f) the act does not re-check the link count', SRC, 'if (st.nlink > 1 || now - blobChanged(st) < minAge.f)', 'if (now - blobChanged(st) < minAge.f)'],
  ['(f) a removal is not ledgered', SRC, "        fs.appendFileSync(path.join(o.dataDir, 'janitor.jsonl'), JSON.stringify({ at: new Date(now).toISOString(), removed_blob:", '        void ({ at: new Date(now).toISOString(), removed_blob:'],
  ['hold (f): the plan does not ask', SRC, "      if (onHold('f', p)) continue;\n", ''],
  ['(g) a lap written yesterday is listed as idle', SRC, 'LAP_IDLE = 3 * DAY;', 'LAP_IDLE = 0;'],
  ['(g) a folder with no LAP.json is listed', SRC, "    if (r.state !== 'ok' || (r.record.state || 'open') !== 'open') continue;", "    if (r.state !== 'ok') { out.idle.push({ path: d, pane: '?', bytes: 0, newest: 0 }); continue; }"],
  ["hold, scratch.js: a hold NESTED below the candidate is not seen", 'scratch.js', "const h = holdIn(c); if (h) return { ...h, where: 'below' };", "void 0;"],
];

function tree() {
  const dir = require('./scratch.js').mkdtemp('jan-mut-');
  for (const [rel, files] of COPY) { fs.mkdirSync(path.join(dir, rel), { recursive: true }); for (const f of files) fs.copyFileSync(path.join(REPO, rel, f), path.join(dir, rel, f)); }
  return dir;
}
async function run(dir) {
  const env = { ...process.env }; for (const k of Object.keys(env)) if (/^CONSONANCE_/.test(k) && k !== 'CONSONANCE_HEAVY_RUN_TOKEN') delete env[k];
  const r = await new Promise((done) => execFile(process.execPath, ['--test', '--test-concurrency=1', path.join(dir, 'consonance', 'tools', SUITE)], { encoding: 'utf8', env, timeout: 300 * 1000, maxBuffer: 64 << 20 }, (e, stdout, stderr) => done({ stdout, stderr, status: e && e.killed ? null : 0 })));
  const o = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, ''), n = (k) => Number((o.match(new RegExp(`^ℹ ${k} (\\d+)`, 'm')) || [])[1]);
  return { pass: n('pass'), fail: n('fail'), hung: r.status === null || !Number.isFinite(n('pass')) };
}

async function main() {
  require('./heavy-run.js').hold({ cmd: 'janitor.mutants' });   // ONE HEAVY RUNNER PER TREE
  const onlyAt = process.argv.indexOf('--only'), only = onlyAt > 0 ? Number(process.argv[onlyAt + 1]) : null;
  const read = (f) => fs.readFileSync(path.join(HERE, f), 'utf8').replace(/\r\n/g, '\n');
  const control = await (async () => { const d = tree(); try { return await run(d); } finally { fs.rmSync(d, { recursive: true, force: true }); } })();
  console.log(`control (unmutated copy)                                        pass ${control.pass} fail ${control.fail}`);
  if (!(control.fail === 0 && control.pass > 0)) { console.log('CONTROL NOT GREEN - no mutant result means anything'); process.exitCode = 1; return; }
  let applied = 0, caught = 0, notApplied = 0;
  // SIDE BY SIDE (D762): each mutant has its own tree and its own sandboxes, so four run at once; one at a time took over half an hour
  const one = async ([name, file, anchor, repl], i) => {
    if (only != null && only !== i + 1) return;
    const src = read(file), hits = src.split(anchor).length - 1, label = `${String(i + 1).padStart(2)} ${name}`.padEnd(100);
    if (hits !== 1) { notApplied++; console.log(`${label} NOT APPLIED (anchor found ${hits} times)`); return; }
    applied++;
    const d = tree();
    try {
      fs.writeFileSync(path.join(d, 'consonance', 'tools', file), src.replace(anchor, () => repl));
      const r = await run(d), ok = r.fail > 0 || r.hung; if (ok) caught++;
      console.log(`${label} pass ${r.pass} fail ${r.fail}  ${ok ? (r.hung ? 'CAUGHT (the suite hung or crashed)' : 'CAUGHT') : 'SURVIVED'}`);
    } finally { fs.rmSync(d, { recursive: true, force: true }); }
  };
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => { while (next < MUTANTS.length) { const i = next++; await one(MUTANTS[i], i); } }));
  console.log(`\n${applied} applied · ${caught} caught · ${applied - caught} survived · ${notApplied} NOT APPLIED`);
  if (applied - caught > 0 || notApplied > 0) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
