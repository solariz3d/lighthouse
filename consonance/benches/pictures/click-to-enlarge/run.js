'use strict';
/* click-to-enlarge: puts the picture viewer (viewer.txt) into pages that show pictures, as the last thing in their body. Run again, it replaces the one
 * that is there, so a page never holds two. The page is changed in place; nothing else is written, and no browser is needed. */
const fs = require('fs'), path = require('path');
const { refuse } = require('../../lib/tree.js');
const OLD = /[ \t]*<!-- click-to-enlarge: begin -->[\s\S]*?<!-- click-to-enlarge: end -->\r?\n?/g;

/** the page with the viewer in it, once */
function put(html, viewer) {
  const bare = html.replace(OLD, ''), i = bare.toLowerCase().lastIndexOf('</body>');
  if (i < 0) throw refuse('no </body> in the page');
  if (!/<img\b/i.test(bare)) throw refuse('no picture in the page');
  return bare.slice(0, i) + viewer.trimEnd() + '\n' + bare.slice(i);
}
async function run({ inputs, log }) {
  const pages = String(inputs.pages).split(';').map((p) => p.trim()).filter(Boolean).map((p) => path.resolve(p));
  if (!pages.length) throw refuse('pages: one page, or several with ; between them');
  for (const p of pages) if (!fs.existsSync(p)) throw refuse('no such page: ' + p);
  const viewer = fs.readFileSync(path.join(__dirname, 'viewer.txt'), 'utf8'), made = pages.map((p) => [p, put(fs.readFileSync(p, 'utf8'), viewer)]);
  for (const [p, html] of made) { fs.writeFileSync(p, html); log(p + ': pictures open large on a click'); }
  return 0;
}
module.exports = { run, put, leftIn: () => [] };
