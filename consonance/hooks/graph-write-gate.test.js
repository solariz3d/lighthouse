'use strict';
// graph-write-gate.test.js - L370 piece 1 (pane E): the second belt. Run: node --test consonance/hooks/graph-write-gate.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const G = require('./graph-write-gate.js');

const REG = { rows: [{ lap: 'L370', path: 'exo_memory/loop/graph_l370.json', digest: 'abc' }], bad: 0 };
const NONE = { rows: [], bad: 0 };
const PANE = { CONSONANCE_PANE: 'pane-e' };
const CHAIR = { CONSONANCE_PANE: G.MAIN_SID };
const call = (tool_name, tool_input, session_id = 'sess-e') => ({ tool_name, tool_input, session_id });
const write = (p) => call('Write', { file_path: p, content: '{}' });
const bash = (command, tool = 'Bash') => call(tool, { command });

test('a pane writing a registered graph is denied, and the reason names the lap and a way to the chair that is open to it', () => {
  const d = G.decide(write('C:/Users/x/Desktop/lighthouse/exo_memory/loop/graph_L370.json'), REG, PANE);
  assert.strictEqual(d.decision, 'deny');
  assert.strictEqual(d.lap, 'L370');
  const r = G.reasonOf(d);
  assert.match(r, /lap L370 is registered/);
  assert.match(r, /raise_pull/);
  assert.doesNotMatch(r, /call_chair/, 'a pane that calls the chair is refused, so it is not told to');
});

test('every file tool, either slash, any case and any worktree is the same registered file', () => {
  for (const c of [
    call('Edit', { file_path: 'C:\\consonance-scratch\\e-l370\\exo_memory\\loop\\GRAPH_L370.json', old_string: 'a', new_string: 'b' }),
    call('MultiEdit', { file_path: 'exo_memory/loop/graph_L370.json', edits: [] }),
    call('NotebookEdit', { notebook_path: '/c/w/exo_memory/loop/graph_L370.json' }),
  ]) assert.strictEqual(G.decide(c, REG, PANE).decision, 'deny', c.tool_name);
});

test('an unregistered graph and every other file are not refused', () => {
  assert.strictEqual(G.decide(write('exo_memory/loop/graph_L371.json'), REG, PANE).decision, 'allow');
  assert.strictEqual(G.decide(write('exo_memory/loop/graph_L370.json'), NONE, PANE).decision, 'allow');
  assert.strictEqual(G.decide(write('exo_memory/loop/plan_graph_L370.json.md'), REG, PANE).decision, 'pass');
  assert.strictEqual(G.decide(write('exo_memory/handback/graph_L370.json'), REG, PANE).decision, 'pass');
  assert.strictEqual(G.decide(call('Read', { file_path: 'exo_memory/loop/graph_L370.json' }), REG, PANE).decision, 'pass');
});

test('the chair is allowed only when its session id and its seat env are both the chair', () => {
  const p = write('exo_memory/loop/graph_L370.json');
  assert.strictEqual(G.decide({ ...p, session_id: G.MAIN_SID }, REG, CHAIR).decision, 'allow');
  assert.strictEqual(G.decide({ ...p, session_id: G.MAIN_SID }, REG, PANE).decision, 'deny', 'the session id alone');
  assert.strictEqual(G.decide(p, REG, CHAIR).decision, 'deny', 'the env alone');
});

test('MAIN_SID is the app\'s own fixed id for the chair', () => {
  const src = require('../tools/app-src.js').readAppSrc();
  assert.ok(src.includes(`const MAIN_SID: &str = "${G.MAIN_SID}";`), 'main.rs MAIN_SID moved or changed');
});

