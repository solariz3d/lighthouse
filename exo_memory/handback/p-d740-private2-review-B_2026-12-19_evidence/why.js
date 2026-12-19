// Port of A's normalisation (kept form and resolved form), to show WHAT the new rule matched on a line.
const fs = require('fs'), rl = require('readline');
function forms(text) {
  const t = text.toLowerCase().split('%5c').join('/').split('%2f').join('/').split('\\').join('/');
  const segs = t.split('/').map(s => s === '..' ? s : s.replace(/[. ]+$/, '')).filter(s => s);
  const res = []; for (const s of segs) { if (s === '..') res.pop(); else res.push(s); }
  return [segs.join('/'), res.join('/')];
}
const [f, ...ns] = process.argv.slice(2); const want = new Set(ns.map(Number));
(async () => { let i = 0, buf = ""; const it = async function* () { for await (const c of fs.createReadStream(f, {encoding: "utf8"})) { buf += c; let k; while ((k = buf.indexOf("\n")) >= 0) { yield buf.slice(0, k).replace(/\r$/, ""); buf = buf.slice(k + 1); } } yield buf; }; for await (const ln of it()) { i++; if (!want.has(i)) continue;
  for (const [k, s] of forms(ln).entries()) { for (const needle of ['consonance/private', 'private/third_place']) { const j = s.indexOf(needle); if (j >= 0) {
    console.log(i, k ? 'resolved' : 'kept', JSON.stringify(s.slice(Math.max(0, j - 60), j + 40))); } } } } })();
