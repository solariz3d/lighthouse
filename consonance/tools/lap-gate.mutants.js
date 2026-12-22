#!/usr/bin/env node
'use strict';
// lap-gate.mutants.js - run with: node consonance/tools/lap-gate.mutants.js [--only <n> | <n>,<m> | <n>-<m>]     (L306; holds the heavy-run lock itself)
//
// THE LAP RULE IS TWO GATES READING ONE LEDGER. A's half refuses a packet whose lap is not in the open set (tier-gate.js decideLap and its wiring
// in the hook); B's half refuses an order for one (dispatch-gate.js lapDecision, headLap, lapCheck, isStopOrder and their wiring). Each line of
// either that refuses, allows, reads the ledger, picks the machine, loads the reader or fails open is broken here one at a time, and the suite of
// its own file must go red. Packet: exo_memory/loop/packet_room_lap_gate_2026-12-06.md ("E — the mutants"); the list began as B's
// (C:/consonance-scratch/b-l306/mutants.js, M1-M25 below, kept by name), and its frame is tier-gate.mutants.js's.
//
// REVISED for the fix round (the librarian's F1-F7 rulings and the machine rule; A 2f6309322, B 47df93797, C 101911832): the 25 anchors those
// heads moved are re-anchored under the same numbers; 7 ("no lap open allows any packet"), M5 and 69 now break F3 the other way round (the
// window F3 shut), and 78-95 are the fix round's own lines. A's suite is tier-gate.test.js plus tier-gate.lap.test.js (pane E's rows, one per
// survivor of the first run).
//
// THE TRACKED SOURCES ARE NEVER WRITTEN. A temp tree mirrors what the suites read (the hooks, their tests, C's reader lap-open.js, and the
// tier-gate rows' packets); the copy is mutated, the copy's suites run, the tree is removed. Every anchor must occur EXACTLY ONCE or the row is
// NOT APPLIED (counted as such, never as a catch). The suites run whole, so a mutant caught by a row outside the lap rows counts: a row is a row.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const HERE = __dirname, REPO = path.resolve(HERE, '..', '..');
const A = 'tier-gate.js', B = 'dispatch-gate.js', C = 'lap-open.js';
const COPY = [['consonance/hooks', [A, 'tier-gate.test.js', 'tier-gate.lap.test.js', B, 'dispatch-gate.test.js']],
  ['consonance/tools', ['scratch.js', C, 'lap-open.test.js', 'handoff-check.js', 'worktree-sweep.js', 'dispatch-gate-report.js']],
  ['exo_memory/loop', ['packet_room_tier_gate_2026-12-02.md', 'packet_room_pinned_carry_2026-12-02.md']]];
// where each mutated file lives, and the suites that must go red for it
const HOME = { [A]: ['consonance/hooks', ['tier-gate.test.js', 'tier-gate.lap.test.js']], [B]: ['consonance/hooks', ['dispatch-gate.test.js']], [C]: ['consonance/tools', ['lap-open.test.js']] };

// A's anchors that more than one mutant breaks
const A_NOROW = "  if (!row) return refuse(`It is for ${lap.id}; ${openSays}";
const A_MACHINE_END = "  } catch (_) { /* no config: no machine */ }\n  return undefined;\n}";
// B's anchors that more than one mutant breaks (B's, re-anchored on the fix round's lines)
const DENY = "  return { rule: 'deny', lap, reason: 'lap gate: this order names ' + named.id + ', but ' + openWords + '. One lap is open at a time' +";
const B_OK = "  if (open.some((r) => lapId(r.id) === lapId(named.id))) return { rule: 'ok', lap };";
const NOLINE = "    return { rule: 'warn', lap, reason: 'lap gate: this order carries no \"LAP: <id>\" line and no lap id at its head. ' +";
const OFF = "    return { rule: 'off', lap: null, reason: 'LAP gate off: cannot load lap-open.js (' + file + ')' +";
const B_SET = '    const set = reader.openSet(repo, machine);';
const STOP_WORD = String.raw`(?:STOP|HOLD)(?![A-Za-z0-9])/;`;
const MACHINE_ENV = "  const env = (process.env.CONSONANCE_MACHINE || '').trim();\n  if (env) return env;\n";
const MACHINE_TAG = "    if (typeof v === 'string' && v.trim()) return v.trim();";