test('a shell write naming a registered graph is denied, in Bash and PowerShell', () => {
  for (const [cmd, tool] of [
    ['echo {} > exo_memory/loop/graph_L370.json', 'Bash'],
    ['sed -i s/n2/n1/ exo_memory/loop/graph_L370.json', 'Bash'],
    ['cp /tmp/g.json exo_memory/loop/graph_L370.json', 'Bash'],
    ['git checkout HEAD~1 -- exo_memory/loop/graph_L370.json', 'Bash'],
    ["node -e \"require('fs').writeFileSync('exo_memory/loop/graph_L370.json','{}')\"", 'Bash'],
    ['Set-Content exo_memory\\loop\\graph_L370.json "{}"', 'PowerShell'],
    ['rm exo_memory/loop/graph_*.json', 'Bash'],
  ]) assert.strictEqual(G.decide(bash(cmd, tool), REG, PANE).decision, 'deny', cmd);
});

test('a shell read of a registered graph, and a command naming no registered graph, are not refused', () => {
  assert.strictEqual(G.decide(bash('cat exo_memory/loop/graph_L370.json'), REG, PANE).decision, 'allow');
  assert.strictEqual(G.decide(bash('git show HEAD:exo_memory/loop/graph_L370.json | grep end'), REG, PANE).decision, 'allow');
  assert.strictEqual(G.decide(bash('echo x > exo_memory/loop/graph_L371.json'), REG, PANE).decision, 'pass');
  assert.strictEqual(G.decide(bash('echo x > notes.txt'), REG, PANE).decision, 'pass');
  assert.strictEqual(G.decide(bash('rm exo_memory/loop/graph_*.json'), NONE, PANE).decision, 'pass', 'a glob with nothing registered');
});

// D729 item 8: the shell half matched the path, not the write. The pane refusals in the ledger to 12-16 18:00 that could be read whole
// were reads: `2>/dev/null` beside a cat, `git merge-base` read as `git merge`, an interpreter reading the JSON. The reads below are from it.
test('a read of a registered graph is not refused for a redirect that writes no file', () => {
  for (const [cmd, tool] of [
    ['cat exo_memory/loop/graph_L370.json 2>/dev/null', 'Bash'],
    ['cat exo_memory/loop/graph_L370.json > /dev/null 2>&1 && echo inbase', 'Bash'],
    ['ls ../dev 2>/dev/null | grep -i scratch; cat exo_memory/loop/graph_L370.json | head -80', 'Bash'],
    ['cat exo_memory/loop/graph_L370.json &>/dev/null || echo missing', 'Bash'],
    ['Get-Content exo_memory\\loop\\graph_L370.json 2>$null', 'PowerShell'],
    ['Get-Content exo_memory\\loop\\graph_L370.json *> $null; Write-Output done', 'PowerShell'],
    ['type exo_memory\\loop\\graph_L370.json 2>NUL', 'PowerShell'],
  ]) assert.strictEqual(G.decide(bash(cmd, tool), REG, PANE).decision, 'allow', cmd);
});

test('a read of a registered graph is not refused for git merge-base or for a write in a clause that cannot reach the graph', () => {
  for (const cmd of [
    'cat exo_memory/loop/graph_L370.json; git merge-base --is-ancestor b65341114 HEAD && echo yes',
    'cat exo_memory/loop/graph_L370.json; cp notes.md C:/tmp/notes.md',
    'cat exo_memory/loop/graph_L370.json && echo done > C:/tmp/out.txt',
    'grep -n "nodes;edges" exo_memory/loop/graph_L370.json; sed -i s/a/b/ notes.md',
    'cat exo_memory/loop/graph_L370.json || echo missing > C:/tmp/log.txt',
    'cat exo_memory/loop/graph_L370.json\ncp notes.md C:/tmp/notes.md',
  ]) assert.strictEqual(G.decide(bash(cmd), REG, PANE).decision, 'allow', cmd);
  // PowerShell's escape is the backtick: a backslash before a closing quote closes it, so the copy is its own clause
  const ps = 'Copy-Item notes.md "C:\\tmp\\"; Get-Content exo_memory\\loop\\graph_L370.json';
  assert.strictEqual(G.decide(bash(ps, 'PowerShell'), REG, PANE).decision, 'allow', ps);
});

