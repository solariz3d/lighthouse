// sum.js <file.out>...: for split outputs (lines "label {json}" or bare "{json}" = base), per label: n, and min / median / max of each field
const fs = require('fs');
for (const f of process.argv.slice(2)) {
  const by = {};
  for (const l of fs.readFileSync(f, 'utf8').trim().split('\n')) { const m = /^(\w+)?\s*(\{.*\})$/.exec(l.trim()); if (!m) continue; (by[m[1] || 'base'] = by[m[1] || 'base'] || []).push(JSON.parse(m[2])); }
  for (const [k, rows] of Object.entries(by)) {
    const st = (key) => { const v = rows.map((r) => r[key]).sort((a, b) => a - b), med = v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2; return `${v[0]}/${+med.toFixed(3)}/${v[v.length - 1]}`; };
    console.log(`${f} ${k} n=${rows.length} (min/median/max): ratioCold ${st('ratioCold')}; ratioWarm ${st('ratioWarm')}; coldMed ${st('coldMed')}; warmMed ${st('warmMed')}; earlyMed ${st('earlyMed')}; early95 ${st('early95')}`);
  }
}
