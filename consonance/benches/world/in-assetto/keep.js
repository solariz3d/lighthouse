'use strict';
/* keep.js: what a run of the game may touch, noted before it and put back after it.
 *
 *   keep(places, store)  -> writes store/kept.json and a copy of every file that may change; returns the note
 *   putBack(store)       -> { restored, moved, bad }: changed and lost files come back byte for byte with their old time, files that are new are MOVED to store/new
 *                           (never deleted), and then everything is read again: `bad` is what still differs. It can be run twice, and after a stop half way
 *
 * places: [{ name, dir, light: [folder names], whole }]. A file is held in full (sum and copy) unless it lies in a light folder or is over BIG: of a light one only the size
 * and the time are looked at (a place marked `whole` has none for their size: the game rewrites its cache), it is never read. A SMALL one is copied by the disk, unread: the game writes a car's last setup over in place, and a second name goes with it. Of a larger one a second name (a hard link) is kept where the disk allows, so a lost one can still come back. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const BIG = 8 * 1024 * 1024, SMALL = 1024 * 1024, NOTE = 'kept.json';
const sumOf = (data) => crypto.createHash('sha256').update(data).digest('hex');

/** every file and folder under dir, names with /; a link is noted as neither and never followed */
function walk(dir) {
  const files = [], dirs = [], go = (rel) => { for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) { const r = rel ? rel + '/' + e.name : e.name; if (e.isSymbolicLink()) continue; if (e.isDirectory()) { dirs.push(r); go(r); } else if (e.isFile()) files.push(r); } };
  if (fs.existsSync(dir)) go(''); return { files, dirs };
}
const isLight = (place, rel, size) => (size > BIG && !place.whole) || (place.light || []).some((d) => rel.toLowerCase().startsWith(d.toLowerCase() + '/'));
const lookAt = (file) => { const s = fs.statSync(file); return { size: s.size, time: s.mtimeMs }; };
const held = (store, place, rel) => path.join(store, 'held', place.name, rel);

function keep(places, store) {
  if (fs.existsSync(path.join(store, NOTE))) throw new Error('refused: ' + store + ' already holds what an earlier run kept');
  const note = { at: new Date().toISOString(), places: [] };
  for (const place of places) {
    const { files, dirs } = walk(place.dir), rows = {};
    for (const rel of files) {
      const from = path.join(place.dir, rel), to = held(store, place, rel), row = lookAt(from); fs.mkdirSync(path.dirname(to), { recursive: true });
      if (isLight(place, rel, row.size)) { row.light = true; if (row.size <= SMALL) { fs.copyFileSync(from, to); fs.utimesSync(to, row.time / 1000, row.time / 1000); } else try { fs.linkSync(from, to); row.link = true; } catch (e) { if (!['EXDEV', 'EPERM', 'EMLINK', 'ENOTSUP'].includes(e.code)) throw e; } }
      else { const data = fs.readFileSync(from); row.sum = sumOf(data); row.size = data.length; fs.writeFileSync(to, data); if (sumOf(fs.readFileSync(to)) !== row.sum) throw new Error('the copy of ' + from + ' is not the file'); }
      rows[rel] = row;
    }
    note.places.push({ name: place.name, dir: place.dir, light: place.light || [], there: fs.existsSync(place.dir), files: rows, dirs });
  }
  fs.writeFileSync(path.join(store, NOTE + '.part'), JSON.stringify(note)); patiently(() => fs.renameSync(path.join(store, NOTE + '.part'), path.join(store, NOTE)));   // whole or not there
  return note;
}

const same = (file, row) => { if (!fs.existsSync(file)) return false; const now = lookAt(file); if (now.size !== row.size) return false; return row.light ? Math.abs(now.time - row.time) < 2 : sumOf(fs.readFileSync(file)) === row.sum; };
/** a file can still be held for a moment by a program that is closing */
function patiently(act) { for (let k = 0; ; k++) try { return act(); } catch (e) { if (!['EBUSY', 'EPERM', 'EACCES'].includes(e.code) || k >= 20) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250); } }
function moveTo(from, to) { let at = to; for (let k = 2; fs.existsSync(at); k++) at = to + '.' + k; fs.mkdirSync(path.dirname(at), { recursive: true }); try { fs.renameSync(from, at); } catch (e) { if (e.code !== 'EXDEV') throw e; fs.copyFileSync(from, at, fs.constants.COPYFILE_EXCL); if (fs.statSync(at).size !== fs.statSync(from).size) throw new Error('the copy of ' + from + ' is not whole'); fs.unlinkSync(from); } }

