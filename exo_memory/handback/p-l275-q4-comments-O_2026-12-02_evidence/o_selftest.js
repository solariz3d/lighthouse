// o_selftest.js (scratch): validates o_strip.js's lexer on every .js file in scope: the stripped text must still parse
// (node's own parser, via vm.Script / a module compile) wherever the original parses. A misread regex or string would
// usually leave a fragment that no longer parses. Also counts comments.  usage: node o_selftest.js <tree> <list-file>
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { comments, strip, langOf } = require('./o_strip.js');
const [tree, list] = process.argv.slice(2);
const files = fs.readFileSync(list, 'utf8').split('\n').filter(Boolean);
const parses = (src) => { const body = src.replace(/^#!.*/, ''); try { new vm.Script('(function(){' + body + '\n})'); return 'script'; } catch (e) { /* */ }
  try { new vm.SourceTextModule(body); return 'module'; } catch (e) { /* */ }
  try { new vm.Script(body); return 'script-top'; } catch (e) { return 'NO: ' + e.message; } };
let nC = 0, bad = [], lexErr = [], noParse = 0;
for (const f of files) {
  const t = fs.readFileSync(path.join(tree, f), 'utf8');
  let cs; try { cs = comments(t, langOf(f)); } catch (e) { lexErr.push(f + ': ' + e.message); continue; }
  nC += cs.length;
  if (langOf(f) !== 'js') continue;
  const p0 = parses(t); if (p0.startsWith('NO')) { noParse++; continue; }
  // a stronger lexer check than strip(): replace each comment by blanks of the same shape and parse
  let r = '', at = 0; for (const c of cs) { r += t.slice(at, c.start) + c.text.replace(/[^\n]/g, ' '); at = c.end; } r += t.slice(at);
  const p1 = parses(r); if (p1.startsWith('NO')) bad.push(f + ': ' + p1);
  // and each comment's text, if code, must not have been code: check comment starts with // or /*
  for (const c of cs) if (!/^\/[\/*]/.test(c.text)) bad.push(f + ': odd comment at line ' + c.line);
}
console.log(JSON.stringify({ files: files.length, comments: nC, lexErrors: lexErr, originalsThatDoNotParse: noParse, strippedThatStopParsing: bad }, null, 1));
