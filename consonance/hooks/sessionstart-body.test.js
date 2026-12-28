/* Tests for sessionstart-body.js (Lap W, W3; exo_memory/loop/wake_level2_2026-11-13/00_lap_w_spec.md:315-384, body_line.md).
 *
 * The recorded case: at the librarian's 14:42:47Z wake on 2026-11-13 the local refs said origin/main was 0 behind while L had pushed 307
 * commits; only the AGE of the origin/main reflog entry (33.2 h, a push at 2026-11-11 23:32:51 -06:00) carried the warning. A hook that dates
 * origin by the COMMIT's time, or counts behind without the age, prints a fresh-looking line over a stale copy. The fixture below is that wake.
 *
 * Run: node --test consonance/hooks/sessionstart-body.test.js
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');

const HOOK = path.join(__dirname, 'sessionstart-body.js');
const REPO = path.join(__dirname, '..', '..');
const tmp = (p) => require('../tools/scratch.js').mkdtemp(p);
const git = (dir, args, env = {}) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', env: { ...process.env, ...env }, windowsHide: true }).trim();

/** A repo whose HEAD = origin/main = one commit made at `commitAt`, with origin/main's reflog entry written at `syncedAt` (a push or a fetch). */
function repoAt({ commitAt, syncedAt, extra = 0 }) {
  const r = tmp('body-repo-');
  git(r, ['init', '-q', '-b', 'main']);
  const who = { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
  git(r, ['commit', '-q', '--allow-empty', '-m', 'base'], { ...who, GIT_AUTHOR_DATE: commitAt, GIT_COMMITTER_DATE: commitAt });
  const base = git(r, ['rev-parse', 'HEAD']);
  git(r, ['update-ref', '-m', 'update by push', 'refs/remotes/origin/main', base], { ...who, GIT_COMMITTER_DATE: syncedAt });
  if (extra) {   // `extra` commits on HEAD after the base, in ONE process (fast-import), so a 314-commit gap costs one spawn
    let s = '';
    for (let i = 1; i <= extra; i++) { const msg = `c${i}`; s += `commit refs/heads/main\ncommitter t <t@t> 1763000000 -0600\ndata ${msg.length}\n${msg}\n${i === 1 ? `from ${base}\n` : ''}\n`; }
    execFileSync('git', ['-C', r, 'fast-import', '--quiet', '--force'], { input: s, windowsHide: true, env: { ...process.env, ...who } });
  }
  fs.mkdirSync(path.join(r, 'exo_memory'), { recursive: true });
  fs.writeFileSync(path.join(r, 'exo_memory', 'BOOT.md'), 'room\n');
  return { dir: r, base };
}
/** A home with ~/.consonance.json naming the repo's room and a machine tag, and no settings unless given. */
function homeFor(repo, { machine = 'D', settings, instances } = {}) {
  const h = tmp('body-home-');
  fs.writeFileSync(path.join(h, '.consonance.json'), JSON.stringify({ room_path: path.join(repo, 'exo_memory', 'BOOT.md'), machine_tag: machine, ...(instances ? { instances_dir: instances } : {}) }));
  if (settings) { fs.mkdirSync(path.join(h, '.claude'), { recursive: true }); fs.writeFileSync(path.join(h, '.claude', 'settings.json'), JSON.stringify(settings)); }
  return h;
}
/** The 11-12 05:33:49Z reply the recorded wake resumed from: claude-opus-5-5, usage 2 / 276,157 / 395, effort high. */
function transcript(rows) {
  const d = tmp('body-tx-'), f = path.join(d, 't.jsonl');
  fs.writeFileSync(f, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  return f;
}
const REPLY = { type: 'assistant', timestamp: '2026-11-12T05:33:49.000Z', effort: 'high',
  message: { role: 'assistant', model: 'claude-opus-5-5', usage: { input_tokens: 2, cache_read_input_tokens: 276157, cache_creation_input_tokens: 395, output_tokens: 10 } } };
const SYNTH = { type: 'assistant', timestamp: '2026-11-12T05:34:00.000Z', message: { role: 'assistant', model: '<synthetic>', usage: { input_tokens: 0 } } };
function seat(name = 'librarian-x') {
  const d = path.join(tmp('body-inst-'), name); fs.mkdirSync(d, { recursive: true });
  const md = path.join(d, 'CLAUDE.md'); fs.writeFileSync(md, '# the shelf\n');
  const t = new Date('2026-11-13T08:42:42-06:00'); fs.utimesSync(md, t, t);
  return d;
}
const CLEAN = (env) => { const e = { ...process.env }; for (const k of Object.keys(e)) if (/^(CONSONANCE_|CLAUDE_EFFORT|CLAUDE_CODE_EFFORT|CLAUDE_OVERSEER|BODY_)/.test(k)) delete e[k]; return { ...e, ...env }; };
function run(payload, env) {
  const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify(payload), encoding: 'utf8', env: CLEAN(env), windowsHide: true, timeout: 30000 });
  return { status: r.status, out: r.stdout, err: r.stderr };
}
const lineOf = (out) => JSON.parse(out).hookSpecificOutput.additionalContext.split('\n')[0];
function wake(over = {}) {
  const repo = over.repo || repoAt({ commitAt: '2026-11-11T18:00:00-06:00', syncedAt: '2026-11-11T23:32:51-06:00' });
  const home = over.home || homeFor(repo.dir);
  const data = over.data || tmp('body-data-');
  const cwd = over.cwd || seat();
  const payload = { source: 'resume', transcript_path: over.transcript === undefined ? transcript([REPLY, SYNTH]) : over.transcript, cwd, ...(over.payload || {}) };
  const r = run(payload, { USERPROFILE: home, HOME: home, CONSONANCE_DATA: data, BODY_NOW: '2026-11-13T08:42:47-06:00', ...(over.env || {}) });
  return { ...r, repo, home, data, cwd };
}

test('W3 (RED FIRST) the recorded 14:42:47Z wake: model, effort and context from the last reply, origin dated by its reflog entry (33.2 h), 0 behind', () => {
  const w = wake();
  assert.strictEqual(w.status, 0, w.err);
  const o = JSON.parse(w.out);
  assert.strictEqual(o.hookSpecificOutput.hookEventName, 'SessionStart');
  const line = lineOf(w.out);
  for (const must of ['[body] machine D', 'model claude-opus-5-5 (last reply)', 'effort high (last reply)', 'context 277k at last reply',
    `HEAD ${w.repo.base.slice(0, 8)}`, 'origin/main last moved 33.2 h ago, 0 behind by that copy', `shelf built at ${w.repo.base.slice(0, 8)}`, 'source resume'])
    assert.ok(line.includes(must), `the line has "${must}": ${line}`);
  assert.ok(Buffer.byteLength(line) <= 300, `at most 300 bytes (${Buffer.byteLength(line)})`);
  assert.doesNotMatch(line, /\$|usd/i, 'never dollars');
});

