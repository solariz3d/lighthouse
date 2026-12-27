'use strict';
// A visit of several folders whose process is ended while the second one is open.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { sleep } = require('./game.js');
const { world, listOf, allBack, ours } = require('./rehearsal.js');
test('stopped by hand in its second part: the guard closes the game and puts all back, and the sheet keeps the first', async () => {
  const m = world(), inputs = { ...m.inputs, ...listOf(m, [{ name: 'a', track: 't180b_a' }, { name: 'b', track: 't180b_b' }]) }; fs.mkdirSync(m.out);
  const p = spawn(process.execPath, ['-e', `require(${JSON.stringify(path.join(__dirname, 'run.js'))}).run({inputs:${JSON.stringify(inputs)},out:${JSON.stringify(m.out)},log(){}})`], { stdio: 'ignore', env: { ...process.env, PRETEND: JSON.stringify({ t180b_a: 'whole', t180b_b: 'hang' }), PRETEND_DOCS: m.docs, CONSONANCE_PROC_LIST: m.procs, NODE_OPTIONS: '--require ' + JSON.stringify(path.join(__dirname, 'pretend.js').replace(/\\/g, '/')) } });
  const until = async (what, ms) => { for (const t = Date.now(); !await what();) { assert.ok(Date.now() - t < ms, 'waited too long'); await sleep(200); } };
  await until(() => fs.existsSync(path.join(m.game, 'content/tracks/t180b_b/ai/made.txt')), 60000); p.kill(); const { dir } = JSON.parse(fs.readFileSync(path.join(m.visits, 'open.json'), 'utf8')); await until(() => JSON.parse(fs.readFileSync(path.join(dir, 'state.json'), 'utf8')).phase === 'done', 45000);
  assert.strictEqual((await ours(m)).length, 0); allBack(m); assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(m.out, 'visit.json'), 'utf8')).map((x) => x.state), ['gone through', 'waiting']);
});