test('a write to a registered graph is still refused beside a harmless redirect, in another clause, or by a path it never spells', () => {
  for (const [cmd, tool] of [
    ['cat exo_memory/loop/graph_L370.json 2>/dev/null; echo {} > exo_memory/loop/graph_L370.json', 'Bash'],
    ['echo {} 2>/dev/null >exo_memory/loop/graph_L370.json', 'Bash'],
    ['echo {} >/dev/null.d/../../exo_memory/loop/graph_L370.json', 'Bash'],
    ['f=exo_memory/loop/graph_L370.json; echo {} > $f', 'Bash'],
    ['f=exo_memory/loop/graph_L370.json && sed -i s/a/b/ "$f"', 'Bash'],
    ['cat exo_memory/loop/graph_L370.json; rm exo_memory/loop/*.json', 'Bash'],
    ['cat exo_memory/loop/graph_L370.json; git checkout -- exo_memory/loop', 'Bash'],
    ['cat exo_memory/loop/graph_L370.json; git -C C:/w checkout HEAD~1 -- exo_memory/loop/graph_L370.json', 'Bash'],
    ['cat exo_memory/loop/graph_L370.json; git merge-file exo_memory/loop/graph_L370.json a b', 'Bash'],
    ['cat exo_memory/loop/graph_L370.json; rm -rf exo_memory/loop', 'Bash'],
    ['cat exo_memory/loop/graph_L370.json; cp --recursive C:/old/exo_memory .', 'Bash'],
    ['cat exo_memory/loop/graph_L370.json; rm `cat list.txt`', 'Bash'],
    ['cat exo_memory/loop/graph_L370.json; cat list.txt | xargs rm', 'Bash'],
    ['cat exo_memory/loop/graph_L370.json; find exo_memory -name x -exec rm {} +', 'Bash'],
    ['rm exo_memory/loop/graph_[L]370.json', 'Bash'],
    ['type exo_memory\\loop\\graph_L370.json; copy C:\\tmp\\g.json %G%', 'PowerShell'],
    ['cat exo_memory/loop/graph_L370.json; mv exo_memory/loop C:/tmp/old', 'Bash'],
    ['sed -i "s/n1;n2/n2/" exo_memory/loop/graph_L370.json', 'Bash'],
    ['cp /tmp/g.json \\\n  exo_memory/loop/graph_L370.json', 'Bash'],
    ['cat exo_memory/loop/graph_L370.json | tee exo_memory/loop/graph_L370.json', 'Bash'],
    ['ls exo_memory/loop/graph_L370.json | xargs rm', 'Bash'],
    ["echo '{}' > $(echo exo_memory/loop/graph_L370.json)", 'Bash'],
    ['bash <<\'EOF\'\ncd exo_memory/loop; rm graph_L370.json\nEOF', 'Bash'],
    ['Get-Content exo_memory\\loop\\graph_L370.json; Remove-Item exo_memory\\loop -Recurse', 'PowerShell'],
    ['Get-ChildItem exo_memory\\loop\\graph_L370.json | Remove-Item', 'PowerShell'],
    ['$p = \'exo_memory\\loop\\graph_L370.json\'; Set-Content $p \'{}\'', 'PowerShell'],
    ['Get-Content exo_memory\\loop\\graph_L370.json; del exo_memory\\loop', 'PowerShell'],
  ]) assert.strictEqual(G.decide(bash(cmd, tool), REG, PANE).decision, 'deny', JSON.stringify(cmd));
});

