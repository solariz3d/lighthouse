'use strict';
// A small room made here: one brief, one carry, one hook, one memory note.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path');
const { run } = require('./run.js');
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'rule-lines-')), put = (f, s) => { const p = path.join(base, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
put('repo/consonance/src-tauri/brief/BUILDING.md', 'Split over every idle pane.\r\nA seat goes fresh at 150k.\r\n');
put('repo/exo_memory/pinned/main.md', 'Oscar rests.\n');
put('repo/consonance/hooks/a.js', "const papa = 1;\nsay('name each idle pane here');\n");
put('home/.claude/projects/one/memory/note.md', 'before\nfresh at 150k\nafter\n');
const go = async (inputs) => { const out = fs.mkdtempSync(path.join(base, 'out-')), code = await run({ inputs: { not: '', around: '0', where: 'all', repo: path.join(base, 'repo'), home: path.join(base, 'home'), ...inputs }, out, log() {} }); return { code, text: fs.readFileSync(path.join(out, 'rule-lines.txt'), 'utf8') }; };
test.after(() => fs.rmSync(base, { recursive: true, force: true }));

test('after-a-ruling: every shelf that speaks of it is shown, and of a hook its words but not its code', async () => { const { code, text } = await go({ topic: 'idle pane;oscar;papa' }); assert.strictEqual(code, 0); assert.match(text, /1: Split over/); assert.match(text, /1: Oscar rests/); assert.match(text, /2: say\(/); assert.doesNotMatch(text, /const papa/); assert.match(text, /3 lines in 3 files/); });
test('one-number: only the shelves asked for are read', async () => { const { text } = await go({ topic: '150k;12,000 B', where: 'briefs,memory' }); assert.match(text, /2 lines in 2 files/); assert.doesNotMatch(text, /pinned/); });
test('the lines around a hit are shown, marked', async () => assert.match((await go({ topic: '150k', where: 'memory', around: '1' })).text, /\|1: before\n 2: fresh at 150k\n\|3: after/));
test('nothing found is said, and a shelf that is not there is named', async () => { const { code, text } = await go({ topic: 'zeppelin' }); assert.strictEqual(code, 1); assert.match(text, /0 lines in 0 files; nothing to read for: cores, global, map/); });
test('a shelf nobody has is refused', async () => assert.rejects(go({ topic: 'x', where: 'attic' }), /no shelf/));
