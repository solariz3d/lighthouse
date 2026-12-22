'use strict';
// leads-lock.js: a PreToolUse hook that keeps a lettered pane out of its lap's leads file until the pane's own read is written.
// The rows that state the rule run the hook as Claude Code does: a child process, the payload on stdin, the seat in CONSONANCE_PANE. The
// tables of commands call decide() with the same payloads. Every world is a made-up room in a temp folder, with a second checkout beside it.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'leads-lock.js');
const L = require('./leads-lock.js');

const A = '11111111-0000-4000-8000-000000000001', B = '11111111-0000-4000-8000-000000000002', C = '11111111-0000-4000-8000-000000000003';
const FIXED = {
  'the chair': '0c0c0c0a-0000-4000-8000-000000000a01', 'the librarian': '0c0c0c0b-0000-4000-8000-00000000115b',
  'the Third Place': '3d000000-0000-4000-8000-000000003d00', Harmonia: '4a000000-0000-4000-8000-0000004a4a01',
};
const LEADS = 'leads_l900_2030-01-02.md';
const READ_A = 'exo_memory/loop/read_l900_axle_2030-01-02.md';
const READ_A2 = 'exo_memory/loop/read_l900_brake_2030-01-03.md';   // the date the graph lists, not the leads file's
const BACK_A = 'exo_memory/handback/p-l900-axle-A.md';

/** A room: pane A has two pieces of one lap (its packets say l900, its graph says L901), C has one, B has none. The four fixed seats have
 *  a letter and a piece each, so only the rule about them can let them through. */
function world() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'leads-lock-'));
  const w = { base, room: path.join(base, 'room'), tree: path.join(base, 'tree'), data: path.join(base, 'data'), cwd: path.join(base, 'instance') };
  for (const d of [w.data, w.cwd, path.join(w.room, '.git', 'worktrees', 'tree')]) fs.mkdirSync(d, { recursive: true });
  for (const root of [w.room, w.tree]) for (const d of ['loop', 'handback']) fs.mkdirSync(path.join(root, 'exo_memory', d), { recursive: true });
  fs.writeFileSync(path.join(w.room, '.git', 'worktrees', 'tree', 'gitdir'), path.join(w.tree, '.git') + '\n');
  fs.writeFileSync(path.join(w.data, 'letters.json'), JSON.stringify({ [A]: 'A', [B]: 'B', [C]: 'C', ...Object.fromEntries(Object.values(FIXED).map((id, i) => [id, 'WXYZ'[i]])) }));
  const node = (id, pane, allow = []) => ({ id, pane, packet: `exo_memory/loop/packet_l900_${id}_2030-01-02.md`, handback: `exo_memory/handback/p-l900-${id}-${pane}.md`, allow, tests: [] });
  w.graph = path.join(w.room, 'exo_memory', 'loop', 'graph_L901.json');
  fs.writeFileSync(w.graph, JSON.stringify({ lap: 'L901', nodes: [node('axle', 'A', ['src/axle.js', READ_A]), node('brake', 'A', [READ_A2]), node('door', 'C'),
    ...'WXYZ'.split('').map((l) => node(`fixed-${l.toLowerCase()}`, l))], edges: [] }));
  w.leads = path.join(w.room, 'exo_memory', 'loop', LEADS);
  fs.writeFileSync(w.leads, 'a guess\n');
  fs.writeFileSync(path.join(w.room, 'exo_memory', 'loop', 'packet_l900_axle_2030-01-02.md'), 'the packet\n');
  w.put = (root, rel, text = 'What is there. What I would do. What could break.\n') => fs.writeFileSync(path.join(root, rel), text);
  w.rows = () => { try { return fs.readFileSync(path.join(w.data, L.LEDGER), 'utf8').trim().split('\n').map((l) => JSON.parse(l)); } catch (_) { return []; } };
  return w;
}
const withWorld = (fn) => { const w = world(); try { return fn(w); } finally { fs.rmSync(w.base, { recursive: true, force: true }); } };
const envOf = (w, seat, extra = {}) => ({ CONSONANCE_PANE: seat, CONSONANCE_DATA: w.data, FERRY_REPO: w.room, ...extra });
const call = (w, tool_name, tool_input, extra = {}) => ({ session_id: 's', cwd: w.cwd, hook_event_name: 'PreToolUse', tool_name, tool_input, ...extra });
const read = (w, file = w.leads, extra) => call(w, 'Read', { file_path: file }, extra);
const bash = (w, command, extra) => call(w, 'Bash', { command }, extra);

