// tier-time.test.js - node --test consonance/tools/tier-time.test.js   (D688, item 4)
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const T = require('./tier-time.js');

const OFF = -360;   // UTC-6, the room's zone
const at = (hhmmss) => Date.parse(`2026-12-02T${hhmmss}Z`);
const chair = (ts, text) => ({ ts: at(ts), pane: 'chair', role: 'committee', text });
const user = (ts, text, pane = 'main-session') => ({ ts: at(ts), pane, role: 'user', text });
const JDI = 'TIER: just do it — seen at once: yes; cheap to undo: yes';

test('a just-do-it lap is timed from his own words to the hand-back ring that names it', () => {
  const rows = [
    user('16:32:33', 'but then I see, what about this takes so long? Do we need to extensively test'),
    chair('16:33:13', 'chair injected (chair: m) -> c88002b1 [delivered and received]: D686 same lap, NOW, and JUST DO IT. His 10:32: "what about this takes so long? Do we need'),
    chair('16:34:00', 'call_librarian P -> LIB [Received]: "D687 module ready"'),
    chair('16:35:46', 'call_librarian O -> LIB [Received]: "D686 cut down: overlay 292d615, restarted"'),
  ];
  const [l] = T.laps(rows, { offMin: OFF });
  assert.strictEqual(l.lap, 'D686');
  assert.strictEqual(l.hisBy, 'his row');
  assert.strictEqual(l.his, at('16:32:33'));
  assert.strictEqual(l.ring, at('16:35:46'));
  assert.strictEqual(l.ringPane, 'O');
  assert.strictEqual(l.minutes, 3.2);
});

test('with his turn not on the board, his words are timed by the HH:MM the dispatch quotes; a relay of the quote is not his turn', () => {
  const rows = [
    user('16:32:50', '<pasted_content id="x"> [librarian:LIB] what about this takes so long? Do we need'),
    chair('16:33:13', 'chair injected (chair: m) -> c88 [delivered]: D686 JUST DO IT. His 10:32: "what about this takes so long? Do we need'),
  ];
  const [l] = T.laps(rows, { offMin: OFF });
  assert.strictEqual(l.hisBy, 'by HH:MM');
  assert.strictEqual(l.his, at('16:32:00'));
  assert.strictEqual(l.ring, null);
  assert.strictEqual(l.minutes, null);
});

test('a lap whose packet says just do it counts; a lap that is neither said nor packeted just do it does not', () => {
  const rows = [
    chair('17:00:00', 'chair injected (chair: m) -> a1 [delivered]: D690: the colour. The packet is exo_memory/loop/packet_colour_2026-12-02.md.'),
    chair('17:01:00', 'chair injected (chair: m) -> b2 [delivered]: D691: the export. The packet is exo_memory/loop/packet_export_2026-12-02.md.'),
    chair('17:05:00', 'call_librarian A -> LIB [Received]: "D690 done"'),
  ];
  const readPacket = (n) => n === 'packet_colour_2026-12-02.md' ? `# Colour\n\n${JDI}\n` : '# Export\n\nTIER: prove it — seen at once: no; cheap to undo: no\n';
  const list = T.laps(rows, { offMin: OFF, readPacket });
  assert.deepStrictEqual(list.map((l) => l.lap), ['D690']);
  assert.strictEqual(list[0].his, null);
});

test('a lap cut down to just do it counts from its first just-do-it dispatch, once, and rows before --since are not read', () => {
  const rows = [
    chair('15:00:00', 'chair injected (chair: m) -> a1 [delivered]: D700: the export, prove it.'),
    chair('16:00:00', 'chair injected (chair: m) -> a1 [delivered]: D700 same lap, just do it.'),
    chair('16:05:00', 'chair injected (chair: m) -> a1 [delivered]: D700 same lap, just do it, again.'),
    chair('16:10:00', 'chair injected (chair: m) -> a1 [delivered]: D701 just do it.'),
  ];
  const list = T.laps(rows, { offMin: OFF });
  assert.deepStrictEqual(list.map((l) => l.lap), ['D700', 'D701']);
  assert.strictEqual(list[0].dispatched, at('16:00:00'));
  assert.deepStrictEqual(T.laps(rows, { offMin: OFF, since: at('16:07:00') }).map((l) => l.lap), ['D701']);
});

