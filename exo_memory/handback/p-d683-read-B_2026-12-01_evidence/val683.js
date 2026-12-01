// val683.js (pane B, D683 read, item 1): the CHECKER's answer for each track, as the live panel asks it (src/validate/index.js validate with passClearance on and the
// track's own apron settings as the shell gives them: width doc.edgeApronM or APRON_WIDTH_M, slope and depth the document's or undefined), every red, amber and
// info list hashed whole, on the path built as src/geom/path.js buildPath builds it. Run once per tree; val683cmp in cmp683.js compares. Counts and hashes only.
//   node val683.js <tree> <variant: none | deep (undersideDepthM 3, a red control where a road passes over another)> <out.json> <track files...>
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, VARIANT, OUT, ...FILES] = process.argv.slice(2), R = (p) => require(path.join(T, p));
const D = R('src/core/document.js'), { resolveDoc } = R('app/core/overlapjob.js'), P = R('src/geom/path.js'), { validate } = R('src/validate/index.js'), { APRON_WIDTH_M } = R('src/export/apron.js');
const VARY = { none: (d) => d, deep: (d) => D.setUndersideDepth(d, 3) }[VARIANT];
if (!VARY) throw new Error('unknown variant ' + VARIANT);
const h = (x) => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 24);
const out = [];
for (const f of FILES) {
  const id = path.basename(f).replace(/\.t180track$/, ''), row = { id: /^t\d\d$/.test(id) ? id : `fx${FILES.indexOf(f)}`, variant: VARIANT };
  const t0 = Date.now();
  try {
    const doc = VARY(D.parse(fs.readFileSync(f, 'utf8'))), r = resolveDoc(doc);
    if (!r.segments.length) { row.empty = true; } else {
      const pth = P.buildPath(r.segments, { start: r.start, closed: r.closed });
      const res = validate(pth, r.segments, { passClearance: true, apronM: doc.edgeApronM === undefined ? APRON_WIDTH_M : doc.edgeApronM, apronSlopeDeg: doc.edgeApronSlopeDeg, undersideDepthM: doc.undersideDepthM });
      row.n = { red: res.red.length, amber: res.amber.length, info: (res.info || []).length, passRed: res.red.filter((x) => x.reason === 'pass-clearance').length };
      row.h = { red: h(res.red), amber: h(res.amber), info: h(res.info || []), lap: h(res.lap || null), jumps: h(res.jumps || null) };
    }
  } catch (e) { row.error = `${e.name}: ${e.code || ''} ${String(e.message).slice(0, 80)}`.replace(/[A-Za-z]:[\\/][^ ]*/g, '<path>'); }
  row.ms = Date.now() - t0; out.push(row); console.error(row.id, row.error || JSON.stringify(row.n || 'empty'), row.ms);
  fs.writeFileSync(OUT, JSON.stringify(out));
}