const MUTANTS = [
  // ════ A: the packet gate, tier-gate.js ════
  // ---- when a packet is held ----
  ['A every packet is dated before the lap gate', A, "const LAP_SINCE = '2026-12-06';", "const LAP_SINCE = '2099-01-01';"],
  ['A a packet dated before the gate is held', A, 'const lapDue = (name) => { const d = dateOf(name); return !(d && d < LAP_SINCE); };', 'const lapDue = (name) => { const d = dateOf(name); return true; };'],
  ['A an undated packet is not held', A, 'const lapDue = (name) => { const d = dateOf(name); return !(d && d < LAP_SINCE); };', 'const lapDue = (name) => { const d = dateOf(name); return !!d && !(d < LAP_SINCE); };'],
  // ---- the rule ----
  ['A no LAP line is allowed', A, 'if (!lap) return refuse(`It has no LAP line', "if (!lap) return { decision: 'allow' }; if (0) return refuse(`It has no LAP line"],
  ['A the no-LAP refusal does not name the open lap', A, '\\nNow ${openSays}.', ''],
  ['A a second lap is allowed while one is open', A, A_NOROW, "  if (!row && open.length) return { decision: 'allow', lap: lap.id };\n" + A_NOROW],
  ['A no lap open allows any packet (the window F3 shut)', A, A_NOROW, "  if (!row && !open.length) return { decision: 'allow', lap: lap.id };\n" + A_NOROW],
  ['A lap ids compared with case', A, 'const sameLap = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();', 'const sameLap = (a, b) => String(a) === String(b);'],
  ['A the deny names no lap id', A, "({ decision: 'deny', lap: lap ? lap.id : null,", "({ decision: 'deny', lap: null,"],
  ['A the second-lap refusal does not name the open lap', A, '${openSays}, and ${lap.id} is not', 'another lap may be open, and ${lap.id} is not'],
  // ---- the prior: an edit that keeps its lap id ----
  ['A an edit keeping its lap id is judged again', A, '  if (was && sameLap(was.id, lap.id)) return', '  if (false) return'],
  ['A any edit of a packet that had a LAP line passes', A, '  if (was && sameLap(was.id, lap.id)) return', '  if (was) return'],
  ['A a Write or Edit reads no prior', A, "    let prior = null; try { prior = fs.readFileSync(input.file_path, 'utf8'); } catch (_) { /* a new packet */ }", '    let prior = null;'],
  ['A a commit reads no prior at HEAD', A, "    const atHead = (p) => { try { return gitOut(top, ['show', `HEAD:${p}`]); } catch (_) { return null; } };", '    const atHead = (p) => null;'],
  ['A a commit\'s prior is the staged text', A, "    const atHead = (p) => { try { return gitOut(top, ['show', `HEAD:${p}`]); } catch (_) { return null; } };", "    const atHead = (p) => { try { return gitOut(top, ['show', `:${p}`]); } catch (_) { return null; } };"],
  // ---- PARALLEL ----
  ['A a well-formed PARALLEL line is not read', A, "  if (par && par.ok) return { decision: 'allow', lap: lap.id, why: 'parallel' };", '  if (false) return null;'],
  ['A any PARALLEL line passes', A, '  return at.length ? { ok: false, line: at[0].trim() } : null;', '  return at.length ? { ok: true, line: at[0].trim() } : null;'],
  ['A PARALLEL with empty quotes passes', A, '/[A-Za-z]/.test(words.slice(1, -1))', 'true'],
  ['A PARALLEL needs no path', A, String.raw`!/[\\/]|\.md\b/i.test(m[3])`, 'false'],
  ['A PARALLEL needs no date', A, String.raw`\(\s*(\d{4}-\d{2}-\d{2})\b[^,()]*,`, String.raw`\(\s*([^,()]*),`],
  ['A PARALLEL in curly quotes is not read', A, "['“', '”'], ", ''],
  ['A PARALLEL without quotes is read', A, '    if (QUOTE_PAIRS.some(', '    if (/[A-Za-z]/.test(words) || QUOTE_PAIRS.some('],
  ['A a malformed PARALLEL line gets no form', A, '  if (par) return refuse(`Its row is parallel, and its PARALLEL line', '  if (0) return refuse(`Its row is parallel, and its PARALLEL line'],
  // ---- the hook ----
  ['A the hook does not run the lap rule', A, '    if (!lapDue(c.name)) continue;', '    continue;'],
  ['A a lap deny is not refused', A, "    if (l.decision === 'deny') denials.push(l.reason);", ''],
  ['A the lap row is not written', A, "    record({ tool, file: c.name, rule: 'lap', decision: l.decision,", "    if (0) record({ tool, file: c.name, rule: 'lap', decision: l.decision,"],
  ['A an unloadable reader fails closed', A, '    if (L.error) { record({', '    if (L.error) { denials.push(L.off); continue; record({'],
  ['A an unloadable reader is silent', A, ' OFF_NOTE = L.off; continue; }', ' continue; }'],
  ['A an unloadable reader writes no row', A, "    if (L.error) { record({ tool, file: c.name, rule: 'lap', decision: 'allow-error', error: L.error });", '    if (L.error) {'],
  ['A the off line is not printed alone', A, '  if (OFF_NOTE) return emitNote(OFF_NOTE);\n', ''],
  ['A the off line is dropped from a deny', A, ', ...(OFF_NOTE ? { systemMessage: OFF_NOTE } : {})', ''],
  ['A the off line drops the path', A, "off: `LAP gate off: cannot load lap-open.js (${file})`", "off: 'LAP gate off: cannot load lap-open.js'"],
  ['A an openSet row with no id is trusted', A, "    if (!Array.isArray(set) || set.some((r) => !r || typeof r.id !== 'string')) throw", '    if (!Array.isArray(set)) throw'],
  // ---- the room ----
  ['A the reader is loaded beside the hook', A, "  const file = room ? path.join(room, 'consonance', 'tools', 'lap-open.js') :", "  const file = room ? path.join(__dirname, '..', 'tools', 'lap-open.js') :"],
  ['A the ledger is read from the cwd', A, '    const set = mod.openSet(room, machine);', '    const set = mod.openSet(process.cwd(), machine);'],
  ['A FERRY_REPO is ignored', A, "  const env = (process.env.FERRY_REPO || '').trim();\n  if (env) return env;\n  try {\n    const raw = fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '');", "  try {\n    const raw = fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '');"],
  ['A room_path is read one folder too deep', A, '    if (room) return path.dirname(path.dirname(room));\n  } catch (_) { /* an unreadable config is not a repo path */ }', '    if (room) return path.dirname(room);\n  } catch (_) { /* an unreadable config is not a repo path */ }'],
  ['A no room falls back to the cwd', A, "  } catch (_) { /* an unreadable config is not a repo path */ }\n  return null;\n}\n/** The open lap, read once per run", "  } catch (_) { /* an unreadable config is not a repo path */ }\n  return process.cwd();\n}\n/** The open lap, read once per run"],

  // ════ B: the dispatch gate, dispatch-gate.js (M1-M25 are B's, by B's names) ════
  ['B M1 another lap is only warned', B, DENY, DENY.replace("rule: 'deny'", "rule: 'warn'")],
  ['B M2 ids compared as raw strings', B, B_OK, "  if (open.some((r) => r.id === named.id)) return { rule: 'ok', lap };"],
  ['B M3 ids compared with case', B, "const lapId = (s) => String(s == null ? '' : s).trim().toUpperCase();", "const lapId = (s) => String(s == null ? '' : s).trim();"],
  ['B M4 a stop is not exempt', B, '  if (isStopOrder(text)) {', '  if (false) {'],
  ['B M5 no open lap only warns (the window F3 shut)', B, B_OK, "  if (!open.length) return { rule: 'warn', lap, reason: 'lap gate: no lap is open' };\n" + B_OK],
  ['B M6 no LAP line is denied', B, NOLINE, NOLINE.replace("rule: 'warn'", "rule: 'deny'")],
  ['B M7 [interrupt] is not a stop', B, '  if (INTERRUPT.test(text)) return true;', ''],
  ['B M8 a LAP line hides the STOP under it', B, String.raw`  while (i < lines.length && (/^\s*LAP:/.test(lines[i]) || !lines[i].trim())) i++;`, '  while (i < lines.length && (!lines[i].trim())) i++;'],
  ['B M9 STOP need not be whole', B, STOP_WORD, '(?:STOP|HOLD)/;'],
  ['B M10 stop read in any case', B, STOP_WORD, String.raw`(?:STOP|HOLD)(?![A-Za-z0-9])/i;`],
  ['B M11 call_chair is read as an order', B, "  if (verb !== 'mcp__consonance__chair_inject') return null;", '  if (false) return null;'],
  ['B M12 the deny is sent as an ask', B, "      hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: lap.reason } }));", "      hookEventName: 'PreToolUse', permissionDecision: 'ask', permissionDecisionReason: lap.reason } }));"],
  ['B M13 a failing reader denies', B, "    return { rule: 'unread', lap: null, reason: 'lap gate: the open lap could not be read (' +", "    return { rule: 'deny', lap: null, reason: 'lap gate: the open lap could not be read (' +"],
  ['B M14 the reader is loaded beside the hook', B, "  const file = path.join(repo, 'consonance', 'tools', 'lap-open.js');", "  const file = path.join(__dirname, '..', 'tools', 'lap-open.js');"],
  ['B M15 a cited order loses its warning', B, '    if (lapNote) process.stdout.write(JSON.stringify({ systemMessage: lapNote }));', ''],
  ['B M16 an uncited order loses its warning', B, "  if (lapNote) out.systemMessage += '\\n\\n' + lapNote;", "  if (false) out.systemMessage += '\\n\\n' + lapNote;"],
  ['B M17 a deny is recorded as asked', B, "    record({ verb, outcome: 'denied', cited: null, citation: null, target,", "    record({ verb, outcome: 'asked', cited: null, citation: null, target,"],
  ['B M18 the row carries no lap', B, '      JSON.stringify({ ts: new Date().toISOString(), ...row, ...LAP_FIELDS }) + ', '      JSON.stringify({ ts: new Date().toISOString(), ...row }) + '],
  ['B M19 the deny does not name the open lap', B, DENY, DENY.replace("', but ' + openWords + '. One", "', but another lap is open. One")],
  ['B M20 a reader that will not load is not off', B, "  if (!reader || typeof reader.openSet !== 'function' || typeof reader.lapLine !== 'function') {", '  if (false) {'],
  ['B M21 the warning is put before the question', B, "  if (lapNote) out.systemMessage += '\\n\\n' + lapNote;", "  if (lapNote) out.systemMessage = lapNote + '\\n\\n' + out.systemMessage;"],
  ['B M22 the gate is silently absent', B, OFF, OFF.replace('reason:', 'quiet:')],
  ['B M23 the off line drops the path', B, OFF, "    return { rule: 'off', lap: null, reason: 'LAP gate off: cannot load lap-open.js' +"],
  ['B M24 the ledger is read from the cwd', B, B_SET, '    const set = reader.openSet(process.cwd(), machine);'],
  ['B M25 the reader is loaded from the cwd', B, "  const file = path.join(repo, 'consonance', 'tools', 'lap-open.js');", "  const file = path.join(process.cwd(), 'consonance', 'tools', 'lap-open.js');"],
  // ---- E's additions ----
  ['B HOLD is not a stop', B, STOP_WORD, String.raw`(?:STOP)(?![A-Za-z0-9])/;`],
  ['B a lap id before the STOP hides it', B, String.raw`const STOP_HEAD = /^(?:[LD]\d{3,4}(?![A-Za-z0-9])(?:\s*\([^)\n]*\))?)?`, 'const STOP_HEAD = /^'],
  ['B "same lap" before the STOP hides it', B, '(?:[Ss][Aa][Mm][Ee] [Ll][Aa][Pp])?', ''],
  ['B a STOP anywhere in the order is a stop', B, "  return STOP_HEAD.test((lines[i] || '').trim());", '  return lines.some((l) => STOP_HEAD.test(l.trim()));'],
  ['B the open lap\'s order is warned', B, B_OK, "  if (open.some((r) => lapId(r.id) === lapId(named.id))) return { rule: 'warn', lap, reason: 'lap gate: checked' };"],
  ['B no lap open passes in silence (the window F3 shut)', B, B_OK, "  if (!open.length) return { rule: 'ok', lap };\n" + B_OK],
  ['B no LAP line passes in silence', B, NOLINE, NOLINE.replace("rule: 'warn', lap, reason:", "rule: 'ok', lap, quiet:")],
  ['B a failing reader is silent', B, "    return { rule: 'unread', lap: null, reason: 'lap gate: the open lap could not be read (' +", "    return { rule: 'unread', lap: null, quiet: 'lap gate: the open lap could not be read (' +"],
  ['B a failing reader is sent with no catch', B, "  } catch (e) {\n    return { rule: 'unread'", "  } catch (e) { throw e;\n    return { rule: 'unread'"],
  ['B a denied order goes on to the citation check', B, 'permissionDecisionReason: lap.reason } }));\n    process.exit(0);\n', 'permissionDecisionReason: lap.reason } }));\n'],
  ['B a denied order writes no row', B, "    record({ verb, outcome: 'denied',", "    if (0) record({ verb, outcome: 'denied',"],
  ['B the lap fields are never set', B, '  if (lap) LAP_FIELDS = { lap: lap.lap, lap_rule: lap.rule };', ''],
  ['B the row records the order\'s lap as the rule', B, '  if (lap) LAP_FIELDS = { lap: lap.lap, lap_rule: lap.rule };', '  if (lap) LAP_FIELDS = { lap: lap.lap, lap_rule: lap.lap };'],
  ['B the deny names the open laps as the order\'s', B, DENY, DENY.replace("'lap gate: this order names ' + named.id", "'lap gate: this order names ' + ids")],

  // ════ the fix round's own lines (78-95; F1, F2, F5-F7 and the machine rule) ════
  ['A parallel rows are not in the open set (F2)', A, '  const open = Array.isArray(set) ? set : [];', "  const open = (Array.isArray(set) ? set : []).filter((r) => String(r.status).toLowerCase() !== 'parallel');"],
  ['A a parallel row needs no words', A, "  if (String(row.status).toLowerCase() !== 'parallel') return { decision: 'allow', lap: lap.id };", "  if (true) return { decision: 'allow', lap: lap.id };"],
  ['A a fenced PARALLEL line counts (F7)', A, '    if (FENCE.test(l)) { fenced = !fenced; continue; }', '    if (FENCE.test(l)) continue;'],
  ['A a straight single-quote pair is not read (F6)', A, `["'", "'"], `, ''],
  ['A the machine is not passed to openSet', A, '    const set = mod.openSet(room, machine);', '    const set = mod.openSet(room);'],
  ['A the machine falls back to the host name', A, A_MACHINE_END, A_MACHINE_END.replace('return undefined;', 'return os.hostname();')],
  ['A CONSONANCE_MACHINE is ignored', A, MACHINE_ENV, ''],
  ['A machine_tag is ignored', A, MACHINE_TAG, ''],
  ['B the head id is not read (F1)', B, '  named = named || headLap(text);', '  named = named || null;'],
  ['B a head id needs no " (", "same lap" or ":" after it (F1)', B, String.raw`([LD]\d{3,4})(?= \(| [Ss][Aa][Mm][Ee] [Ll][Aa][Pp]|:)/;`, String.raw`([LD]\d{3,4})/;`],
  ['B a D lap before the STOP hides it (F5)', B, String.raw`const STOP_HEAD = /^(?:[LD]\d{3,4}`, String.raw`const STOP_HEAD = /^(?:L\d{3,4}`],
  ['B the seat in brackets before the STOP hides it (F5)', B, String.raw`(?![A-Za-z0-9])(?:\s*\([^)\n]*\))?)?`, String.raw`(?![A-Za-z0-9]))?`],
  ['B only the newest open lap takes orders (F2)', B, "    .map((r) => (typeof r === 'string' ? { id: r } : r)).filter((r) => r && r.id);", "    .map((r) => (typeof r === 'string' ? { id: r } : r)).filter((r) => r && r.id).slice(-1);"],
  ['B the machine is not passed to openSet', B, B_SET, '    const set = reader.openSet(repo);'],
  ['B the machine falls back to the host name', B, A_MACHINE_END, A_MACHINE_END.replace('return undefined;', 'return os.hostname();')],
  ['B CONSONANCE_MACHINE is ignored', B, MACHINE_ENV, ''],
  ['B machine_tag is ignored', B, MACHINE_TAG, ''],
  ['B a reader with no openSet is not off', B, "typeof reader.openSet !== 'function' || ", ''],
  // ---- the one-landing rule (A's file; its rows are in tier-gate.lap.test.js) ----
  ["A the landing rule holds no dated packet", A, "const LANDING_SINCE = '2026-12-22';", "const LANDING_SINCE = '2099-01-01';"],
  ["A a new landing packet given an earlier date is not judged", A, "  if (!landingDue(name) && prior !== null) return { decision: 'allow', why: 'dated before the rule' };", "  if (!landingDue(name)) return { decision: 'allow', why: 'dated before the rule' };"],
  ["A an existing earlier landing packet is re-judged", A, "  if (!landingDue(name) && prior !== null) return { decision: 'allow', why: 'dated before the rule' };", "  if (false) return { decision: 'allow', why: 'dated before the rule' };"],
  ["A the title is not read: any packet named for a landing is one", A, "const LANDER = /\\bharmonia\\b|\\bthe lander\\b/i;", "const LANDER = /(?:)/;"],
  ["A a piece's own packet named for its landing is a landing packet", A, "const LANDING_NAME = /^packet_([a-z]+\\d+[a-z0-9]*)_((?:re)?land\\d*)[_.]/i;", "const LANDING_NAME = /^packet_([a-z]+\\d+[a-z0-9]*)_(?:.*_)?((?:re)?land\\d*)[_.]/i;"],
  ["A no packet is a landing packet", A, "  if (!LANDING_NAME.test(String(name || ''))) return false;", "  return false;"],
  ["A a re-landing is not read", A, "_((?:re)?land\\d*)[_.]/i;", "_(land\\d*)[_.]/i;"],
  ["A only the first line is the title", A, "  return LANDER.test(lines.slice(0, TOP_LINES).find((l) => /^\\s*#\\s/.test(l)) || lines.find((l) => l.trim()) || '');", "  return LANDER.test(lines.find((l) => l.trim()) || '');"],
  ["A the MID-LAP LANDING line does not let it through", A, "  if (mid && mid.ok) return { decision: 'allow', lap: lap.id, why: 'mid-lap landing, named' };\n", ""],
  ["A any MID-LAP LANDING line passes", A, "    if (m && m.slice(1).every((part) => !SPLIT_EMPTY.test(part.trim().replace(/\\.+$/, '')))) return { ok: true, line: l.trim() };", "    return { ok: true, line: l.trim() };"],
  ["A the form's own blanks pass", A, "m.slice(1).every((part) => !SPLIT_EMPTY.test(part.trim().replace(/\\.+$/, '')))", "true"],
  ["A a fenced MID-LAP LANDING line counts", A, "    if (!fence && MIDLAP_START.test(l)) said.push(l);", "    if (MIDLAP_START.test(l)) said.push(l);"],
  ["A \"on origin/main\" and words before \"because\" are not read", A, "\\s+on\\s+(?:origin\\/)?main\\b.*?\\bbecause\\s+(.+)$/i;", "\\s+on\\s+main\\s*,?\\s*because\\s+(.+)$/i;"],
  ["A a landing with the line still counts against the lap", A, "had.push(...beside.filter((o) => !o.named).map((o) => o.name));", "had.push(...beside.map((o) => o.name));"],
  ["A the hand-back of a landing with the line still counts", A, " && !beside.some((o) => o.named && o.own(h))", ""],
  ["A other landing packets are not read", A, "  if (!admitted) had.push(", "  if (false) had.push("],
  ["A an edit is judged against later siblings again", A, "  if (!admitted) had.push(", "  if (true) had.push("],
  ["A an edit that only now makes it the landing is admitted", A, " && isLanding(name, prior) && !(midLapLine(String(prior).split(/\\r?\\n/)) || {}).ok;", ";"],
  ["A landing hand-backs are not read", A, "  had.push(...landed.filter(", "  had.push(...[].filter("],
  ["A a hand-back of another lap counts", A, "(h) => h.lap === lap.id.toLowerCase() && !beside", "(h) => !beside"],
  ["A its own landing in is not history", A, "  if (prior !== null && landed.some(ownLanding(name))) return { decision: 'allow', lap: lap.id, why: 'its own landing is in' };\n", ""],
  ["A a new file may have landed already", A, "  if (prior !== null && landed.some(ownLanding(name))) return", "  if (landed.some(ownLanding(name))) return"],
  ["A a hand-back dated before the packet is its own", A, " && !(h.date && since && h.date < since);", ";"],
  ["A another lap's landing packet counts", A, "    .filter((o) => { const l = lapLine(String(o.text)); return l && sameLap(l.id, lap.id); })\n", ""],
  ["A the packet is its own sibling", A, "o && String(o.name).toLowerCase() !== String(name || '').toLowerCase() && isLanding(o.name, o.text)", "o && isLanding(o.name, o.text)"],
  ["A a landing packet with no lap read is refused", A, "  if (!lap) return { decision: 'allow', why: 'no lap read' };", "  if (!lap) return { decision: 'deny', reason: 'no lap read' };"],
  ["A a hand-back whose name only starts like a landing counts", A, "-[a-z])(?![a-z0-9])(?:_(", "-[a-z])(?:_("],
  ["A a re-landing's hand-back is not read", A, "-(?:re)?land\\d*-[a-z])", "-land\\d*-[a-z])"],
  ["A the hook does not run the landing rule", A, "    if (!isLanding(c.name, c.text)) continue;\n    const fresh = ", "    continue;\n    const fresh = "],
  ["A the hook does not pass the prior to the landing rule", A, "decideLanding(c.text, { name: c.name, prior: dated, lapLine", "decideLanding(c.text, { name: c.name, lapLine"],
  ["A the hook reads no folder on a Write or an Edit", A, "text, prior, dir: path.dirname(input.file_path) }];", "text, prior, dir: path.join(path.dirname(input.file_path), 'nowhere') }];"],
  ["A the hook reads no folder for a packet named at a commit", A, "fs.readFileSync(path.join(top, p), 'utf8'), prior: atHead(p), dir: path.dirname(path.join(top, p)) });", "fs.readFileSync(path.join(top, p), 'utf8'), prior: atHead(p), dir: path.join(top, 'nowhere') });"],
  ["A the hook reads no folder for a packet staged at a commit", A, "gitOut(top, ['show', `:${p}`]), prior: atHead(p), dir: path.dirname(path.join(top, p)) });", "gitOut(top, ['show', `:${p}`]), prior: atHead(p), dir: path.join(top, 'nowhere') });"],
  // ---- the one-landing rule, second round: a held landing, and a pass partly in ----
  ["A a landing packet written new into a pass partly in is allowed", A, "  const early = prior === null && pass && ", "  const early = false && pass && "],
  ["A an edit, or a first commit, is judged against the pass", A, "  const early = prior === null && pass && ", "  const early = pass && "],
  ["A the packet written as the lap opens is refused", A, "pass.in.length > 0 && pass.out.length > 0;", "pass.out.length > 0;"],
  ["A a landing packet written when everything is in is refused", A, "pass.in.length > 0 && pass.out.length > 0;", "pass.in.length > 0;"],
  ["A the hook does not read the pass", A, "pass: fresh ? passState(", "pass: false ? passState("],
  ["A the pass is read under the lap id, not the packet's ledger id", A, "passState(ledgerId(c.text, (L.lapLine(c.text) || {}).id))", "passState((L.lapLine(c.text) || {}).id)"],
  ["A a red hand-on leaves its piece out", A, "r.chain === 'graph-edge' && digests.has(r.digest) && pieces.includes(r.from)", "r.chain === 'graph-edge' && r.ok !== false && digests.has(r.digest) && pieces.includes(r.from)"],
  ["A hand-ons under an earlier registration of the lap count", A, "r.chain === 'graph-edge' && digests.has(r.digest) && pieces.includes(r.from)", "r.chain === 'graph-edge' && pieces.includes(r.from)"],
  ["A the registrations a graph extends are not followed", A, "    for (let r = last; r && r.extends && !digests.has(r.extends);) { digests.add(r.extends); r = registered.find((x) => x.digest === r.extends); }\n", ""],
  ["A another lap's registration and hand-ons are read", A, ".filter((r) => r && sameLap(r.lap, id));", ".filter((r) => r);"],
  // ---- third round: the pass read as the app reads it ----
  ["A a graph file saved since its registration is read as the pass", A, "    if (crypto.createHash('sha1').update(`blob ${raw.length}\\0`).update(raw).digest('hex') !== String(last.digest)) return null;\n", ""],
  ["A a piece below a red is waited for", A, " && !below.has(n)) };", ") };"],
  ["A only the first piece below a red is dropped", A, "(red.has(e.from) || below.has(e.from))", "(red.has(e.from))"],
  ["A what handed on before an extension counts as in now", A, "handed.filter((r) => r.digest === last.digest).map((r) => r.from)", "handed.map((r) => r.from)"],
  ["A what handed on before an extension is waited for again", A, "!ever.has(n) && !below.has(n)", "!now.has(n) && !below.has(n)"],
  ["A the registrations a graph extends are followed one step only", A, "digests.add(r.extends); r = registered.find((x) => x.digest === r.extends); }", "digests.add(r.extends); r = null; }"],
  // ---- a write of the ledger itself: the hook's half, then the reader's ----
  ["A a ledger write is not judged", A, "    else if (w.faults.length) denials.push(ledgerRefusal(w.faults));\n", ""],
  ["A a reader that cannot judge a ledger write is silent", A, "    if (w.error) OFF_NOTE = OFF_NOTE ? `${OFF_NOTE}\\n${w.off}` : w.off;\n    else if", "    if"],
  ["A a staged ledger a commit leaves behind is judged", A, " && !(naming && isLedger(p)));", ");"],
  ["A a commit's ledger is judged as if HEAD had none", A, "ledgerFaultsOf(c.prior === null ? '' : c.prior, c.text)", "ledgerFaultsOf('', c.text)"],
  ["C a second open row is no fault", C, "    const beside = row.status === 'open' && open.find((r) => r !== row && onMachine(r, row.machine));", "    const beside = null;"],
  ["C an open row on another machine is a fault", C, " && open.find((r) => r !== row && onMachine(r, row.machine));", " && open.find((r) => r !== row);"],
  ["C what the ledger already held is judged again", C, "const rest = after.filter(({ row }) => !take(exact, row)).map((r) => ({ ...r, was: take(moved, r.row) }));", "const rest = after.map((r) => ({ ...r, was: null }));"],
  ["C a corrected id is a new row", C, "const added = rest.filter((r) => r.was || !take(reIded, r.row));", "const added = rest;"],
  ["C a corrected machine cell opens the row again", C, "    if (was) {", "    if (false) {"],
  ["C a row moved beside a lap it shared no machine with is no fault", C, "      const beside = row.status === 'open' && was.machine && open.find(", "      const beside = false && open.find("],
  ["C a held row answers for every row of the write", C, "if (h) h.taken = true; return h ? h.row : null;", "return h ? h.row : null;"],
  ["C a parallel row needs no words", C, "return carriesWords(line) ? null : fault('parallel-unworded', null);", "return null;"],
  ["C the words need no path", C, " && /[\\\\/]|\\.md\\b/i.test(m[2]))", ")"],
];

