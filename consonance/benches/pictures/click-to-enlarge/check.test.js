'use strict';
// One short example for each variation the card lists; bench.js check runs this file. The viewer itself was looked at in a browser once, when it was made.
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
const { run } = require('./run.js'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'click-to-enlarge-'));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
const page = (name, body) => { const f = path.join(dir, name); fs.writeFileSync(f, `<!DOCTYPE html><html><body>${body}</body></html>`); return f; };
const use = (...pages) => run({ inputs: { pages: pages.join(';') }, log: () => {} }), count = (f) => fs.readFileSync(f, 'utf8').split('id="big"').length - 1;

test('one-page: the viewer stands in the page once, however often it is put in', async () => {
  const f = page('a.html', '<img src="a.jpg">'); await use(f); const once = fs.readFileSync(f, 'utf8'); await use(f);
  assert.strictEqual(count(f), 1); assert.strictEqual(fs.readFileSync(f, 'utf8'), once); assert.match(once, /<img src="a\.jpg">[\s\S]*<\/body><\/html>$/);
});
test('several-pages: each gets it', async () => {
  const a = page('b.html', '<img src="b.jpg">'), b = page('c.html', '<img src="c.jpg">'); await use(a, b); assert.deepStrictEqual([count(a), count(b)], [1, 1]);
});
test('a page that is not there, or has no picture, is refused and no page is changed', async () => {
  const a = page('d.html', '<img src="d.jpg">'), none = page('e.html', 'words'), was = fs.readFileSync(a, 'utf8');
  await assert.rejects(use(a, path.join(dir, 'gone.html')), /no such page/); await assert.rejects(use(a, none), /no picture/); assert.strictEqual(fs.readFileSync(a, 'utf8'), was);
});
