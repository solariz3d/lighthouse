// foot.js <line folder> <run>...: lap_numbers' own figures from row 300 to 9600 or the end, for a record that counts a lap at the start line too
const L = 'C:/consonance-scratch/e-l420/driver/real/', { numbers, ofRun, say } = require(L + 'lap_numbers.js'), { road } = require(L + 'hands_laps.js'), fs = require('fs');
const [folder, ...runs] = process.argv.slice(2), f = (k) => folder + '/' + fs.readdirSync(folder).find((x) => x.startsWith(`t180_${k}_`)), R = road(f('profile'), f('up'));
for (const r of runs) { const S = ofRun(r, R, 13), q = S.filter((s) => s.row > 300 && s.row < R.n - 20).length > 100 ? 0 : 1; console.log(say(r.split('/').slice(-3, -2) + (q ? ' (counted one lap on)' : ''), numbers(S, R.n, null, [300 + q * R.n, 9600 + q * R.n]), null)); }