test('an empty board has no laps, and says so', () => {
  assert.deepStrictEqual(T.laps([], { offMin: OFF }), []);
  assert.match(T.table([], OFF), /no just-do-it laps/);
});

test('HH:MM is taken on the dispatch\'s local day, or the day before when it is later than the dispatch', () => {
  assert.strictEqual(T.localClockBefore(10, 32, at('16:33:13'), OFF), at('16:32:00'));
  assert.strictEqual(T.localClockBefore(23, 50, Date.parse('2026-12-03T06:10:00Z'), OFF), Date.parse('2026-12-03T05:50:00Z'));
  assert.strictEqual(T.localClockBefore(23, 59, Date.parse('2026-12-03T06:10:00Z'), OFF) <= Date.parse('2026-12-03T06:10:00Z'), true);
});

// ── Amended 11:4x, item 3: the registered falsifier ──────────────────────────────────────────────────────────────

test('a landed lap named by a later fix lap came back wrong, counted per tier; more than 1 in 5 just-do-it laps wrong moves the line', () => {
  const rows = [
    chair('10:00:00', 'chair injected (chair: m) -> a1 [delivered]: D700: the dot, just do it.'),
    chair('10:05:00', 'call_librarian A -> LIB [Received]: "D700 live"'),
    chair('10:10:00', 'chair injected (chair: m) -> b2 [delivered]: D701: the corner, just do it.'),
    chair('10:15:00', 'call_librarian B -> LIB [Received]: "D701 live"'),
    chair('10:20:00', 'chair injected (chair: m) -> c3 [delivered]: D702: the gate.\nTIER: prove it (a gate) — seen at once: no; cheap to undo: yes'),
    chair('10:40:00', 'call_librarian C -> LIB [Received]: "D702 landed"'),
    chair('11:00:00', 'chair injected (chair: m) -> a1 [delivered]: D703: fix D700\'s dot, it froze on his stream. Do it after D701 and D702. just do it.'),
  ];
  const c = T.wrongCounts(rows, {});
  assert.deepStrictEqual([c['just do it'].landed, c['just do it'].wrong], [2, 1]);
  assert.deepStrictEqual(c['just do it'].wrongLaps, ['D700']);
  assert.deepStrictEqual([c['prove it'].landed, c['prove it'].wrong], [1, 0], 'D702 is named, but not in a sentence that fixes it');
  const v = T.verdict(c);
  assert.strictEqual(v.move, true);
  assert.match(v.text, /1 of 2/);
  // exactly 1 in 5 is not more than 1 in 5
  const five = [];
  for (let i = 0; i < 5; i++) {
    five.push(chair(`12:0${i}:00`, `chair injected (chair: m) -> a1 [delivered]: D71${i}: thing ${i}, just do it.`));
    five.push(chair(`12:0${i}:30`, `call_librarian A -> LIB [Received]: "D71${i} live"`));
  }
  five.push(chair('13:00:00', 'chair injected (chair: m) -> a1 [delivered]: D720: fix D713, it came back wrong.'));
  const v5 = T.verdict(T.wrongCounts(five, {}));
  assert.strictEqual(v5.move, false);
  assert.match(v5.text, /1 of 5/);
});

