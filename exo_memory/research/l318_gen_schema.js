// L318 (E): the hub Settings page's schema, generated. Reads only. Writes app/home/settings/schema.js in the worktree.
//   node gen-schema.js            (inputs below; every one is read, none written)
// Inputs:
//   A's L314 walker outputs   C:/consonance-scratch/a-l314/{pages.out,controls.out,inimap.json}   (AC tab, pages 1-6 and Chase camera)
//   O's marks                 lighthouse exo_memory/research/cm_drive_parity_table_2026-12-09.md, the appendix (yes / no / his call, by :line)
//   E's L317 rows             C:/consonance-scratch/e-l317/cmfields.json + inimap.json (the six AC pages A left, CM's tab for the mirror)
//   CM's XAML at e5e5c94      C:/consonance-scratch/e-l317/actools/AcManager/Pages/AcSettings/*.xaml (slider ranges)
// A row is WRITABLE only when its read is one plain key: GetBool / GetInt / GetDouble / GetString / GetEntry with a literal default, optionally
// "* 100" (the UI shows a percentage of a 0-1 value). Anything else (a computed field, a w:-only key, several keys, a list) is a READ-ONLY mirror.
'use strict';
const fs = require('fs'), path = require('path');
const A = 'C:/consonance-scratch/a-l314/', E = 'C:/consonance-scratch/e-l317/', LH = 'C:/Consonance/lighthouse/';
const XAML = E + 'actools/AcManager/Pages/AcSettings/';
const OUT = process.argv[2] || 'C:/consonance-scratch/e-l318/wt/app/home/settings/schema.js';
const AINI = require(A + 'inimap.json');

// ---- O's marks: page -> line -> mark
const marks = {};
{ const t = fs.readFileSync(LH + 'exo_memory/research/cm_drive_parity_table_2026-12-09.md', 'utf8'); const app = t.slice(t.indexOf('## Appendix'));
  let page = null;
  for (const l of app.split('\n')) {
    const p = l.match(/^- \*\*(\w+)\*\*/); if (p) { page = p[1]; marks[page] = marks[page] || {}; continue; }
    const m = l.match(/^\s+- (yes|no|heading|his call)(?: \((\w+)\))?: (.*)$/); if (!m || !page) continue;
    for (const n of m[3].match(/:(\d+)/g) || []) marks[page][+n.slice(1)] = { mark: m[1], rule: m[2] || '' };
  } }
// his answers, 07:16: call 5 yes -> online messages (H2) and developer apps (H3) are in; H1 (downshift protection) was not asked, so it stays out
const KEEP = (m) => m && (m.mark === 'yes' || (m.mark === 'his call' && (m.rule === 'H2' || m.rule === 'H3')));

// ---- A's walker lines
const PAGE_TITLES = { AcSettingsVideo: 'Video', AcSettingsView: 'View & UI', AcSettingsAudio: 'Audio', AcSettingsControls: 'Controls', AcSettingsGeneral: 'Miscellaneous',
  AcSettingsSystem: 'System', AcSettingsChaseCamera: 'Chase camera', AcSettingsControls_Wheel_Buttons: 'Controls · Wheel buttons', AcSettingsControls_Wheel_ForceFeedback: 'Controls · Force feedback',
  AcSettingsControls_Wheel_System: 'Controls · Wheel system', AcSettingsControls_Keyboard_Main: 'Controls · Keyboard', AcSettingsControls_Controller_Main: 'Controls · Gamepad', AcSettingsControls_Controller_Buttons: 'Controls · Gamepad buttons' };
