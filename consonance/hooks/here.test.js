// here.test.js - one file says where the data folder is, what the settings say and which machine this is (dev/shell/lib/here.js), and every hook uses it.
//   1  its answers, by the app's own rules, over each kind of settings file; where the hooks' own old copies differed, which ones and which answer stayed
//   2  the machine's name is the one state-sync.js and landed-live.js give
//   3  a hook in a new user's home really writes where the app reads
//   4  no hook works these out for itself; the ones that still do are listed, and another one turns the row red
//   5  a hook that cannot load the file lets the call through, and a gate that must refuse still refuses
// Every run has a made-up home. Run: node --test consonance/hooks/here.test.js
'use strict';
const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

const REPO = path.join(__dirname, '..', '..'), HERE = path.join(REPO, 'dev', 'shell', 'lib', 'here.js');
const L = require('../tools/landed-live.js');
const root = require('../tools/scratch.js').mkdtemp('here-');
after(() => fs.rmSync(root, { recursive: true, force: true }));
let seq = 0;
const home = (config) => { const h = path.join(root, 'h' + (++seq)); fs.mkdirSync(h); if (config != null) fs.writeFileSync(path.join(h, '.consonance.json'), typeof config === 'string' ? config : JSON.stringify(config)); return h; };
const envFor = (h, more = {}) => { const e = { ...process.env, USERPROFILE: h, HOME: h }; for (const k of Object.keys(e)) if (/^(CONSONANCE_|FERRY_|VANTAGE_|RETURN_|SOURCED_|CARRIER_)/i.test(k)) delete e[k]; return { ...e, ...more }; };
/** What the file answers in this home: one fresh process, as a hook has. */
const ask = (h, expr, more) => { const r = spawnSync(process.execPath, ['-e', `const here = require(${JSON.stringify(HERE)}); process.stdout.write(JSON.stringify(${expr}) || 'undefined');`], { env: envFor(h, more), encoding: 'utf8' }); assert.strictEqual(r.status, 0, r.stderr); return JSON.parse(r.stdout); };

// ── 1. the answers ──
// `differed`: the copies that answered otherwise before there was one file, each run from its own old text over these same settings (33 copies).
const D = path.join(root, 'named', 'data'), OV = path.join(root, 'override'), INST = path.join(root, 'named', 'inst');
const NONE = 'dispatch-gate, live-mirror-stop, reply-slot, tier-gate, transcript-watch: no folder. Kept: the default, where the app itself writes';
const CASES = [
  ['a settings file that names the folder', { data_dir: D }, {}, D],
  ['the same file with a byte-order mark', '\uFEFF' + JSON.stringify({ data_dir: D }), {}, D],
  ['no settings file', null, {}, '~', NONE],
  ['an empty data_dir, as the app saves when the default is kept', { data_dir: '' }, {}, '~', NONE],
  ['a file that is not JSON', '{ not json', {}, '~', NONE],
  ['a top level that is no object', '["data_dir"]', {}, '~', NONE],
  ['spaces around the folder', { data_dir: `  ${D} ` }, {}, D, 'board-digest, dream-watch: kept the spaces. Kept: trimmed, as the app does'],
  ['a bare number', { data_dir: 7 }, {}, '7', 'the nine with the pasted block: the default. Kept: its text, as the app reads it'],
  ['a list', { data_dir: ['a'] }, {}, '~', 'the 22 with their own dataDir(): its text. Kept: the default, as the app reads it'],
  ['CONSONANCE_DATA over the file', { data_dir: D }, { CONSONANCE_DATA: ` ${OV} ` }, OV, 'the pasted block: untrimmed. Kept: trimmed'],
  ['a blank CONSONANCE_DATA', { data_dir: D }, { CONSONANCE_DATA: '  ' }, D, 'the pasted block: a folder named with spaces. Kept: as if it were not set'],
];
for (const [name, config, env, want, differed] of CASES) {
  test(`the data folder with ${name}${differed ? ` (${differed})` : ''}`, () => {
    const h = home(config);
    assert.strictEqual(ask(h, 'here.dataDir()', env), want === '~' ? path.join(h, '.consonance') : want);
  });
}
test('the instances folder and one setting as text follow the same rule', () => {
  const h = home({ instances_dir: ` ${INST} `, flag: true, list: [1] }), none = home(null);
  assert.deepStrictEqual(ask(h, "[here.instancesDir(), here.text('flag'), here.text('list'), here.text('absent')]"), [INST, 'true', '', '']);
  assert.strictEqual(ask(none, 'here.instancesDir()'), path.join(none, 'claude-instances'));
});
test('the settings are the whole file, and {} when there is none to read', () => {
  assert.deepStrictEqual(ask(home('\uFEFF{"chime":false}'), 'here.settings()'), { chime: false });
  for (const bad of [null, '', '{', '[]', 'null', '3']) assert.deepStrictEqual(ask(home(bad), 'here.settings()'), {}, String(bad));
});
test('the room is two folders above room_path, and null when it is not on this disk', () => {
  const h = home(null), repo = path.join(h, 'repo'); fs.mkdirSync(repo);
  fs.writeFileSync(path.join(h, '.consonance.json'), JSON.stringify({ room_path: path.join(repo, 'exo_memory', 'BOOT.md') }));
  assert.strictEqual(ask(h, 'here.room()'), repo);
  assert.strictEqual(ask(home({ room_path: path.join(h, 'gone', 'exo_memory', 'BOOT.md') }), 'here.room()'), null);
  assert.strictEqual(ask(home({}), 'here.room()'), null);
});

