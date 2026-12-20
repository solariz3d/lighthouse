// D749 pass 2 (C): build the red stage of mcp.rs from the green one. The chair_inject wiring goes back to the base's
// code, character for character, and the two helpers become stubs that write nothing. Tests are kept as they are.
// usage: node make-red.js <green mcp.rs> <base mcp.rs> <out>
const fs = require('fs');
const [green, base, out] = process.argv.slice(2);
let g = fs.readFileSync(green, 'utf8');
const b = fs.readFileSync(base, 'utf8');
const eol = g.includes('\r\n') ? '\r\n' : '\n';
const N = s => s.replace(/\r\n/g, '\n');
let s = N(g);
const bs = N(b);

function cut(src, from, to) {
  const i = src.indexOf(from);
  if (i < 0) throw new Error('anchor not found: ' + from.slice(0, 60));
  const j = src.indexOf(to, i);
  if (j < 0) throw new Error('end not found: ' + to.slice(0, 60));
  return [i, j];
}

// 1. the station gate: from the D749 comment to the debt gate's comment, replaced by the base's lines between the same ends
const gateFrom = '        // D749: the chair\'s own dispatch on an OPEN lap';
const debt = '        // THE DEBT GATE (L050).';
const [gi, gj] = cut(s, gateFrom, debt);
const bFrom = '        if !self.auth_station_for("chair_inject"';
const [bi, bj] = cut(bs, bFrom, debt);
s = s.slice(0, gi) + bs.slice(bi, bj) + s.slice(gj);

// 2. the hand back after the ring
const back = /        \/\/ D749: the second row of the chair's hand pair[^\n]*\n[^\n]*\n        let out = hand_back_after_ring\([^\n]*\n/;
if (!back.test(s)) throw new Error('hand back block not found');
s = s.replace(back, '');

// 3. the helpers as stubs
const w0 = 'fn write_retake(ledger: &std::path::Path, lap: &str, from: Option<&str>, at: u64) -> Result<(), String> {\n';
const [wi, wj] = cut(s, w0, '\n}\n');
s = s.slice(0, wi) + w0 + '    let _ = (ledger, lap, from, at);\n    Ok(())' + s.slice(wj);
const h0 = 'fn hand_back_after_ring(ledger: &std::path::Path, out: String, retaken: Option<(String, String)>, at: u64) -> String {\n';
const [hi, hj] = cut(s, h0, '\n}\n');
s = s.slice(0, hi) + h0 + '    let _ = (ledger, retaken, at);\n    out' + s.slice(hj);

fs.writeFileSync(out, s.replace(/\n/g, eol));
console.log('red stage written:', out, 'eol', JSON.stringify(eol), 'bytes', fs.statSync(out).size);
