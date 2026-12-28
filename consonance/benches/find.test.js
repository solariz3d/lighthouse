'use strict';
// bench.js find: plain words reach the right bench, a miss is shown and kept, and a search is never counted as a use.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const B = require('./bench.js');

const place = (t) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-find-')); t.after(() => fs.rmSync(d, { recursive: true, force: true })); return d; };
const run = (root, ...args) => spawnSync(process.execPath, [path.join(__dirname, 'bench.js'), ...args], { encoding: 'utf8', env: { ...process.env, CONSONANCE_SCRATCH: root }, windowsHide: true });
const kept = (root) => fs.readFileSync(path.join(root, 'benches', 'uses.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const card = (group, name, use_when, words = []) => ({ group, name, use_when, words, inputs: {}, variations: [] });

for (const [words, name] of [
  ['is the game slower than before', 'frame-times'], ['game got slower', 'frame-times'], ['is it laggy', 'frame-times'], ['check fps stutter in the 3d world', 'frame-times'],
  ['did I break this test or was it already failing', 'compare-versions'], ['are these tests any good', 'break-code'],
  ['take a photo of the desert at sunset', 'map-stills'], ['trees suddenly appear when flying closer', 'green-jump'],
]) test('plain words: "' + words + '" puts ' + name + ' first', () => assert.strictEqual(B.rank(B.readCards(), words)[0]?.card.name, name));

test('a word on the card counts for more than another word for it', () => {
  const cards = [card('a', 'likeness', 'You want a snapshot.'), card('b', 'exact', 'You want a photograph.')];
  assert.deepStrictEqual(B.rank(cards, 'photograph').map((r) => r.card.name), ['exact', 'likeness']);
});

test('a search that fits nothing shows every group and its benches', () => {
  const said = B.find(B.readCards(), 'knit a woollen scarf');
  assert.match(said, /^No bench fits/);
  for (const c of B.readCards()) assert.ok(said.includes(c.group + ' (') && said.includes(c.name), c.name);
});

test('a search from the command line is kept with what it offered', (t) => {
  const root = place(t);
  assert.strictEqual(run(root, 'find', 'is it laggy').status, 0);
  assert.strictEqual(run(root, 'find', 'knit a woollen scarf').status, 0);
  assert.deepStrictEqual(kept(root).map(({ what, words, offered }) => ({ what, words, offered })), [
    { what: 'find', words: 'is it laggy', offered: ['frame-times'] }, { what: 'find', words: 'knit a woollen scarf', offered: [] }]);
});

test('looking at the whole list is not kept as a search', (t) => {
  const root = place(t);
  assert.strictEqual(run(root, 'find').status, 0);
  assert.ok(!fs.existsSync(path.join(root, 'benches', 'uses.jsonl')));
});

test('a search still answers, and says so, when it cannot be kept', (t) => {
  const root = path.join(place(t), 'a-file'); fs.writeFileSync(root, '');
  const r = run(root, 'find', 'is it laggy');
  assert.strictEqual(r.status, 0, r.stderr);
  assert.match(r.stdout, /frame-times/);
  assert.match(r.stderr, /was not recorded/);
});

test('report lists the searches that found nothing, and counts no search as a use', (t) => {
  const root = place(t);
  fs.mkdirSync(path.join(root, 'benches'));
  const row = (o) => JSON.stringify({ at: '2026-02-04T00:00:00Z', ...o }) + '\n';
  fs.writeFileSync(path.join(root, 'benches', 'uses.jsonl'), row({ what: 'use', bench: 'frame-times' }) + row({ what: 'find', words: 'found one', offered: ['frame-times'] })
    + row({ what: 'find', words: 'found none', offered: [] }) + row({ what: 'find', words: 'found none', offered: [], at: '2026-02-05T00:00:00Z' }));
  const r = B.report({ root, now: Date.parse('2026-02-06T00:00:00Z') }), said = B.reportText(r);
  assert.deepStrictEqual(r.missed, [{ words: 'found none', times: 2, last: '2026-02-05T00:00:00Z' }]);
  assert.strictEqual(r.cards.find((c) => c.name === 'frame-times').uses, 1);
  assert.strictEqual(r.table.reduce((n, w) => n + w[3], 0), 1);
  assert.match(said, /2026-02-05 {2}found none {2}\(2 times\)/);
  assert.doesNotMatch(said, /found one/);
});