/** The hook as Claude Code runs it: { out, reason, code }. */
function run(w, seat, payload, extra) {
  const { CONSONANCE_DREAM, ...env } = process.env;
  const r = spawnSync(process.execPath, [HOOK], { input: typeof payload === 'string' ? payload : JSON.stringify(payload), encoding: 'utf8', env: { ...env, HOME: w.base, USERPROFILE: w.base, ...envOf(w, seat, extra) } });
  const d = r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null;
  return { out: r.stdout, code: r.status, denied: !!d && d.permissionDecision === 'deny', reason: d ? d.permissionDecisionReason : '' };
}
const denies = (w, seat, payload) => !!L.decide(payload, envOf(w, seat));

// ---- the rule ----

for (const [how, payload] of [['Read', (w) => read(w)], ['Bash', (w) => bash(w, `cat "${w.leads.replace(/\\/g, '/')}"`)]]) {
  test(`a builder that opens the leads file by ${how} before its own read exists is refused, and told what to write and where`, () => withWorld((w) => {
    const r = run(w, A, payload(w));
    assert.ok(r.denied);
    assert.ok(r.reason.includes(READ_A), r.reason);
    assert.match(r.reason, /what is there, what you would do, what could break/);
  }));

  test(`once its own read is written in its worktree, the leads file opens by ${how}`, () => withWorld((w) => {
    w.put(w.tree, READ_A);
    const r = run(w, A, payload(w));
    assert.deepStrictEqual([r.out, r.code], ['', 0]);
  }));
}

test('a lap with no leads file has no extra step: its packet, a search and a listing all go ahead', () => withWorld((w) => {
  fs.rmSync(w.leads);
  const loop = path.join(w.room, 'exo_memory', 'loop');
  for (const p of [
    read(w, path.join(loop, 'packet_l900_axle_2030-01-02.md')), bash(w, `cd "${w.room.replace(/\\/g, '/')}" && grep -rn guess . && cat exo_memory/loop/*.md`),
    call(w, 'Grep', { pattern: 'guess', path: w.room, output_mode: 'content' }),
  ]) assert.strictEqual(run(w, A, p).out, '');
  assert.deepStrictEqual(w.rows(), []);
}));

test('a pane whose own lap has no leads is not slowed by another lap\'s leads file', () => withWorld((w) => {
  const later = { id: 'next', pane: 'B', packet: 'exo_memory/loop/packet_l903_next_2030-01-04.md', handback: 'exo_memory/handback/y.md', allow: ['exo_memory/loop/packet_l900_axle_2030-01-02.md'] };
  fs.writeFileSync(path.join(w.room, 'exo_memory', 'loop', 'graph_L903.json'), JSON.stringify({ lap: 'L903', nodes: [later] }));
  for (const p of [bash(w, `grep -rn guess "${w.room.replace(/\\/g, '/')}"`), call(w, 'Grep', { pattern: 'guess', path: w.room, output_mode: 'content' }), read(w)]) assert.strictEqual(run(w, B, p).out, '');
}));

