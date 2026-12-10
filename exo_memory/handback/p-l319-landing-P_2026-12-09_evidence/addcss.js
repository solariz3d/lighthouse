const fs = require('fs'), f = process.argv[2]; let t = fs.readFileSync(f, 'utf8'); const nl = t.includes('\r\n') ? '\r\n' : '\n';
const a = '#drive-world[data-placeholder="true"] > * { visibility: hidden; }' + nl;
if (t.split(a).length !== 2) throw new Error('anchor');
t = t.replace(a, a + '/* the world (world/entry.js puts <t180-world> in the slot) fills it: unstyled, a custom element is inline and 0 x 0, so its canvas stayed 1 x 1 and its' + nl +
  '   loop never drew (the L319 landing on D) */' + nl + '#drive-world > t180-world { display: block; width: 100%; height: 100%; }' + nl);
fs.writeFileSync(f, t); console.log('ok', JSON.stringify(nl));
