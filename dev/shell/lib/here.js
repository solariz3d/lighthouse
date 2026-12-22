// here.js - where this machine keeps things: the data folder, what ~/.consonance.json says, and which machine this is.
//
// WHY. Some thirty hooks each worked this out with their own copy of the same few lines, and the copies had drifted: with no settings file most used
// the app's default folder and three found none, and a gate that found none allowed everything. One file answers now, by the app's own rules
// (consonance/src-tauri/src/main.rs: stringish, set_dirs, default_data, repo_root_from_room_path), so a hook writes where the app reads.
//
// HOW IT IS LOADED. Hooks are installed into two folders and their libraries into a third, so dev/shell/install.ps1 puts this one file in all three:
// `require('./here.js')` from a hook, `require('../lib/here.js')` from a hook of dev/shell. In the repository, consonance/hooks/here.js is the door
// to it. Everything is read when it is asked for, never when the file loads, and nothing here throws or writes: a missing or broken settings file
// answers like an empty one, as the app reads it.
//
// WHEN IT IS MISSING. A hook that cannot load it fails as it fails for any error of its own: the call goes through. A gate that must refuse on an
// error loads it inside the function that needs it, so its decision does not depend on this file. consonance/hooks/here.test.js holds both.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const home = () => process.env.USERPROFILE || os.homedir();

/** ~/.consonance.json as an object; {} when it is missing, not JSON, or not an object. A byte-order mark is dropped, as an editor may leave one. */
function settings() {
  try {
    const v = JSON.parse(fs.readFileSync(path.join(home(), '.consonance.json'), 'utf8').replace(/^\uFEFF/, ''));
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch (_) { return {}; }
}

/** One setting as text, trimmed. A number or true/false counts as its text, because a person editing the file writes them bare; anything else is ''. */
function text(key) {
  const v = settings()[key];
  return typeof v === 'string' ? v.trim() : typeof v === 'number' || typeof v === 'boolean' ? String(v) : '';
}

/** A folder the settings may name, else the app's default for it, under the home folder. */
const folder = (key, under) => text(key) || path.join(home(), under);

/** The data folder the app itself uses: data_dir, else ~/.consonance. For a file whose other readers do not know the override below. */
const appDataDir = () => folder('data_dir', '.consonance');
/** The data folder for a hook: CONSONANCE_DATA, the tests' override, else the app's. Always a name; whether it exists is the caller's to find out. */
const dataDir = (env = process.env) => String(env.CONSONANCE_DATA || '').trim() || appDataDir();

/** The folder the app keeps its panes' working folders in. */
const instancesDir = () => folder('instances_dir', 'claude-instances');

/** The room's repository, two levels above room_path (<repo>/exo_memory/BOOT.md); null when none is named or it is not on this disk. */
function room() {
  const p = text('room_path');
  if (!p) return null;
  const repo = path.resolve(p, '..', '..');
  return fs.existsSync(repo) ? repo : null;
}

/** This machine's tag: CONSONANCE_MACHINE, else machine_tag, else null. For a caller that must know whether anybody named it. */
const machineTag = (env = process.env) => String(env.CONSONANCE_MACHINE || '').trim() || text('machine_tag') || null;
/** This machine's name: its tag, else the computer's own name. */
const machine = (env = process.env) => machineTag(env) || os.hostname();

module.exports = { home, settings, text, folder, appDataDir, dataDir, instancesDir, room, machineTag, machine };