test('a builder with no leads of its own is not slowed by a file named for another piece of its lap', () => withWorld((w) => {
  fs.renameSync(w.leads, path.join(w.room, 'exo_memory', 'loop', 'leads_l900_axle_2030-01-02.md'));
  const search = [bash(w, 'grep -rn guess .', { cwd: w.room }), call(w, 'Grep', { pattern: 'guess', path: w.room, output_mode: 'content' }), bash(w, 'cat exo_memory/loop/*.md', { cwd: w.room })];
  for (const p of search) {
    assert.ok(!denies(w, C, p), 'the other piece: ' + JSON.stringify(p.tool_input));
    assert.ok(denies(w, A, p), 'the piece it is named for: ' + JSON.stringify(p.tool_input));
  }
  assert.ok(denies(w, C, read(w, path.join(w.room, 'exo_memory', 'loop', 'leads_l900_axle_2030-01-02.md'))), 'opened by name it is still a leads file');
}));

test('the chair, the librarian, Harmonia and the Third Place are never refused', () => withWorld((w) => {
  for (const [who, id] of Object.entries(FIXED)) for (const p of [read(w), bash(w, `cat ${LEADS}`), read(w, w.leads, { agent_id: 'h1' })]) assert.strictEqual(run(w, id, p).out, '', who);
}));

test('a session that is no pane, or a seat with no letter, is never refused', () => withWorld((w) => {
  const stray = path.join(w.room, 'exo_memory', 'loop', 'leads_l950_2030-01-02.md');
  for (const seat of ['', '99999999-0000-4000-8000-000000000009']) for (const f of [w.leads, stray]) assert.strictEqual(run(w, seat, read(w, f)).out, '');
}));

for (const [what, breakIt] of [
  ['a graph it cannot parse', (w) => fs.writeFileSync(w.graph, '{ "lap": "L901", l900')],
  ['a letters file it cannot parse', (w) => fs.writeFileSync(path.join(w.data, 'letters.json'), '{')],
  ['a room folder that is gone', (w) => fs.rmSync(path.join(w.room, 'exo_memory'), { recursive: true })],
]) {
  test(`on its own error the call goes through and a row says why: ${what}`, () => withWorld((w) => {
    breakIt(w);
    const r = run(w, A, read(w));
    assert.deepStrictEqual([r.out, r.code], ['', 0]);
    const [row] = w.rows();
    assert.strictEqual(row.decision, 'open');
    assert.match(row.why, /^error: ./);
  }));
}

test('a payload it cannot parse goes through with a row', () => withWorld((w) => {
  assert.deepStrictEqual([run(w, A, '{ not json').code, w.rows()[0].decision], [0, 'open']);
}));

test('with no room it can find, the call goes through with a row', () => withWorld((w) => {
  assert.strictEqual(run(w, A, read(w), { FERRY_REPO: '' }).out, '');
  assert.match(w.rows()[0].why, /^error: .*room/);
}));

// ---- whose read it is ----

test('another pane\'s read does not open the file', () => withWorld((w) => {
  w.put(w.tree, 'exo_memory/loop/read_l900_door_2030-01-02.md');
  assert.ok(denies(w, A, read(w)));
  assert.ok(!denies(w, C, read(w)), 'it opens for the pane whose read it is, named by its node when the graph lists no read');
}));

test('an empty read is not a read, and the refusal says it is empty', () => withWorld((w) => {
  w.put(w.tree, READ_A, ' \n\n');
  const r = run(w, A, read(w));
  assert.ok(r.denied);
  assert.match(r.reason, /empty/);
}));

test('a pane\'s second piece in one lap needs its own read once the first has handed back', () => withWorld((w) => {
  w.put(w.tree, READ_A);
  w.put(w.tree, BACK_A);
  const d = L.decide(read(w), envOf(w, A));
  assert.ok(d && d.deny.includes(READ_A2) && !d.deny.includes(READ_A), d && d.deny);
  w.put(w.tree, READ_A2);
  assert.ok(!denies(w, A, read(w)));
}));

test('a lap whose pieces have all handed back is history, and opens', () => withWorld((w) => {
  w.put(w.room, BACK_A); w.put(w.room, 'exo_memory/handback/p-l900-brake-A.md');
  assert.ok(!denies(w, A, read(w)));
}));

