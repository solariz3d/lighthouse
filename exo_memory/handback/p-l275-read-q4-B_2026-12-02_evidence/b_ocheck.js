// b_ocheck.js (pane B, L275 Q4 read, C1): O's proof (o_check.js, from O's evidence folder, unmodified) re-run by me:
//  (1) on every changed file of a detached worktree at 8db0817; (2) on 20 files I chose (all .rs, the .html, two .css, the .js with the most
//  template literals and regex-looking slashes), three ways: as committed, with a code line appended to each (each must FAIL), and with a
//  comment appended to each (each must PASS). Every file is restored byte for byte after (checked).
//  usage: node b_ocheck.js <o_check.js> <worktree> <base> <outdir>
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [OC, tree, base, outdir] = process.argv.slice(2);
const CHOSEN = ['app/index.html', 'app/themes/aqua.css', 'app/themes/glass.css', 'src-tauri/src/ac.rs', 'src-tauri/src/backups.rs', 'src-tauri/src/kn5road.rs', 'src-tauri/src/lib.rs', 'src-tauri/src/reference.rs',
  'app/core/coreshell.js', 'app/test/texture-page.test.js', 'test/export_apron.test.js', 'src/core/extend.js', 'test/core_cup_fixtures.test.js', 'src/core/document.js', 'app/core/panel.js',
  'app/test/core-pieces-ui.test.js', 'app/test/share-install.test.js', 'app/test/theme.test.js', 'app/test/reference-panel.test.js', 'app/test/core-shell.test.js'];
const CODE = { js: '\n;void 0;\n', rs: '\nconst _B_L275: u8 = 0;\n', css: '\n.b-l275{}\n', html: '\n<b></b>\n' }, COMM = { js: '\n// b\n', rs: '\n// b\n', css: '\n/* b */\n', html: '\n<!-- b -->\n' };
const list = path.join(outdir, 'chosen.txt'); fs.writeFileSync(list, CHOSEN.join('\n') + '\n');
const run = (args, json) => { const r = spawnSync(process.execPath, ['--experimental-vm-modules', OC, tree, base, ...args, '--json', json], { encoding: 'utf8', maxBuffer: 1 << 26 }); let j = null; try { j = JSON.parse(r.stdout); } catch (e) { /* */ } return { code: r.status, j, err: (r.stderr || '').slice(0, 400) }; };
const sum = (j) => j && { changedFiles: j.changedFiles, byteEqualStripped: j.byteEqualStripped, failed: (j.failed || []).length };
const res = {};
res.all = (({ code, j, err }) => ({ code, ...sum(j), err }))(run([], path.join(outdir, 'oc_all.json')));
res.chosen = (({ code, j }) => ({ code, ...sum(j) }))(run(['--files', list], path.join(outdir, 'oc_chosen.json')));
const orig = Object.fromEntries(CHOSEN.map((f) => [f, fs.readFileSync(path.join(tree, f))]));
const ext = (f) => { const e = f.split('.').pop(); return e; };
try {
  for (const [kind, add] of [['code', CODE], ['comment', COMM]]) {
    for (const f of CHOSEN) fs.writeFileSync(path.join(tree, f), Buffer.concat([orig[f], Buffer.from(add[ext(f)])]));
    const { code, j } = run(['--files', list], path.join(outdir, `oc_${kind}.json`));
    const failed = new Set(((j && j.failed) || []).map((r) => r.f || r));
    res[kind] = { code, ...sum(j), caught: CHOSEN.filter((f) => failed.has(f)).length, notCaught: CHOSEN.filter((f) => !failed.has(f)) };
    for (const f of CHOSEN) fs.writeFileSync(path.join(tree, f), orig[f]);
  }
} finally { for (const f of CHOSEN) fs.writeFileSync(path.join(tree, f), orig[f]); }
res.restored = CHOSEN.every((f) => Buffer.compare(fs.readFileSync(path.join(tree, f)), orig[f]) === 0);
fs.writeFileSync(path.join(outdir, 'b_ocheck.json'), JSON.stringify(res, null, 1)); console.log(JSON.stringify(res, null, 1));
