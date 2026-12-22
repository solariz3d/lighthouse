const { findKeys } = require(process.argv[2]);
const log = require('fs').readFileSync(0, 'utf8');
const hits = findKeys(log);
console.log(`lines read ${log.split('\n').length}, hits ${hits.length}` + (hits.length ? ' : ' + hits.map((h) => `${h.file}:${h.line} ${h.kind}`).join('; ') : ''));