test('a leads file whose lap is in no graph is refused by name, so a wrong name cannot turn the lock off', () => withWorld((w) => {
  const stray = path.join(w.room, 'exo_memory', 'loop', 'leads_l950_2030-01-02.md');
  fs.writeFileSync(stray, 'x');
  const d = L.decide(read(w, stray), envOf(w, B));
  assert.ok(d && d.deny.includes('exo_memory/loop/read_l950_B_2030-01-02.md'), d && d.deny);
  assert.ok(!denies(w, B, bash(w, `grep -rn x "${w.room.replace(/\\/g, '/')}"`)), 'a search is not held for it');
  w.put(w.tree, 'exo_memory/loop/read_l950_B_2030-01-02.md');
  assert.ok(!denies(w, B, read(w, stray)));
}));

test('a leads file named for one piece is held the same way', () => withWorld((w) => {
  const one = path.join(w.tree, 'exo_memory', 'loop', 'leads_l900_axle_2030-01-02.md');
  fs.writeFileSync(one, 'x');
  assert.ok(denies(w, A, read(w, one)));
  w.put(w.tree, READ_A);
  assert.ok(!denies(w, A, read(w, one)));
}));

test('a rework of a lap is that lap: its builder owes a read too', () => withWorld((w) => {
  const g = path.join(w.room, 'exo_memory', 'loop', 'graph_L902.json');
  fs.writeFileSync(g, JSON.stringify({ lap: 'L902', nodes: [{ id: 'again', pane: 'B', packet: 'exo_memory/loop/packet_l900r2_again_B_2030-01-03.md', handback: 'exo_memory/handback/x.md', allow: [] }] }));
  const d = L.decide(read(w), envOf(w, B));
  assert.ok(d && d.deny.includes('exo_memory/loop/read_l900r2_again_'), d && d.deny);
}));

test('one broken draft beside the lap\'s graph does not turn the lock off', () => withWorld((w) => {
  fs.writeFileSync(path.join(w.room, 'exo_memory', 'loop', 'graph_draft.json'), '{ "lap": "L900", "nodes": [');
  assert.ok(denies(w, A, read(w)));
}));

test('an older lap\'s read in the allow list is not this lap\'s', () => withWorld((w) => {
  const g = JSON.parse(fs.readFileSync(w.graph, 'utf8'));
  g.nodes[2].allow = ['exo_memory/loop/read_l800_door_2029-01-02.md'];
  fs.writeFileSync(w.graph, JSON.stringify(g));
  w.put(w.room, 'exo_memory/loop/read_l800_door_2029-01-02.md');
  assert.ok(denies(w, C, read(w)));
}));

test('a leads file that is only in the pane\'s own worktree is held against a glob and a search as well', () => withWorld((w) => {
  fs.renameSync(w.leads, path.join(w.tree, 'exo_memory', 'loop', LEADS));
  const at = { cwd: w.tree };
  for (const c of ['cat exo_memory/loop/leads_*', 'cat exo_memory/loop/*.md', 'grep -rn guess .', 'rg guess exo_memory']) assert.ok(denies(w, A, bash(w, c, at)), c);
  assert.ok(denies(w, A, call(w, 'Grep', { pattern: 'guess', output_mode: 'content' }, at)));
}));

test('a helper is refused even after the seat\'s read, and is told to answer first', () => withWorld((w) => {
  w.put(w.tree, READ_A);
  const r = run(w, A, read(w, w.leads, { agent_id: 'h1', agent_type: 'swarm-worker' }));
  assert.ok(r.denied);
  assert.match(r.reason, /your own answer/);
}));

test('a refusal and an opening each leave a row naming the pane and the file', () => withWorld((w) => {
  run(w, A, read(w));
  w.put(w.tree, READ_A);
  run(w, A, read(w));
  assert.deepStrictEqual(w.rows().map((r) => [r.decision, r.letter, r.leads]), [['refuse', 'A', LEADS], ['opened', 'A', LEADS]]);
}));

// ---- what counts as opening it, in a command ----

