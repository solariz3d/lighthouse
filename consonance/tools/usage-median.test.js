// usage-median.js: L368 piece 7, pane E. The falsifier's cost-half instrument and the self half's "kept before" baseline.
//   node --test consonance/tools/usage-median.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');

const M = require('./usage-median.js');

const W = { since: '2026-12-14T06:00:00Z', until: '2026-12-14T07:00:00Z' };
const turn = (seat, t, inT, create, read) => ({ v: 1, t, kind: 'turn', seat, in: inT, cache_create: create, cache_read: read, ctx_size: 1000000 });

test('the median context per request of three rows is the middle one, read as in + cache_create + cache_read (never ctx_size)', () => {
  const rows = [
    turn('aaaaaaaa', '2026-12-14T06:10:00Z', 2, 100, 1000), // 1,102
    turn('aaaaaaaa', '2026-12-14T06:20:00Z', 2, 300, 5000), // 5,302
    turn('aaaaaaaa', '2026-12-14T06:30:00Z', 2, 200, 3000), // 3,202
  ];
  assert.strictEqual(M.summarize(rows, W).all.median, 3202);
});

test('a row with no usage is skipped, not counted as zero', () => {
  const rows = [
    turn('aaaaaaaa', '2026-12-14T06:10:00Z', 2, 100, 1000),
    turn('aaaaaaaa', '2026-12-14T06:20:00Z', 2, 300, 5000),
    { v: 1, t: '2026-12-14T06:25:00Z', kind: 'turn', seat: 'aaaaaaaa', ctx_size: 1000000 }, // no in, no cache fields
  ];
  const s = M.summarize(rows, W).all;
  assert.deepStrictEqual({ n: s.n, skipped: s.skipped, median: s.median }, { n: 2, skipped: 1, median: (1102 + 5302) / 2 });
});

test('a gate ledger counts deny, deny-error and denied as refusals per seat, inside the window only', () => {
  const rows = [
    { ts: '2026-12-14T06:05:00Z', seat: 'bbbbbbbb-1', decision: 'deny' },
    { ts: '2026-12-14T06:06:00Z', seat: 'bbbbbbbb-1', decision: 'deny-error' },
    { ts: '2026-12-14T06:07:00Z', seat: 'bbbbbbbb-1', decision: 'allow' },
    { ts: '2026-12-14T06:08:00Z', seat: 'bbbbbbbb-1', decision: 'warn' },
    { t: '2026-12-14T05:59:00Z', seat: 'bbbbbbbb-1', decision: 'deny' },   // before the window
    { ts: '2026-12-14T06:09:00Z', verb: 'mcp__consonance__chair_inject', outcome: 'denied' }, // dispatch-gate's real shape: the chair's verb, MCP-prefixed
  ];
  const by = M.gateCounts(rows, W, (id) => id);
  assert.deepStrictEqual(
    { b: by['bbbbbbbb-1'], chair: by.MAIN },
    { b: { rows: 4, refused: 2, warned: 1 }, chair: { rows: 1, refused: 1, warned: 0 } },
  );
});
