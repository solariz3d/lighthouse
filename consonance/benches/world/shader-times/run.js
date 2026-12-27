'use strict';
/* run.js: HOW LONG ONE SHADER OF THE HUB TAKES, ALONE. In the hub several are built at once beside everything else, so the time in a record is mostly waiting. Here an empty page
 * asks the card for one pipeline of the record after another, and none begins before the last is done. */
const fs = require('fs'), path = require('path'), http = require('http');
const { launch } = require('../../lib/hubworld.js'), T = require('../../lib/tree.js');

/** the pipelines to time: one for each text, the slowest of the record first. pick: words, one of which the label or the fragment text must hold */
function chosen(record, { pick = '', top = 20 } = {}) {
  const words = pick.split('|').map((w) => w.trim()).filter(Boolean), seen = new Set(), out = [];
  for (const p of [...record.pipes].filter((p) => p.f !== null && p.to !== null).sort((a, b) => (b.to - b.from) - (a.to - a.from))) {
    const code = record.texts[p.f]; if (seen.has(p.f) || (words.length && !words.some((w) => p.label.includes(w) || code.includes(w)))) continue; seen.add(p.f); if (out.length === top) break;
    out.push({ label: p.label.replace(/^renderPipeline_/, ''), was: Math.round(p.to - p.from), at: Math.round(p.from - record.opened), state: JSON.parse(p.state), v: record.texts[p.v], f: code }); }
  return out;
}
/** the text with one number in it that no other round has: what it draws is a millionth brighter, and no store knows it. null where the text has no such end */
function anew(code, k) { const at = code.lastIndexOf('return output;'), to = /output\.(color|m0|\w+) = vec4<f32>/.exec(code); return at < 0 || !to ? null : `${code.slice(0, at)}output.${to[1]} = output.${to[1]} * ${(1 + k * 1e-6).toFixed(7)};\n\t${code.slice(at)}`; }
/** the text with one part emptied, a row for each: every function but main gives nought, every branch and loop of main that is at least `least` lines long is empty. What the time falls by is what the
 *  part costs, with whatever only it needed; so two rows do not add up. [{ part, line, lines, code }] */