// ── 2. the machine ──
test('the machine is named as state-sync.js and landed-live.js name it', () => {
  const sync = fs.readFileSync(path.join(REPO, 'consonance', 'tools', 'state-sync.js'), 'utf8').replace(/\r\n/g, '\n').match(/^function machineTag\(\) \{[^]*?^\}\n/m)[0];
  const others = `[(() => { const fs = require('fs'), os = require('os'), path = require('path'); ${sync} return machineTag(); })(), require(${JSON.stringify(path.join(REPO, 'consonance', 'tools', 'landed-live.js'))}).machineTag()]`;
  for (const [config, env] of [[{ machine_tag: 'D' }, {}], ['\uFEFF{"machine_tag":"D"}', {}], [{ machine_tag: 'D' }, { CONSONANCE_MACHINE: ' L ' }], [{}, {}], [null, {}], ['{', {}]]) {
    const h = home(config), mine = ask(h, 'here.machine()', env);
    assert.ok(mine); assert.deepStrictEqual(ask(h, others, env), [mine, mine], JSON.stringify([config, env]));
  }
});
test('a caller can tell a machine somebody named from one nobody did', () => {
  assert.deepStrictEqual([ask(home({ machine_tag: 'D' }), 'here.machineTag()'), ask(home({}), 'here.machineTag()')], ['D', null]);
});

// ── 3. a real hook in a new user's home ──
const TURN = [{ type: 'user', message: { role: 'user', content: 'how big?' }, timestamp: '2026-10-08T11:00:00.000Z' },
  { type: 'assistant', timestamp: '2026-10-08T11:00:01.000Z', message: { role: 'assistant', content: [{ type: 'text', text: 'The file has 340 lines.' }] } }].map((r) => JSON.stringify(r)).join('\n') + '\n';