// The ceremony cut, item 6: 44 refusals in the ledger to 12-20, 0 of them writes. Every command below is the shape of a refused one,
// with its paths made relative: an interpreter reading the JSON, a read sent to another file, a grep pattern that looks like a glob.
test('an interpreter that reads a registered graph is not refused', () => {
  for (const cmd of [
    'node -e "const g=JSON.parse(require(\'fs\').readFileSync(\'exo_memory/loop/graph_L370.json\',\'utf8\'));console.log(g.nodes.length)"',
    'node -e \'const g=require("./exo_memory/loop/graph_L370.json");console.log(JSON.stringify(g,null,1).slice(0,2500))\'; ls exo_memory/loop',
    'cat exo_memory/loop/graph_L370.json | node -e "const g=JSON.parse(require(\'fs\').readFileSync(0,\'utf8\'));console.log(g.nodes.length)"',
    'python -c "import json;g=json.load(open(\'exo_memory/loop/graph_L370.json\'));print([n for n in g[\'nodes\'] if n[\'id\']==\'board\'])"',
    'cd exo_memory/loop && for g in graph_L37*.json; do node -e \'const g=JSON.parse(require("fs").readFileSync(process.argv[1]));console.log(g.lap)\' $g; done',
    'git worktree add ../c-wt -b d749-baton 9dd9584d5 2>&1 | tail -3; cat exo_memory/loop/graph_L370.json | node -e "console.log(1)"',
    'cat exo_memory/loop/graph_L370.json\nnode fix.js',
    'cat exo_memory/loop/graph_L370.json | head -80; echo; node -e \'const c=require(require("os").homedir()+"/.consonance.json");console.log(c.scratch_dir)\'',
    'node -e "const g=require(\'./exo_memory/loop/graph_L370.json\');require(\'fs\').writeFileSync(\'/tmp/out.json\',JSON.stringify(g))"',
  ]) assert.strictEqual(G.decide(bash(cmd), REG, PANE).decision, 'allow', cmd);
});

test('a registered graph read into another file, or beside a write whose file is named, is not refused', () => {
  for (const cmd of [
    'git show HEAD:exo_memory/loop/graph_L370.json > /tmp/graph-copy.json 2>&1; node -e "console.log(1)"',
    'cat exo_memory/loop/graph_L370.json > copy.json',
    'f=exo_memory/loop/LAP.md && cp $f "$TMP/lap-copy.md"; cat exo_memory/loop/graph_L370.json',
    'ev=wt/exo_memory/handback/x_evidence && mkdir -p $ev && cat exo_memory/loop/graph_L370.json > $ev/graph.json',
    'cat exo_memory/loop/graph_L370.json 2>/de',
  ]) assert.strictEqual(G.decide(bash(cmd), REG, PANE).decision, 'allow', cmd);
});

test('a glob-like token that cannot match a registered graph names none', () => {
  for (const cmd of [
    'git grep -n "graph_gates.rs:2[0-4]" -- exo_memory > /tmp/hits.txt',
    'wc -c exo_memory/loop/graph_D718/*.md; cat exo_memory/loop/graph_D718/h5.md > /tmp/h5.md',
  ]) assert.strictEqual(G.decide(bash(cmd), REG, PANE).decision, 'pass', cmd);
});

test('a here-document fed to a file is data, so the graph it mentions is not written', () => {
  const cmd = 'cat > notes.md <<\'EOF\'\nthe graph is `exo_memory/loop/graph_L370.json`; $x -> y > z\nrm it? no\nEOF\nnode notes-check.js';
  assert.strictEqual(G.decide(bash(cmd), REG, PANE).decision, 'allow');
});

test('an interpreter is refused when a write call it makes names a registered graph, or writes a path it is handed one', () => {
  for (const cmd of [
    'node -e "const p=\'exo_memory/loop/graph_L370.json\';require(\'fs\').writeFileSync(p,\'{}\')"',
    'python -c "import json;json.dump({},open(\'exo_memory/loop/graph_L370.json\',\'w\'))"',
    'node - <<\'EOF\'\nconst fs = require(\'fs\');\nfs.writeFileSync(\'exo_memory/loop/graph_L370.json\', \'{}\');\nEOF',
    'perl -pi -e s/n1/n2/ exo_memory/loop/graph_L370.json',
    'cp /tmp/graph_L370.json exo_memory/loop/',
    'node -e "require(\'fs\').writeFileSync(process.argv[1],\'{}\')" exo_memory/loop/graph_L370.json',
    'cat exo_memory/loop/graph_L370.json | python -c "import sys;open(sys.argv[1],\'w\').write(sys.stdin.read())" exo_memory/loop/graph_L370.json',
  ]) assert.strictEqual(G.decide(bash(cmd), REG, PANE).decision, 'deny', cmd);
});

