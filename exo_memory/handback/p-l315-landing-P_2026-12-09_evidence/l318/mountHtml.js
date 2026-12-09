// D707 landing (P): C §4.1, index.html: the Drive page emptied (its streak kept for page.js's tab wipe), the race column removed, drive's scripts before page.js
'use strict';
const fs = require('fs'), p = process.argv[2] + '/app/home/index.html';
let t = fs.readFileSync(p, 'utf8');
const eol = t.includes('\r\n') ? '\r\n' : '\n';
const cut = (a, b, put) => { const i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0 || t.indexOf(a, i + 1) >= 0) throw new Error(`not once: ${a}`); t = t.slice(0, i) + put + t.slice(j + b.length); };
cut('  <section class="page" data-tab="drive"><div class="streak"></div>', `  </section>${eol}${eol}${eol}  <section class="page" data-tab="media">`,
  `  <section class="page" data-tab="drive"><div class="streak"></div></section>${eol}${eol}  <section class="page" data-tab="media">`);
cut('<!-- THE RACE COLUMN:', `</aside>${eol}${eol}`, '');
cut('<script src="page.js"></script>', '<script src="page.js"></script>', `<script src="drive/session.js"></script><script src="drive/layer.js"></script>${eol}<script src="page.js"></script>`);
fs.writeFileSync(p, t);
console.log('index.html mounted');
