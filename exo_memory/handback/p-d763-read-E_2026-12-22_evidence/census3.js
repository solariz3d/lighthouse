'use strict';
// How many real linked worktrees hold a file git was told not to look at, and that is on disk; read only. node census3.js <repo> [repo...]
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const g = (c, ...a) => spawnSync('git', ['-C', c, '--no-optional-locks', ...a], { encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true }).stdout || '';
const wts = new Set(); for (const r of process.argv.slice(2)) for (const m of g(r, 'worktree', 'list', '--porcelain').matchAll(/^worktree (.+)$/gm)) wts.add(m[1]);
let seen = 0, hid = 0, conf = 0;
for (const w of wts) { if (!fs.existsSync(w)) continue; seen++;
  const flagged = g(w, 'ls-files', '-v', '-z').split('\0').filter((l) => /^[a-zS]/.test(l) && fs.existsSync(path.join(w, l.slice(2)))); if (flagged.length) { hid++; console.log('flagged and on disk:', w, flagged.length, flagged[0]); }
  const gd = g(w, 'rev-parse', '--absolute-git-dir').trim(); if (fs.existsSync(path.join(gd, 'config.worktree'))) { conf++; console.log('config.worktree:', w, fs.readFileSync(path.join(gd, 'config.worktree'), 'utf8').replace(/\s+/g, ' ')); } }
console.log(seen + ' worktrees, ' + hid + ' with a flagged file on disk, ' + conf + ' with a config.worktree');