const OPENS = [
  `cat exo_memory/loop/${LEADS}`,
  `cd exo_memory/loop; head -5 ${LEADS}`,
  `sed -n 1,20p 'exo_memory/loop/${LEADS}' | wc -l`,
  `git show HEAD:exo_memory/loop/${LEADS}`,
  `git -C /r diff HEAD~1 -- exo_memory/loop/${LEADS}`,
  `git log -p -- exo_memory/loop/${LEADS}`,
  `node -e "console.log(require('fs').readFileSync('exo_memory/loop/${LEADS}','utf8'))"`,
  `python - <<'EOF'\nprint(open('exo_memory/loop/${LEADS}').read())\nEOF`,
  `bash <<EOF\ncat exo_memory/loop/${LEADS}\nEOF`,
  `f=exo_memory/loop/${LEADS}; cat $f`,
  `for f in exo_memory/loop/${LEADS}; do cat "$f"; done`,
  `cat < exo_memory/loop/${LEADS}`,
  `cp exo_memory/loop/${LEADS} /tmp/x.md`,
  `echo "$(cat exo_memory/loop/${LEADS})"`,
  `cat $(ls exo_memory/loop/${LEADS})`,
  `ls exo_memory/loop/${LEADS} | xargs cat`,
  `find . -name '${LEADS}' -exec cat {} +`,
  'cat exo_memory/loop/leads_*',
  'cat exo_memory/loop/*l900*',
  'tail -n +1 exo_memory/loop/*.md',
  `grep -n guess exo_memory/loop/${LEADS}`,
  `ls; cat exo_memory/loop/${LEADS.toUpperCase()}`,
  'sh -c "cat exo_memory/loop/leads_*"',
  `timeout 5 bash -c 'head exo_memory/loop/${LEADS}'`,
  `xargs cat <<< exo_memory/loop/${LEADS}`,
  'while read f; do cat "$f"; done < <(ls exo_memory/loop/leads_*)',
  `cat "/srv/a room/exo_memory/loop/${LEADS}"`,
];
const PASSES = [
  `ls -la exo_memory/loop/${LEADS}`,
  `test -f exo_memory/loop/${LEADS} && echo yes`,
  `git add exo_memory/loop/${LEADS} && git commit -m "add ${LEADS}; it's named here" -- exo_memory/loop/${LEADS}`,
  `git log --oneline -- exo_memory/loop/${LEADS}`,
  `git show --stat HEAD -- exo_memory/loop/${LEADS}`,
  `grep -n "${LEADS}" exo_memory/loop/packet_l900_axle_2030-01-02.md`,
  `grep -l guess exo_memory/loop/${LEADS}`,
  `cat > ${READ_A} <<'EOF'\nWritten before ${LEADS} was opened; it's my own.\nEOF`,
  `git commit -m "$(cat <<'EOF'\nMy read (before ${LEADS}), it's first:\n1) look\nEOF\n)" -- ${READ_A}`,
  `echo "${LEADS} is not open yet" # cat ${LEADS}`,
  'ls exo_memory/loop/*l900*',
  'cat src/*.md',
  'cat exo_memory/loop/packet_l900_*',
  'cat docs/leads_from_sales.md',
  `gh pr create --title x --body "written before ${LEADS} was opened"`,
  `node tools/row.js --note "does not open ${LEADS}"`,
];
test('a command that shows the leads file is an opening', () => withWorld((w) => {
  for (const c of OPENS) assert.ok(denies(w, A, bash(w, c)), c);
}));
test('a command that only names it, lists it or writes about it is not', () => withWorld((w) => {
  for (const c of PASSES) assert.ok(!denies(w, A, bash(w, c)), c);
}));