function tree() {
  const dir = require('./scratch.js').mkdtemp('lap-mut-');
  for (const [rel, files] of COPY) { fs.mkdirSync(path.join(dir, rel), { recursive: true }); for (const f of files) fs.copyFileSync(path.join(REPO, rel, f), path.join(dir, rel, f)); }
  return dir;
}
function run(dir, suiteRels) {
  const env = { ...process.env }; for (const k of Object.keys(env)) if (/^CONSONANCE_/.test(k) && k !== 'CONSONANCE_HEAVY_RUN_TOKEN' && k !== 'CONSONANCE_OS_TMP') delete env[k];
  const r = spawnSync(process.execPath, ['--test', '--test-concurrency=1', ...suiteRels.map((s) => path.join(dir, s))], { encoding: 'utf8', env, timeout: 180 * 1000, windowsHide: true });
  const o = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, ''), n = (k) => Number((o.match(new RegExp(`^ℹ ${k} (\\d+)`, 'm')) || [])[1]);
  const failed = [...new Set(o.split('\n').filter((l) => /^✖ /.test(l) && !/^✖ failing tests/.test(l)).map((l) => l.slice(2).replace(/ \(\d[\d.]*ms\)$/, '')))];
  return { pass: n('pass'), fail: n('fail'), hung: r.status === null || !Number.isFinite(n('pass')), failed };
}
const suitesOf = (file) => HOME[file][1].map((s) => path.join(HOME[file][0], s));

