const fs = require('fs'), f = process.argv[2]; let t = fs.readFileSync(f, 'utf8'); const nl = t.includes('\r\n') ? '\r\n' : '\n';
const L = (s) => s.split('\n').join(nl);
const h = L('//   2  the placeholder world is full-bleed: its box is the whole Drive page, and a picture given as the backdrop (mount({ backdrop })) covers it\n');
const end = L("  assert.deepEqual(bad, [], 'the placeholder world');\n});\n");
if (t.split(h).length !== 2 || t.split(end).length !== 2) throw new Error(`anchor ${t.split(h).length - 1} ${t.split(end).length - 1} nl ${JSON.stringify(nl)}`);
t = t.replace(h, h + L("//   3  the world fills its slot: the <t180-world> element A's create() puts in #drive-world has the slot's whole box once it is ready, so its canvas is\n//      drawn at the page's size (the L319 landing on D: unstyled, it was an inline element 0 x 0, its canvas 1 x 1, and its loop never drew)\n"));
t = t.replace(end, end + L(`
test('row 3: the world fills its slot: the <t180-world> element in #drive-world has the slot\\'s whole box when it is ready', { skip }, async () => {
  const bad = [];
  for (const [w, h] of SIZES) {
    await load(w, h, 'race', '');
    const g = await ev(\`const s = document.getElementById('drive-world'), e = document.createElement('t180-world'); s.append(e); s.dataset.placeholder = 'false';
      const r = s.getBoundingClientRect(), out = { slot: [r.width, r.height], el: [e.clientWidth, e.clientHeight] }; e.remove(); return out;\`);
    if (g.el[0] !== Math.round(g.slot[0]) || g.el[1] !== Math.round(g.slot[1])) bad.push(\`\${w}x\${h}: the world element is \${g.el.join(' x ')}, its slot \${g.slot.map(Math.round).join(' x ')}\`);
  }
  assert.deepEqual(bad, [], 'the world element in its slot');
});
`));
fs.writeFileSync(f, t); console.log('ok nl', JSON.stringify(nl));