test('the same in PowerShell', () => withWorld((w) => {
  const ps = (command) => denies(w, A, call(w, 'PowerShell', { command }));
  for (const c of [
    `Get-Content exo_memory\\loop\\${LEADS}`, `$t = gc 'exo_memory\\loop\\${LEADS}'; $t`, `Write-Output (Get-Content exo_memory\\loop\\${LEADS})`,
    'Get-ChildItem exo_memory\\loop\\leads_* | Get-Content', 'gci exo_memory\\loop\\leads_* | cat', `gc (gi exo_memory\\loop\\${LEADS})`, 'Get-Content (Resolve-Path exo_memory\\loop\\leads_*.md)',
    `if (Test-Path exo_memory\\loop\\${LEADS}) { gc exo_memory\\loop\\${LEADS} }`, `powershell -NoProfile -Command "gc exo_memory\\loop\\${LEADS}"`, `Select-String -Pattern guess -Path exo_memory\\loop\\${LEADS}`, `[IO.File]::ReadAllText('exo_memory\\loop\\${LEADS}')`,
  ]) assert.ok(ps(c), c);
  for (const c of [
    `Test-Path exo_memory\\loop\\${LEADS}`, `'${LEADS}' | Out-File list.txt`, 'Get-ChildItem exo_memory\\loop\\leads_*', `git commit -m @'\nIt's before ${LEADS}\nwas opened\n'@ -- a.md`,
    `Select-String -Pattern '${LEADS}' -Path exo_memory\\loop\\packet_l900_axle_2030-01-02.md`,
    `Set-Content -Path ${READ_A} -Value "I have not opened ${LEADS}."`, `@'\nIt's mine, before\n${LEADS}\n'@ | Set-Content ${READ_A}`, `"Not ${LEADS} yet" | Out-File ${READ_A} -Encoding utf8`,
    `$t = "Before ${LEADS} was opened"; Add-Content ${READ_A} $t`, `if (Test-Path exo_memory\\loop\\${LEADS}) { 'there' }`, "Get-ChildItem exo_memory\\loop | Where-Object Name -like 'leads_*'",
  ]) assert.ok(!ps(c), c);
}));

// ---- the file's name held in a variable ----

test('a command that lists or tests the file through its own variable is not an opening', () => withWorld((w) => {
  const f = `exo_memory/loop/${LEADS}`;
  for (const c of [`F=${f}; ls -la "$F"`, `F="${f}" && test -s "$F" && echo yes`, `f='${f}'\nstat \${f}; [ -f $f ]`]) assert.ok(!denies(w, A, bash(w, c)), c);
  for (const c of [`$f = '${f}'; Test-Path $f`, `$F = "${f.replace(/\//g, '\\')}"\nGet-Item $f`, `(Get-Item ${f}).Length`, `(gi '${f}').LastWriteTime`, `$f = '${f}'; (Get-Item $f).Length`]) assert.ok(!denies(w, A, call(w, 'PowerShell', { command: c })), c);
}));

test('a variable that is read, set again, handed on or mixed with another is still an opening', () => withWorld((w) => {
  const f = `exo_memory/loop/${LEADS}`;
  for (const c of [
    `F=${f}; ls "$F"; cat "$F"`, `F=${f}; ls $F | xargs cat`, `F=${f}; ls $F; cat $_`, `F=notes.md; F=${f}; cat $F`, `F=${f}; F=$F; cat $F`, `F=${f}; G=$F; ls $F; cat $G`,
    `F=${f}; ls -la $F; head -5 \${F}`, `F=${f}; echo "$(cat $F)"`, `F=${f}; echo \`cat $F\``, `F=${f}; find . -path "$F" -exec cat {} +`, `F=${f}; ls $F; node show.js`, `export F=${f}; ls $F; node show.js`,
    `F=${f}; ls $F; eval 'cat $F'`, `F=${f}; file -f $F`, `F=${f}; ls $F; . $F`, `F=${f}; cd x; ls $F; cat *`, `F=${f}; ls \${F}; cat \${F%x}`, `F=${f}; test -f $F && cat < $F`, `F=${f}; ls $F; cat ${f}`, `F=${f}; echo ok < <(cat $F)`,
  ]) assert.ok(denies(w, A, bash(w, c)), c);
  for (const c of [
    `$f = '${f}'; Test-Path $f; gc $f`, `$f = '${f}'; Get-Item $f | Get-Content`, `$f = '${f}'; $f | gc`, `$f = '${f}'; $g = $F; Test-Path $f; gc $g`, `$f = '${f}'; echo (gc $f)`,
    `$f = '${f}'; Test-Path $f; [IO.File]::ReadAllText($f)`, `$f = '${f}'; Test-Path $f; gc (gv f -ValueOnly)`,
    `(Get-Content ${f}).Length`, `(gc ${f})[0]`, `(Get-Item ${f}).OpenText().ReadToEnd()`, `gc (Get-Item ${f}).FullName`, `(Get-Item ${f} | select @{n='Length';e={gc ${f}}}).Length`, `(Get-Item ${f} | select @{n='Length';e={gc $_}}).Length`,
  ]) assert.ok(denies(w, A, call(w, 'PowerShell', { command: c })), c);
}));