function without(code, least = 8) {
  const L = code.split('\n'), out = [], endOf = (i) => { let n = 0; for (let k = i; k < L.length; k++) { for (const c of L[k].replace(/\/\/.*/, '')) n += c === '{' ? 1 : c === '}' ? -1 : 0; if (n <= 0 && k > i) return k; } return L.length - 1; }, cut = (i, k, put = []) => [...L.slice(0, i + 1), ...put, ...L.slice(k)].join('\n');
  const at = L.findIndex((l) => /^\s*fn main\b/.test(l)); if (at < 0) return out;
  for (let i = 0; i < at; i++) { const m = /^\s*fn (\w+)\s*\(.*->\s*([\w<>]+)\s*{/.exec(L[i]); if (!m) continue; const k = endOf(i); out.push({ part: 'function ' + m[1], line: i + 1, lines: k - i, code: cut(i, k, [`return ${m[2]}();`]) }); }
  let open = at; while (!/{\s*$/.test(L[open])) open++;
  for (let i = open + 1; i < L.length; i++) { if (!/^\s*(if|for|while|loop)\b.*{\s*$/.test(L[i])) continue; const k = endOf(i); if (k - i < least) continue; out.push({ part: L[i].trim().slice(0, 90), line: i + 1, lines: k - i, code: /^\s*(for|while|loop)/.test(L[i]) ? [...L.slice(0, i), ...L.slice(k + 1)].join('\n') : cut(i, k) }); }
  return out;
}
const calls = (code) => { const n = {}; for (const m of code.matchAll(/\b(texture\w+|hubNoise\w*|mx_\w+|loop|for)\b\s*[({]/g)) n[m[1]] = (n[m[1]] || 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 5).map((e) => e.join(' ')).join(', '); };
const middle = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];

const IN_PAGE = {
  open: async () => { const a = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); if (!a) return 'no card'; const lim = {}; for (const k in a.limits) if (typeof a.limits[k] === 'number' && !/Subgroup/i.test(k)) lim[k] = a.limits[k]; window.D = await a.requestDevice({ requiredFeatures: [...a.features], requiredLimits: lim }); return ''; },
  build: async ({ state: s, v, f }) => { const D = window.D; D.pushErrorScope('validation'); const t = performance.now(); let bad = '', cut = 0; try {
    const vm = D.createShaderModule({ code: v }), fm = D.createShaderModule({ code: f }); cut = performance.now() - t; await D.createRenderPipelineAsync({ layout: 'auto', vertex: { module: vm, buffers: s.points }, fragment: { module: fm, targets: s.colours }, primitive: s.shape, ...(s.depth ? { depthStencil: s.depth } : {}), multisample: s.samples }); } catch (e) { bad = String(e.message).slice(0, 300); }
    const ms = performance.now() - t, w = await D.popErrorScope(); if (bad || w) for (const code of [v, f]) for (const m of (await D.createShaderModule({ code }).getCompilationInfo()).messages) if (m.type === "error") { bad = `line ${m.lineNum}: ${m.message.slice(0, 300)}`; break; } return { ms, cut, bad: bad || (w ? w.message.slice(0, 300) : '') }; } };

async function run({ inputs, out, log }) {
  const files = T.list(inputs.records), top = Number(inputs.top || 20), rounds = Number(inputs.rounds || 3), most = inputs.most ? Number(inputs.most) : null, fresh = inputs.anew !== 'no', seconds = Number(inputs.seconds || 3600); if (!(seconds > 0)) throw T.refuse('seconds is a number above 0');
  if (![top, rounds].every((n) => Number.isInteger(n) && n > 0) || (most !== null && !(most > 0))) throw T.refuse('top and rounds are whole numbers above 0, most is a number of ms above 0');
  const jobs = files.map((f) => { let r; try { r = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { throw T.refuse(`${f} cannot be read as a record: ${e.message}`); } if (!Array.isArray(r.texts) || !Array.isArray(r.pipes)) throw T.refuse(f + ' holds no texts and pipes: it is no record of shader-kinds'); return { f, list: chosen(r, { pick: inputs.pick || '', top }) }; });
  for (const j of jobs) if (!j.list.length) throw T.refuse(`${j.f}: no pipeline in it answers to "${inputs.pick}"`);
  if (inputs.parts === 'yes') for (const j of jobs) j.list = j.list.flatMap((p) => [p, ...without(p.f).sort((a, b) => b.lines - a.lines).map((q) => ({ ...p, f: q.code, part: `${q.part} (line ${q.line}, ${q.lines} long)` }))]);
  const server = http.createServer((q, a) => { a.setHeader('content-type', 'text/html'); a.end('<title>zz-headless-test</title>'); }); await new Promise((r) => server.listen(0, '127.0.0.1', r)); let browser; let late = 0; const seed = Math.floor(Math.random() * 40000) + 1; let bad = false;
  try {
    browser = await launch([400, 300]); const page = await browser.newPage(); await page.goto(`http://127.0.0.1:${server.address().port}/`); const no = await page.evaluate(IN_PAGE.open); if (no) throw T.refuse(no);
    for (const j of jobs) for (const p of j.list) p.ms = []; const end = Date.now() + seconds * 1000;
    for (let k = 0; k < rounds; k++) for (const [n, j] of jobs.entries()) for (const [i, p] of j.list.entries()) { if (Date.now() > end) { late++; continue; } const f = fresh ? anew(p.f, seed + k * 997 + n * 31 + i) : p.f; if (f === null) { p.bad = 'its end is not known, so it cannot be made anew: ask with anew no'; continue; } const r = await page.evaluate(IN_PAGE.build, { state: p.state, v: p.v, f }); if (r.bad) p.bad = r.bad; else p.ms.push(r.ms); }
  } finally { if (browser) await browser.close(); server.close(); }
  const sheet = jobs.map(({ f, list }) => ({ file: f, rows: list.filter((p) => p.ms.length || p.bad).map((p) => ({ label: p.label, part: p.part || '', ms: p.ms.length ? Math.round(middle(p.ms)) : null, least: Math.round(Math.min(...p.ms)), most: Math.round(Math.max(...p.ms)), was: p.was, at: p.at, chars: p.f.length, calls: calls(p.f), bad: p.bad || '' })).sort((a, b) => (b.ms || 0) - (a.ms || 0)) }));
  if (inputs.parts === 'yes') for (const s of sheet) { log(''); log(path.basename(s.file) + ': ms the whole takes less with this part emptied'); for (const w of s.rows.filter((r) => !r.part)) { log(`  ${w.label}: ${w.ms} ms whole`); for (const r of s.rows.filter((r) => r.part && r.label === w.label).sort((a, b) => a.ms - b.ms)) log(r.bad ? `          ?  ${r.part}: cannot stand alone` : `     ${String(w.ms - r.ms).padStart(6)}  ${r.part}`); } }
  else for (const s of sheet) { log(''); log(`${path.basename(s.file)}: ms alone (least to most), ms in the record, seconds after the picture`); for (const r of s.rows) { if (r.bad) bad = true; log(r.bad ? `   NOT BUILT  ${r.label}: ${r.bad}` : `  ${String(r.ms).padStart(6)} (${r.least} to ${r.most})  ${String(r.was).padStart(5)}  ${(r.at / 1000).toFixed(1).padStart(6)}  ${r.label}  ${r.chars} characters  ${r.calls}`); } }
  if (late) log(`the ${seconds} s were over: ${late} builds were not begun, those last in the list`);
  const over = most === null ? [] : sheet.at(-1).rows.filter((r) => r.ms > most); if (most !== null) log(over.length ? `OVER THE MARK of ${most} ms: ${over.length}` : `under the mark of ${most} ms`);
  fs.writeFileSync(path.join(out, 'shader-times.json'), JSON.stringify(sheet, null, 1)); return (bad && inputs.parts !== 'yes') || over.length ? 1 : 0;
}
module.exports = { run, chosen, anew, without, leftIn: () => [] };
