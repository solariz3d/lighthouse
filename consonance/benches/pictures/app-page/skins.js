'use strict';
/* skins.js: the app's skin commands and its library of designs, played over a STAND-IN game folder, so that a page that saves a skin can be used to its end.
 * It writes only below a folder that carries the file STANDIN in its top, made by whoever made the copy; any other folder is refused, his game above all.
 * It is a stand-in: that the app's own side takes the same bytes is for the built app to show. */
const fs = require('fs'), path = require('path');
const { refuse } = require('../../lib/tree.js');

function skinsOf(game) {
  const root = path.resolve(game); if (!fs.existsSync(path.join(root, 'STANDIN'))) throw refuse(`${game} is not a stand-in: a skin is saved only into a copy that has a file named STANDIN in its top`);
  const carDir = (p) => { const d = path.resolve(p); if (path.dirname(d) !== path.join(root, 'content', 'cars') || fs.lstatSync(d).isSymbolicLink()) throw new Error('refused: not a car of the stand-in'); return d; };
  const keptDir = (car) => path.join(root, 'app-data', 'paint', path.basename(car)), names = (d) => (fs.existsSync(d) ? fs.readdirSync(d) : []), plain = (n) => { if (!/^[a-z0-9_]{1,64}$/.test(n)) throw new Error(`${n} is not a name for a skin's folder`); return n; };
  const along = (car, from) => { if (!from) return []; const d = path.join(car, 'skins', path.basename(from)); return names(d).filter((f) => !['ui_skin.json', 'preview.jpg', 'livery.png'].includes(f.toLowerCase()) && (f === 't180_stickers.kn5' || /\.(dds|png|jpg|json|ini)$/i.test(f))).map((f) => path.join(d, f)); };
  const staged = new Map();
  function filesOf(b) { const n = b.readUInt32LE(0), head = JSON.parse(b.toString('utf8', 4, 4 + n)); let at = 4 + n; return { head, files: head.files.map((f) => { const bytes = b.subarray(at, at + f.len); at += f.len; if (bytes.length !== f.len) throw new Error('the body is short'); return { path: f.path, bytes }; }) }; }
  const shelf = path.join(root, 'app-data', 'designs'), design = (id) => path.join(shelf, plain(id) + '.t180design');
  const does = {
    designs_list() { return names(shelf).filter((f) => f.endsWith('.t180design')).map((f) => { const p = path.join(shelf, f), b = fs.readFileSync(p); return { id: f.slice(0, -11), saved_at: Math.floor(fs.statSync(p).mtimeMs / 1000), head: b.toString('utf8', 0, b.indexOf(10) + 1), trouble: '' }; }); },
    design_read({ id }) { return fs.readFileSync(design(id)); },
    design_remove({ id }) { fs.unlinkSync(design(id)); return null; },
    skin_look({ car, from }) { const d = carDir(car), a = along(d, from), ini = a.find((f) => /ext_config\.ini$/i.test(f)); return { taken: [...names(path.join(d, 'skins')), ...names(keptDir(d)).map((f) => f.replace(/\.layers$/, ''))], ini: ini ? fs.readFileSync(ini, 'utf8') : '', kn5: names(d).find((f) => /\.kn5$/i.test(f) && !/^collider\.kn5$/i.test(f)) || '', files: a.map((f) => ({ name: path.basename(f), bytes: fs.statSync(f).size })) }; },
    skin_kept({ car }) { const d = carDir(car); return names(keptDir(d)).map((f) => f.replace(/\.layers$/, '')).map((folder) => ({ folder, there: fs.existsSync(path.join(d, 'skins', folder)) })); },
    skin_layers({ car, folder }) { return fs.readFileSync(path.join(keptDir(carDir(car)), plain(folder) + '.layers')); },
  };
  /** what: a command's name; body: its JSON, or a save's own bytes; id: the header of a staged save; head: a design's { id, replace } */
  return (what, body, id, head = {}) => {
    if (what === 'design_save') { if (fs.existsSync(design(head.id)) && head.replace !== '1') throw new Error(`a design with the id ${head.id} already exists`); fs.mkdirSync(shelf, { recursive: true }); fs.writeFileSync(design(head.id), body); return null; }
    if (does[what]) return does[what](JSON.parse(body.toString('utf8')));
    if (what === 'stage_files') { const n = body.readUInt32LE(0), h = JSON.parse(body.toString('utf8', 4, 4 + n)); staged.set(h.id, Buffer.concat([staged.get(h.id) || Buffer.alloc(0), body.subarray(4 + n)])); return null; }
    if (what !== 'skin_save') throw new Error(`no command ${what}`);
    const { head: h, files } = filesOf(id ? staged.get(id) : body); staged.delete(id); const car = carDir(h.dir), to = path.join(car, 'skins', plain(h.folder)), kept = path.join(keptDir(car), h.folder + '.layers'); if (fs.existsSync(to) || fs.existsSync(kept)) throw new Error(`there is a skin ${h.folder} already`);
    fs.mkdirSync(to); fs.mkdirSync(keptDir(car), { recursive: true }); const own = new Set();
    for (const f of files) { if (f.path === 'kept/layers') { fs.writeFileSync(kept, f.bytes); continue; } const m = /^skin\/([^/\\]+)$/.exec(f.path); if (!m) throw new Error(`${f.path} is not a file of a skin`); own.add(m[1].toLowerCase()); if (f.bytes.length) fs.writeFileSync(path.join(to, m[1]), f.bytes); }
    for (const f of along(car, h.from)) if (!own.has(path.basename(f).toLowerCase())) fs.copyFileSync(f, path.join(to, path.basename(f)));
    return null;
  };
}
module.exports = { skinsOf };
