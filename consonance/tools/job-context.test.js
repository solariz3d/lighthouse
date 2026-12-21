// job-context.js: where one job's context went, by source.
//   node --test consonance/tools/job-context.test.js
// Fixtures (consonance/tools/fixtures/job-context/): real-blanked.jsonl is the first 20 requests of a real builder job with every
// string blanked to 'x' of the same length except structural keys (type, subtype, name, id, tool_use_id, timestamp), so usage,
// tool names and sizes stay and no prose does. The others are small and hand-built, each number worked by hand below.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { spawnSync } = require('child_process');

const jc = require('./job-context.js');
const FX = (name) => path.join(__dirname, 'fixtures', 'job-context', name);
const tokens = (r) => Object.fromEntries(Object.entries(r.bySource).filter(([, b]) => b.tokens !== 0).map(([k, b]) => [k, b.tokens]));

test('on a recorded transcript the sources sum to the last request\'s context within 1%', () => {
  const r = jc.meter(FX('real-blanked.jsonl'));
  assert.ok(r.requests > 1 && r.ctxLast > 0, 'the fixture has requests');
  assert.ok(r.sumDiffPct <= 1, 'sum ' + r.sum + ' against ' + r.ctxLast);
});

test('on a recorded transcript each named source carries tokens: start, Read, Bash, other tools, thinking, tool inputs, hooks', () => {
  const r = jc.meter(FX('real-blanked.jsonl'));
  const none = ['start', 'Read', 'Bash', 'other_tools', 'thinking', 'tool_inputs', 'hooks'].filter((s) => !(r.bySource[s].tokens > 0));
  assert.deepStrictEqual(none, [], 'sources with no tokens');
});

// split.jsonl: request 1 at 1000 (start). Its response: 100 out, 40 of it thinking; the other 60 split 20:20 chars between its
// text and its Read input -> 30 / 30. Then a 200-char Read result and a 200-char hook share the rest of the +500 gap: 200 / 200.
// Request 2 at 1500: 50 out, all its Bash input. A 300-char Bash result and a 100-char user message share the rest of +350: 225 / 75.
test('the growth between requests is split as the rule says: output exactly, the rest by characters', () => {
  assert.deepStrictEqual(tokens(jc.meter(FX('split.jsonl'))),
    { start: 1000, Read: 200, Bash: 225, thinking: 40, tool_inputs: 80, text: 30, hooks: 200, user: 75 });
});

test('an empty transcript has no requests and says there is nothing to attribute', () => {
  const r = jc.meter(FX('empty.jsonl'));
  assert.strictEqual(r.requests, 0);
  assert.match(jc.render(r), /no requests: nothing to attribute/);
});

test('a compaction: the stretch after the last one is attributed, its first request is its start, and the sum holds', () => {
  assert.deepStrictEqual(tokens(jc.meter(FX('compaction.jsonl'))), { start: 2000, Read: 480, tool_inputs: 20 });
});

test('a compaction is counted and said, with the requests before it and their peak', () => {
  const r = jc.meter(FX('compaction.jsonl'));
  assert.deepStrictEqual([r.compactions, r.requestsBeforeCompaction, r.peakBeforeCompaction], [1, 2, 9000]);
  assert.match(jc.render(r), /1 compactions[\s\S]*2 requests before it, peak 9,000/);
});

test('a line that is not JSON is counted and said, and the rest is attributed as without it', () => {
  const r = jc.meter(FX('notjson.jsonl'));
  assert.strictEqual(r.notJson, 1);
  assert.match(jc.render(r), /1 not JSON/);
  assert.deepStrictEqual(tokens(r), tokens(jc.meter(FX('split.jsonl'))));
});

test('a subagent\'s sidechain rows are counted and kept out of the seat\'s context', () => {
  const r = jc.meter(FX('sidechain.jsonl'));
  assert.strictEqual(r.sidechain, 2);
  assert.deepStrictEqual(tokens(r), tokens(jc.meter(FX('split.jsonl'))));
});

test('a gap whose remainder has nothing to land on goes to unattributed, never dropped', () => {
  const U = (cc, cr, out) => ({ input_tokens: 0, cache_creation_input_tokens: cc, cache_read_input_tokens: cr, output_tokens: out });
  const rows = [
    { type: 'assistant', message: { id: 'a', usage: U(100, 0, 10), content: [] } },
    { type: 'assistant', message: { id: 'b', usage: U(50, 100, 1), content: [] } },
  ];
  const r = jc.analyse(rows);
  assert.deepStrictEqual([r.bySource.unattributed.tokens, r.sum], [50, 150]);
});

test('the CLI prints the table and exits 0; with no transcript it says how to call it and exits 2', () => {
  const ok = spawnSync(process.execPath, [path.join(__dirname, 'job-context.js'), FX('split.jsonl')], { encoding: 'utf8' });
  assert.strictEqual(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /sum 1,850 against the last request's context 1,850/);
  const bad = spawnSync(process.execPath, [path.join(__dirname, 'job-context.js')], { encoding: 'utf8' });
  assert.strictEqual(bad.status, 2);
});