test('W3 the origin age is the reflog ENTRY\'s, never the commit\'s: a commit 5.5 h older than its sync does not move the age', () => {
  const w = wake();
  assert.doesNotMatch(lineOf(w.out), /38\.7 h/, 'the commit time (18:00 on 11-11) would read 38.7 h');
});

test('W3 a copy of origin 3 commits ahead of HEAD says "3 behind by that copy"', () => {
  const repo = repoAt({ commitAt: '2026-11-11T18:00:00-06:00', syncedAt: '2026-11-11T23:32:51-06:00' });
  const who = { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
  let tip = repo.base;
  for (let i = 0; i < 3; i++) tip = git(repo.dir, ['commit-tree', `${repo.base}^{tree}`, '-p', tip, '-m', `ahead ${i}`], who);
  git(repo.dir, ['update-ref', '-m', 'fetch', 'refs/remotes/origin/main', tip], { ...who, GIT_COMMITTER_DATE: '2026-11-13T08:43:39-06:00' });
  const line = lineOf(wake({ repo }).out);
  assert.ok(line.includes('origin/main last moved 0 min ago, 3 behind by that copy'), line);
});

test('a fetch that finds nothing new is not dated by the old entry as a sync: the line says when the copy last MOVED', () => {
  const repo = repoAt({ commitAt: '2026-11-11T18:00:00-06:00', syncedAt: '2026-11-11T23:32:51-06:00' });
  git(repo.dir, ['remote', 'add', 'origin', repo.dir]);
  git(repo.dir, ['fetch', '-q', 'origin', 'main:refs/remotes/origin/main']);
  assert.ok(fs.existsSync(path.join(repo.dir, '.git', 'FETCH_HEAD')), 'control: the fetch ran, just now');
  const line = lineOf(wake({ repo }).out);
  assert.doesNotMatch(line, /synced/, `a copy checked a moment ago is called synced 33.2 h ago: ${line}`);
  assert.ok(line.includes('origin/main last moved 33.2 h ago, 0 behind by that copy'), line);
});

test('W3 the payload\'s model wins over the transcript, and is not marked "(last reply)"', () => {
  const line = lineOf(wake({ payload: { model: 'claude-fable-5-2' } }).out);
  assert.ok(line.includes('model claude-fable-5-2 ·'), line);
});

test('W3 the payload\'s context_tokens gives "to resend"', () => {
  assert.ok(lineOf(wake({ payload: { context_tokens: 430210 } }).out).includes('context 430k to resend'));
});

test('W3 on a compaction the last reply is the size BEFORE it', () => {
  assert.ok(lineOf(wake({ payload: { source: 'compact' } }).out).includes('context 277k before compaction'));
});

test('W3 an empty transcript and no model in the payload: "model not readable", "context not readable"', () => {
  const line = lineOf(wake({ transcript: transcript([]) }).out);
  assert.ok(line.includes('model not readable'), line);
  assert.ok(line.includes('context not readable'), line);
});

test('W3 no effort anywhere (no env, no reply effort, no saved setting): "effort not readable"', () => {
  const noEffort = { ...REPLY }; delete noEffort.effort;
  assert.ok(lineOf(wake({ transcript: transcript([noEffort]) }).out).includes('effort not readable'));
});

test('W3 the effort order: env first, then the last reply, then the saved setting', () => {
  assert.ok(lineOf(wake({ env: { CLAUDE_CODE_EFFORT_LEVEL: 'max' } }).out).includes('effort max (env)'));
  const noEffort = { ...REPLY }; delete noEffort.effort;
  const repo = repoAt({ commitAt: '2026-11-11T18:00:00-06:00', syncedAt: '2026-11-11T23:32:51-06:00' });
  const home = homeFor(repo.dir, { settings: { modelSettings: { 'claude-opus-5-5': { effortLevel: 'xhigh' } } } });
  assert.ok(lineOf(wake({ repo, home, transcript: transcript([noEffort]) }).out).includes('effort xhigh (saved)'));
});

test('W3 a missing repo: "HEAD not readable", valid JSON, exit 0, the start never blocked', () => {
  const home = tmp('body-home-none-');
  fs.writeFileSync(path.join(home, '.consonance.json'), JSON.stringify({ room_path: path.join(home, 'nowhere', 'exo_memory', 'BOOT.md'), machine_tag: 'D' }));
  const w = wake({ home });
  assert.strictEqual(w.status, 0);
  const line = lineOf(w.out);
  assert.ok(line.includes('HEAD not readable'), line);
  assert.ok(line.includes('origin/main not readable'), line);
});

test('W3 a shelf stamped by W1 314 commits behind HEAD says so', () => {
  const repo = repoAt({ commitAt: '2026-11-11T18:00:00-06:00', syncedAt: '2026-11-11T23:32:51-06:00', extra: 314 });
  const cwd = seat();
  fs.writeFileSync(path.join(cwd, 'CLAUDE.md'), `# the shelf\nBuilt 2026-11-13 08:42:42 on D from HEAD ${repo.base.slice(0, 8)} (main).\n`);
  const line = lineOf(wake({ repo, cwd }).out);
  assert.ok(line.includes(`shelf built at ${repo.base.slice(0, 8)}, 314 commits behind HEAD`), line);
});

test('W3 skips, each with a ledger row and no line: a fresh pane, an overseer run, the Third Place', () => {
  const fresh = seat('fresh-abc'), freshRepo = repoAt({ commitAt: '2026-11-11T18:00:00-06:00', syncedAt: '2026-11-11T23:32:51-06:00' });
  // a fresh pane is a fresh-* folder directly under the instances folder (lib/fresh-guard.js's rule), so this home names that folder
  for (const [name, over, reason] of [['fresh', { cwd: fresh, repo: freshRepo, home: homeFor(freshRepo.dir, { instances: path.dirname(fresh) }) }, /fresh/], ['overseer', { env: { CLAUDE_OVERSEER_RUN: '1' } }, /overseer/],
    ['third place', { cwd: seat('third-place') }, /third-place/]]) {
    const w = wake(over);
    assert.strictEqual(w.out.trim(), '', `${name}: nothing printed`);
    const rows = fs.readFileSync(path.join(w.data, 'sessionstart-body.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
    assert.strictEqual(rows[0].event, 'skipped', name);
    assert.match(rows[0].reason, reason, name);
  }
});

test('W3 the dream gate: a dreaming instance gets nothing, and nothing is written', () => {
  const w = wake({ env: { CONSONANCE_DREAM: '1' } });
  assert.strictEqual(w.out, '');
  assert.ok(!fs.existsSync(path.join(w.data, 'sessionstart-body.jsonl')));
});

test('W3 the ledger row says where each field came from, so the first real wake answers the two unknowns', () => {
  const w = wake();
  const row = JSON.parse(fs.readFileSync(path.join(w.data, 'sessionstart-body.jsonl'), 'utf8').trim().split('\n').pop());
  assert.strictEqual(row.event, 'emitted');
  assert.strictEqual(row.source, 'resume');
  assert.deepStrictEqual([row.model_src, row.effort_src, row.ctx_src], ['transcript', 'transcript', 'transcript']);
  assert.ok(row.bytes > 0 && Number.isFinite(row.ms));
});

test('W3 the librarian\'s second clause: newest note, the Third Place\'s newest, and the other machine\'s handoffs, each by the DATE IN THE NAME', () => {
  const repo = repoAt({ commitAt: '2026-11-11T18:00:00-06:00', syncedAt: '2026-11-11T23:32:51-06:00' });
  const put = (rel) => { const f = path.join(repo.dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, 'x\n'); return f; };
  const files = ['exo_memory/librarian/2026-11-12.md', 'exo_memory/librarian/2026-11-13.md', 'exo_memory/librarian/2026-11-15.md', 'exo_memory/librarian/TO_MYSELF_x.md',
    'exo_memory/third_place/2026-11-12.md', 'exo_memory/third_place/to_the_third_place_2026-11-13c.md',
    'exo_memory/loop/handoff_lighthouse_2026-11-11-L.md', 'exo_memory/loop/handoff_lighthouse_2026-11-13-L.md', 'exo_memory/loop/handoff_dreamzone3_2026-11-13-L.md',
    'exo_memory/loop/handoff_lighthouse_2026-11-13-D.md'].map(put);
  // a pull stamps every file with one time: the OLDEST name gets the newest mtime, so a pick by mtime would choose it
  const t = new Date('2026-11-13T08:43:40-06:00'); for (const f of files) fs.utimesSync(f, t, t);
  const late = new Date('2026-11-13T08:43:41-06:00'); fs.utimesSync(files[0], late, late);
  const out = JSON.parse(wake({ repo, cwd: seat('librarian') }).out).hookSpecificOutput.additionalContext;
  const clause = out.split('\n')[1] || '';
  assert.match(clause, /^\[room\] /, out);
  assert.ok(clause.includes('exo_memory/librarian/2026-11-13.md'), `the newest note no more than a day ahead (11-15 is two): ${clause}`);
  assert.ok(clause.includes('exo_memory/third_place/to_the_third_place_2026-11-13c.md'), clause);
  assert.ok(clause.includes('exo_memory/loop/handoff_dreamzone3_2026-11-13-L.md') && clause.includes('exo_memory/loop/handoff_lighthouse_2026-11-13-L.md'), clause);
  assert.ok(!clause.includes('2026-11-11-L') && !clause.includes('-D.md'), `only the other machine's, at its newest date: ${clause}`);
  assert.ok(clause.includes(`at HEAD ${repo.base.slice(0, 8)}`), clause);
  assert.ok(Buffer.byteLength(lineOf(JSON.stringify({ hookSpecificOutput: { additionalContext: out } }))) <= 300, 'the body line itself stays at most 300 bytes');
});

test('W3 a build seat gets no room clause', () => {
  const out = JSON.parse(wake().out).hookSpecificOutput.additionalContext;
  assert.ok(!out.includes('[room]'));
});

// L305: the librarian's wake carries the handoff check's not-OK lines (consonance/tools/handoff-check.js --fast --not-ok), so what one machine
// owes the other is in front of the seat at every wake. A stand-in check in the temp repo prints a known line; the real one is its own suite's.
function withCheck(repo, text) {
  const f = path.join(repo.dir, 'consonance', 'tools', 'handoff-check.js'); fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, `process.stdout.write(${JSON.stringify(text)} + '\\n' + JSON.stringify(process.argv.slice(2)) + '\\n');\n`);
  return repo;
}
test('L305 the librarian\'s wake carries the handoff check\'s lines, run --fast --not-ok', () => {
  const repo = withCheck(repoAt({ commitAt: '2026-11-11T18:00:00-06:00', syncedAt: '2026-11-11T23:32:51-06:00' }), '[handoff-check] machine D · OWED  main     a stand-in line');
  const out = JSON.parse(wake({ repo, cwd: seat('librarian') }).out).hookSpecificOutput.additionalContext;
  assert.ok(out.includes('OWED  main     a stand-in line'), out);
  assert.ok(out.includes('["--fast","--not-ok"]'), out);
});
test('L305 a build seat\'s wake does not run the handoff check', () => {
  const repo = withCheck(repoAt({ commitAt: '2026-11-11T18:00:00-06:00', syncedAt: '2026-11-11T23:32:51-06:00' }), '[handoff-check] a stand-in line');
  const out = JSON.parse(wake({ repo }).out).hookSpecificOutput.additionalContext;
  assert.ok(!out.includes('[handoff-check]'), out);
});

// ── The wake gate's ruled bar (plan_room_stretch_2026-11-13.md:215; registered in handback/p-wakegate-S-register-P_2026-11-13.md; pane P) ──
// At each librarian wake this hook records which dated note it named and how many lines it had, with the session: the gate's S at the next wake
// is that count plus one. A build seat's row carries none of the three.
test('WG-BAR the librarian\'s row records the session, the dated note it named, and the note\'s line count at this wake', () => {
  const repo = repoAt({ commitAt: '2026-11-11T18:00:00-06:00', syncedAt: '2026-11-11T23:32:51-06:00' });
  const f = path.join(repo.dir, 'exo_memory', 'librarian', '2026-11-13.md'); fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, Array.from({ length: 542 }, (_, i) => `line ${i + 1}`).join('\n') + '\n');
  const w = wake({ repo, cwd: seat('librarian'), payload: { session_id: 'sess-lib-1', source: 'compact' } });
  const row = JSON.parse(fs.readFileSync(path.join(w.data, 'sessionstart-body.jsonl'), 'utf8').trim().split('\n').pop());
  assert.strictEqual(row.session, 'sess-lib-1');
  assert.strictEqual(row.note, 'exo_memory/librarian/2026-11-13.md');
  assert.strictEqual(row.note_lines, 542, 'the same count wc -l gives for a note that ends in a newline');
});
test('WG-BAR a build seat\'s row carries no note fields', () => {
  const w = wake({ payload: { session_id: 'sess-x' } });
  const row = JSON.parse(fs.readFileSync(path.join(w.data, 'sessionstart-body.jsonl'), 'utf8').trim().split('\n').pop());
  assert.strictEqual(row.note, undefined);
  assert.strictEqual(row.note_lines, undefined);
});

// The librarian's start context carries the end of its pointed note: whole "## " sections from the end, as many as fit in 6,000 bytes, cut only at
// a heading, so a fresh seat has read its state before its first reply. A build seat gets nothing new; no note or a read error is one line.
const RESTORE_CAP = 6000;
function withNote(text, name = '2026-11-13.md') {
  const repo = repoAt({ commitAt: '2026-11-11T18:00:00-06:00', syncedAt: '2026-11-11T23:32:51-06:00' });
  const f = path.join(repo.dir, 'exo_memory', 'librarian', name); fs.mkdirSync(path.dirname(f), { recursive: true });
  if (text !== null) fs.writeFileSync(f, text); else fs.mkdirSync(f);   // null: a folder where the note should be, so the read fails
  return repo;
}
/** The [restore] label line and the lines under it, up to the next "[" clause line the hook adds after it. */
function restoreOf(out) {
  const ls = JSON.parse(out).hookSpecificOutput.additionalContext.split('\n');
  const i = ls.findIndex((l) => l.startsWith('[restore]'));
  if (i < 0) return null;
  let j = i + 1; while (j < ls.length && !/^\[(handoff-check|room|body)\]/.test(ls[j])) j++;
  return { label: ls[i], body: ls.slice(i + 1, j), all: ls };
}
const section = (k, lines, width) => [`## ${String(k).padStart(2, '0')}:00 section ${k}`, ...Array.from({ length: lines }, (_, i) => `s${k} line ${i + 1} `.padEnd(width, 'x'))];

test('RESTORE the librarian\'s wake carries the newest whole sections of its note, as many as fit in 6,000 bytes, cut at a heading', () => {
  // a preamble, then ten sections of 900 bytes each (9 lines of 99 + the newline, plus a 30-byte heading): six fit, seven do not
  const lines = ['# the night note', 'a preamble line', ...Array.from({ length: 10 }, (_, k) => section(k + 1, 9, 99)).flat()];
  const repo = withNote(lines.join('\n') + '\n');
  const w = wake({ repo, cwd: seat('librarian') });
  assert.strictEqual(w.status, 0);
  const r = restoreOf(w.out);
  assert.ok(r, w.out);
  assert.match(r.label, /^\[restore\] exo_memory\/librarian\/2026-11-13\.md, last 6 sections\b/, r.label);
  assert.strictEqual(r.body[0], '## 05:00 section 5', 'the restore starts AT a heading');
  assert.strictEqual(r.body[r.body.length - 1], lines[lines.length - 1], 'and ends at the note\'s last line');
  assert.ok(!r.body.includes('## 04:00 section 4') && !r.body.includes('a preamble line'), 'nothing older than the sections that fit');
  assert.ok(Buffer.byteLength(r.body.join('\n') + '\n') <= RESTORE_CAP, `at most ${RESTORE_CAP} bytes of note: ${Buffer.byteLength(r.body.join('\n') + '\n')}`);
});

test('RESTORE a whole note under the cap comes in whole, CRLF read as LF', () => {
  const lines = ['# small', ...section(1, 3, 40), ...section(2, 3, 40)];
  const repo = withNote(lines.join('\r\n') + '\r\n');
  const r = restoreOf(wake({ repo, cwd: seat('librarian') }).out);
  assert.match(r.label, /, last 3 sections\b/, `the preamble counts as the oldest part: ${r.label}`);
  assert.deepStrictEqual(r.body, lines);
});

test('RESTORE a newest section alone over 6,000 bytes keeps its heading and its newest whole lines, and says it was cut', () => {
  const big = section(9, 200, 49);   // 200 lines of 50 bytes: 10,000 bytes
  const lines = ['# note', ...section(8, 2, 30), ...big];
  const repo = withNote(lines.join('\n') + '\n');
  const w = wake({ repo, cwd: seat('librarian') });
  assert.strictEqual(w.status, 0);
  const r = restoreOf(w.out);
  assert.match(r.label, /^\[restore\] exo_memory\/librarian\/2026-11-13\.md, last 1 section\b.*\bcut\b/, r.label);
  assert.strictEqual(r.body[0], '## 09:00 section 9', 'the heading stays');
  assert.strictEqual(r.body[r.body.length - 1], big[big.length - 1], 'the newest line stays');
  assert.ok(!r.body.includes(big[1]), 'the oldest lines of the section are the ones cut');
  for (const l of r.body) assert.ok(lines.includes(l), `every line is a whole line of the note: ${JSON.stringify(l)}`);
  assert.ok(Buffer.byteLength(r.body.join('\n') + '\n') <= RESTORE_CAP, `at most ${RESTORE_CAP} bytes`);
  assert.ok(r.body.length > 100, `it fills toward the cap, not one line: ${r.body.length}`);
});

test('RESTORE a build seat gets nothing new, with the same note in the room', () => {
  const repo = withNote(['# note', ...section(1, 3, 40)].join('\n') + '\n');
  const out = wake({ repo }).out;
  assert.strictEqual(restoreOf(out), null, out);
  assert.ok(!out.includes('section 1'), out);
});

test('RESTORE no dated note gives one line saying so, and the start goes on', () => {
  const w = wake({ cwd: seat('librarian') });
  assert.strictEqual(w.status, 0);
  const r = restoreOf(w.out);
  assert.ok(r, w.out);
  assert.match(r.label, /^\[restore\] no dated note\b/, r.label);
  assert.deepStrictEqual(r.body, [], 'one line, nothing under it');
});

test('RESTORE a note that cannot be read gives one line naming it, and the start goes on', () => {
  const repo = withNote(null);
  const w = wake({ repo, cwd: seat('librarian') });
  assert.strictEqual(w.status, 0);
  const r = restoreOf(w.out);
  assert.ok(r, w.out);
  assert.match(r.label, /^\[restore\] not read: exo_memory\/librarian\/2026-11-13\.md: E[A-Z]+/, r.label);
  assert.deepStrictEqual(r.body, []);
});

// Claude Code caps one hook string at 10,000 characters; over it the WHOLE string is swapped for a file path and a 2,000-character preview the seat
// is not asked to read. The restore comes last and is held under that cap with everything above it, so it never pushes the start out of view.
test('RESTORE is held under the hook\'s 10,000-character cap with the lines above it, still whole sections, and says it was held', () => {
  const lines = ['# note', ...Array.from({ length: 10 }, (_, k) => section(k + 1, 9, 99)).flat()];
  const repo = withCheck(withNote(lines.join('\n') + '\n'), '[handoff-check] machine D\n' + Array.from({ length: 64 }, (_, i) => `  OWED  line ${i} `.padEnd(99, '.')).join('\n'));
  const w = wake({ repo, cwd: seat('librarian') });
  const ctx = JSON.parse(w.out).hookSpecificOutput.additionalContext;
  assert.ok(ctx.length <= 10000, `the whole start stays under the cap: ${ctx.length}`);
  assert.ok(ctx.includes('OWED  line 63'), 'the handoff check above it is all still there');
  const r = restoreOf(w.out);
  assert.match(r.label, /, last [1-3] sections?\b.*\bheld\b/, r.label);
  assert.match(r.body[0], /^## \d\d:00 section \d+$/, 'still cut at a heading');
  assert.strictEqual(r.body[r.body.length - 1], lines[lines.length - 1]);
});

// The list above the note is shortened by a known order, never the whole start swapped for a preview: STALE rows go first, then worktrees, then
// branches, then the rest from the end, and one line counts what went and names the command that shows it.
const NOTE = ['# note', ...section(1, 3, 40)].join('\n') + '\n';
const rows = (n, head) => Array.from({ length: n }, (_, i) => `${head} ${i} `.padEnd(99, '.'));
const contextOf = (w) => JSON.parse(w.out).hookSpecificOutput.additionalContext;
test('CAP a 12,000-character check still gives a start under the cap that carries the note and says what was left out', () => {
  const list = ['[handoff-check] machine D', ...rows(30, 'OWED  main    '), ...rows(90, 'STALE owed    ')].join('\n');
  assert.ok(list.length > 12000);
  const w = wake({ repo: withCheck(withNote(NOTE), list), cwd: seat('librarian') });
  const ctx = contextOf(w);
  assert.ok(ctx.length <= 10000, `the whole start stays under the cap: ${ctx.length}`);
  assert.ok(ctx.includes('OWED  main     29 '), 'every OWED row is there: the STALE rows went first');
  const shown = ctx.split('\n').filter((l) => l.startsWith('STALE ')).length;
  assert.ok(ctx.includes(`left out, over the hook cap: ${90 - shown} STALE`), ctx.slice(0, 400));
  assert.ok(ctx.includes('node consonance/tools/handoff-check.js --fast --not-ok'), 'and the command that shows them');
  assert.ok(restoreOf(w.out).body.includes('## 01:00 section 1'), 'the note is still carried');
});
test('CAP past the STALE rows, worktrees go before branches and branches before the rest', () => {
  const list = ['[handoff-check] machine D', ...rows(40, 'OWED  branches'), ...rows(40, 'OWED  worktrees'), ...rows(40, 'OWED  owed    '), ...rows(5, 'STALE owed    ')].join('\n');
  const ctx = contextOf(wake({ repo: withCheck(withNote(NOTE), list), cwd: seat('librarian') }));
  const n = (h) => ctx.split('\n').filter((l) => l.startsWith(h)).length;
  assert.ok(ctx.length <= 10000, String(ctx.length));
  assert.deepStrictEqual([n('STALE '), n('OWED  worktrees'), n('OWED  owed')], [0, 0, 40]);
  assert.ok(n('OWED  branches') > 0 && n('OWED  branches') < 40, String(n('OWED  branches')));
});
test('CAP a check under the cap is carried whole, with no line about leaving anything out', () => {
  const list = ['[handoff-check] machine D', ...rows(3, 'STALE owed    ')].join('\n');
  const ctx = contextOf(wake({ repo: withCheck(withNote(NOTE), list), cwd: seat('librarian') }));
  assert.ok(ctx.includes(list) && !ctx.includes('left out'), ctx);
});
test('CAP one check line longer than the whole cap is cut and said, and the note is still carried', () => {
  const w = wake({ repo: withCheck(withNote(NOTE), '[handoff-check] ' + 'y'.repeat(20000)), cwd: seat('librarian') });
  const ctx = contextOf(w);
  assert.ok(ctx.length <= 10000, String(ctx.length));
  assert.match(ctx, /\[cut at \d+ of 200\d\d characters\]/);
  assert.ok(restoreOf(w.out).body.includes('## 01:00 section 1'), ctx.slice(-300));
});
test('CAP lines above the list that fill the cap by themselves are cut and said, never swapped', () => {
  const repo = withNote(NOTE);
  const dir = path.join(repo.dir, 'exo_memory', 'loop'); fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < 130; i++) fs.writeFileSync(path.join(dir, `handoff_${'n'.repeat(60)}${i}_2026-11-13-L.md`), 'x\n');
  const w = wake({ repo, cwd: seat('librarian') });
  const ctx = contextOf(w);
  assert.ok(ctx.length <= 10000, String(ctx.length));
  assert.match(ctx, /\[start cut\] .* of \d+ characters/);
});

// ── D730: the seat's own last map line (wake tip 4, exo_memory/loop/map_wake_tips_2026-12-16.md:9) ──
// The seat and its letter come from sessionstart-pinned.js (seatOf: the cwd's folder directly under the instances folder; letterOf: <data>/letters.json
// by the pane id, only for the pane's own session). The line is the map file's last non-empty line, numbered, at most 1,000 characters.
/** A seat folder `name` under an instances folder, a home naming both, and a data folder whose letters.json gives `pane` the letter `letter`. */
function mapSeat({ name = 'sibling-1234', pane = 'pane-o-1', letter = 'O', map = {} } = {}) {
  const repo = repoAt({ commitAt: '2026-11-11T18:00:00-06:00', syncedAt: '2026-11-11T23:32:51-06:00' });
  for (const [rel, text] of Object.entries(map)) { const f = path.join(repo.dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); }
  const inst = tmp('body-instances-'), cwd = path.join(inst, name); fs.mkdirSync(cwd, { recursive: true });
  const data = tmp('body-data-'); fs.writeFileSync(path.join(data, 'letters.json'), JSON.stringify({ [pane]: letter }));
  return { repo, home: homeFor(repo.dir, { instances: inst }), cwd, data, pane };
}
const mapWake = (s, over = {}) => wake({ repo: s.repo, home: s.home, cwd: s.cwd, data: s.data, env: { CONSONANCE_PANE: s.pane },
  payload: { session_id: s.pane, ...(over.payload || {}) } });
const ctxOf = (w) => JSON.parse(w.out).hookSpecificOutput.additionalContext.split('\n');

test('D730 a builder seat\'s wake shows its own map\'s last non-empty line, numbered, under the body line', () => {
  const s = mapSeat({ map: { 'exo_memory/map/O.md': '# O\r\n\r\n### O, D729 tools: an older entry\r\nits paragraph\r\n- 2026-12-16 D730 lastline: the newest line\r\n\r\n\r\n' } });
  const w = mapWake(s);
  assert.strictEqual(w.status, 0, w.err);
  const ls = ctxOf(w);
  assert.match(ls[0], /^\[body\] /);
  assert.strictEqual(ls[1], '[map] exo_memory/map/O.md, your last line (line 5):');
  assert.strictEqual(ls[2], '- 2026-12-16 D730 lastline: the newest line', 'CRLF read as LF, trailing blank lines skipped');
});

test('every seat\'s wake names the benches that stand in the repo; a folder with no card is not one, and a room with no workshop has no line', () => {
  const card = 'consonance/benches/world/map-stills/bench.json';
  const s = mapSeat({ map: { 'exo_memory/map/O.md': 'line\n', [card]: '{}\n', 'consonance/benches/lib/tree.js': '\n', 'consonance/benches/world/half-made/run.js': '\n' } });
  const l = ctxOf(mapWake(s)).find((x) => x.startsWith('[benches]'));
  assert.match(l, /On it: world: map-stills\. Before you write a script: node consonance\/benches\/bench\.js find/);
  fs.rmSync(path.join(s.repo.dir, 'consonance'), { recursive: true });
  assert.ok(!ctxOf(mapWake(s)).some((x) => x.startsWith('[benches]')));
});

test('D730 the letter is the pane\'s from letters.json, never the folder: pane P in folder sibling-1234 reads map/P.md', () => {
  const s = mapSeat({ letter: 'P', map: { 'exo_memory/map/O.md': 'not this one\n', 'exo_memory/map/P.md': 'P\'s line\n' } });
  const ls = ctxOf(mapWake(s));
  assert.strictEqual(ls[1], '[map] exo_memory/map/P.md, your last line (line 1):');
  assert.strictEqual(ls[2], 'P\'s line');
});

test('D730 a session that is not the pane\'s own gets no map line read, and says why', () => {
  const s = mapSeat({ map: { 'exo_memory/map/O.md': 'line\n' } });
  const ls = ctxOf(mapWake(s, { payload: { session_id: 'someone-else' } }));
  assert.strictEqual(ls[1], '[map] not read: no letter for this seat (not the pane\'s own session)');
  assert.ok(!ls.includes('line'));
});

test('D730 a cwd that is no seat (not directly under the instances folder) gets no map line at all', () => {
  const s = mapSeat({ map: { 'exo_memory/map/O.md': 'line\n' } });
  const deeper = path.join(s.cwd, 'worktree'); fs.mkdirSync(deeper);
  const ctx = JSON.parse(wake({ repo: s.repo, home: s.home, cwd: deeper, data: s.data, env: { CONSONANCE_PANE: s.pane }, payload: { session_id: s.pane } }).out).hookSpecificOutput.additionalContext;
  assert.ok(!ctx.includes('[map]'), ctx);
});

test('D730 the chair (seat main) reads exo_memory/muscle_map.md, its master, not a letter map', () => {
  const s = mapSeat({ name: 'main', letter: 'D', map: { 'exo_memory/muscle_map.md': '# muscle\nthe chair\'s line\n', 'exo_memory/map/D.md': 'not the chair\'s\n' } });
  const ls = ctxOf(mapWake(s));
  assert.strictEqual(ls[1], '[map] exo_memory/muscle_map.md, your last line (line 2):');
  assert.strictEqual(ls[2], 'the chair\'s line');
});

test('D730 a missing map, an empty map and an over-long line each say so in one line, and the start goes on', () => {
  const none = ctxOf(mapWake(mapSeat()));
  assert.strictEqual(none[1], '[map] not read: exo_memory/map/O.md: ENOENT');
  const empty = ctxOf(mapWake(mapSeat({ map: { 'exo_memory/map/O.md': '\n  \n' } })));
  assert.strictEqual(empty[1], '[map] exo_memory/map/O.md has no lines yet');
  const long = 'x'.repeat(1500);
  const cut = ctxOf(mapWake(mapSeat({ map: { 'exo_memory/map/O.md': `a\n${long}\n` } })));
  assert.strictEqual(cut[2], `${'x'.repeat(1000)} [cut at 1000 of 1500 characters; open line 2]`);
});

test('D730 the ledger row names whose map was read (map_src); a cwd that is no seat carries no map_src', () => {
  const s = mapSeat({ map: { 'exo_memory/map/O.md': 'line\n' } });
  mapWake(s);
  const row = JSON.parse(fs.readFileSync(path.join(s.data, 'sessionstart-body.jsonl'), 'utf8').trim().split('\n').pop());
  assert.strictEqual(row.map_src, 'O');
  const w = wake({ payload: { session_id: 'sess-x' } });
  assert.strictEqual(JSON.parse(fs.readFileSync(path.join(w.data, 'sessionstart-body.jsonl'), 'utf8').trim().split('\n').pop()).map_src, undefined);
});

test('D730 the librarian (letter M) gets its map line above [room], and the whole start still stays under the 10,000-character cap', () => {
  const lines = ['# note', ...Array.from({ length: 10 }, (_, k) => section(k + 1, 9, 99)).flat()];
  const s = mapSeat({ name: 'librarian', pane: 'lib-pane', letter: 'M', map: { 'exo_memory/map/M.md': `- ${'m'.repeat(1400)}\n`, 'exo_memory/librarian/2026-11-13.md': lines.join('\n') + '\n' } });
  withCheck(s.repo, '[handoff-check] machine D\n' + Array.from({ length: 40 }, (_, i) => `  OWED  line ${i} `.padEnd(99, '.')).join('\n'));
  const w = mapWake(s);
  const ctx = JSON.parse(w.out).hookSpecificOutput.additionalContext, ls = ctx.split('\n');
  assert.strictEqual(ls[1], '[map] exo_memory/map/M.md, your last line (line 1):');
  assert.match(ls[3], /^\[room\] /);
  assert.ok(ctx.length <= 10000, `the whole start stays under the cap: ${ctx.length}`);
  assert.match(restoreOf(w.out).label, /\bheld\b/, 'the restore gave way to the map line, not the cap');
});

// ── D736 wake: the chair's next-pass pointer (packet loop/packet_d736_pass_loop_2026-12-19.md, "wake") ──
// After a lap is filed the fresh chair's wake names the newest scan file when it says TIGHTEN and no lap on this machine is open SINCE it (a row
// at or below the scanned lap's row in LAP.md). The 12-19 case: D735 filed and scanned TIGHTEN, D733 parked open ABOVE it since 12-16; handoff-
// check's check 7 read "a lap is open" there and said OK, and the chair's wake carried no pointer at all. The same reader answers main.rs's visit
// (--next-pass-json), so the wake and the visit cannot disagree.
const LAP_HEAD = '| id | machine | chunk | opened | status | sha |\n|---|---|---|---|---|---|\n';
const SCAN_TIGHTEN = '# Scan D735: pass 1\n\nVERDICT: TIGHTEN\n\n## His inquiry\nx\n\n## The tighter vector for pass 2 of the pass loop\n- one\n';
/** A room repo for the chair: `files` committed at HEAD = origin/main, LAP.md written from `laps` (rows; `{sha}` is replaced by HEAD's sha, so a
 *  landed row is on origin/main), and the real lap-open.js the hook requires from the room. */
function passRoom({ files = {}, laps = [], machine = 'D', name = 'main' } = {}) {
  const repo = repoAt({ commitAt: '2026-11-11T18:00:00-06:00', syncedAt: '2026-11-11T23:32:51-06:00' });
  const tools = path.join(repo.dir, 'consonance', 'tools'); fs.mkdirSync(tools, { recursive: true });
  fs.copyFileSync(path.join(REPO, 'consonance', 'tools', 'lap-open.js'), path.join(tools, 'lap-open.js'));
  for (const [rel, text] of Object.entries(files)) { const f = path.join(repo.dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); }
  const who = { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
  git(repo.dir, ['add', '-A']); git(repo.dir, ['commit', '-q', '-m', 'room'], who);
  const sha = git(repo.dir, ['rev-parse', 'HEAD']);
  git(repo.dir, ['update-ref', 'refs/remotes/origin/main', sha], who);
  fs.mkdirSync(path.join(repo.dir, 'exo_memory', 'loop'), { recursive: true });
  fs.writeFileSync(path.join(repo.dir, 'exo_memory', 'loop', 'LAP.md'), LAP_HEAD + laps.map((r) => r.replace('{sha}', sha.slice(0, 9))).join('\n') + '\n');
  const inst = tmp('body-instances-'), cwd = path.join(inst, name); fs.mkdirSync(cwd, { recursive: true });
  return { repo, home: homeFor(repo.dir, { instances: inst, machine }), cwd, data: tmp('body-data-') };
}
const passWake = (s) => wake({ repo: s.repo, home: s.home, cwd: s.cwd, data: s.data, payload: { session_id: 'chair-sess' } });
const nextPassOf = (w) => ctxOf(w).filter((l) => l.startsWith('[next pass]'));
const passJson = (s) => {
  const r = spawnSync(process.execPath, [HOOK, '--next-pass-json'], { encoding: 'utf8', env: CLEAN({ USERPROFILE: s.home, HOME: s.home, CONSONANCE_DATA: s.data }), windowsHide: true, timeout: 30000 });
  assert.strictEqual(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};
const PARKED = '| D733 | D | the parked lap | 2026-12-16 15:3x D | open | - |';
const FILED = '| D735 | D | pass 1 | 2026-12-19 00:1x D | landed {sha} (scan TIGHTEN) | {sha} |';

test('D736 (RED FIRST) the 12-19 case: scan TIGHTEN, its lap filed, an older lap parked open above it: the chair\'s wake names the scan, the verdict and the vector\'s line', () => {
  const s = passRoom({ files: { 'exo_memory/loop/scan_D735_2026-12-19.md': SCAN_TIGHTEN }, laps: [PARKED, FILED] });
  const w = passWake(s);
  assert.strictEqual(w.status, 0, w.err);
  const np = nextPassOf(w);
  assert.strictEqual(np.length, 1, ctxOf(w).join('\n'));
  for (const must of ['OWED', 'exo_memory/loop/scan_D735_2026-12-19.md', 'VERDICT: TIGHTEN', 'line 8', '"The tighter vector for pass 2 of the pass loop"', 'since D735'])
    assert.ok(np[0].includes(must), `the line has "${must}": ${np[0]}`);
  const j = passJson(s);
  assert.deepStrictEqual([j.state, j.scan, j.verdict, j.line, j.heading, j.lap, j.machine],
    ['owed', 'exo_memory/loop/scan_D735_2026-12-19.md', 'TIGHTEN', 8, 'The tighter vector for pass 2 of the pass loop', 'D735', 'D']);
});

test('D736 a scan that says MATCH gives the chair no pointer, and the visit reader says none', () => {
  const s = passRoom({ files: { 'exo_memory/loop/scan_D735_2026-12-19.md': '# Scan\n\nVERDICT: MATCH\n' }, laps: [PARKED, FILED] });
  assert.deepStrictEqual(nextPassOf(passWake(s)), []);
  assert.strictEqual(passJson(s).state, 'none');
});

test('D736 a lap open since the scan (a row below the scanned lap\'s) gives the chair no pointer, and the visit reader says none', () => {
  const s = passRoom({ files: { 'exo_memory/loop/scan_D735_2026-12-19.md': SCAN_TIGHTEN }, laps: [PARKED, FILED, '| D736 | D | pass 2 | 2026-12-19 02:5x D | open | - |'] });
  assert.deepStrictEqual(nextPassOf(passWake(s)), []);
  const j = passJson(s);
  assert.strictEqual(j.state, 'none');
  assert.match(j.why, /D736/);
});

test('D736 the scanned lap landed but not yet on origin/main reads open, so no pointer yet', () => {
  const s = passRoom({ files: { 'exo_memory/loop/scan_D735_2026-12-19.md': SCAN_TIGHTEN }, laps: [PARKED, '| D735 | D | pass 1 | x | landed 1234567 | 1234567 |'] });
  assert.deepStrictEqual(nextPassOf(passWake(s)), []);
  assert.strictEqual(passJson(s).state, 'none');
});

test('D736 the newest scan is this machine\'s: a later scan of an L lap does not hide D\'s owed pass', () => {
  const s = passRoom({ files: { 'exo_memory/loop/scan_D735_2026-12-19.md': SCAN_TIGHTEN, 'exo_memory/loop/scan_L390_2026-12-20.md': '# s\n\nVERDICT: MATCH\n' },
    laps: [PARKED, FILED, '| L390 | L | l lap | x | landed {sha} | {sha} |'] });
  const j = passJson(s);
  assert.deepStrictEqual([j.state, j.scan], ['owed', 'exo_memory/loop/scan_D735_2026-12-19.md']);
});

test('D736 the librarian\'s wake is unchanged: no next-pass line, with the same owed scan in the room', () => {
  const s = passRoom({ files: { 'exo_memory/loop/scan_D735_2026-12-19.md': SCAN_TIGHTEN }, laps: [PARKED, FILED], name: 'librarian' });
  const ctx = ctxOf(passWake(s));
  assert.deepStrictEqual(ctx.filter((l) => l.startsWith('[next pass]')), []);
  assert.ok(ctx.some((l) => l.startsWith('[room]')), 'the librarian\'s own clause is still there');
});

test('D736 a builder seat\'s wake carries no next-pass line', () => {
  const s = passRoom({ files: { 'exo_memory/loop/scan_D735_2026-12-19.md': SCAN_TIGHTEN }, laps: [PARKED, FILED], name: 'sibling-1234' });
  assert.deepStrictEqual(nextPassOf(passWake(s)), []);
});

test('D736 no scan file is loud on the chair\'s wake, never silent, and the visit reader says not read', () => {
  const s = passRoom({ laps: [PARKED, FILED] });
  const np = nextPassOf(passWake(s));
  assert.strictEqual(np.length, 1);
  assert.match(np[0], /^\[next pass\] not read: no scan file .*exo_memory\/loop\//);
  assert.strictEqual(passJson(s).state, 'not-read');
});

test('D736 a malformed scan (line 3, or TIGHTEN with no vector heading) is loud, and the visit reader says not read', () => {
  for (const [text, why] of [['# s\nVERDICT: TIGHTEN\n\n', /line 3/], ['# s\n\nVERDICT: TIGHTEN\n\n## Something else\n', /tighter vector/]]) {
    const s = passRoom({ files: { 'exo_memory/loop/scan_D735_2026-12-19.md': text }, laps: [PARKED, FILED] });
    const np = nextPassOf(passWake(s));
    assert.strictEqual(np.length, 1);
    assert.match(np[0], /^\[next pass\] not read: /);
    assert.match(np[0], why);
    assert.strictEqual(passJson(s).state, 'not-read');
  }
});

test('D736 a scan whose lap is not in LAP.md is loud, not guessed', () => {
  const s = passRoom({ files: { 'exo_memory/loop/scan_D735_2026-12-19.md': SCAN_TIGHTEN }, laps: [PARKED] });
  const np = nextPassOf(passWake(s));
  assert.strictEqual(np.length, 1);
  assert.match(np[0], /^\[next pass\] not read: .*D735.*LAP\.md/);
});

// ---- D986: the drive our work stands on, said at every wake while it is under 100 GB free ----
const diskOf = (home, env = {}) => { const r = spawnSync(process.execPath, ['-e', 'process.stdout.write(String(require(process.argv[1]).diskLine(new Date("2026-12-27T12:00:00Z"), process.argv[2] ? () => Number(process.argv[2]) : undefined)))', HOOK, env.FREE || ''], { encoding: 'utf8', env: CLEAN({ USERPROFILE: home, HOME: home }), windowsHide: true }); return r.stdout || r.stderr; };
function diskHome(sizes) {
  const h = tmp('body-disk-'), data = path.join(h, 'data'); fs.mkdirSync(data);
  fs.writeFileSync(path.join(h, '.consonance.json'), JSON.stringify({ scratch_dir: h, data_dir: data }));
  if (sizes) fs.writeFileSync(path.join(data, 'scratch-sizes.json'), sizes);
  return h;
}
const SIZES = JSON.stringify({ at: '2026-12-27T11:30:00Z', free: 1, largest: [['films', 49.2], ['visits', 49], ['.build', 30.1], ['r-one', 12.8], ['r-two', 6.9], ['r-three', 5]].map(([n, g]) => ({ path: 'C:\\x\\' + n, bytes: g * 1e9 })) });
test('D986 under 100 GB free the wake carries one line with what is free and the five largest folders, and how old the count is', () => {
  const l = diskOf(diskHome(SIZES), { FREE: String(59.7e9) });
  assert.ok(!l.includes('\n')); assert.match(l, /^\[disk\] .* 60 GB free, under 100\. Largest of ours, counted 30 min ago: C:\\x\\films 49 GB, .*r-two 7 GB\./); assert.doesNotMatch(l, /r-three/); assert.match(l, /--where/);
});
test('D986 with room enough there is no disk line, at 100 GB exactly too', () => { const h = diskHome(SIZES); assert.equal(diskOf(h, { FREE: '100e9' }), 'null'); assert.match(diskOf(h, { FREE: '99.9e9' }), /^\[disk\]/); });
test('D986 a count that is missing or torn does not take the line away: it says there is none', () => {
  for (const x of [null, '{ half', '{"at":"2026-12-27T11:30:00Z"}']) assert.match(diskOf(diskHome(x), { FREE: '5e9' }), /^\[disk\] .* 5 GB free, under 100\. .*not counted/);
});