/** what differs now from what was noted: [{ place, rel, what }] */
function differs(note) {
  const out = [];
  for (const place of note.places) { const now = new Set(walk(place.dir).files); for (const [rel, row] of Object.entries(place.files)) if (!same(path.join(place.dir, rel), row)) out.push({ place: place.name, rel, what: now.has(rel) ? 'changed' : 'gone' }); for (const rel of now) if (!Object.hasOwn(place.files, rel)) out.push({ place: place.name, rel, what: 'new' }); }
  return out;
}
function putBack(store) {
  const note = JSON.parse(fs.readFileSync(path.join(store, NOTE), 'utf8')), by = new Map(note.places.map((p) => [p.name, p])), restored = [], moved = [], failed = [];
  for (const { place: name, rel, what } of differs(note)) {
    const place = by.get(name), file = path.join(place.dir, rel), row = place.files[rel], copy = held(store, place, rel);
    try {
      if (what === 'new') { patiently(() => moveTo(file, path.join(store, 'new', name, rel))); moved.push(name + '/' + rel); continue; }
      if (!fs.existsSync(copy) || !same(copy, row)) throw new Error('no true copy of it is held');   // a light file written over in place takes its second name with it
      fs.mkdirSync(path.dirname(file), { recursive: true }); const part = file + '.putting-back';
      patiently(() => { fs.copyFileSync(copy, part); fs.utimesSync(part, row.time / 1000, row.time / 1000); fs.renameSync(part, file); }); restored.push(name + '/' + rel);
    } catch (e) { failed.push(name + '/' + rel + ': ' + e.message); }
  }
  for (const place of note.places) { const had = new Set(place.dirs); for (const d of walk(place.dir).dirs.filter((x) => !had.has(x)).sort((a, b) => b.length - a.length)) try { fs.rmdirSync(path.join(place.dir, d)); } catch (e) { if (!['ENOTEMPTY', 'ENOENT'].includes(e.code)) throw e; } }
  return { restored, moved, failed, bad: differs(note).map((d) => d.place + '/' + d.rel + ' is ' + d.what), files: note.places.reduce((n, p) => n + Object.keys(p.files).length, 0), read: note.places.reduce((n, p) => n + Object.values(p.files).filter((r) => r.sum).length, 0) };
}

/** the big copies are let go once every file is known to be back; the small ones stay */
function letGo(store) { for (const p of JSON.parse(fs.readFileSync(path.join(store, NOTE), 'utf8')).places) for (const [rel, row] of Object.entries(p.files)) if (row.sum && row.size > BIG) fs.rmSync(path.join(store, 'held', p.name, rel), { force: true }); }

/** the files under dir that carry a time from `since` on, outside the folders in `but`: only names and times are read. Many folders at once, for a game holds many */
async function writtenSince(dir, since, but = []) {
  const out = [], skip = but.map((p) => path.resolve(p).toLowerCase()), waiting = [path.resolve(dir)]; let seen = 0;
  const one = async (d) => { let list; try { list = await fs.promises.readdir(d, { withFileTypes: true }); } catch (e) { if (e.code === 'ENOENT') return; throw e; }
    await Promise.all(list.map(async (e) => { const p = path.join(d, e.name); if (e.isSymbolicLink() || skip.includes(p.toLowerCase())) return; if (e.isDirectory()) { waiting.push(p); return; } let s; try { s = await fs.promises.stat(p); } catch (x) { if (x.code === 'ENOENT') return; throw x; } seen++; if (s.mtimeMs >= since) out.push(p); })); };
  while (waiting.length) await Promise.all(waiting.splice(0, 32).map(one)); return { files: out.sort(), seen };
}
module.exports = { patiently, keep, putBack, letGo, differs, writtenSince, walk, sumOf, BIG, SMALL };
