'use strict';
/* page.js: what a visit of several parts found, as one page: a table with a row a part, then every picture with the figures of its stop. Parts in, text out. */
const { mostOf } = require('./memory.js');
const safe = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'), n = (v, d = 0) => (Number.isFinite(v) ? v.toFixed(d) : '?');
const clock = (h) => { if (!Number.isFinite(h)) return '?'; const m = Math.round(h * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
/** the slowest stop of a tour, by its mean */
const slowest = (stops) => stops.filter((s) => s.time).reduce((a, s) => (!a || s.time.mean > a.time.mean ? s : a), null);
const CSS = 'body{margin:24px;background:#17181b;color:#e8e6e1;font:15px/1.45 "Segoe UI",sans-serif}h1{font-size:22px}h2{font-size:18px;margin:32px 0 8px}table{border-collapse:collapse}td,th{padding:6px 14px 6px 0;text-align:left;border-bottom:1px solid #3a3c42;vertical-align:top}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(440px,1fr));gap:14px}figure{margin:0}img{width:100%;display:block;background:#000}figcaption{color:#b9b6ae;padding-top:4px}.bad{color:#ff9d7a}pre{white-space:pre-wrap;color:#b9b6ae}';
function row(p) {
  const run = p.run, stops = run?.tour?.stops || [], m = mostOf(run?.memory), s = slowest(stops);
  return `<tr><td>${safe(p.name)}</td><td${p.ok || p.state === 'not needed' || p.state === 'waiting' ? '' : ' class="bad"'}>${safe(p.state)}${p.why ? '<br>' + safe(p.why) : ''}</td><td>${run ? (p.first && p.first !== run ? `first ${p.first.load === null ? 'never done' : n(p.first.load) + ' s'}, then ` : '') + (run.load === null ? 'never done' : n(run.load) + ' s') : ''}</td><td>${s ? `${n(1000 / s.time.mean)} a second at ${safe(s.name)}<br>99 of 100 under ${n(s.time.p99, 1)} ms` : ''}</td><td>${run ? `${n(m.game, 1)} GB, card ${n(m.card, 1)} GB, ${n(m.free, 1)} GB left` : ''}</td><td>${run?.tour ? clock(run.tour.hour) : ''}</td><td>${p.back ? (p.back.ok ? 'yes, ' + p.back.files + ' files' : '<span class="bad">NO: ' + safe(p.back.why.join('; ')) + '</span>') : ''}</td></tr>`;
}
function pageOf(parts) {
  const pictures = (p) => (p.run?.tour?.stops || []).flatMap((s) => [s, ...(s.again ? [{ name: s.name + '-again', picture: s.again }] : [])]).map((s) => `<figure>${s.picture === 'taken' ? `<a href="${safe(p.name)}/pictures/${safe(s.name)}.jpg"><img loading="lazy" src="${safe(p.name)}/pictures/${safe(s.name)}.jpg" alt="${safe(s.name)}"></a>` : '<p class="bad">no picture: ' + safe(s.picture || 'none') + '</p>'}<figcaption>${safe(s.name)}${s.time ? `: ${n(1000 / s.time.mean)} frames a second, ${n(s.time.mean, 1)} ms, worst ${n(s.time.worst, 1)}` : ''}</figcaption></figure>`).join('\n');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>The visit to the game</title><style>${CSS}</style><h1>The visit to the game</h1>\n<table><tr><th>part</th><th>how it went</th><th>loading</th><th>slowest stop</th><th>most memory</th><th>hour in the game</th><th>all files back</th></tr>\n${parts.map(row).join('\n')}</table>\n${parts.filter((p) => p.run).map((p) => `<h2>${safe(p.name)}</h2>\n<div class="grid">${pictures(p)}</div>${p.telling?.length ? `<pre>${safe(p.telling.join('\n'))}</pre>` : ''}`).join('\n')}</html>\n`;
}
module.exports = { pageOf, clock, slowest };
