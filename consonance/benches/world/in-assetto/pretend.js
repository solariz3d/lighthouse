'use strict';
/* pretend.js: a stand-in for the game, for the tests. Node itself is copied under the name STAND_IN and told to load this first (NODE_OPTIONS); in any other program it does nothing.
 * PRETEND says what it does: whole | hang | quick | closed (a crash) | byhand (a clean end in the middle) | vanish (ends in the middle without a word) | deaf (hangs, and does not hear a
 * polite close); or a list of them by track, as JSON. PRETEND_OPENS: a file that then says his own game is open. PRETEND_DOCS: the documents it spoils. PRETEND_STRAY: a file it writes where nobody looks.
 * PRETEND_TOUR: a JSON file { track: folder }: for that track it hands over what lies in the folder, a done.json and its pictures, instead of the one stop it makes up. */
const fs = require('fs'), path = require('path');
const STAND_IN = 'zz-stand-in.exe';   // never the game's own name: every other seat's wait and timing would stop for it
module.exports = { STAND_IN };
if (path.basename(process.execPath).toLowerCase() === STAND_IN) {
  const docs = process.env.PRETEND_DOCS, race = fs.readFileSync(path.join(docs, 'cfg/race.ini'), 'utf8'), said = process.env.PRETEND, mine = /TRACK=(.*)/.exec(race)[1].trim(), how = said.startsWith('{') ? JSON.parse(said)[mine] : said, app = path.join(process.cwd(), 'apps/lua/t180_visit'), out = path.join(app, 'out'), w = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
  const tries = path.join(docs, 'logs/tries.txt'); fs.appendFileSync(tries, 'x'); if (how === 'quick') process.exit(255);
  // as a real session does: rewrites settings, loses one, adds some, writes into the game's own folder
  w(path.join(docs, 'cfg/video.ini'), 'spoilt'); w(path.join(docs, 'cfg/race.ini'), fs.readFileSync(path.join(docs, 'cfg/race.ini'), 'utf8') + 'spoilt'); fs.rmSync(path.join(docs, 'cfg/extension/state/imgui.ini'), { force: true }); fs.rmSync(path.join(docs, 'replay/old.acreplay'), { force: true });
  w(path.join(docs, 'jump_practice/new.tsv'), 'new'); w(path.join(docs, 'cfg/extension/state/lua/new/deep.ini'), 'new'); w(path.join(process.cwd(), 'apps/python/sol/settings/settings.ini'), 'spoilt'); w(path.join(process.cwd(), 'cache/meshes/n1.bin'), 'new'); if (fs.existsSync(path.join(process.cwd(), 'cache/big.bin'))) fs.writeFileSync(path.join(process.cwd(), 'cache/big.bin'), 'spoilt in place'); if (process.env.PRETEND_OPENS) w(process.env.PRETEND_OPENS, '1|acs|1|\n'); w(path.join(process.cwd(), 'content/tracks', /TRACK=(.*)/.exec(fs.readFileSync(path.join(docs, 'cfg/race.ini'), 'utf8'))[1].trim(), 'ai/made.txt'), 'new'); if (process.env.PRETEND_STRAY) w(path.join(process.cwd(), process.env.PRETEND_STRAY), 'spoilt');
  w(path.join(docs, 'logs/log.txt'), 'Loading ' + mine + '\nERROR: something is missing\n' + (how === 'vanish' ? '' : 'CLEAN EXIT'));
  const tour = process.env.PRETEND_TOUR && JSON.parse(fs.readFileSync(process.env.PRETEND_TOUR, 'utf8'))[mine];
  const early = { closed: 3, byhand: 0, vanish: 0 }[how], hour = Number(/SUN_ANGLE=(.*)/.exec(race)[1]) / 16 + 13;
  if (how === 'whole' || early !== undefined) setTimeout(() => { w(path.join(out, 'started.json'), '{}'); if (early !== undefined) setTimeout(() => process.exit(early), 500); else if (tour) { fs.cpSync(tour, out, { recursive: true }); setTimeout(() => process.exit(0), 300); } else { w(path.join(out, 'pad.jpg'), 'a picture'); w(path.join(out, 'done.json'), JSON.stringify({ why: 'whole', notes: [], hour, day: 80, light: [0, -1, 0], stops: [{ name: 'pad', front: true, picture: 'taken', time: { frames: 600, mean: 10, p50: 10, p95: 12, p99: 14, worst: 20 }, cpu: 4, gpu: 6 }] })); setTimeout(() => process.exit(0), 300); } }, 300);
  setInterval(() => {}, 1000);
}
