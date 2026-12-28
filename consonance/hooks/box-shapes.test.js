// box-shapes.test.js - node --test consonance/hooks/box-shapes.test.js   (D986)
//
// The delete gate refuses, in a room seat, a command at which Claude Code would stop and ask a person. Nothing is deleted: the hook only reads.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { boxShapes, reasonOf } = require('./box-shapes.js');
const CASES = require('../tools/box-shapes.cases.js');
const CWD = 'C:\\Consonance\\instances\\sibling-0';

// The two commands that stood at a box on 2026-12-27, whole.
const AT_18_07 = CASES.boxed.at_18_07, AT_03_5X = CASES.boxed.at_03_5x;

function hook(command, { pane = 'seat-0', tool = 'Bash' } = {}) {
  const data = require('../tools/scratch.js').mkdtemp('bs-'), env = { ...process.env, CONSONANCE_DATA: data, CONSONANCE_DREAM: '', CONSONANCE_PANE: pane };
  const r = spawnSync(process.execPath, [path.join(__dirname, 'delete-gate.js')], { input: JSON.stringify({ tool_name: tool, tool_input: { command }, cwd: CWD, session_id: 't' }), encoding: 'utf8', env });
  const o = r.stdout.trim() ? JSON.parse(r.stdout).hookSpecificOutput : null, log = path.join(data, 'delete-gate.jsonl');
  return { deny: !!o && o.permissionDecision === 'deny', reason: o ? o.permissionDecisionReason : '', log: fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : '' };
}

for (const [at, command, target] of [['18:07', AT_18_07, '$C/$w'], ['03:5x', AT_03_5X, '"$TEMP/$f"']]) {
  test(`the command that stood at a box at ${at} is refused in a room seat, and only its one target is named`, () => {
    const r = hook(command);
    assert.ok(r.deny, 'not refused');
    assert.deepStrictEqual(boxShapes(command, CWD).map((x) => x.target), [target]);
    assert.match(r.log, /"decision":"deny-box"/);
  });
}
test('the refusal gives the rewrite the check itself accepts, and that rewrite passes', () => {
  assert.match(hook(AT_18_07).reason, /\$\{C:\?\}\/\$\{w:\?\}/);
  assert.deepStrictEqual(boxShapes(AT_18_07.replace('rm -r $C/$w', () => 'rm -r ${C:?}/${w:?}'), CWD), []);
});
test('the refusal never sends a seat round the check', () => {
  const all = Object.values(CASES.asks).flat().map((c) => reasonOf(boxShapes(c, CWD))).join('\n');
  assert.match(all, /Do not delete it another way/);
  assert.doesNotMatch(all, /node script|instead use|Remove-Item|unlink/);
});
test('a session outside the room keeps its box: nothing is refused there', () => assert.strictEqual(hook(AT_18_07, { pane: '' }).deny, false));
test('PowerShell is left to its own check', () => assert.strictEqual(hook('rm $C/$w', { tool: 'PowerShell' }).deny, false));

for (const [i, c] of CASES.real_passes.entries()) test(`a real command that never asked passes, ${i + 1}: ${c.replace(/\s+/g, ' ').slice(0, 70)}`, () => assert.deepStrictEqual(boxShapes(c, CWD), []));
for (const [kind, list] of Object.entries(CASES.asks)) test(`every shape that asks is refused: ${kind}`, () => assert.deepStrictEqual(list.filter((c) => !boxShapes(c, CWD).length), []));
test('shapes that never ask pass, a delete that is only text among them', () => assert.deepStrictEqual(CASES.passes.filter((c) => boxShapes(c, CWD).length), []));
test('a command past 10,000 characters is refused for such a line in the text it writes, a short one is not', () => {
  const long = (n) => `cat > f <<'E'\n${'x = 1;\n'.repeat(n)}for f in a; do rm -rf "$O/$f"; done\nE\nls`;
  assert.strictEqual(boxShapes(long(1500), CWD).length, 1);
  assert.strictEqual(boxShapes(long(10), CWD).length, 0);
});
test('nothing, and text cut off in the middle, are read without an error', () => {
  for (const c of ['', null, undefined, 'rm', 'rm "', "rm '", 'rm $(', 'rm `', 'rm ${', "cat <<'E'\nrm", 'rm $V/' + '$('.repeat(500), 'rm ' + '('.repeat(5000)]) assert.ok(Array.isArray(boxShapes(c, CWD)));
});
