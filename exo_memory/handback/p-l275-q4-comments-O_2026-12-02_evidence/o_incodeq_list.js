// o_incodeq_list.js (scratch): the lines o_incodeq.js counts, listed with file:line: the person named and a quote opening
// within 40 chars after, at a position OUTSIDE every comment.  usage: node o_incodeq_list.js <tree> <list-file>
'use strict';
const fs = require('fs'); const { comments, langOf } = require('./o_strip.js');
const re = /(the user|the keeper|\bhis\b|\bhe\b)[^\n]{0,40}?:\s*\\?["'“]/gi;
for (const f of fs.readFileSync(process.argv[3], 'utf8').split('\n').filter(Boolean)) {
  const t = fs.readFileSync(process.argv[2] + '/' + f, 'utf8').split('\r\n').join('\n'), cs = comments(t, langOf(f));
  for (const m of t.matchAll(re)) {
    if (cs.some((c) => c.start <= m.index && m.index < c.end)) continue;
    const line = t.slice(0, m.index).split('\n').length, text = t.split('\n')[line - 1];
    console.log(f + ':' + line + ' | ' + text.trim().slice(0, 300));
  }
}