function main() {
  require('./heavy-run.js').hold({ cmd: 'lap-gate.mutants' });   // ONE HEAVY RUNNER PER TREE
  const onlyAt = process.argv.indexOf('--only'), onlyArg = onlyAt > 0 ? String(process.argv[onlyAt + 1]) : null;
  // one row, a list or a range: 64, 64,70 or 64-83
  const only = onlyArg == null ? null : new Set(onlyArg.split(',').flatMap((p) => { const [a, b = a] = p.split('-').map(Number); return Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i); }));
  const read = (f) => fs.readFileSync(path.join(REPO, HOME[f][0], f), 'utf8').replace(/\r\n/g, '\n');
  // the control runs the suites a mutant is judged by, each file's on an unmutated copy
  for (const file of Object.keys(HOME)) {
    const control = (() => { const d = tree(); try { return run(d, suitesOf(file)); } finally { fs.rmSync(d, { recursive: true, force: true }); } })();
    console.log(`control (unmutated copy) ${HOME[file][1].join(' + ').padEnd(45)} pass ${control.pass} fail ${control.fail}`);
    if (!(control.fail === 0 && control.pass > 0)) { console.log('CONTROL NOT GREEN - no mutant result means anything'); process.exitCode = 1; return; }
  }
  let applied = 0, caught = 0, notApplied = 0;
  MUTANTS.forEach(([name, file, anchor, repl], i) => {
    if (only != null && !only.has(i + 1)) return;
    const src = read(file), hits = src.split(anchor).length - 1, label = `${String(i + 1).padStart(2)} ${name}`.padEnd(70);
    if (hits !== 1) { notApplied++; console.log(`${label} NOT APPLIED (anchor found ${hits} times)`); return; }
    applied++;
    const d = tree();
    try {
      fs.writeFileSync(path.join(d, HOME[file][0], file), src.replace(anchor, () => repl));
      const r = run(d, suitesOf(file)), ok = r.fail > 0 || r.hung; if (ok) caught++;
      // a row that replays the whole suite (dispatch-gate's leak proof) goes red with any mutant the other rows catch; name a direct row first
      const direct = r.failed.filter((l) => !/^MUTATION — /.test(l));
      const eg = direct.length ? `by ${direct.length} direct row(s), e.g. "${direct[0].slice(0, 80)}"` : 'ONLY BY A REPLAY ROW';
      console.log(`${label} pass ${r.pass} fail ${r.fail}  ${ok ? (r.hung ? 'CAUGHT (the suite hung or crashed)' : `CAUGHT ${eg}`) : 'SURVIVED'}`);
    } finally { fs.rmSync(d, { recursive: true, force: true }); }
  });
  console.log(`\napplied ${applied} / caught ${caught} / NOT APPLIED ${notApplied}   (${applied - caught} survived)`);
  if (applied - caught > 0 || notApplied > 0) process.exitCode = 1;
}

if (require.main === module) main();
module.exports = { MUTANTS };