// ---- a search that would print its lines ----

test('a search that would print the leads file\'s lines is refused with the flag that leaves it out, and that flag passes', () => withWorld((w) => {
  const room = w.room.replace(/\\/g, '/');
  for (const [held, flag, free] of [
    [`grep -rn guess "${room}"`, "--exclude='leads_*'", `grep -rn guess --exclude='leads_*' "${room}"`],
    [`cd "${room}" && rg guess`, "-g '!leads_*'", `cd "${room}" && rg guess -g '!leads_*'`],
    [`cd "${room}/exo_memory" && git grep guess`, "':!*leads_*'", `cd "${room}/exo_memory" && git grep guess -- ':!*leads_*'`],
  ]) {
    const d = L.decide(bash(w, held), envOf(w, A));
    assert.ok(d && d.deny.includes(flag), held);
    assert.ok(!denies(w, A, bash(w, free)), free);
  }
}));

test('more ways to spell a search that walks the folder', () => withWorld((w) => {
  const at = { cwd: w.room };
  for (const c of ['rg guess --color never', 'rg -M 200 guess', 'rg --sort path guess', 'rg -n guess -j 2', "git grep -n guess -- '*.md'", 'rg -l guess exo_memory | xargs cat', "find . -name '*.md' | xargs grep guess", "find exo_memory -name '*.md' -exec grep guess {} +", 'grep -r -g a b .']) assert.ok(denies(w, A, bash(w, c, at)), c);
  for (const c of ['Get-ChildItem -Recurse exo_memory | Select-String guess', 'gci -r | sls guess', 'Get-ChildItem exo_memory\\loop | Get-Content', "gci exo_memory -Recurse | ForEach-Object { gc $_.FullName }"]) {
    const d = L.decide(call(w, 'PowerShell', { command: c }, at), envOf(w, A));
    assert.ok(d && d.deny.includes("-Exclude 'leads_*'"), c);
  }
}));

test('a search that leaves the folder out another way passes, and so does a listing', () => withWorld((w) => {
  const at = { cwd: w.room };
  for (const c of ['grep -rn foo . --exclude-dir=exo_memory', "rg -n foo -g '!exo_memory'", "rg foo -g '!exo_memory/**'", "git grep -n foo -- ':!exo_memory'", "git grep -n foo -- '*.js'", 'rg -l guess exo_memory', "find . -name '*.js' | xargs grep foo", "find . -name '*.md' | wc -l", 'ls exo_memory/loop | head']) assert.ok(!denies(w, A, bash(w, c, at)), c);
  for (const c of ["Get-ChildItem -Recurse -Exclude 'leads_*' | Select-String guess", 'gci -r -Filter *.js | sls guess', 'gci exo_memory\\loop | ForEach-Object { $_.Name }', 'gci exo_memory -Recurse | Select-Object Name', 'git ls-files | Select-String hooks']) assert.ok(!denies(w, A, call(w, 'PowerShell', { command: c }, at)), c);
}));

test('a search that cannot print them passes: file names only, other file types, another folder', () => withWorld((w) => {
  const room = w.room.replace(/\\/g, '/');
  for (const c of [`grep -rln guess "${room}"`, `grep -rn --include='*.js' guess "${room}"`, `rg -t js guess "${room}"`, `grep -rn guess "${room}/exo_memory/handback"`, `grep -n guess "${room}/notes.md"`, `grep -n guess "${room}/exo_memory"`]) assert.ok(!denies(w, A, bash(w, c)), c);
}));

