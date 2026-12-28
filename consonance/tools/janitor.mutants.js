#!/usr/bin/env node
'use strict';
// janitor.mutants.js - run with: node consonance/tools/janitor.mutants.js [--only <n>[,<n>...]] [--rows <from>-<to>]     (D287 part 2; holds the heavy-run lock itself)
//
// A WRONG KEEP-RULE DELETES EVIDENCE. janitor.js removes folders on a schedule, unattended; every line that decides to KEEP something (young,
// cited, locked, unmerged, a main checkout, a link inside, not cargo's, the act's re-check, the refusals of D:, drive roots and the keeper's
// folders, and since D319 every rule that keeps a WORKTREE from removal: unclean, unlanded, locked, linked, young, a live pane's, never --force;
// since L363 part C, the hold, in every class, at the act, and the three ways scratch.js's holdOf() finds one) is broken here one at a time, and janitor.test.js must go RED for each. heavy-run.mutants.js is the pattern.
//
// THE TRACKED SOURCES ARE NEVER WRITTEN. A temp tree mirrors what the suite reads (janitor.js, its test, scratch.js, state-manifest.js, and the
// sources its prefix row reads: gen-consumer.js, the app's own files (app-src.js's list) and mcp.rs); the copy is mutated, the copy's suite runs, the tree is removed. Every anchor
// must occur EXACTLY ONCE or the row is NOT APPLIED (counted as such, never as a catch).
//
// A mutant's suite is stopped at its FIRST red test: one red is a catch, and the rest of the suite cannot take it back. Only a survivor and the control run
// to the end. Its sandboxes are made inside its own tree, so a suite that was stopped leaves nothing behind.
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const HERE = __dirname, REPO = path.resolve(HERE, '..', '..');
const SRC = 'janitor.js', SUITE = 'janitor.test.js';
const COPY = [['consonance/tools', [SRC, SUITE, 'scratch.js', 'state-manifest.js', 'gen-consumer.js', 'heavy-run.js']], ['consonance/src-tauri/src', [...require('./app-src.js').APP_FILES, 'mcp.rs']]];