test('a write through a variable the command sets to another file is not refused', () => {
  for (const [cmd, tool] of [
    ['f=notes.md; echo x > $f; cat exo_memory/loop/graph_L370.json', 'Bash'],
    ['$p = \'notes.md\'; Set-Content $p \'x\'; Get-Content exo_memory\\loop\\graph_L370.json', 'PowerShell'],
    ['for f in a.md b.md; do cp $f exo_memory/loop/; done; cat exo_memory/loop/graph_L370.json', 'Bash'],
  ]) assert.strictEqual(G.decide(bash(cmd, tool), REG, PANE).decision, 'allow', cmd);
});

test('a write reached through bash -c, a loop variable or the whole tree from . is refused', () => {
  for (const cmd of [
    'bash -c "rm exo_memory/loop/graph_L370.json"',
    'for f in exo_memory/loop/graph_*.json; do rm $f; done',
    'cat exo_memory/loop/graph_L370.json; git checkout -- .',
  ]) assert.strictEqual(G.decide(bash(cmd), REG, PANE).decision, 'deny', cmd);
});

test('a registry that cannot be read refuses a graph-file call and passes every other call', () => {
  const broken = new Error('EACCES');
  assert.strictEqual(G.decide(write('exo_memory/loop/graph_L370.json'), broken, PANE).decision, 'deny');
  assert.strictEqual(G.decide(bash('echo x > exo_memory/loop/graph_L370.json'), broken, PANE).decision, 'deny');
  assert.strictEqual(G.decide(write('notes.md'), broken, PANE).decision, 'pass');
  const torn = { rows: [], bad: 1 };
  assert.strictEqual(G.decide(write('exo_memory/loop/graph_L371.json'), torn, PANE).decision, 'deny', 'an unreadable row');
  assert.strictEqual(G.decide(bash('echo x > exo_memory/loop/graph_L371.json'), torn, PANE).decision, 'deny', 'an unreadable row, shell');
});

test('malformed input passes: the hook refuses only what it can show names a graph', () => {
  for (const p of [null, 'x', {}, { tool_name: 5 }, call('Write', null), call('Bash', { command: 7 })]) assert.strictEqual(G.decide(p, REG, PANE).decision, 'pass');
});

