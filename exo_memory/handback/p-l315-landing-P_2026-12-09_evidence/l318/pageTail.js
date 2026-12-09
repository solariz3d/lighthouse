// D707 landing (P): page.js's start and its picture hooks after the Drive half moved to drive/layer.js (DRIVE is the mode's, its car chooser is the mode's)
'use strict';
const fs = require('fs'), p = process.argv[2] + '/app/home/page.js';
let t = fs.readFileSync(p, 'utf8');
const rep = (a, b) => { const i = t.indexOf(a); if (i < 0 || t.indexOf(a, i + 1) >= 0) throw new Error(`not once: ${a}`); t = t.slice(0, i) + b + t.slice(i + a.length); };
rep("home.scan().then(() => { watchResult(); return home.preferShownTrack(isShown); });", "home.scan().then(() => home.preferShownTrack(isShown));");
rep("if (params.get('go')) after(drive);", "if (params.get('go')) after(driveMode.drive);");
rep("if (fx === 'lights') after(drive);", "if (fx === 'lights') after(driveMode.drive);");
rep("after(() => { lightScale = 0; drive(); });", "after(() => { lightScale = 0; driveMode.drive(); });");
rep("after(() => sweep(stage));", "after(() => sweep(driveMode.world));");
rep("after(() => { $('#car-choose').open = true; });", "after(() => { $('[data-k=\"car-choose\"]', driveMode.root).open = true; });");
fs.writeFileSync(p, t);
console.log('page.js tail');