const MUTANTS = [
  // ---- (a) temp ----
  ['(a) TEMP_MIN_AGE is zero: a young folder is deleted', SRC, 'const TEMP_MIN_AGE = 2 * DAY,', 'const TEMP_MIN_AGE = 0,'],
  ['(a) only the folder\'s own mtime counts, not the newest thing inside', SRC, "      if (now - s.newest < tempAge(p)) { keep('a', 'young', p); continue; }\n", ''],
  ['(a) a profile a browser has open is deleted', SRC, "      if (open) { keep('a', 'a browser has it open', p); continue; }\n", ''],
  ['(a) a profile opened since the plan is deleted', SRC, "        if (cls === 'a' && browserIn(x.path)) { skip(x, 'a browser has it open'); continue; }\n", ''],
  ["through a link: the act does not ask", SRC, "  if (link) throw new Error(`janitor: refusing ${a}: ${link}", "  if (false) throw new Error(`janitor: refusing ${a}: ${link}"],
  ["outputs: six hours is none", SRC, "OUTPUT_IDLE = 6 * 60 * 60 * 1000;", "OUTPUT_IDLE = 0;"],
  ["outputs: a carry keeps the folder", SRC, "!output && names(carries, name) ? 'named in a carry'", "names(carries, name) ? 'named in a carry'"],
  ["outputs: a run that moved nothing does not say so", SRC, "else line.failed = first.archive.length ?", "else line.quiet = first.archive.length ?"],
  ["outputs: no link is left", SRC, "leaveLink: x.kind !== 'build'", "leaveLink: false"],
  ["outputs: a low drive is not at once", SRC, "if (freeBytes(o, o.scratchDir) < OUTPUT_LOW) return true;", ""],
  ['(a) a page test\'s folder needs no browser\'s file in it to go', SRC, "(!m[2] || fs.existsSync(path.join(p, 'Local State')))", 'true'],
  ['(a) a page test\'s browser folder is not known', SRC, '|(t180[a-z]{0,10}))-', '|(zz180))-'],
  ['(a) a fresh profile is deleted', SRC, 'PROFILE_MIN_IDLE = 3 * 60 * 60 * 1000;', 'PROFILE_MIN_IDLE = 0;'],
  ['(a) a link inside does not keep the folder', SRC, "      if (s.links) { keep('a', 'a link inside', p); continue; }\n      if (now - s.newest < tempAge(p))", '      if (now - s.newest < tempAge(p))'],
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
  ["(d) a held lock does not keep its worktree", SRC, "lockWhy(locks, wt) || openFor(wt, lap) || inUse(wt, lap, o.paneDirs, uses());\n      const f = before", "openFor(wt, lap) || inUse(wt, lap, o.paneDirs, uses());\n      const f = before"],
  ['(d)(e) a lock with no tree does not keep anything', SRC, "(locks.untreed ? 'a heavy-run lock records no tree'\n  : ", "("],
  ['(d) a main checkout is not kept', SRC, "        : o.mainCheckouts.concat(f.mainCheckout ? [f.mainCheckout] : []).some((m) => norm(m) === norm(wt)) ? 'a main checkout'\n        : !f.merged", "        : !f.merged"],
  ['(d) idle ignores git: only the target\'s own age counts', SRC, 'const newest = Math.max(s.newest, touched);', 'const newest = s.newest;'],
  ['(d) an unreadable lock is not counted as untreed', SRC, "catch (_) { untreed = true; continue; }", 'catch (_) { continue; }'],
  // ---- (e) worktrees removed (D319) ----
  ['(e) REMOVE_MIN_IDLE is zero: a worktree worked in an hour ago is removed', SRC, 'REMOVE_MIN_IDLE = 1 * DAY;', 'REMOVE_MIN_IDLE = 0;'],
  ['(e) a worktree that is not clean is not kept', SRC, "      : !f.clean ? 'not clean'\n", ''],
  ['(e) untracked files do not count as unclean', SRC, "'--untracked-files=all'", "'--untracked-files=no'"],
  ["(e) a worktree with patches not in main is not kept", SRC, "      : unlandedStays(f) ? 'patches not in main'\n", ""],
  ["(e) landed means an ancestor of main only (git cherry not read)", SRC, "      : unlandedStays(f) ? 'patches not in main'", "      : !f.merged ? 'patches not in main'"],
  ['(e) a link inside does not keep the worktree', SRC, "      : (s = survey(wt)).links ? 'a link inside'\n      : now", "      : (s = survey(wt)) && now"],
  ["(e) a held or untreed heavy-run lock does not keep it", SRC, "lockWhy(locks, wt) || openFor(wt, lap) || inUse(wt, lap, o.paneDirs, uses()) || (o.askUntil", "openFor(wt, lap) || inUse(wt, lap, o.paneDirs, uses()) || (o.askUntil"],
  ['(e) a main checkout is not kept', SRC, "      : o.mainCheckouts.concat(f.mainCheckout ? [f.mainCheckout] : []).some((m) => norm(m) === norm(wt)) ? 'a main checkout'\n      : !f.clean", "      : !f.clean"],
  ["(e) a live pane does not keep it", SRC, "lockWhy(locks, wt) || openFor(wt, lap) || inUse(wt, lap, o.paneDirs, uses()) || (o.askUntil", "lockWhy(locks, wt) || openFor(wt, lap) || (o.askUntil"],
  ["(e) the transcripts are not read for the worktree's path", SRC, "return mentions(uses.text, lap) ?", "return false ?"],
  ['(e) status rewrites the index (no --no-optional-locks): the plan makes every worktree young', SRC, "'--no-optional-locks', 'status',", "'status',"],
  ['(e) act: no re-check before the removal', SRC, "        if (changed) { res.skipped.push({ path: x.path, why: 'changed since the plan' }); continue; }", ''],
  ['(e) act: the removal is FORCED', SRC, "'worktree', 'remove', x.path]", "'worktree', 'remove', '--force', x.path]"],
  ['(e) act: a removal is not logged', SRC, '        ledger({ removed_worktree: x.path, ...facts });\n', ''],
  ['(e) strays are not listed', SRC, '    out.strays.push(w);', ''],
  ['(e) a worktree inside an owned folder is listed as a stray too', SRC, '    if (owned.some((d) => within(w.path, d))) continue;\n', ''],
  ['(e) a drive root in the list is owned (not refused)', SRC, '    if (norm(r) === norm(path.parse(r).root)) { notes.push(', '    if (false) { notes.push('],
  ['(e) only the first listed folder is walked', SRC, '  for (const folder of owned) for (const { path: wt, lap }', '  for (const folder of owned.slice(0, 1)) for (const { path: wt, lap }'],
  ['(e) strays are judged against the first folder only', SRC, '    if (owned.some((d) => within(w.path, d))) continue;', "    if (within(w.path, owned[0] || '')) continue;"],
  ['(e) a malformed worktrees_dirs is guessed at, not refused', SRC, ' ? cfg[key].map((x) => String(x).trim()).filter(Boolean) : [];', ' ? cfg[key].map((x) => String(x).trim()).filter(Boolean) : [String(cfg[key])];'],
  // ---- the act ----
  ['act: no re-check (a folder that turned young is deleted)', SRC, "if (s.links || now - s.newest < minAge[cls]) { res.skipped.push", "if (false) { res.skipped.push"],
  ['act (a)(c)(d): the folder is deleted by its path, without the look at what was moved aside', SRC, "        if (!(cls === 'd' ? takeLedgered(x, 'build', { bytes: x.bytes }, again) : removed(x, removeLooked(x.path, again)))) continue;", "        fs.rmSync(x.path, { recursive: true, force: true });"],
  ['act (b): a log that grew while it was archived is removed', SRC, "s.size !== st.size || s.mtimeMs !== st.mtimeMs ? 'written to while it was being archived' : null", "null"],
  ['act (d): the locks are not asked again', SRC, " : lockWhy(locks, x.root) || (!f.git", " : (!f.git"],
  ['act (e): a pane that came since the plan is not asked about', SRC, "if (busy) { skip(x, busy + ' since the plan'); continue; }\n        const main", "const main"],
  ['act (d)(e)(f): a removal is made though its ledger cannot be written', SRC, 'const ledger = (line) => { if (o.dataDir) ', "const ledger = (line) => { if (o.dataDir && !fs.existsSync(path.join(o.dataDir, 'janitor.jsonl', '.'))) "],
  ['(e) ignored files do not keep the worktree', SRC, "    if (!f.ignored || f.ignored.length) { keep('e'", "    if (false) { keep('e'"],
  ['act: assertSafe is not called', SRC, '      assertSafe(x.path, x.root, roots);\n      if (cls === \'b\') {', "      if (cls === 'b') {"],
  // ---- D762: in use, the build folders outside a worktree, benches and .build, a commit only here ----
  ['in use: a printed name counts again', SRC, "if (typeof j.cwd === 'string') uses.add(j.cwd);", 'uses.add(line);'],
  ['in use: the folder a shell stands in does not count', SRC, "if (typeof j.cwd === 'string') uses.add(j.cwd);", ''],
  ['in use: a command does not count', SRC, "['command', 'file_path',", "['file_path',"],
  ['in use: a written file does not count', SRC, "['command', 'file_path',", "['command',"],
  ["in use: a longer name keeps a shorter one", SRC, "'\\\\$&') + '(?![a-z0-9_-])', 'm')", "'\\\\$&'), 'm')"],
  ['in use: a pattern in a command does not count', SRC, 'if (name.startsWith(m[1])) return', 'if (false) return'],
  ['in use: a seat quiet for two days is forgotten', SRC, 'const THREAD_IDLE = 3 * DAY;', 'const THREAD_IDLE = 1 * DAY;'],
  ['in use: only what the current thread did in the last 24 h counts', SRC, 'since === null ? -Infinity : since, true)', 'since === null ? now - REMOVE_MIN_IDLE : since, true)'],
  ['in use: a helper\'s thread is not read', SRC, 'if (e.isDirectory()) { walk(p, written, from); continue; }', "if (e.isDirectory()) { if (e.name !== 'subagents') walk(p, written, from); continue; }"],
  ['in use: a thread set aside is not read', SRC, '  if (atticDir) walk(', '  if (false) walk('],
  ['in use: a half-written line is dropped', SRC, 'catch (_) { uses.add(line); continue; }', 'catch (_) { continue; }'],
  ['in use: an unreadable transcript is passed over', SRC, "if (uses.unread) return", 'if (false) return'],
  ['in use: no transcripts at all is taken for nobody working', SRC, "if (must || e.code !== 'ENOENT') unread = dir;", "if (e.code !== 'ENOENT') unread = dir;"],
  ["(d) a worktree in use: its build folder is not kept", SRC, "lockWhy(locks, wt) || openFor(wt, lap) || inUse(wt, lap, o.paneDirs, uses());\n      const f = before", "lockWhy(locks, wt) || openFor(wt, lap);\n      const f = before"],
  ["(d) a loose build folder in use is not kept", SRC, "|| openFor(t, lap) || inUse(t, lap, o.paneDirs, uses())", "|| openFor(t, lap)"],
  ['(d) a loose build folder: the lock is not asked', SRC, "  if (held) return held;\n", ''],
  ['(d) another tool\'s marker passes for cargo\'s', SRC, " && t.includes('created by cargo')", ''],
  ['(d) a file cargo did not write does not keep it', SRC, '  return strangerWhy(t);\n', '  return null;\n'],
  ['(d) a young loose build folder is not kept', SRC, "    if (now - newest < WORKTREE_MIN_IDLE) { keep('d', 'young', t); return; }\n", ''],
  ['(d) a link inside a loose build folder does not keep it', SRC, "    if (s.links) { keep('d', 'a link inside', t); return; }\n", ''],
  ['act (d) loose: the marker, the lock and the notes are not asked again', SRC, 'x.loose ? looseWhy(x.path, x.root, x.lap, locks)', 'x.loose ? null'],
  ['act (d): work there since the plan is not asked about', SRC, "          if (busy) { skip(x, busy + ' since the plan'); continue; }\n        }", '        }'],
  ['act (d): a removal is not ledgered', SRC, "cls === 'd' ? takeLedgered(x, 'build', { bytes: x.bytes }, again) : removed(", 'removed('],
  ['benches and .build: the plan looks inside them', SRC, 'findWork(folder, (p) => standing(p, roots))', 'findWork(folder, () => false)'],
  ['benches and .build: one can be an owned folder', SRC, '    if (standing(r, roots)) { notes.push(', '    if (false) { notes.push('],
  ['benches and .build: the act does not refuse them', SRC, '  if (standing(a, roots)) throw', '  if (false) throw'],
  ['benches: not a standing folder', SRC, "const STANDING = ['benches', '.build'];", "const STANDING = ['.build'];"],
  ['.build: not a standing folder', SRC, "const STANDING = ['benches', '.build'];", "const STANDING = ['benches'];"],
  ['(e) a commit only here does not keep it, at the plan', SRC, "      : f.onlyHere !== 0 ? 'a commit only on this machine'\n", ''],
  ['(e) a commit only here does not keep it, at the act', SRC, ' || f.onlyHere !== 0 || f.ownOnly', ' || f.ownOnly'],
  // ---- D762 janfix: the worktree's own history, a note in its build folder, one unreadable folder, the ledger before the act ----
  ['(e) own history: not asked at the plan', SRC, "      : f.ownOnly !== 0 ? 'a commit only its own history names'\n", ''],
  ['(e) own history: not asked at the act', SRC, ' || f.ownOnly !== 0 || s.links', ' || s.links'],
  ['(e) own history: only the commit after is read from a line, not the one before', SRC, 'for (const id of m.slice(1))', 'for (const id of m.slice(-1))'],
  ['(e) own history: the worktree\'s own refs are not read', SRC, "n === 'logs' || n === 'refs'", "n === 'logs'"],
  ['(e) own history: the reflog is not read', SRC, "n === 'logs' || n === 'refs'", "n === 'refs'"],
  ['(e) own history: unreadable is taken for nothing there', SRC, '  } catch (_) { return null; }\n  if (!ids.size)', '  } catch (_) { return 0; }\n  if (!ids.size)'],
  ['(e) own history: a commit already gone keeps the worktree for ever', SRC, "'--ignore-missing', ", ''],
  ['(e) own history: a tag does not hold a commit', SRC, "'--branches', '--tags', '--remotes']", "'--branches', '--remotes']"],
  ['(e) a note in a worktree\'s build folder is not asked about', SRC, "if (n) out.push(rel + '/' + n); return; }", 'return; }'],
  ['(e) an unreadable build folder stops the plan', SRC, "let n; try { n = notCargos(p); } catch (_) { n = '(it could not be read)'; }", 'const n = notCargos(p);'],
  ['(d) a note in a staying worktree\'s build folder: the plan does not ask', SRC, "    if (other) { keep('d', other, t); return; }\n", ''],
  ['(d) a note in a staying worktree\'s build folder: the act does not ask', SRC, "'changed since the plan' : strangerWhy(x.path));", "'changed since the plan' : null);"],
  ['ledger (e): no line before the act', SRC, '        ledger({ removing_worktree: x.path, ...facts });\n', ''],
  ['ledger (e): a refused removal is not said', SRC, '          ledger({ not_removed_worktree: x.path, ...facts, why, still_listed: still });\n', ''],
  ['ledger (e): a half-made removal is not told from a refused one', SRC, 'left.some((w) => norm(w.path) === norm(x.path))', 'true'],
  ['ledger (d)(f): no line before the act', SRC, "    ledger({ ['removing_' + kind]: x.path, ...facts });\n", ''],
  ['ledger (d)(f): one put back is not said', SRC, ' else not(r.why);', ''],
  ['ledger (d)(f): one partly deleted is not said', SRC, 'catch (e) { not(e.message); throw e; }', 'catch (e) { throw e; }'],
  // ---- D763: only what git normally has in the worktree's own folder ----
  ['(e) git folder: the plan does not ask what is unusual there', SRC, "      : f.odd !== null ? ODD\n", ''],
  ['(e) git folder: the act does not ask', SRC, "        if (f.odd !== null) { skip(x, ", "        if (false) { skip(x, "],
  ['(e) git folder: only names known to be dangerous count, not every other name', SRC, 'if (!GIT_OWN.test(name)) return name; continue; }', 'if (/AUTOSTASH/.test(name)) return name; continue; }'],
  ['(e) git folder: an unusual folder does not count', SRC, 'if (!GIT_OWN_DIRS.has(name)) return name;', 'if (!GIT_OWN_DIRS.has(name)) continue;'],
  ['(e) git folder: logs, info and refs are not looked into', SRC, "const inside = look(path.join(dir, e.name), name + '/'); if (inside) return inside;", ''],
  ['(e) git folder: unreadable is taken for nothing unusual', SRC, "catch (_) { return '(it could not be read)'; }\n}\n/** (e) Whether git was", "catch (_) { return null; }\n}\n/** (e) Whether git was"],
  ['(e) git folder: an empty refs keeps every worktree newer git makes', SRC, "new Set(['logs', 'info', 'refs'])", "new Set(['logs', 'info'])"],
  ['(e) git folder: a sparse checkout keeps the worktree', SRC, '|info\\/sparse-checkout)$/', ')$/'],
  ['(e) git folder: the report does not name what was found', SRC, 'if (why === ODD) out.odd.push({ path: wt, name: f.odd }); ', ''],
  // ---- D763 fix2: an edit git was told not to look at ----
  ['(e) unwatched: not asked', SRC, " && !unwatched(wt)", ''],
  ['(e) unwatched: assume-unchanged does not count', SRC, "/^[a-z]/.test(l) || ", ''],
  ['(e) unwatched: skip-worktree on disk does not count', SRC, " || (l[0] === 'S' && there(path.join(wt, l.slice(2))))", ''],
  ['(e) unwatched: a plain sparse checkout keeps the worktree', SRC, " && there(path.join(wt, l.slice(2)))", ''],
  ['(e) unwatched: a file that cannot be asked after is taken for absent', SRC, "!== undefined; } catch (_) { return true; } };", "!== undefined; } catch (_) { return false; } };"],
  ['(e) unwatched: a list git could not give is taken for none', SRC, "return !r.ok || r.out.split('\\0').some((l) => /^[a-z]", "return r.out.split('\\0').some((l) => /^[a-z]"],
  ['(e) unwatched: a list over a megabyte is cut, and keeps every worktree of a large repository', SRC, 'maxBuffer: 256 << 20, ', ''],
  ['(e) the file watcher is trusted', SRC, "'-c', 'core.fsmonitor=false', ", ''],
  // ---- D841: the archive. A wrong keep-rule here takes a folder from under somebody; a wrong check leaves a file on neither drive ----
  ['archive: builds: 2 days is zero', SRC, "BUILD_IDLE = 2 * DAY", "BUILD_IDLE = 0"],
  ['archive: laps: 3 days is zero', SRC, "FINISHED_IDLE = 3 * DAY", "FINISHED_IDLE = 0"],
  ['archive: a link inside does not keep it, at the plan', SRC, "        : s.links ? 'a link inside'\n", ""],
  ['archive: a checkout git knows does not keep it, at the plan', SRC, "        : git ? 'a checkout git still knows'\n", ""],
  ['archive: a folder a carry names is not kept', SRC, "        : names(carries, name) ? 'named in a carry'\n", ""],
  ['archive: a carry that cannot be read is passed over', SRC, "if (n.endsWith('.md')) out.push(fs.readFileSync(path.join(d, 'pinned', n), 'utf8'));", "if (n.endsWith('.md')) { try { out.push(fs.readFileSync(path.join(d, 'pinned', n), 'utf8')); } catch (_) {} }"],
  ["archive: a lock or somebody at work does not keep it, at the plan", SRC, "lockWhy(locks, d) || openFolder(o, open, d, name) || visitWhy(o, d) || (output ? null : inUse(d, name, o.paneDirs, uses()))", "openFolder(o, open, d, name) || visitWhy(o, d)"],
  ["archive: the lock is not asked, at the plan", SRC, "lockWhy(locks, d) || openFolder(", "openFolder("],
  ['archive: a build is asked after by its letter alone', SRC, "'.build/' + path.basename(d), BUILD_IDLE", "path.basename(d), BUILD_IDLE"],
  ['archive: no room on the archive is not asked', SRC, "s.bytes > room ? 'no room", "false ? 'no room"],
  ['archive: a hold does not keep it, at the plan', SRC, "      const h = holdOf(d);\n      if (h) { (out.archiveKept", "      const h = null;\n      if (h) { (out.archiveKept"],
  ['archive: any folder of the scratch root is a lap', SRC, "(UNLAPPED_OWNER.test(n) || readLap(d).state !== 'none')", "true"],
  ['archive: the timing hold is not stood aside for', SRC, "  return fs.existsSync(path.join(o.dataDir, 'heavy-run.hold')) ? '", "  return false ? '"],
  ['archive: an archive that is not there is made', SRC, "  if (!ok) return 'the archive '", "  if (false) return 'the archive '"],
  ['archive: act: changed since the plan is not asked', SRC, "if (s.links || s.newest !== x.newest || s.files !== x.files || s.bytes !== x.bytes) {", "if (false) {"],
  ['archive: act: somebody at work since is not asked', SRC, "      if (busy) { skip(busy + ' since the plan'); continue; }\n      ledger({ archiving", "      ledger({ archiving"],
  ['archive: act: the time is not asked', SRC, "if (clock() - began + moveMs(x) > ARCHIVE_TIME) {", "if (false) {"],
  ['archive: a refused move is not ledgered', SRC, "catch (e) { ledger({ not_archived: x.path, why: e.message }); throw e; }", "catch (e) { throw e; }"],
  ['archive: a move is not ledgered before it is made', SRC, "      ledger({ archiving: x.path, to: x.to, bytes: x.bytes, files: x.files });\n", ""],
  ['archive: the seal is not whole: build output is dropped', SRC, "{ whole: true, root: o.scratchDir", "{ whole: false, root: o.scratchDir"],
  ['archive: low disk: never said', SRC, "return free >= LOW_DISK ? null", "return true ? null"],
  ['archive: low disk: said at every run', SRC, "if (now - Date.parse(j.at) < 20 * 60 * 60 * 1000) return false;", ""],
  ['archive: low disk: what was just moved is still named', SRC, ".filter((x) => !gone.includes(x.path))", ""],
  ['archive: seal: the second look leaves build output out', 'scratch.js', "if (whole || (e.name", "if ((e.name"],
  ['archive: seal: a second of one name does not go beside the first', 'scratch.js', "for (let n = 2; present(dest); n++)", "for (let n = 2; false; n++)"],
  ['archive: seal: a half copy a killed run left stays', 'scratch.js', "  if (opts.whole) dropPartials(sealRoot, path.basename(dir));\n", ""],
  ['archive: seal: the copy is not verified', 'scratch.js', "    await verifySealed(part, plan.files, store, clear);\n", ""],
  ['archive: seal: empty folders are lost', 'scratch.js', "    for (const d of plan.dirs || []) fs.mkdirSync(path.join(part, ...d.split('/')), { recursive: true });\n", ""],
  ['archive: settle: what has no seal is not put back', 'scratch.js', "const no = opts.dry ? null : putBack(at, p);", "const no = null;"],
  ['archive: settle: a dry look acts', 'scratch.js', "const no = opts.dry ? null : putBack(at, p);", "const no = putBack(at, p);"],
  ['archive: settle: the rest is removed though it is not in the seal', 'scratch.js', "f && f.sha256 === x.sha256 && present(c) && hashFile(c).sha256 === x.sha256", "f && present(c)"],
  ['archive: settle: the seal\'s own copy is not read', 'scratch.js', " && hashFile(c).sha256 === x.sha256; });", "; });"],
  ['archive: settle: a running process\'s folder is taken', 'scratch.js', " || (Number(m[2]) !== process.pid && running(Number(m[2])))) continue;", ") continue;"],
  ['archive: settle: the rest is never removed', 'scratch.js', "      if (!opts.dry) fs.rmSync(at, { recursive: true, force: true });\n", ""],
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
  ['(f) a removal is not ledgered', SRC, "takeLedgered(x, 'blob', { sha256: x.sha256, bytes: x.bytes }, (at) => (fs.statSync(at).nlink > 1 ? 'linked again since the plan' : null), (at) => fs.chmodSync(at, 0o644))", "removed(x, removeLooked(x.path, (at) => (fs.statSync(at).nlink > 1 ? 'linked again since the plan' : null), (at) => fs.chmodSync(at, 0o644)))"],
  ['hold (f): the plan does not ask', SRC, "      if (onHold('f', p)) continue;\n", ''],
  ['(g) a lap written yesterday is listed as idle', SRC, 'LAP_IDLE = 3 * DAY;', 'LAP_IDLE = 0;'],
  ['(g) a folder with no LAP.json is listed', SRC, "    if (r.state !== 'ok' || (r.record.state || 'open') !== 'open') continue;", "    if (r.state !== 'ok') { out.idle.push({ path: d, pane: '?', bytes: 0, newest: 0 }); continue; }"],
  ["hold, scratch.js: a hold NESTED below the candidate is not seen", 'scratch.js', "const h = holdIn(c); if (h) return { ...h, where: 'below' };", "void 0;"],
  // ---- D849 ----
  ['D849 a lock from outside git is taken to hold nothing', SRC, "if (!treed && !dir) { untreed = true; continue; }", 'if (!treed) continue;'],
  ['D849 the paths a lock was given are not read', SRC, '...(Array.isArray(h.on) ? h.on : [])', ''],
  ['D849 a lock from above all of ours holds nothing', SRC, 'if (tops.some((t) => norm(t) === norm(p) || within(t, p))) untreed = true; else ', ''],
  ['D849 a dead run\'s lock still holds', SRC, '    if (dead.includes(n)) continue;\n', ''],
  ['D849 every lock is taken for dead', SRC, "filter((x) => x.holder && x.state === 'free')", 'filter((x) => x.holder)'],
  ['D849 a timing hold is not waited for', SRC, "return 'heavy-run.hold stands';", 'return null;'],
  ['D849 the wait has no end', SRC, 'clock() - t0 < LOCK_WAIT)', 'clock() - t0 < 9 * LOCK_WAIT)'],
  ['D849 the first night does not wait to be read', SRC, 'if (wasRead(o)) return { plan: p, waiting: null };', 'return { plan: p, waiting: null };'],
  ['D849 a mark for another archive counts', SRC, ' && norm(m.archive) === norm(o.archiveRoot)', ''],
  ['D849 a list made while a lock says nothing can be marked read', SRC, "if (l.locked) throw", 'if (false) throw'],
  ['D849 a list made while a lock says nothing does not say so', SRC, 'locked: p.locked || null,', 'locked: null,'],
  ['D849 a night that did nothing says nothing', SRC, "(did ? null : still ?", '(did || still ? null : still ?'],
  ['D849 the time for taking worktrees away has no end', SRC, '- o.began > REMOVE_TIME)', '- o.began > Infinity)'],
  ['D849 a folder of the keeper\'s can be owned', SRC, 'if (FORBIDDEN.some((re) => re.test(r)))', 'if (false)'],
  ['D849 a build inside a folder that is to be moved is deleted first', SRC, '!out.archive.some((y) => within(x.path, y.path))', 'true'],
  ['D849 pictures are no folder of the keeper\'s', SRC, 'pictures|videos', 'videos'],
  ['D849 the game\'s folder is not the keeper\'s', SRC, '|steamapps|assettocorsa', ''],
  // ---- D986: a fifth field names the tests that are to go red, so that a row is short ----
  ["D986 an open lap keeps nothing", SRC, "mentions(open.text, name) ? 'an open lap names it' : null", "null", 'D986'],
  ["D986 a paper that does not read keeps nothing", SRC, "open.unread ? 'an open lap\\'s paper could not be read' : ", "", 'D986'],
  ["D986 a lap stays open once it has landed", SRC, "if (nodes.every((n) => fs.existsSync(path.resolve(o.room, n.handback)))) continue;", "", 'D986'],
  ["D986 a hand-back that has not landed is not read", SRC, "...tops.map((d) => path.join(d, n.handback))", "", 'D986'],
  ["D986 an old graph holds for ever", SRC, "now - x.at < OPEN_DAYS", "true", 'D986'],
  ["D986 an open lap does not keep a checkout at the plan", SRC, "|| openFor(wt, lap) || inUse(wt, lap, o.paneDirs, uses()) || (o.askUntil", "|| inUse(wt, lap, o.paneDirs, uses()) || (o.askUntil", 'D986'],
  ["D986 a lap that opened since the plan is not seen, for a checkout", SRC, "(underScratch(o, x.path) ? openWhy(openWork(o, now), x.lap || path.basename(x.path)) : null) || ", "", 'D986'],
  ["D986 a lap that opened since the plan is not seen, for a move", SRC, "|| openFolder(o, openWork(o, now), x.path, x.name) || visitWhy", "|| visitWhy", 'D986'],
  ["D986 the name of a shared folder keeps nothing in it", SRC, "openWhy(open, path.basename(path.dirname(d)))", "null", 'D986'],
  ["D986 work that is on no remote is let go", SRC, "!(f.unlanded > 0 && f.onlyHere === 0)", "!(f.unlanded > 0)", 'D986'],
  ["D986 pushed work goes after a day", SRC, "f.unlanded ? PUSHED_IDLE : REMOVE_MIN_IDLE", "REMOVE_MIN_IDLE", 'D986'],
  ["D986 the half-hour run takes checkouts with room enough", SRC, "worktreesDirs: low && o.scratchDir ?", "worktreesDirs: o.scratchDir ?", 'D986'],
  ["D986 a visit that is not over goes", SRC, ".phase === 'done' ? null : 'a visit that is not over'", ".phase ? null : 'a visit that is not over'", 'D986'],
  ["D986 a visit whose state does not read goes", SRC, "catch (_) { return 'a visit whose state does not read'; }", "catch (_) { return null; }", 'D986'],
  ["D986 a reading of older rules counts", SRC, "m.rules === RULES && ", "", 'D986'],
  ["D986 an old build made just now is taken", SRC, "now - x.st.birthtimeMs >= WAY_FRESH", "true", 'D986'],
  ["D986 one old build stays beside the app", SRC, "WAYS_BESIDE = 2", "WAYS_BESIDE = 1", 'D986'],
  ["D986 the oldest builds stay beside the app", SRC, "b.st.mtimeMs - a.st.mtimeMs", "a.st.mtimeMs - b.st.mtimeMs", 'D986'],
  ["D986 a copy is taken for the build by its name alone", SRC, "fs.existsSync(f) && sameFile(f, x.path)", "fs.existsSync(f)", 'D986'],
  ["D986 a copy is not compared", 'scratch.js', "const d = treeDiff(was, read(part)); if (d.length)", "const d = treeDiff(was, read(part)); if (false)", 'D986'],
  ["D986 the date of the history file counts, not its last entry", SRC, "return last ? Math.min(at, Number(last[1]) * 1000) : at;", "return at;", 'D986'],
  ["D986 a history that does not read counts for nothing", SRC, "Number(last[1]) * 1000) : at;", "Number(last[1]) * 1000) : 0;", 'D986'],
];

