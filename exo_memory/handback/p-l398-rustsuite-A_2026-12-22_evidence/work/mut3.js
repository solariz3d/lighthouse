// mut3.js: five deliberate breaks, one per new or restored row. Each must apply exactly once, or nothing is written.
const fs = require('fs');
const edits = [
  ['main.rs', '"Consonance is closing its seats.\\0".encode_utf16()', '"Consonance is closing its seats.".encode_utf16()'],
  ['main.rs', '    let (title, body) = second_instance_message();\n    let body: Vec<u16>', '    let (title, body) = ("Consonance", "x");\n    let body: Vec<u16>'],
  ['main.rs', '        (Some(a), Some(b)) if a == b => looks + 1,', '        (Some(_), Some(_)) => looks + 1,'],
  ['test_scratch.rs', '    match rx.recv_timeout(limit) {', '    match rx.recv_timeout(limit * 1000) {'],
  ['mcp.rs', '        // named after this row, so the lock\'s watch can say whose thread holds it\n', '        drop(crate::DIRS_SERIAL.try_lock());\n'],
];
const texts = {};
for (const [f, a, b] of edits) {
  texts[f] = texts[f] || fs.readFileSync(f, 'utf8');
  if (texts[f].split(a).length !== 2) throw new Error(`${f}: <${a.slice(0, 50)}> is there ${texts[f].split(a).length - 1} times`);
  texts[f] = texts[f].replace(a, b);
}
for (const [f, t] of Object.entries(texts)) fs.writeFileSync(f, t);
console.log('5 breaks applied');
