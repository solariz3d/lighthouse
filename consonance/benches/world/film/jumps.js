#!/usr/bin/env node
'use strict';
/* jumps.js: DOES THIS PART OF A FILM BLINK, AND WHERE, before a change and after it. For films this bench has made; no browser.
 *
 *   node consonance/benches/world/film/jumps.js <folder of frames> [<folder of frames> ...] [--crop x,y,w,h] [--zoom 4] [--map out.png]
 *
 *   crop   the part of the picture that is meant, in its own points: a far building is a small band of it, and what moves near by drowns it
 *   map    a picture: for each folder its middle frame, and under it where points go over and come straight back, brighter the more often
 *   said   for each folder: points that go over the bright line (150 of 255) to the next picture; points that jump by more than 24; and those that go there and back, which is what blinks */
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const LINE = 150, JUMP = 24, BACK = 20;

/** pics: grey pictures of n points each, one after another -> { line, jump: [a number a step], back, at: Uint32Array(n) } */
function jumps(pics) {
  const n = pics[0].length, line = [], jump = [], at = new Uint32Array(n); let back = 0;
  for (let k = 1; k < pics.length; k++) { const a = pics[k - 1], b = pics[k], c = pics[k + 1]; let l = 0, j = 0;
    for (let i = 0; i < n; i++) { const d = b[i] - a[i]; if ((a[i] > LINE) !== (b[i] > LINE)) l++; if (Math.abs(d) <= JUMP) continue; j++; if (c && d * (c[i] - b[i]) < 0 && Math.abs(c[i] - b[i]) > BACK) { back++; at[i]++; } }
    line.push(l); jump.push(j); }
  return { line, jump, back, at };
}
const run = (args) => { const r = spawnSync('ffmpeg', ['-v', 'error', ...args], { maxBuffer: 2e9, windowsHide: true }); if (r.status) throw new Error('ffmpeg: ' + (r.error ? r.error.message : String(r.stderr).slice(0, 300))); return r.stdout; };
const most = (v) => `most ${Math.max(...v)}, middle ${[...v].sort((a, b) => a - b)[v.length >> 1]}`;

function main(argv) {
  const opt = { crop: null, zoom: '4', map: null }, dirs = []; for (let i = 0; i < argv.length; i++) { const m = /^--(\w+)$/.exec(argv[i]); if (!m) dirs.push(argv[i]); else if (m[1] in opt && argv[i + 1]) opt[m[1]] = argv[++i]; else throw new Error(`no setting ${argv[i]}, or nothing after it`); }
  if (!dirs.length) throw new Error('give a folder of frames (frames_<shot>_<light>)');
  const crop = opt.crop && opt.crop.split(',').map(Number); if (crop && !(crop.length === 4 && crop.every((v) => Number.isInteger(v) && v >= 0) && crop[2] && crop[3])) throw new Error('crop is x,y,w,h in whole points');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'jumps-')), ins = [], chain = [];
  try { for (const [q, dir] of dirs.entries()) { const all = fs.readdirSync(dir).filter((f) => /^\d{5}\.jpg$/.test(f)).sort(); if (all.length < 3) throw new Error(`${dir}: ${all.length} frames, at least 3 are needed`);
    let [x, y, w, h] = crop || [0, 0, 0, 0]; if (!crop) { const b = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path.join(dir, all[0])]); [w, h] = String(b.stdout).trim().split(',').map(Number); }
    const cut = `crop=${w}:${h}:${x}:${y}`, raw = run(['-i', path.join(dir, '%05d.jpg'), '-vf', `${cut},format=gray`, '-f', 'rawvideo', '-']), r = jumps(Array.from({ length: raw.length / (w * h) }, (_, i) => raw.subarray(i * w * h, (i + 1) * w * h)));
    console.log(`${dir}: over the line: ${most(r.line)} | jump: ${most(r.jump)} | there and back: ${r.back}`);
    const g = path.join(tmp, `${q}.gray`), up = `scale=iw*${+opt.zoom}:-1:flags=neighbor,format=rgb24`; fs.writeFileSync(g, Buffer.from(r.at.map((v) => Math.min(255, v * 40)))); ins.push('-i', path.join(dir, all[all.length >> 1]), '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${w}x${h}`, '-i', g); chain.push(`[${2 * q}]${cut},${up}[a${2 * q}]`, `[${2 * q + 1}]${up}[a${2 * q + 1}]`); }
  if (opt.map) { run(['-y', ...ins, '-filter_complex', `${chain.join(';')};${chain.map((_, i) => `[a${i}]`).join('')}vstack=${chain.length}`, '-frames:v', '1', opt.map]); console.log(opt.map); } }
  finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
module.exports = { jumps };
if (require.main === module) { try { main(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exit(1); } }
