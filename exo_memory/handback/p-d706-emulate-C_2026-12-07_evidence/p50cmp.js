// p50cmp.js (pane C, D706 emulate): the AI car's median |drift| per section (r9car.js's output) against his p50 there (P's r9c2.js table).
// usage: node p50cmp.js <r9c2.js> <r9car output>
const fs = require('fs'); const [tab, out] = process.argv.slice(2);
const S = eval(fs.readFileSync(tab, 'utf8').match(/const S = (\[\[[\s\S]*?\]\]);/)[1]);
const ai = fs.readFileSync(out, 'utf8').split(/\r?\n/).filter((l) => l.startsWith('section ')).map((l) => +l.match(/median \|drift\| ([\d.]+)/)[1]);
if (ai.length !== S.length) throw new Error(`sections: ${ai.length} read, ${S.length} in the table`);
const res = S.map((s, k) => ai[k] - s[2]), sr = [...res].sort((a, b) => a - b), n = sr.length;
console.log(`outside +-10 deg of his p50: ${res.filter((r) => Math.abs(r) > 10).length} of ${n}; AI below his p50 on ${res.filter((r) => r < 0).length}; signed median ${((sr[(n - 1) >> 1] + sr[n >> 1]) / 2).toFixed(1)}; most below ${sr[0].toFixed(1)}; most above ${sr[n - 1].toFixed(1)}; AI's largest median ${Math.max(...ai).toFixed(1)}; his largest p50 ${Math.max(...S.map((s) => s[2])).toFixed(1)}`);
