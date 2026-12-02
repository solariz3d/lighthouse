// collect.js <out.txt>: pane C, L274 reader. Gathers every quote the record attributes to him: lines in the room (lighthouse at ac3e524d, exo_memory)
// and in the builder (98ff3b0: source comments and the old CHANGELOG) where a quote follows "the keeper", "the user", "his word(s)", "he said", "he
// asked", "he wrote", "he reported" or "his reply" within 80 characters. Prints counts; writes one quote per line.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process');
const OUT = process.argv[2];
const ATTR = /(the keeper|the user|his words?|he said|he asked|he wrote|he reported|his reply|his catch|reported by|keeper's word|in his words)[^"“\n]{0,80}["“]([^"”\n]{6,400})["”]/gi;
const grab = (repo, sha, paths, pat) => {
  const r = spawnSync('git', ['-C', repo, 'grep', '-h', '-i', '-E', pat, sha, '--', ...paths], { encoding: 'utf8', maxBuffer: 1 << 28 });
  return (r.stdout || '').split('\n');
};
const PAT = '(the keeper|the user|his words?|he said|he asked|he wrote|he reported|his reply|his catch|reported by|in his words).{0,80}["“]';
const qs = [];
const take = (lines) => { for (const l of lines) for (const m of l.matchAll(ATTR)) qs.push(m[2]); };
const room = grab('C:/Consonance/lighthouse', 'ac3e524d', ['exo_memory/briefs', 'exo_memory/journal', 'exo_memory/loop', 'exo_memory/librarian', 'exo_memory/handback'], PAT);
take(room); const nRoom = qs.length;
const builder = grab('C:/Users/zackn/Downloads/t180-track-builder', '98ff3b0', ['.'], PAT);
take(builder);
const uniq = [...new Set(qs.map((q) => q.trim()))];
fs.writeFileSync(OUT, uniq.join('\n') + '\n');
console.log(`room lines ${room.length}, quotes ${nRoom}; builder lines ${builder.length}, quotes ${qs.length - nRoom}; unique ${uniq.length}`);
