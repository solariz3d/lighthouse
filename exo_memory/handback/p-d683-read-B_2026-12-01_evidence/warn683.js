// warn683.js (pane B, D683 read): the export's warnings on one track, by kind, for a few apron settings (counts only)
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, F] = process.argv.slice(2), R = (p) => require(path.join(T, p));
const D = R('src/core/document.js'), { createCoreShell } = R('app/core/coreshell.js'), { makeExporter } = R('app/export/export.js');
(async () => {
  const ex = await makeExporter(async (rel) => fs.readFileSync(path.join(T, rel), 'utf8')), base = D.parse(fs.readFileSync(F, 'utf8'));
  const ALL = [['default', (d) => d], ['slope-0', (d) => D.setEdgeApronSlope(d, 0)], ['depth-3', (d) => D.setUndersideDepth(d, 3)], ['width-10', (d) => D.setEdgeApron(d, 10)], ['width-3', (d) => D.setEdgeApron(d, 3)], ['width-5', (d) => D.setEdgeApron(d, 5)]];
  for (const [tag, f] of ALL.filter((x) => !process.env.ONLY || process.env.ONLY.split(',').includes(x[0]))) {
    const sh = await createCoreShell({ autosaveMs: 0, exporter: ex }); sh.adopt(f(base));
    const r = sh.buildExport(base.closed ? {} : { test: true });
    const w = (r.result && (r.result.warnings || (r.result.report && r.result.report.warnings))) || []; if (tag === "default") console.log("result keys", Object.keys(r.result || {}).join(","));
    const kinds = {}; for (const x of w) { const k = String(x.code || x.kind || x.reason || x).split(':').slice(0, 2).join(':').slice(0, 60); kinds[k] = (kinds[k] || 0) + 1; }
    console.log(tag, 'keys', Object.keys(r).join(','), 'warnings', w.length, JSON.stringify(kinds));
  }
})().catch((e) => { console.error(e); process.exit(1); });
