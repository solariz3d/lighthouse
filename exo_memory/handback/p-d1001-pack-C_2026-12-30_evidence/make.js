'use strict';
// make.js: the packed cars on another machine. Node only. Nothing here opens the game and nothing here writes into its folders.
//   node make.js build <t84o|t84n|t84x3|s62|c80> --driver <driver checkout> [--ac <assettocorsa folder>] [--out <folder>]
//   node make.js order <the same> --driver <..> --heavy <heavy-run.js>       writes the order of a drive and says the two commands that drive it
//   node make.js read <folder in drives> --driver <..> [--ac <..>]           the reader's page of a packed recording, on this machine's track
//   node make.js sums                                                        every file here against SUMS.sha256
// build: makes the car from the files in from/ and compares it, file by file, with the one that was driven (built/<car>).
// --ac: without it the game is looked for where the driver's harness/tools/roots286.js knows it.
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), { execFileSync } = require('child_process');
const HERE = __dirname, at = (...p) => path.join(HERE, ...p), argv = process.argv.slice(2), opt = (k) => { const i = argv.indexOf('--' + k); return i < 0 ? undefined : argv.splice(i, 2)[1]; };
const driver = opt('driver'), acSaid = opt('ac'), outSaid = opt('out'), heavy = opt('heavy'), [what, k] = argv;
const TH = ['thunderhead_raceway', 'no_dogbowls'], thLine = (f) => at('from/thunderhead', `t180_${f}_thunderhead_raceway__no_dogbowls.csv`);
// table: the speeds are there already, only the lifts are marked in them; else the speeds are made anew. commit: the driver it was built with, where that is not 756ca21
const CARS = {
  t84o: { name: 'e_d999w_t84o', track: TH, share: '0.84', line: thLine('profile'), up: thLine('up'), table: thLine('speeds'), run: 'thunderhead-084-hands' },
  t84n: { name: 'e_d999w_t84n', track: TH, share: '0.84', line: thLine('profile'), up: thLine('up'), run: 'thunderhead-084-air' },
  t84x3: { name: 'e_d999w_t84x3', track: TH, share: '0.84', line: thLine('profile'), up: thLine('up'), table: thLine('speeds'), laps: 3, run: 'thunderhead-three-laps' },
  s62: { name: 'e_d999w_s62', track: ['sakura_speedway', ''], share: '0.62', line: at('from/sakura/way.csv'), up: at('from/sakura/way.up.csv'), run: 'sakura-062' },
  c80: { name: 'e_d999_c80', track: ['centrifuge', ''], share: '0.8', line: at('from/centrifuge/way.csv'), up: at('from/centrifuge/way.up.csv'), bound: at('from/centrifuge/way.most.csv'), commit: '008a256', noOverride: true, run: 'centrifuge-08' },
};
const die = (m) => { console.error('STOPPED: ' + m); process.exit(1); };
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const node = (args, show) => execFileSync(process.execPath, args, { windowsHide: true, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', show ? 'inherit' : 'pipe', 'inherit'] });
const need = () => { if (!driver || !fs.existsSync(path.join(driver, 'driver/real/track_car.js'))) die('--driver: no checkout of the driver there: ' + driver); return (f) => path.join(path.resolve(driver), f); };
const game = () => { const ac = acSaid || require(path.resolve(driver, 'harness/tools/roots286.js')).roots().ac; if (!fs.existsSync(path.join(ac, 'content/tracks'))) die('--ac: no content/tracks in ' + ac); return ac; };
function track(ac, t) {
  const dir = path.join(ac, 'content/tracks', t), said = JSON.parse(fs.readFileSync(at('tracks.json'), 'utf8'))[t], bad = Object.entries(said).filter(([f, s]) => !fs.existsSync(path.join(dir, f)) || sha(path.join(dir, f)) !== s).map(([f]) => f);
  console.log(bad.length ? `TRACK ${t}: ${bad.length} of ${Object.keys(said).length} files are not those of the first machine, so the car may differ: ${bad.slice(0, 8).join(' ')}` : `track ${t}: the same files as on the first machine`); return dir;
}
function build() {
  const c = CARS[k], D = need(), ac = game(), dir = track(ac, c.track[0]), out = path.resolve(outSaid || at('made', k)), id = path.basename(dir) + (c.track[1] ? '__' + c.track[1] : ''), L = (f) => path.join(out, 'line', `t180_${f}_${id}.csv`);
  if (fs.existsSync(out)) die('there already, and nothing is written over: ' + out);
  const tree = at('from/builder'), car = at('from/ohyeah2389_t180_mach6'), can = at('from/t180_car.txt'), ini = at('from/his_lap_1230.ini'), T = D('driver/real/track_car.js');
  let head = '?'; try { head = execFileSync('git', ['-C', driver, 'rev-parse', '--short=7', 'HEAD'], { encoding: 'utf8', windowsHide: true }).trim(); } catch (e) { console.log('the checkout\'s commit was not read: ' + e.message.split('\n')[0]); }
  const want = c.commit || '756ca21'; if (head !== want) console.log(`DRIVER: ${head}, and ${k} was built with ${want}: another car will come out`);
  if (!c.table) node(['--max-old-space-size=3500', T, dir, c.track[1], out, '--tree', tree, '--can', can, '--car', car, '--name', c.name, '--setup', ini, '--share', c.share, '--stab', '-3', ...(c.noOverride ? [] : ['--override']), '--line', c.line, '--up', c.up, ...(c.bound ? ['--bound', c.bound] : [])], true);
  else {
    fs.mkdirSync(path.join(out, 'line'), { recursive: true }); fs.mkdirSync(path.join(out, 'read'));
    fs.copyFileSync(c.line, L('profile')); fs.copyFileSync(c.up, L('up')); const setup = path.join(out, 'read/setup.ini'); fs.writeFileSync(setup, require(T).setupAt(fs.readFileSync(ini, 'latin1'), -3), 'latin1');
    const look = fs.mkdtempSync(path.join(os.tmpdir(), 'make_car_')); try {
      node([D('driver/tools/acdread.js'), car, path.join(look, 'data')]); require(D('driver/real/tune.js')).apply(path.join(look, 'data'), setup);
      node(['--max-old-space-size=3500', D('driver/real/hands_lifts.js'), c.table, L('profile'), L('up'), path.join(look, 'data'), c.share, tree, dir, c.track[1], '--out', L('speeds')], true);
    } finally { fs.rmSync(look, { recursive: true, force: true }); }
    node([D('driver/real/build.js'), car, path.join(out, 'cars'), '--name', c.name, '--setup', setup, '--file', L('profile'), '--file', L('up'), '--file', L('speeds'), '--file', can, '--set', 'share=' + c.share, ...(c.laps ? ['--set', 'laps=' + c.laps] : [])]);
  }
  // the pit line comes from the reading of the whole road; real_order.js looks for it here
  fs.copyFileSync(at('built', k, 'line', `t180_pit_${id}.csv`), L('pit'));
  const files = (d, r = '') => fs.readdirSync(path.join(d, r), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(d, r + e.name + '/') : [r + e.name]));
  const mine = path.join(out, 'cars', c.name), his = at('built', k, 'cars', c.name), A = files(his), B = new Set(files(mine)), bad = A.filter((f) => !B.delete(f) || sha(path.join(mine, f)) !== sha(path.join(his, f)));
  console.log(`built: ${mine}\nagainst the car that was driven: ${bad.length + B.size ? `DIFFERS: ${[...bad, ...[...B].map((f) => f + ' (new)')].join(' ')}` : `THE SAME, all ${A.length} files`}`);
  if (bad.length + B.size) process.exitCode = 3;
}
function order() {
  const c = CARS[k], D = need(), made = outSaid ? path.resolve(outSaid) : at('made', k), F = at('drive', k), run = 'C-1-' + c.run, sl = (p) => p.replace(/\\/g, '/');
  if (!heavy || !fs.existsSync(heavy)) die('--heavy: heavy-run.js of the lighthouse checkout is needed, not there: ' + heavy);
  const dir = fs.existsSync(made) ? made : at('built', k); if (fs.existsSync(F)) die('there already: ' + F);
  for (const d of ['queue', 'runs', 'work', 'store']) fs.mkdirSync(path.join(F, d), { recursive: true });
  const said = node([D('driver/real/real_order.js'), path.join(dir, 'cars', c.name), '--out', path.join(F, 'queue', run), ...(c.laps ? ['--laps', String(c.laps)] : [])]).trim(), mins = +(/(\d+) at the very most/.exec(said) || [])[1];
  if (!mins) die('the order did not say how long it takes:\n' + said);
  console.log(`${said}\nthe car: ${dir}\n\nThis OPENS THE GAME (Git Bash, one line):\nnode "${sl(D('harness/tools/queue987.js'))}" "${sl(F)}/queue" "${sl(F)}/runs" "${sl(F)}/work" --store "${sl(F)}/store" --until "$(date -u -d '+${mins} minutes' +%Y-%m-%dT%H:%M:%SZ)" --heavy "${sl(path.resolve(heavy))}" --once\n\nand after it, the reader:\nnode "${sl(D('driver/real/real_drive.js'))}" "${sl(F)}/runs/${run}" --tree "${sl(at('from/builder'))}"`);
}
function read() {
  // the reader takes the track's folder from run.out, and there stands the first machine's: a copy of the run gets this one's
  const D = need(), ac = game(), F = at('drives', k), run = fs.readdirSync(F).find((f) => fs.existsSync(path.join(F, f, 'run.out'))), to = fs.mkdtempSync(path.join(os.tmpdir(), 'read_run_'));
  try {
    fs.cpSync(path.join(F, run), to, { recursive: true }); const f = path.join(to, 'run.out'); let n = 0;
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/^gate: (\{.*\})/m, (_, j) => { const g = JSON.parse(j); g.track.root = path.join(ac, 'content/tracks', path.win32.basename(g.track.root)); n++; return 'gate: ' + JSON.stringify(g); })); if (n !== 1) die('run.out names no track');
    node([D('driver/real/real_drive.js'), to, '--tree', at('from/builder')], true);
  } finally { fs.rmSync(to, { recursive: true, force: true }); }
}
function sums() {
  const L = fs.readFileSync(at('SUMS.sha256'), 'utf8').trim().split('\n').map((l) => [l.slice(0, 64), l.slice(66)]), bad = L.filter(([s, f]) => !fs.existsSync(at(f)) || sha(at(f)) !== s);
  console.log(bad.length ? `NOT THE SAME: ${bad.map((b) => b[1]).join(' ')}` : `all ${L.length} files are as they were packed`); if (bad.length) process.exitCode = 3;
}
if (what === 'sums') sums();
else if (what === 'read' && k && fs.existsSync(at('drives', k))) read();
else if ((what === 'build' || what === 'order') && CARS[k]) (what === 'build' ? build : order)();
else die('usage: see the head of make.js; cars: ' + Object.keys(CARS).join(' ') + '; drives: ' + fs.readdirSync(at('drives')).join(' '));
