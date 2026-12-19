// D738 floor (C): the seat settings texts as main.rs builds them, expanded from the source (macro_rules! bodies and concat!), never
// from the test module's copies of the names; then each compared with E's proposed_settings.json (d16f14845).
//   node expand.js <main.rs> <proposed_settings.json> <out dir>
// Writes <out>/builder-launch.settings.json (the pane launch text, for the probe) and prints one line per comparison.
const fs = require('fs'), path = require('path');
const [MAINRS, PROPOSED, OUT] = process.argv.slice(2);
if (!MAINRS || !PROPOSED || !OUT) { console.error('usage: expand.js <main.rs> <proposed_settings.json> <out>'); process.exit(2); }
const src = fs.readFileSync(MAINRS, 'utf8').split('#[cfg(test)]\nmod seat_launch_floor_tests')[0];

// Tokens of a concat!/macro body: r#"..."#, "...", or name!().
function pieces(body, macros) {
  const re = /r#"([\s\S]*?)"#|"((?:[^"\\]|\\.)*)"|([A-Za-z_][A-Za-z0-9_]*)!\(\)|(concat!\(|\)|,|\s+)/g;
  let out = '', m, last = 0;
  while ((m = re.exec(body))) {
    if (m.index !== last) throw new Error('unparsed text: ' + JSON.stringify(body.slice(last, m.index)));
    last = re.lastIndex;
    if (m[1] !== undefined) out += m[1];
    else if (m[2] !== undefined) out += JSON.parse('"' + m[2] + '"');
    else if (m[3] !== undefined) {
      if (!(m[3] in macros)) throw new Error('unknown macro ' + m[3]);
      out += macros[m[3]];
    }
  }
  if (last !== body.length) throw new Error('trailing text: ' + JSON.stringify(body.slice(last)));
  return out;
}
const macros = {};
for (const m of src.matchAll(/macro_rules! (\w+) \{\s*\(\) => \{\s*([\s\S]*?)\s*\};\s*\}/g)) macros[m[1]] = pieces(m[2], macros);
const constant = (name) => {
  const m = src.match(new RegExp('const ' + name + ': &str = concat!\\(([\\s\\S]*?)\\);\\n'));
  if (!m) throw new Error('no const ' + name);
  return pieces(m[1], macros);
};
const texts = {};
for (const n of ['FLOOR_LAUNCH_SETTINGS', 'BUILDER_LAUNCH_SETTINGS', 'LIBRARIAN_LAUNCH_SETTINGS', 'HOUSED_LAUNCH_SETTINGS']) texts[n] = JSON.parse(constant(n));
const p = JSON.parse(fs.readFileSync(PROPOSED, 'utf8'));
const same = (a, b) => JSON.stringify([...(a || [])].sort()) === JSON.stringify([...(b || [])].sort());
const deny = (v) => (v.permissions && v.permissions.deny) || [];
const ov = (v) => Object.keys(v.skillOverrides || {});
let bad = 0;
const say = (label, ok) => { console.log(`${ok ? 'equal' : 'DIFFER'}  ${label}`); if (!ok) bad++; };
for (const n of ['FLOOR_LAUNCH_SETTINGS', 'BUILDER_LAUNCH_SETTINGS']) {
  say(`${n} deny = E panes deny (${deny(p.panes).length})`, same(deny(texts[n]), deny(p.panes)));
  say(`${n} skillOverrides = E panes`, same(ov(texts[n]), ov(p.panes)));
}
say(`LIBRARIAN_LAUNCH_SETTINGS deny = E LIB deny (${deny(p.LIB).length})`, same(deny(texts.LIBRARIAN_LAUNCH_SETTINGS), deny(p.LIB)));
say('LIBRARIAN_LAUNCH_SETTINGS skillOverrides = E LIB', same(ov(texts.LIBRARIAN_LAUNCH_SETTINGS), ov(p.LIB)));
say('LIB keeps Workflow', !deny(texts.LIBRARIAN_LAUNCH_SETTINGS).includes('Workflow'));
for (const s of ['MAIN', 'Harmonia']) {
  say(`HOUSED_LAUNCH_SETTINGS deny = E ${s} deny (${deny(p[s]).length})`, same(deny(texts.HOUSED_LAUNCH_SETTINGS), deny(p[s])));
  say(`HOUSED_LAUNCH_SETTINGS skillOverrides = E ${s}`, same(ov(texts.HOUSED_LAUNCH_SETTINGS), ov(p[s])));
}
const tools = (v) => deny(v).filter((r) => !r.startsWith('Agent('));
console.log(`tool denies: panes ${tools(texts.BUILDER_LAUNCH_SETTINGS).length}, LIB ${tools(texts.LIBRARIAN_LAUNCH_SETTINGS).length}, MAIN/Harmonia ${tools(texts.HOUSED_LAUNCH_SETTINGS).length}`);
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'builder-launch.settings.json'), constant('BUILDER_LAUNCH_SETTINGS'));
console.log(bad ? `${bad} DIFFER` : 'all equal');
process.exit(bad ? 1 : 0);