test('in a home with no settings file, a hook\'s ledger lands in the folder the app uses there', () => {
  const h = home(null), t = path.join(h, 't.jsonl'); fs.writeFileSync(t, TURN);
  const r = spawnSync(process.execPath, [path.join(__dirname, 'sourced-stop.js')], { input: JSON.stringify({ session_id: 'here-test', transcript_path: t }), encoding: 'utf8', env: envFor(h) });
  assert.strictEqual(r.status, 0, r.stderr);
  assert.strictEqual(fs.readFileSync(path.join(h, '.consonance', 'sourced_ledger.jsonl'), 'utf8').trim().split('\n').length, 1);
});
test('in a home with no settings file, the reply slot blocks an unbacked reply: with no folder it had no ledger, and it only blocks what it has logged', () => {
  const h = home(null), t = path.join(h, 't.jsonl'); fs.mkdirSync(path.join(h, '.consonance')); fs.writeFileSync(t, TURN);
  const pane = require('./reply-slot.js').SEAT_IDS.LIBRARIAN;
  const r = spawnSync(process.execPath, [path.join(__dirname, 'reply-slot.js')], { input: JSON.stringify({ session_id: pane, transcript_path: t, hook_event_name: 'Stop', last_assistant_message: 'The file has 340 lines, 47/47 pass.' }), encoding: 'utf8', env: envFor(h, { CONSONANCE_PANE: pane }) });
  assert.strictEqual(r.status, 0, r.stderr); assert.strictEqual(JSON.parse(r.stdout || '{}').decision, 'block', r.stdout);
});

