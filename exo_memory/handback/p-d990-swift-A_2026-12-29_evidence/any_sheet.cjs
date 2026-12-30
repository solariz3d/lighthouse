'use strict';
// node any_sheet.cjs <whose_sheet.cjs> <checkout> <map> <model.kn5> <paint> : the colours the model's pieces of that paint take from EVERY model's sheet of that name, in load order
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'); const [, , src, checkout, dir, file, paint] = process.argv;
let code = fs.readFileSync(src, 'utf8'); code = code.slice(0, code.indexOf('console.log(`== ${file}'));   // its readers, without its report
const run = vm.runInThisContext(`(function(require, process, console){${code}\nreturn { users, sheet, colours, mine };})`);
const T = run((n) => require(n), { argv: ['', '', checkout, dir, file] }, console);
const seen = new Map(); for (const f of T.users(paint)) { const s = T.sheet(f, paint); const c = s ? T.colours(T.mine.get(paint), s) : 'no BC7 sheet'; if (!seen.has(c)) seen.set(c, []); seen.get(c).push(f); }
console.log(`== ${file} ${paint}`); for (const [c, fs_] of seen) console.log(`${c}   <- ${fs_.slice(0, 6).join(', ')}${fs_.length > 6 ? ` and ${fs_.length - 6} more` : ''}`);
