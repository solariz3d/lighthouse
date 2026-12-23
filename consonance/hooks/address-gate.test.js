// address-gate.test.js - node --test consonance/hooks/address-gate.test.js
//
// The hook is run as it is installed: a child process with the call on stdin and a made-up home whose ~/.claude.json names an example account.
// The machine's own account file is never read here.
'use strict';
const { test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, 'address-gate.js'), INSTALLER = path.join(__dirname, '..', '..', 'dev', 'shell', 'install.ps1');
const NAME = 'someone.example', HOST = 'mail.example.com', ADDRESS = `${NAME}@${HOST}`;
const root = require('../tools/scratch.js').mkdtemp('address-gate-');
after(() => fs.rmSync(root, { recursive: true, force: true }));
let seq = 0;
/** A made-up home. account: the text of ~/.claude.json, or null for no file. */
const home = (account = JSON.stringify({ oauthAccount: { emailAddress: ADDRESS } })) => { const h = path.join(root, 'h' + (++seq)); fs.mkdirSync(h); if (account !== null) fs.writeFileSync(path.join(h, '.claude.json'), account); return h; };
const H = home();
function run(command, { h = H, tool = 'Bash', input, hook = HOOK, env = {} } = {}) {
  const e = { ...process.env, USERPROFILE: h, HOME: h, CONSONANCE_DATA: path.join(h, 'data'), CONSONANCE_DREAM: '', ...env };
  if (!('CLAUDE_CONFIG_DIR' in env)) delete e.CLAUDE_CONFIG_DIR;
  const r = spawnSync(process.execPath, [hook], { input: input !== undefined ? input : JSON.stringify({ tool_name: tool, tool_input: { command }, session_id: 'test' }), encoding: 'utf8', env: e });
  let out = null; try { out = JSON.parse(r.stdout).hookSpecificOutput; } catch (_) { /* nothing was said */ }
  let ledger = ''; try { ledger = fs.readFileSync(path.join(h, 'data', 'address-gate.jsonl'), 'utf8'); } catch (_) { /* no row */ }
  return { code: r.status, all: r.stdout + r.stderr, denied: !!out && out.permissionDecision === 'deny', reason: out && out.permissionDecisionReason, ledger };
}