test('came back wrong means after landing: a lap reopened to fix itself counts, a fix before the lap landed does not, and a lap counts at the tier it landed at', () => {
  const rows = [
    chair('10:00:00', 'chair injected (chair: m) -> a1 [delivered]: D730: the corner, just do it.'),
    chair('10:05:00', 'call_librarian A -> LIB [Received]: "D730 live"'),
    chair('10:30:00', 'chair injected (chair: m) -> a1 [delivered]: D730 same lap: fix the corner, it drew a pixel off.'),
    chair('11:00:00', 'chair injected (chair: m) -> b2 [delivered]: D731: the colour, just do it.'),
    chair('11:02:00', 'chair injected (chair: m) -> c3 [delivered]: D732: fix D731\'s colour name before it lands.'),
    chair('11:05:00', 'call_librarian B -> LIB [Received]: "D731 live"'),
    chair('12:00:00', 'chair injected (chair: m) -> d4 [delivered]: D733: the export, prove it.'),
    chair('12:01:00', 'chair injected (chair: m) -> d4 [delivered]: D733 same lap, cut down: just do it.'),
    chair('12:05:00', 'call_librarian D -> LIB [Received]: "D733 live"'),
  ];
  const c = T.wrongCounts(rows, {});
  assert.deepStrictEqual(c['just do it'].laps.sort(), ['D730', 'D731', 'D733'], 'D733 landed as just do it, its last dispatch before the ring');
  assert.deepStrictEqual(c['just do it'].wrongLaps, ['D730'], 'D730 reopened to fix itself after landing; D731 was fixed before it landed');
  assert.strictEqual(c['prove it'].landed, 0);
});

test('a lap that lands, is cut down to just do it, lands again and then comes back for a fix came back wrong as just do it (D686, read on the board)', () => {
  const rows = [
    chair('15:50:51', 'chair injected (chair: m) -> c88 [delivered and received]: D686: the stream overlay draws Coast wrong.'),
    chair('15:59:05', 'call_librarian O -> LIB [Received]: "D686 done: exo_memory/handback/p-d686-overlay-minimap-O_2026-12-02.md"'),
    chair('16:33:13', 'chair injected (chair: m) -> c88 [delivered and received]: D686 same lap, NOW, and JUST DO IT.'),
    chair('16:35:46', 'call_librarian O -> LIB [Received]: "D686 cut down: overlay 292d615, restarted"'),
    chair('17:37:34', 'chair injected (chair: m) -> c88 [delivered and received]: D686 same lap: two overlay fixes. He is ON STREAM now.'),
  ];
  const c = T.wrongCounts(rows, {});
  assert.deepStrictEqual(c['just do it'].wrongLaps, ['D686'], 'its tier is the one it last landed at before the fix');
  assert.strictEqual(c.unknown.landed, 0);
  assert.strictEqual(T.verdict(c).move, true);
  // raised after the fix and landed again: it still came back wrong as just do it, the tier it had when the fix came
  const raised = rows.concat([
    chair('17:50:00', 'chair injected (chair: m) -> c88 [delivered]: D686 same lap: prove it from here.'),
    chair('17:55:00', 'call_librarian O -> LIB [Received]: "D686 proved"'),
  ]);
  assert.deepStrictEqual(T.wrongCounts(raised, {})['just do it'].wrongLaps, ['D686']);
});

// D746 (gap 8): the end ring's row names the lander it rings (`landing-ring <L> -> Harmonia`); the old `call_librarian <L> -> LIB` still reads.
test('the landing ring (`landing-ring <L> -> Harmonia`) is the hand-back ring that names the lap', () => {
  const rows = [
    chair('16:33:13', 'chair injected (chair: m) -> c88 [delivered]: D746 just do it.'),
    chair('16:40:00', 'landing-ring P -> Harmonia [Received]: "D746 green at every sink"'),
  ];
  const [l] = T.laps(rows, { offMin: OFF });
  assert.strictEqual(l.ring, at('16:40:00'));
  assert.strictEqual(l.ringPane, 'P');
});

test('the old `call_librarian <L> -> LIB` ring still reads beside the new one; the first that names the lap counts', () => {
  const rows = [
    chair('16:33:13', 'chair injected (chair: m) -> c88 [delivered]: D746 just do it.'),
    chair('16:38:00', 'call_librarian O -> LIB [Received]: "D746 done"'),
    chair('16:40:00', 'landing-ring P -> Harmonia [Received]: "D746 green at every sink"'),
  ];
  const [l] = T.laps(rows, { offMin: OFF });
  assert.strictEqual(l.ring, at('16:38:00'));
  assert.strictEqual(l.ringPane, 'O');
});
