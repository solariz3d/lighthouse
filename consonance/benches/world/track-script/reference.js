'use strict';
/* reference.js: what the game says a script may use, read from the game's own reference (extension/internal/lua-sdk/<kind>/lib.lua) at each run, so the bench never knows a call the game does not. */
const CLOSED = /Not available to car and track scripts/i;
const PLAIN = { number: 'number', integer: 'number', boolean: 'boolean', string: 'string', vec2: 'vec2', vec3: 'vec3', vec4: 'vec4', rgb: 'rgb', rgbm: 'rgbm', mat4x4: 'mat4x4' };
const valueOf = (s) => { s = s.trim(); if (/^-?(\d+(\.\d+)?|0x[\da-f]+)$/i.test(s)) return Number(s); const q = /^'([^']*)'$|^"([^"]*)"$/.exec(s); if (q) return q[1] !== undefined ? q[1] : q[2]; return /^(true|false)$/.test(s) ? s === 'true' : undefined; };

/** text of a lib.lua -> { calls: { name: { line, closed } }, classes: { name: { field: { type, line } } }, values: { 'ac.SessionType': { Race: 3 } }, script: [names the game calls] } */
function readReference(text) {
  const calls = Object.create(null), classes = Object.create(null), values = Object.create(null); let doc = '', cls = null, list = null;
  text.split(/\r?\n/).forEach((l, i) => {
    if (list) { const m = /^\s+(\w+) = (.+?),?\s*(---.*)?$/.exec(l); if (m) { const v = valueOf(m[2].replace(/,\s*$/, '')); if (v !== undefined) list[m[1]] = v; } if (/^\}/.test(l)) list = null; return; }
    if (l.startsWith('---')) { const c = /^---@class (?:\([^)]*\) ?)?([\w.]+)/.exec(l), f = /^---@field (\w+) (\S+)/.exec(l); if (c) cls = classes[c[1]] = classes[c[1]] || Object.create(null); else if (f && cls) cls[f[1]] = { type: PLAIN[f[2]] || (f[2].startsWith('fun(') ? 'call' : 'other'), line: i + 1 }; doc += l + '\n'; return; }
    const fn = /^function ([\w.]+)([:]\w+)?\s*\(/.exec(l), en = /^((?:\w+\.)+\w+) = \{\s*$/.exec(l);
    if (fn) calls[fn[1] + (fn[2] || '')] = { line: i + 1, closed: CLOSED.test(doc) }; else if (en) list = values[en[1]] = Object.create(null);
    doc = ''; if (!l.startsWith('--')) cls = null;
  });
  return { calls, classes, values, script: Object.keys(classes.ScriptData || {}) };
}

/** the rights a track's surfaces.ini gives its own script: both halves are needed, the switch on a surface and the word in the block */
function rightsOf(ini) {
  let at = '', on = false, word = false;
  for (const raw of ini.split(/\r?\n/)) { const l = raw.replace(/;.*/, '').trim(), h = /^\[(.+)\]$/.exec(l), m = /^([^=]+?)\s*=\s*(.*)$/.exec(l); if (h) at = h[1]; else if (m && at === 'SURFACE_0' && m[1] === 'WAV_PITCH' && /^extended-/i.test(m[2])) on = true; else if (m && at === '_SCRIPTING_PHYSICS' && m[1] === 'ALLOW_TRACK_SCRIPTS') word = m[2] === '1'; }
  return { yes: on && word, why: [on ? '' : 'no WAV_PITCH=extended-... in [SURFACE_0]', word ? '' : 'no ALLOW_TRACK_SCRIPTS=1 in [_SCRIPTING_PHYSICS]'].filter(Boolean).join('; ') };
}

/** Words the game's Lua (LuaJIT, 5.1) does not read and the bench's (5.4) does. Strings and comments are taken out first. -> ["line 3: //"] */
function tooNew(src) {
  const bare = src.replace(/--\[(=*)\[[\s\S]*?\]\1\]|\[(=*)\[[\s\S]*?\]\2\]|--[^\n]*|"(?:\\[\s\S]|[^"\\\n])*"|'(?:\\[\s\S]|[^'\\\n])*'/g, (s) => s.replace(/[^\n]/g, ' ')), out = [];
  bare.split('\n').forEach((l, i) => { for (const m of l.matchAll(/\/\/|<<|>>|&|\||~(?!=)|<(?:const|close)>|\b(?:table\.(?:pack|unpack)|math\.(?:tointeger|type|ult)|utf8\.\w+)\b/g)) out.push(`line ${i + 1}: ${m[0]}`); });
  return out;
}
module.exports = { readReference, rightsOf, tooNew };