const FORMS = {
  'as it is': `curl -A "tool (${ADDRESS})" https://example.org/`,
  'in capitals': `curl -A "${ADDRESS.toUpperCase()}" https://example.org/`,
  'glued to a flag': `curl -u${ADDRESS}:x https://example.org/`,
  'with the at sign percent-encoded': `curl "https://example.org/?mailto=${NAME}%40${HOST}"`,
  'percent-encoded twice': `curl "https://example.org/?mailto=${NAME}%2540${HOST}"`,
  'with an escaped at sign': `node -e "fetch('https://example.org', { headers: { from: '${NAME}\\x40${HOST}' } })"`,
  'split by quotes': `curl -A '${NAME}'"@${HOST}" https://example.org/`,
  'joined from two strings': `$a = '${NAME}' + '@${HOST}'; curl $a`,
  'over a line continuation': `curl -A ${NAME}\\\n@${HOST} https://example.org/`,
  'in a here-document': `cat > ua.txt <<'EOF'\n${ADDRESS}\nEOF`,
  'as an author': `git commit --author="A <${ADDRESS}>" -m x`,
};
for (const [how, command] of Object.entries(FORMS)) {
  test(`a command that holds the account's address ${how} is refused, and nothing said or recorded shows it`, () => {
    const h = home(), r = run(command, { h });
    assert.strictEqual(r.code, 0); assert.ok(r.denied, r.all); assert.match(r.reason, /address/);
    for (const text of [r.all, r.ledger]) for (const part of [NAME, HOST]) assert.ok(!text.toLowerCase().includes(part), text);
    assert.strictEqual(JSON.parse(r.ledger).decision, 'deny');
  });
}
test('PowerShell and Monitor commands are read too, and another tool is not', () => {
  assert.deepStrictEqual(['PowerShell', 'Monitor', 'Write'].map((tool) => run(`echo ${ADDRESS}`, { tool }).denied), [true, true, false]);
});
test('an ordinary command passes in silence and leaves no row: another address, a git remote, a scoped package, the co-author line', () => {
  const h = home();
  for (const c of ['git status', 'curl -A "x (other@example.com)" https://example.org/', 'git clone git@github.com:a/b.git', 'npm i @types/node@20.1.0', 'git commit -m "x\n\nCo-Authored-By: A <noreply@example.com>"', `echo ${NAME}`, `ping ${HOST}`, '']) {
    const r = run(c, { h }); assert.deepStrictEqual([r.code, r.all, r.ledger], [0, '', ''], c);
  }
});
test('the account file is looked for in CLAUDE_CONFIG_DIR as well', () => {
  const dir = home(), r = run(`echo ${ADDRESS}`, { h: home('{}'), env: { CLAUDE_CONFIG_DIR: dir } });
  assert.ok(r.denied, r.all);
});
test('with nobody signed in there is no address to hold, so a command with one passes', () => {
  for (const text of ['{}', '{"oauthAccount":null}', '{"oauthAccount":{}}']) assert.strictEqual(run(`echo ${ADDRESS}`, { h: home(text) }).all, '', text);
});
test('when the account cannot be read, a command with any address in it is refused and says why; one with none, or with a git or noreply one, still runs', () => {
  for (const text of [null, '', '{ "oauthAccount": {', '[]', 'null']) {
    const h = home(text), r = run('curl -A other@example.com https://example.org/', { h });
    assert.ok(r.denied, String(text)); assert.match(r.reason, /could not be read/); assert.ok(!r.all.includes('other@'), r.all); assert.strictEqual(JSON.parse(r.ledger).decision, 'deny-unknown');
    for (const c of ['git status', 'git clone git@github.com:a/b.git', 'git commit -m "Co-Authored-By: A <noreply@example.com>"', 'npm i left-pad@1.3.0']) assert.strictEqual(run(c, { h }).all, '', c);
  }
});
test('one account file read and the other there but not readable: any address is refused, since the second may name it', () => {
  const other = JSON.stringify({ oauthAccount: { emailAddress: 'else@mail.example.org' } });
  const folder = () => { const d = home(null); fs.mkdirSync(path.join(d, '.claude.json')); return d; };   // there, and no file can be read from it
  for (const [how, bad] of Object.entries({ 'a folder of that name': folder, 'half written': () => home('{ "oauthAccount": {'), empty: () => home(''), 'no object': () => home('[]') })) {
    for (const flip of [false, true]) {
      const good = home(other), b = bad(), r = run(`echo ${ADDRESS}`, flip ? { h: good, env: { CLAUDE_CONFIG_DIR: b } } : { h: b, env: { CLAUDE_CONFIG_DIR: good } });
      assert.ok(r.denied, `${how}, ${flip}`); assert.match(r.reason, /could not be read/); assert.ok(!r.all.includes(NAME), r.all);
      assert.ok(run('echo else@mail.example.org', flip ? { h: good, env: { CLAUDE_CONFIG_DIR: b } } : { h: b, env: { CLAUDE_CONFIG_DIR: good } }).denied);
      assert.strictEqual(run('git status', { h: b, env: { CLAUDE_CONFIG_DIR: good } }).all, '');
    }
  }
});
test('one account file read and the other not there: the one is the whole answer, and another address passes', () => {
  assert.strictEqual(run('echo other@example.com', { h: home(null), env: { CLAUDE_CONFIG_DIR: home() } }).all, '');
});
test('a call that is not JSON is read as text: refused with the address in it, passed without', () => {
  assert.ok(run(null, { input: `{"tool_name":"Bash", ${ADDRESS}` }).denied); assert.strictEqual(run(null, { input: '{ not json' }).all, '');
});
test('it still refuses with no here.js beside it: only its row is lost', () => {
  const alone = path.join(root, 'alone', 'address-gate.js'); fs.mkdirSync(path.dirname(alone)); fs.copyFileSync(HOOK, alone);
  const r = run(`echo ${ADDRESS}`, { h: home(), hook: alone }); assert.ok(r.denied, r.all); assert.strictEqual(r.ledger, '');
});
test('the installer copies it, registers it for the tools it reads, and brings here.js with it', () => {
  const L = require('../tools/landed-live.js'), man = L.parseManifest(fs.readFileSync(INSTALLER, 'utf8'));
  assert.ok(man.files.some((f) => f.To === 'hooks\\address-gate.js' && !f.Hold));
  assert.deepStrictEqual(man.register.filter((r) => /address-gate/.test(r.Rel)).map((r) => [r.Event, r.Matcher, !!r.Excluded]), [['PreToolUse', require('./address-gate.js').MATCHER, false]]);
  assert.ok(man.files.some((f) => f.To === 'hooks\\here.js' && String(f.By).split(',').includes('address-gate.js')));
});