test('the registry reader: a missing file is nothing registered, a torn row is counted, paths are folded', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gwg-'));
  try {
    assert.deepStrictEqual(G.readRegistry(dir), { rows: [], bad: 0 });
    fs.writeFileSync(path.join(dir, G.REGISTRY), '{"lap":"L370","path":"exo_memory\\\\loop\\\\Graph_L370.json","digest":"b"}\n{"lap":\n\n');
    const r = G.readRegistry(dir);
    assert.deepStrictEqual(r.rows, [{ lap: 'L370', path: 'exo_memory/loop/graph_l370.json', digest: 'b' }]);
    assert.strictEqual(r.bad, 1);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('end to end: the hook process denies a registered graph write on stdout and says nothing for other calls', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gwg-'));
  try {
    fs.writeFileSync(path.join(dir, G.REGISTRY), JSON.stringify({ lap: 'L370', path: 'exo_memory/loop/graph_L370.json', digest: 'b', at: 1 }) + '\n');
    const run = (p) => spawnSync(process.execPath, [path.join(__dirname, 'graph-write-gate.js')], { input: JSON.stringify(p), encoding: 'utf8', env: { ...process.env, CONSONANCE_DATA: dir, CONSONANCE_PANE: 'pane-e', CONSONANCE_DREAM: '' } });
    const denied = run(write('exo_memory/loop/graph_L370.json'));
    assert.strictEqual(denied.status, 0);
    assert.strictEqual(JSON.parse(denied.stdout).hookSpecificOutput.permissionDecision, 'deny');
    const other = run(write('notes.md'));
    assert.strictEqual(other.status, 0);
    assert.strictEqual(other.stdout, '');
    const ledger = fs.readFileSync(path.join(dir, G.LEDGER), 'utf8').trim().split('\n');
    assert.strictEqual(ledger.length, 1, 'one row, for the graph-file call only');
    assert.strictEqual(JSON.parse(ledger[0]).decision, 'deny');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('a registry that exists but cannot be read is an error, never nothing registered', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gwg-'));
  try {
    fs.mkdirSync(path.join(dir, G.REGISTRY));
    assert.throws(() => G.readRegistry(dir));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('a new graph that lists the tests gate is refused, and one without it is not', () => {
  const draft = (gates) => call('Write', { file_path: 'exo_memory/loop/graph_L900.json', content: JSON.stringify({ lap: 'L900', land_gates: gates }) });
  const d = G.decide(draft(['lap', 'tests']), NONE, CHAIR);
  assert.strictEqual(d.decision, 'deny');
  assert.match(G.reasonOf(d), /run again at the landing/);
  assert.strictEqual(G.decide(draft(['lap', 'verdict']), NONE, CHAIR).decision, 'allow');
});

// ── the panes that rest ──
const room = (graph, packets) => { const at = fs.mkdtempSync(path.join(os.tmpdir(), 'gwg-')), loop = path.join(at, 'exo_memory', 'loop'); fs.mkdirSync(loop, { recursive: true }); fs.writeFileSync(path.join(loop, 'graph_L9.json'), typeof graph === 'string' ? graph : JSON.stringify(graph)); for (const [f, t] of Object.entries(packets)) fs.writeFileSync(path.join(loop, f), t); return at; };
const nodes = (...l) => ({ lap: 'L9', nodes: l.map(([id, pane]) => ({ id, pane, packet: `exo_memory/loop/packet_${id}.md` })), edges: [] });
const register = call('mcp__consonance__register_graph', { token: 't', path: 'exo_memory/loop/graph_L9.json' });
test('a graph that gives a resting pane a piece is refused at registration, naming the pane, unless its packet carries his dated word', () => {
  const g = nodes(['one', 'A'], ['two', 'O']), ask = (packets, reserve = ['O', 'P']) => G.decide(register, NONE, CHAIR, { room: room(g, packets), reserve });
  const no = ask({ 'packet_two.md': '# two\nhis word: yes\n' }); assert.strictEqual(no.decision, 'deny'); assert.match(G.reasonOf(no), /pane O/); assert.match(G.reasonOf(no), /RESERVE:/);
  assert.strictEqual(ask({}).decision, 'deny', 'a packet that is not there');
  assert.strictEqual(ask({ 'packet_two.md': 'RESERVE: 2026-12-28 <his words>\n' }).decision, 'deny', 'the form with nothing in it');
  assert.strictEqual(ask({ 'packet_two.md': '# two\nRESERVE: 2026-12-28 "take Oscar for this one"\n' }).decision, 'pass');
  assert.strictEqual(ask({}, []).decision, 'pass', 'a machine where no pane rests');
});
test('a graph of working panes registers, and one that cannot be read is left to the app, which refuses it', () => {
  assert.strictEqual(G.decide(register, NONE, CHAIR, { room: room(nodes(['one', 'A']), {}), reserve: ['O'] }).decision, 'pass');
  assert.strictEqual(G.decide(register, NONE, CHAIR, { room: room('{', {}), reserve: ['O'] }).decision, 'pass');
});
test('the hook is called for a registration too', () => assert.match('mcp__consonance__register_graph', new RegExp(G.MATCHER)));