function tree() {
  const dir = require('./scratch.js').mkdtemp('jan-mut-');
  for (const [rel, files] of COPY) { fs.mkdirSync(path.join(dir, rel), { recursive: true }); for (const f of files) fs.copyFileSync(path.join(REPO, rel, f), path.join(dir, rel, f)); }
  return dir;
}
async function run(dir, { whole = false, tests = null } = {}) {
  const env = { ...process.env }; for (const k of Object.keys(env)) if (/^CONSONANCE_/.test(k) && k !== 'CONSONANCE_HEAVY_RUN_TOKEN') delete env[k];
  env.CONSONANCE_SCRATCH = path.join(dir, 'sandboxes');
  return new Promise((done) => {
    const cp = spawn(process.execPath, ['--test-reporter=tap', ...(tests ? ['--test-name-pattern', tests] : []), path.join(dir, 'consonance', 'tools', SUITE)], { env, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
    let o = '', red = false, late = false; const timer = setTimeout(() => { late = true; cp.kill(); }, 300 * 1000);
    cp.stdout.on('data', (b) => { o += b; if (!red && /^not ok /m.test(o)) { red = true; if (!whole) cp.kill(); } });
    cp.on('close', () => { clearTimeout(timer); const n = (k) => Number((o.match(new RegExp('^# ' + k + ' (\\d+)', 'm')) || [])[1]), pass = (o.match(/^ok /gm) || []).length, ended = Number.isFinite(n('pass')); done({ pass: ended ? n('pass') : pass, fail: ended ? n('fail') : red ? 1 : 0, hung: late || (!ended && !red) }); });
  });
}

async function main() {
  require('./heavy-run.js').hold({ cmd: 'janitor.mutants' });   // ONE HEAVY RUNNER PER TREE
  const onlyAt = process.argv.indexOf('--only'), only = onlyAt > 0 ? process.argv[onlyAt + 1].split(',').map(Number) : null;
  const rowsAt = process.argv.indexOf('--rows'), [from, to] = rowsAt > 0 ? process.argv[rowsAt + 1].split('-').map(Number) : [1, Infinity];   // some of the rows, for a run that must be short
  const read = (f) => fs.readFileSync(path.join(HERE, f), 'utf8').replace(/\r\n/g, '\n');
  const chosen = MUTANTS.filter((_, i) => (only == null || only.includes(i + 1)) && i + 1 >= from && i + 1 <= to), named = [...new Set(chosen.map((m) => m[4] || null))];
  const tests = named.length === 1 ? named[0] : null;   // every row chosen names the same tests: the control is those too, so that a short run stays short
  const control = await (async () => { const d = tree(); try { return await run(d, { whole: true, tests }); } finally { fs.rmSync(d, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 }); } })();
  console.log(`control (unmutated copy)                                        pass ${control.pass} fail ${control.fail}`);
  if (!(control.fail === 0 && control.pass > 0)) { console.log('CONTROL NOT GREEN - no mutant result means anything'); process.exitCode = 1; return; }
  let applied = 0, caught = 0, notApplied = 0;
  // SIDE BY SIDE (D762): each mutant has its own tree and its own sandboxes, so several run at once, half the cores and never over eight
  const one = async ([name, file, anchor, repl, tests], i) => {
    if ((only != null && !only.includes(i + 1)) || !(i + 1 >= from && i + 1 <= to)) return;
    const src = read(file), hits = src.split(anchor).length - 1, label = `${String(i + 1).padStart(2)} ${name}`.padEnd(100);
    if (hits !== 1) { notApplied++; console.log(`${label} NOT APPLIED (anchor found ${hits} times)`); return; }
    applied++;
    const d = tree();
    try {
      fs.writeFileSync(path.join(d, 'consonance', 'tools', file), src.replace(anchor, () => repl));
      const r = await run(d, { tests }), ok = r.fail > 0 || r.hung; if (ok) caught++;
      console.log(`${label} pass ${r.pass} fail ${r.fail}  ${ok ? (r.hung ? 'CAUGHT (the suite hung or crashed)' : 'CAUGHT') : 'SURVIVED'}`);
    } finally { fs.rmSync(d, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 }); }
  };
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(8, Math.ceil(require('os').cpus().length / 2)) }, async () => { while (next < MUTANTS.length) { const i = next++; await one(MUTANTS[i], i); } }));
  console.log(`\n${applied} applied · ${caught} caught · ${applied - caught} survived · ${notApplied} NOT APPLIED`);
  if (applied - caught > 0 || notApplied > 0) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
