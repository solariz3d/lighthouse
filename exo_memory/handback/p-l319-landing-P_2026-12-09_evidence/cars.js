// cars.js <file>: counts lines naming any of his AC car or skin folder names (>=4 chars); prints counts only, never a name
const fs = require('fs'), path = require('path');
const CARS = 'G:/SteamLibrary/steamapps/common/assettocorsa/content/cars';
const names = new Set();
for (const d of fs.readdirSync(CARS, { withFileTypes: true })) { if (!d.isDirectory()) continue;
  if (/t180/i.test(d.name)) { names.add(d.name.toLowerCase());
    const s = path.join(CARS, d.name, 'skins'); if (fs.existsSync(s)) for (const k of fs.readdirSync(s, { withFileTypes: true })) if (k.isDirectory() && k.name.length >= 4) names.add(k.name.toLowerCase()); } }
const all = fs.readFileSync(process.argv[2], 'latin1').toLowerCase().split('\n');
const hit = [...names].filter((n) => all.some((l) => l.includes(n)));
console.log(`car/skin names: ${names.size} checked (t180 folders + their skins), ${hit.length} found` + (hit.length ? ` (lengths ${hit.map((n) => n.length).join(',')})` : ''));
