'use strict';
/* pretend.js: a stand-in for the game, for the tests. Node itself is copied under the name STAND_IN and told to load this first (NODE_OPTIONS); in any other program it does nothing.
 * PRETEND says what it does: whole | hang | quick | closed | deaf (hangs, and does not hear a polite close). PRETEND_DOCS: the documents it spoils. PRETEND_STRAY: a file it writes where nobody looks. */
const fs = require('fs'), path = require('path');
const STAND_IN = 'zz-stand-in.exe';   // never the game's own name: every other seat's wait and timing would stop for it
module.exports = { STAND_IN };
if (path.basename(process.execPath).toLowerCase() === STAND_IN) {
  const docs = process.env.PRETEND_DOCS, how = process.env.PRETEND, app = path.join(process.cwd(), 'apps/lua/t180_visit'), out = path.join(app, 'out'), w = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
  const tries = path.join(docs, 'logs/tries.txt'); fs.appendFileSync(tries, 'x'); if (how === 'quick') process.exit(255);
  // as a real session does: rewrites settings, loses one, adds some, writes into the game's own folder
  w(path.join(docs, 'cfg/video.ini'), 'spoilt'); w(path.join(docs, 'cfg/race.ini'), fs.readFileSync(path.join(docs, 'cfg/race.ini'), 'utf8') + 'spoilt'); fs.rmSync(path.join(docs, 'cfg/extension/state/imgui.ini'), { force: true }); fs.rmSync(path.join(docs, 'replay/old.acreplay'), { force: true });
  w(path.join(docs, 'jump_practice/new.tsv'), 'new'); w(path.join(docs, 'cfg/extension/state/lua/new/deep.ini'), 'new'); w(path.join(process.cwd(), 'apps/python/sol/settings/settings.ini'), 'spoilt'); w(path.join(process.cwd(), 'cache/meshes/n1.bin'), 'new'); w(path.join(process.cwd(), 'content/tracks', /TRACK=(.*)/.exec(fs.readFileSync(path.join(docs, 'cfg/race.ini'), 'utf8'))[1].trim(), 'ai/made.txt'), 'new'); if (process.env.PRETEND_STRAY) w(path.join(process.cwd(), process.env.PRETEND_STRAY), 'spoilt');
  w(path.join(docs, 'logs/log.txt'), 'Loading t180b_world\nERROR: something is missing\nCLEAN EXIT');
  if (how === 'whole' || how === 'closed') setTimeout(() => { w(path.join(out, 'started.json'), '{}'); if (how === 'closed') setTimeout(() => process.exit(3), 500); else { w(path.join(out, 'pad.jpg'), 'a picture'); w(path.join(out, 'done.json'), JSON.stringify({ why: 'whole', notes: [], stops: [{ name: 'pad', front: true, picture: 'taken', time: { frames: 600, mean: 10, p50: 10, p95: 12, p99: 14, worst: 20 }, cpu: 4, gpu: 6 }] })); setTimeout(() => process.exit(0), 300); } }, 300);
  setInterval(() => {}, 1000);
}