const rows = [], skipped = { no: 0, his: 0, unmarked: 0 };
for (const f of ['pages.out', 'controls.out']) {
  let page = null, heading = null;
  for (const l of fs.readFileSync(A + f, 'utf8').split('\n')) {
    const p = l.match(/^== (\w+)\.xaml/); if (p) { page = p[1]; heading = null; continue; }
    const h = l.match(/^\s+:\d+ ### (.*?):?\s*$/); if (h) { heading = h[1]; continue; }
    const r = l.match(/^\s+:(\d+) <([\w:]+)> (.*?) (\w+)=([\w.]+) -> (\S+) (.*)$/); if (!r || !page) continue;
    const [, line, ctl, labelPart, attr, binding, ini, rest] = r;
    const m = (marks[page] || {})[+line];
    if (!KEEP(m)) { if (m && m.mark === 'no') skipped.no++; else if (m && m.mark === 'his call') skipped.his++; else if (!m) skipped.unmarked++; continue; }
    const label = (labelPart.match(/"([^"]*)"/) || [, ''])[1].replace(/^~/, '').replace(/:\s*$/, '');
    const lr = labelPart.match(/range (-?[\d.]+)\.\.(-?[\d.]+)/);
    rows.push({ src: 'A', page, line: +line, ctl, label, attr, binding, ini, rest, heading, rule: m.rule, labelRange: lr });
  }
}
// ---- E's six pages (the AC ones A left), from cmfields.json
const EF = require(E + 'cmfields.json'), EINI = require(E + 'inimap.json');
for (const x of EF.filter((x) => x.tab === 'Assetto Corsa' && x.where.kind === 'AC')) {
  const page = path.basename(x.file, '.xaml'), r = x.where.read;
  rows.push({ src: 'E', page, title: x.page, line: x.line, ctl: x.attr === 'IsChecked' ? 'CheckBox' : x.attr, label: (x.label || '').replace(/ ¹$/, ''), attr: x.attr, binding: x.binding,
    ini: (x.where.ini || '').replace(/\\/g, '/'), rest: r ? `[${r.section}] ${r.key} r:${r.line}` : 'NO INI KEY FOUND', heading: x.heading, cls: x.where.cls, read: r });
}

// ---- resolve each row: file, section, key, kind, choices, range, scale, writable
const xamlCache = {};
const xamlLines = (page) => xamlCache[page] || (xamlCache[page] = fs.existsSync(XAML + page + '.xaml') ? fs.readFileSync(XAML + page + '.xaml', 'utf8').split('\n') : []);
function sliderRange(page, line) {
  const L = xamlLines(page);
  for (let i = Math.max(0, line - 1); i < Math.min(L.length, line + 8); i++) {
    const s = L.slice(i, i + 3).join(' ');
    if (/<Slider\b/.test(L[i])) {
      const g = (k) => { const m = s.match(new RegExp('\\b' + k + '="([-\\d.]+)"')); return m ? +m[1] : null; };
      return { min: g('Minimum'), max: g('Maximum'), step: g('TickFrequency') || g('SmallChange') };
    }
  }
  return null;
}
function readOf(r) {
  if (r.read) return r.read;
  const cls = Object.keys(AINI).find((c) => AINI[c].ini === path.basename(r.ini)) || null;
  const m = r.rest.match(/^\[([^\]]+)\] (\S+)(?: \([^)]*\))? r:(\d+)/); if (!m || !cls) return null;
  return AINI[cls].reads.find((x) => x.line === +m[3] && x.key === m[2]) || { line: +m[3], section: m[1], key: m[2], fn: '?', rest: '?' };
}
// ---- THE READ, FROM CM'S OWN SOURCE LINE (inimap.json drops a leading "!", so it cannot be trusted for the sense of a bool):
// Prop = [!]Ini["SEC"].GetX("KEY", <literal or same-file const>)[.ToIntPercentage() | * 100d | * 100];   anything else -> null (read only)
const CLS_DIR = E + 'actools/AcManager.Tools/Helpers/AcSettings/';
const clsFileFor = (r) => { if (r.cls && EINI[r.cls]) return EINI[r.cls].file; const c = Object.keys(AINI).find((k) => AINI[k].ini === path.basename(r.ini) && AINI[k].system === /^system\//.test(r.ini)); return c ? AINI[c].file : null; };
function sourceRead(r, rd) {
  const file = clsFileFor(r); if (!file || !fs.existsSync(CLS_DIR + file)) return null;
  const L = fs.readFileSync(CLS_DIR + file, 'utf8').split('\n'), line = L[rd.line - 1] || '';
  const m = line.match(/^\s*\w+\s*=\s*(!?)(?:Ini|\w+)(?:\["([^"]+)"\])?\.(GetBool|GetInt|GetDouble|GetFloat|GetNonEmpty|GetPossiblyEmpty|GetString|GetEntry|GetOrCreateEntry)\("([^"]+)",\s*([^;]*?)\)(\.ToIntPercentage\(\)|\s*\*\s*100d?)?;\s*$/);
  if (!m || m[4] !== rd.key) return null;
  let def = m[5].trim();
  if (/Entry$/.test(m[3])) return { fn: m[3], invert: false, scale: 1, def: null, file, line: rd.line };
  const cst = def.match(/^([A-Za-z_]\w*)$/); if (cst && !/^(true|false)$/.test(def)) { const c = L.map((x) => x.match(new RegExp('const \\w+ ' + cst[1] + '\\s*=\\s*([^;]+);'))).find(Boolean); if (!c) return null; def = c[1].trim(); }
  if (!/^(true|false|-?[\d.]+[dDfF]?|@?"[^"]*")$/.test(def)) return null;
  return { fn: m[3], invert: m[1] === '!', scale: m[6] ? 100 : 1, def: /^(true|false)$/.test(def) ? def === 'true' : /"/.test(def) ? def.replace(/^@?"|"$/g, '') : parseFloat(def), file, line: rd.line };
}
const out = [], readonly = [], seen = new Set();
for (const r of rows) {
  const rd = readOf(r);
  const base = { page: r.page, title: r.title || PAGE_TITLES[r.page] || r.page, heading: r.heading || '', label: r.label || r.binding.split('.').pop(), src: `${r.page}.xaml:${r.line}` };
  if (!rd || /^w:|NO INI KEY/.test(r.rest)) { readonly.push({ ...base, why: /^w:/.test(r.rest) ? 'computed from several keys' : 'no ini key of its own', file: r.ini || null }); continue; }
  const sr0 = sourceRead(r, rd); const fn = sr0 ? sr0.fn : (rd.fn || '?'), rest = String(rd.rest || '').trim(); const lit = sr0 ? [null, String(sr0.def), sr0.scale === 100 ? '*100' : null] : null;
  const dupKey = r.ini + '|' + rd.section + '|' + rd.key; if (seen.has(dupKey)) continue;
  const isEntry = /Entry/.test(fn), isBool = fn === 'GetBool', isNum = /GetInt|GetDouble|GetFloat/.test(fn), isStr = /GetNonEmpty|GetPossiblyEmpty|GetString/.test(fn);
  if (!sr0 || !(isBool || isNum || isStr || isEntry)) { readonly.push({ ...base, file: r.ini, section: rd.section, key: rd.key, why: `read is computed (${fn}${rest ? ' ' + rest.slice(0, 40) : ''})` }); continue; }
  if (/^__/.test(rd.section) || /^__/.test(rd.key)) { readonly.push({ ...base, file: r.ini, section: rd.section, key: rd.key, why: 'CM\'s or CSP\'s own key inside AC\'s file' }); seen.add(dupKey); continue; }
  seen.add(dupKey);
  const row = { ...base, src: base.src + ' · ' + sr0.file + ':' + sr0.line, invert: sr0.invert || undefined, file: r.ini.replace(/^cfg\//, 'cfg/').replace(/^system\/cfg\//, 'system/cfg/'), section: rd.section, key: rd.key, read: `${rd.line}` };
  if (isBool) { row.kind = 'bool'; row.def = sr0.invert ? !sr0.def : sr0.def; }
  else if (isEntry || /items=|choices\(/.test(r.rest)) {
    row.kind = 'choice';
    const inl = r.rest.match(/choices\(\d+\): (.*)$/);
    let items = inl ? inl[1].split(' | ') : null;
    if (!items) { const it = r.rest.match(/items=[\w.]+?\.(\w+)/); const cls = Object.keys(AINI).find((c) => AINI[c].choices && it && AINI[c].choices[it[1]]); items = cls ? AINI[cls].choices[it[1]].items : null; }
    if (!items) { readonly.push({ ...base, file: r.ini, section: rd.section, key: rd.key, why: 'choice list not found' }); continue; }
    row.choices = items.map((s) => { const i = s.indexOf('='); return { v: s.slice(0, i).replace(/^@?"|"$/g, ''), label: s.slice(i + 1).replace(/^@?"|"$/g, '').replace(/^string\.Format\(.*?, @?"([^"]*)".*$/, '$1 (experimental)').replace(/\s*\($/, '') }; })
      .filter((c) => c.v !== '' && !/[(){}]/.test(c.v));
    if (!row.choices.length) { readonly.push({ ...base, file: r.ini, section: rd.section, key: rd.key, why: 'choice values are computed' }); continue; }
  } else if (isNum) {
    row.kind = 'number'; row.int = /GetInt/.test(fn); row.scale = sr0.scale; row.def = sr0.def * sr0.scale;
    const ar = r.rest.match(/range (-?[\d.]+)\.\.(-?[\d.]+)/) || (r.labelRange || null); const sr = sliderRange(r.page, r.line) || (ar ? { min: +ar[1], max: +ar[2] } : null); if (sr) Object.assign(row, Object.fromEntries(Object.entries(sr).filter(([, v]) => v != null)));
  } else { row.kind = 'text'; row.def = lit ? lit[1].replace(/^@?"|"$/g, '') : ''; }
  out.push(row);
}
// the language row, checked by hand at L317 (SettingsLocale.xaml:101-103, LauncherSettings.cs:78); its choices are AC's language folders, read at run time
out.push({ page: 'SettingsLocale', title: 'Miscellaneous', heading: 'Language', label: 'Assetto Corsa language', src: 'SettingsLocale.xaml:103', file: 'cfg/launcher.ini', section: 'WINDOW', key: 'LANGUAGE', read: '78', kind: 'language', def: 'en' });

// ---- CM's own tab: mirrored read only, with its Values.data key when there is one
const cmOwn = EF.filter((x) => x.tab === 'Content Manager' && x.where.kind === 'CM' && x.where.key)
  .map((x) => ({ page: x.page, heading: x.heading || '', label: (x.label || x.binding.split('.').pop()).replace(/ ¹$/, ''), key: x.where.key, src: `${path.basename(x.file)}:${x.line}` }));

const order = ['Video', 'View & UI', 'Audio', 'Controls', 'Controls · Wheel buttons', 'Controls · Force feedback', 'Controls · Wheel system', 'Controls · Keyboard', 'Controls · Gamepad', 'Controls · Gamepad buttons', 'Miscellaneous', 'System', 'Python Apps', 'App windows', 'Chase camera', 'Damage displayer', 'Fanatec'];
out.sort((a, b) => (order.indexOf(a.title) + 1 || 99) - (order.indexOf(b.title) + 1 || 99));
const files = [...new Set(out.map((r) => r.file))].sort();
const text = `// app/home/settings/schema.js: GENERATED by pane E's gen-schema.js (L318; kept in the lighthouse repo, exo_memory/research/l318_gen_schema.js). Do not edit by hand: re-run it.
// The hub's Settings rows. Sources: A's L314 map of CM's Assetto Corsa tab and E's L317 map (lighthouse exo_memory/research/cm_acsettings_map_2026-12-09.md,
// cm_settings_map2_2026-12-09.md), at gro-ove/actools e5e5c94, kept to the rows O's parity table marks yes for T-180s, plus his 07:16 "5. yes" (online
// messages, developer apps). A row is writable only where CM reads one plain key; every other AC row is mirrored read only, and CM's own tab
// (its private Values.data) is mirrored read only with "open in Content Manager".
//   rows      [{ page, title, heading, label, src, file, section, key, read, kind: bool|choice|number|text|language, def, choices?, min?, max?, step?, int?, scale? }]
//   readonly  [{ title, heading, label, src, why, file? }]          AC rows the hub shows but does not write
//   cmOwn     [{ page, heading, label, key, src }]                    CM's own tab, read only
//   files     the AC files the rows write (the native side's allow-list must hold every one)
(function () {
'use strict';
const SCHEMA = ${JSON.stringify({ rows: out, readonly, cmOwn, files }, null, 0).replace(/\},\{/g, '},\n{')};
if (typeof module !== 'undefined' && module.exports) module.exports = SCHEMA;
else if (typeof window !== 'undefined') window.T180HubSettingsSchema = SCHEMA;
})();
`;
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, text);
const byKind = {}; for (const r of out) byKind[r.kind] = (byKind[r.kind] || 0) + 1;
const byTitle = {}; for (const r of out) byTitle[r.title] = (byTitle[r.title] || 0) + 1;
console.log(JSON.stringify({ writable: out.length, readonly: readonly.length, cmOwn: cmOwn.length, skipped, byKind, byTitle, files }, null, 1));