// ── 4. no new copies ──
// A copy is code, not a comment or a message, that names the settings file or the default folder as a file name of its own.
const code = (t) => t.replace(/\r\n/g, '\n').replace(/\/\*[^]*?\*\//g, (m) => (m.includes('\n') ? '' : m)).split('\n').filter((l) => !/^\s*(\/\/|\*)/.test(l)).join('\n');
const ownCopy = (t) => /(?:['"`]|[^~\s][\\/])\.consonance(?:\.json)?['"`]/.test(code(t));
const STILL_OWN = {
  'consonance/hooks/tier-gate.js': 'to move', 'consonance/hooks/dispatch-gate.js': 'to move', 'consonance/hooks/delete-gate.js': 'to move', 'consonance/hooks/push-gate.js': 'to move',
  'consonance/hooks/jev-flags.js': 'retired: nothing installs it',
  'dev/shell/lib/ambient.js': 'a library with no dependencies, to be used on its own (dev/shell/README.md)',
  'dev/shell/lib/here.js': 'the one file',
};
const sources = () => ['consonance/hooks', 'dev/shell/hooks', 'dev/shell/lib'].flatMap((d) => fs.readdirSync(path.join(REPO, d)).filter((f) => f.endsWith('.js') && !f.endsWith('.test.js')).map((f) => `${d}/${f}`));
const read = (f) => fs.readFileSync(path.join(REPO, f), 'utf8');
test('no hook but the listed ones works out the data folder or the settings for itself', () => {
  assert.deepStrictEqual(sources().filter((f) => ownCopy(read(f)) && !STILL_OWN[f]), [], 'use here.js (its header says how) in place of a copy');
});
test('each shape the old copies had is seen as a copy, and a message or a comment that names the file is not', () => {
  for (const own of ["JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8'))", 'const f = path.join(home, ".consonance.json");', "consonanceDir('data_dir', '.consonance')", 'const f = `${home}/.consonance.json`;', "const NAME = '.consonance.json';"]) assert.ok(ownCopy(own), own);
  for (const not of ["throw new Error('no room: set room_path in ~/.consonance.json');", "// reads '.consonance.json'", 'const tier = "~/.consonance.json";', "/*\n * '.consonance.json'\n */"]) assert.ok(!ownCopy(not), not);
});
test('no hook names one machine\'s own folder in its code', () => {
  const named = sources().filter((f) => /['"`]C:(\\\\|\/)Consonance|path\.join\('C:'/.test(code(read(f))) && !STILL_OWN[f]);
  assert.deepStrictEqual(named, []);
});

// ── 5. the file is missing ──
const MAN = L.readManifest(REPO), leaf = (p) => String(p).split('\\').pop();
const users = MAN.files.filter((f) => !f.Lib && /\.js$/.test(f.To) && L.requiresOf(read(f.From.replace(/\\/g, '/')), f.To).some((r) => leaf(r) === 'here.js'));
/** The hooks laid out as the installer puts them, in one home; `without`: here.js left out of all three folders. */
function installed(without) {
  const h = home({ data_dir: path.join(root, 'data' + (++seq)) }), shell = path.join(h, '.claude', 'shell');
  for (const f of MAN.files) if (!(without && leaf(f.To) === 'here.js')) { const to = path.join(shell, f.To); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(REPO, f.From), to); }
  fs.writeFileSync(path.join(h, 't.jsonl'), TURN);
  return { h, shell };
}
const run = (at, f, payload, more) => new Promise((done) => {
  const p = spawn(process.execPath, [path.join(at.shell, f)], { env: envFor(at.h, { CONSONANCE_PANE: 'aaaaaaaa-0000-4000-8000-000000000001', CONSONANCE_SHELL_DIR: at.shell, ...more }), cwd: at.h, windowsHide: true }); let out = '', err = '';
  p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { err += d; }); p.on('close', (status) => done({ status, out, err }));
  p.stdin.on('error', () => {}); p.stdin.end(JSON.stringify(payload));
});
const PAYLOAD = (at, event, tool) => ({ session_id: 'aaaaaaaa-0000-4000-8000-000000000001', hook_event_name: event, cwd: at.h, transcript_path: path.join(at.h, 't.jsonl'), source: 'compact', prompt: 'hello', last_assistant_message: 'It has 340 lines.',
  ...(tool ? { tool_name: tool, tool_input: { command: 'cat x.txt', file_path: path.join(at.h, 't.jsonl'), text: 'done' }, tool_response: { stdout: 'x\n'.repeat(400), stderr: '' } } : {}) });
const refuses = (r) => r.status === 2 || /"(?:permissionDecision":\s*"deny|decision":\s*"block)"/.test(r.out);
test('with the file missing, every hook that uses it lets an ordinary call through', async () => {
  assert.ok(users.length > 20, `the hooks that use it: ${users.length}`);
  const at = installed(true);
  const said = await Promise.all(users.map(async (f) => {
    const reg = MAN.register.find((r) => leaf(r.Rel) === leaf(f.To)) || { Event: 'Stop' }, tool = reg.Matcher && (String(reg.Matcher).replace(/[\^$()]/g, '').split('|').find((t) => /Bash|Read|call_librarian|call_chair/.test(t)) || 'Bash');
    return [leaf(f.To), refuses(await run(at, f.To, PAYLOAD(at, reg.Event, tool)))];
  }));
  assert.deepStrictEqual(said.filter(([, no]) => no).map(([f]) => f), []);
});
test('with the file missing, the two gates that must refuse on an error still refuse, and say the same as with it', async () => {
  const graph = path.join(root, 'exo_memory', 'loop', 'graph_L370.json');
  const calls = [['hooks\\send-gate.js', { tool_name: 'SendMessage', tool_input: { to: 'somebody-else', message: 'hello' } }], ['hooks\\graph-write-gate.js', { tool_name: 'Write', tool_input: { file_path: graph, content: '{}' } }]];
  const whole = installed(false), without = installed(true);
  // a registry the gate cannot read is its own error today, so that is what a missing file is held to
  const data = JSON.parse(fs.readFileSync(path.join(whole.h, '.consonance.json'), 'utf8')).data_dir; fs.mkdirSync(path.join(data, 'graph-registry.jsonl'), { recursive: true });
  for (const [f, call] of calls) for (const at of [whole, without]) {
    const r = await run(at, f, { ...PAYLOAD(at, 'PreToolUse'), ...call });
    assert.ok(refuses(r), `${f} ${at === without ? 'without' : 'with'} here.js: exit ${r.status} ${r.out} ${r.err.slice(0, 300)}`);
  }
});