test('the Grep tool: its content mode is held on the file and on a folder above it, and passes with the file left out', () => withWorld((w) => {
  const grep = (i) => denies(w, A, call(w, 'Grep', { pattern: 'guess', output_mode: 'content', ...i }));
  for (const i of [{ path: w.leads }, { path: w.room }, { path: path.join(w.room, 'exo_memory', 'loop') }, { path: w.room, glob: '*.md' }, { path: w.room, glob: '**/*.{js,md}' }]) assert.ok(grep(i), JSON.stringify(i));
  for (const i of [{ path: w.room, glob: '!leads_*' }, { path: w.room, glob: '*.md !leads_*' }, { path: w.room, glob: '*.js' }, { path: w.room, type: 'js' }, { path: w.room, output_mode: 'files_with_matches' }, { path: w.room, output_mode: undefined }, { path: w.cwd }]) assert.ok(!grep(i), JSON.stringify(i));
}));

test('a search is free again once the own read is written', () => withWorld((w) => {
  w.put(w.tree, READ_A);
  assert.ok(!denies(w, A, call(w, 'Grep', { pattern: 'guess', path: w.room, output_mode: 'content' })));
}));

test('a search reads each graph and each checkout once, however many old leads files there are', () => withWorld((w) => {
  const loop = path.join(w.room, 'exo_memory', 'loop');
  for (let i = 0; i < 12; i++) {
    fs.writeFileSync(path.join(loop, `leads_l8${10 + i}_2029-01-02.md`), 'old');
    fs.writeFileSync(path.join(loop, `graph_L8${10 + i}.json`), JSON.stringify({ lap: `L8${10 + i}`, nodes: [{ id: 'n', pane: 'B', packet: 'x', handback: BACK_A }] }));
  }
  w.put(w.tree, BACK_A);
  const real = fs.readFileSync, seen = new Map();
  fs.readFileSync = (f, ...a) => { const k = path.basename(String(f)); if (/^graph_|^gitdir$/.test(k)) seen.set(k, (seen.get(k) || 0) + 1); return real(f, ...a); };
  try { assert.ok(!denies(w, B, bash(w, 'grep -rn guess .', { cwd: w.room }))); } finally { fs.readFileSync = real; }
  assert.deepStrictEqual([...seen].filter(([, n]) => n > 1), []);
  assert.ok(seen.has('gitdir') && seen.has('graph_L810.json'), 'they were read');
}));

test('a refused command is told of the tool that always writes the read', () => withWorld((w) => {
  assert.match(L.decide(bash(w, `node -e "require('fs').writeFileSync('${READ_A}', 'before ${LEADS}')"`), envOf(w, A)).deny, /Write tool/);
}));

test('a very long or deeply nested command is answered, not hung on', () => withWorld((w) => {
  for (const [tool, command] of [['Bash', 'ls' + ' | ls'.repeat(20000)], ['Bash', 'cat ' + '$(echo '.repeat(15000) + ')'.repeat(15000)], ['PowerShell', 'gc ' + '('.repeat(50000)]]) {
    const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify(call(w, tool, { command })), encoding: 'utf8', timeout: 8000, env: { ...process.env, ...envOf(w, A) } });
    assert.deepStrictEqual([r.status, r.stdout], [0, ''], command.slice(0, 20));
  }
  assert.deepStrictEqual(w.rows(), []);
}));

test('the matcher in the installer is the hook\'s own', () => {
  const ps1 = fs.readFileSync(path.join(__dirname, '..', '..', 'dev', 'shell', 'install.ps1'), 'utf8');
  const row = /Rel = 'hooks\\leads-lock\.js'[^@]*?Matcher = '([^']+)'/.exec(ps1);
  assert.strictEqual(row && row[1], L.MATCHER);
});
