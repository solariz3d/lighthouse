// Re-point reply-slot.mutants.js's L316 class 1 and split rows at sources-gate.js, with the G. prefixes dropped (the fold: reply-slot.js no longer has its own copy).
// Row "class 1: the cd-relative match is gone" gets a new anchor: the gate's own function, which both the gate and the slot's slotMatch call.
const fs = require('fs');
const f = process.argv[2];
const src = fs.readFileSync(f, 'utf8');
if (src.includes('\r\n')) throw new Error('CRLF: not expected');
let n = 0;
const out = src.split('\n').map((l) => {
  if (!/^\s*\["L316 (class 1:|split:)/.test(l)) return l;
  if (!l.includes(', HOOK, ')) throw new Error('row not on HOOK: ' + l.slice(0, 80));
  n++;
  if (l.includes('"L316 class 1: the cd-relative match is gone"')) {
    return '  ["L316 class 1: the cd-relative match is gone", \'sources-gate.js\', "if (!/^[a-z]:\\\\//.test(itemN)) return null;   // a relative item is the sources gate\'s, by its tails", "return null;"],   // D752: the one copy is the gate\'s; the slot\'s slotMatch and the gate both call it, so the function itself is what goes';
  }
  return l.replace(', HOOK, ', ", 'sources-gate.js', ").replace(/\bG\./g, '');
});
const head = "  // ---- L316: the slot's own two matches (a full path after a cd; a whole sub-command), the splitter under them, and the parser's closing quote (sources-gate.js) ----";
const i = out.indexOf(head);
if (i < 0) throw new Error('section head moved');
out.splice(i + 1, 0, "  // D752: class 1 and the split live in sources-gate.js only (reply-slot.js takes them from there), so those rows mutate the gate and this suite must still catch them.");
fs.writeFileSync(f, out.join('\n'));
console.log('re-pointed', n, 'rows');
