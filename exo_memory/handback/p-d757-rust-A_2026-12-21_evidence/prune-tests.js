// prune-tests.js <file> <module-name,...> <ident,...> [--dry]
// Inside each named `mod <name> {` (column 0), remove every module-level item (4-space indent: its ///, #[..] and //
// lines above, through its closing `    }` or a one-line `;`) whose text names any ident as a whole word. Then, repeatedly,
// remove module-level helper fns (not #[test]) that no other line in the module names. Prints each removal.
'use strict';
const fs = require('fs');
const [file, modsArg, idsArg, dry] = process.argv.slice(2);
const raw = fs.readFileSync(file, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';
let lines = raw.split(/\r?\n/);
const ids = idsArg.split(',').filter(Boolean);
const idRe = new RegExp('\\b(' + ids.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b');
function items(modStart) {
  // returns [{s,e,name,isTest,text}] for module-level items, and the module end
  let end = modStart + 1;
  while (end < lines.length && lines[end] !== '}') end++;
  const out = [];
  let i = modStart + 1;
  while (i < end) {
    if (!/^    \S/.test(lines[i])) { i++; continue; }
    const s = i;
    while (i < end && /^    (\/\/|#\[)/.test(lines[i])) i++;
    if (i >= end) break;
    if (lines[i].trim() === '') continue; // a comment block standing alone (a section header): never an item
    const head = lines[i];
    let e = i;
    if (!/;\s*$/.test(head) || /\{\s*$/.test(head)) {
      if (!/;\s*$/.test(head)) { e = i + 1; while (e < end && !/^    \}[;,]?\s*$/.test(lines[e])) e++; }
    }
    const m = head.match(/fn ([A-Za-z0-9_]+)/) || head.match(/(?:const|static|struct|enum|type) ([A-Za-z0-9_]+)/);
    const isTest = lines.slice(s, i).some((l) => /^    #\[test\]/.test(l));
    out.push({ s, e, name: m ? m[1] : null, isTest, head: head.trim().slice(0, 90), text: lines.slice(s, e + 1).join('\n'), isUse: /^    use /.test(head) });
    i = e + 1;
  }
  return { out, end };
}
let total = 0;
for (const mod of modsArg.split(',')) {
  const modStart = lines.indexOf(`mod ${mod} {`);
  if (modStart < 0) { console.error(`no mod ${mod}`); process.exit(1); }
  let { out } = items(modStart);
  const cut = new Set(out.filter((it) => !it.isUse && idRe.test(it.text)));
  // helpers no longer named
  for (;;) {
    const kept = out.filter((it) => !cut.has(it));
    const keptText = kept.map((it) => it.text).join('\n');
    const orphan = kept.filter((it) => !it.isTest && !it.isUse && it.name && !new RegExp('\\b' + it.name + '\\b').test(keptText.replace(it.text, '')));
    if (!orphan.length) break;
    orphan.forEach((o) => cut.add(o));
  }
  const list = [...cut].sort((a, b) => b.s - a.s);
  for (const it of list) {
    const hit = (it.text.match(idRe) || ['(orphan helper)'])[0];
    console.log(`${mod}: cut ${it.isTest ? 'test' : 'item'} ${it.name} lines ${it.s + 1}-${it.e + 1} [${hit}]`);
    if (!dry) {
      let e = it.e;
      if (lines[e + 1] !== undefined && lines[e + 1].trim() === '') e++;
      lines.splice(it.s, e - it.s + 1);
    }
    total++;
  }
}
if (!dry) fs.writeFileSync(file, lines.join(eol));
console.log(`${dry ? 'would cut' : 'cut'} ${total} items`);
