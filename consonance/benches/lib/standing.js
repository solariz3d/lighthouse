'use strict';
/* standing.js: A WORLD THAT STAYS OPEN between looks, one hidden browser for a checkout, so that a second look pays for its pictures and not for the opening.
 *
 *   const hub = await stand({ root, setup, open, minutes, old, log })     the world of that checkout, opened if none stands; used like openHub's
 *     setup   { cars, scale, body, out, wide }  what it is opened with; out: the areas this look can do without; wide: those the world is opened without, fewer, so that the next look finds its own. A look at less than what stands is answered by what stands
 *     open    more of openHub's own arguments, plain data: { inject, patches, date, px }
 *     old     true: look even though files have changed since. hub.old then names them, and every picture has to say so
 *     hub.close()   lets go of it. The world stays, and draws nothing while nobody looks
 *   endWorld(root, why), worlds()
 *
 * A keeper process of its own holds the browser and the server. It ends both, by the browser's own handle: after idle minutes; while an exclusive hold or a timing
 * session stands; when the track builder or a game opens; when the checkout goes to another branch. Should the keeper itself be killed, the browser goes with it
 * (on Windows a child that is not detached is in its parent's job). The opening takes a heavy-run slot; a look takes none, and is refused while a hold or a timing stands.
 * A CHANGED PLACE, and one the world was opened without, is put in by itself (anew.js) where that can be done, and the rest stays; a change of anything else opens the world anew. The look says which.
 * OLD OR NOT: every file the page was given is known by its hash (hubworld.js, served). One that reads differently now makes the world old, and an old one is opened anew. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn, execFile, execFileSync } = require('child_process');
const scratch = require('../../tools/scratch.js');
const H = require('../../tools/heavy-run.js');
const T = require('./tree.js');
const A = require('./anew.js');

const IDLE_MIN = 12, MOST = 4, GAMES_MS = 15000, BUILDER = 't180-track-builder', sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dirOf = (env = process.env) => env.CONSONANCE_WORLDS || path.join(scratch.scratchRoot(), 'standing-worlds');
const keyOf = (root) => crypto.createHash('sha1').update(path.resolve(root).toLowerCase()).digest('hex').slice(0, 12);
const at = (key, end, env) => path.join(dirOf(env), key + end);
const read = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT' || e instanceof SyntaxError) return null; throw e; } };
const write = (f, o) => { const t = `${f}.${process.pid}.tmp`; fs.writeFileSync(t, JSON.stringify(o)); for (let k = 0; ; k++) try { return fs.renameSync(t, f); } catch (e) { if (k > 20 || !['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20); } };
const gone = (f) => { try { fs.unlinkSync(f); } catch (e) { if (e.code !== 'ENOENT') throw e; } };

// ---- is it old? ----
const shaOf = (b) => crypto.createHash('sha1').update(b).digest('hex');
/** The files that read differently from what the page was given: [{ file, why }]. served: { files: { <path in the checkout>: sha }, missing: [asked for and not there], twice: [given in two versions] } */
function changedSince(root, { files = {}, missing = [], twice = [] }) {
  const out = twice.map((file) => ({ file, why: 'was given to the page in two versions' }));
  for (const [file, sha] of Object.entries(files)) { if (twice.includes(file)) continue; let b; try { b = fs.readFileSync(path.join(root, file)); } catch (e) { if (e.code !== 'ENOENT') throw e; out.push({ file, why: 'is gone' }); continue; } if (shaOf(b) !== sha) out.push({ file, why: 'has changed' }); }
  for (const file of new Set(missing)) if (fs.existsSync(path.join(root, file))) out.push({ file, why: 'was not there and is now' });
  return out;
}
/** What a picture is made from, in one line's worth: how many files, one hash over all of them, and the commit they lie on. */
function stampOf(root, served) {
  const files = Object.entries(served.files).sort(([a], [b]) => (a < b ? -1 : 1)), git = (...a) => { try { return execFileSync('git', ['-C', root, ...a], { encoding: 'utf8', windowsHide: true, env: T.ownEnv(), stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
  return { sha: shaOf(files.map(([f, s]) => f + ' ' + s).join('\n')).slice(0, 12), files: files.length, commit: git('rev-parse', '--short', 'HEAD') };
}
/** A line of words put into a jpeg, where any reader of its comment finds them. */
function wordsIn(jpeg, words) { const b = Buffer.from(words, 'utf8').subarray(0, 60000), h = Buffer.from([0xFF, 0xFE, 0, 0]); h.writeUInt16BE(b.length + 2, 2); return Buffer.concat([jpeg.subarray(0, 2), h, b, jpeg.subarray(2)]); }

// ---- must it go? ----
/** Why a standing world has to end now, or ''. It may stay only while everything that could end it has been read and says nothing. */
function whyEnd({ asked = '', now, last, busy = false, idleMs, hold = false, timing = false, games = [], unread = 0, ref0, ref }) {
  if (hold) return 'an exclusive hold stands'; if (timing) return 'a timing session runs';
  if (games.length) return `${games.join(', ')} is open`; if (unread >= 3) return 'the list of processes could not be read three times, so nobody knows whether a game is open';
  if (ref !== ref0) return ref ? `the checkout went from ${ref0} to ${ref}` : 'the checkout is gone';
  if (asked) return asked; if (!busy && now - last > idleMs) return `nobody looked for ${Math.round(idleMs / 60000 * 10) / 10} minutes`; return '';
}
// the branch a checkout is on, or 'detached'; '' when there is none. Read off its files, for it is asked every second. A detached one that goes to another commit is found by its files
function refOf(root) { try { let g = path.join(root, '.git'); if (fs.statSync(g).isFile()) g = path.resolve(root, /^gitdir: (.+)$/m.exec(fs.readFileSync(g, 'utf8'))[1].trim()); const h = fs.readFileSync(path.join(g, 'HEAD'), 'utf8').trim(); return h.startsWith('ref: ') ? h.slice(5).replace('refs/heads/', '') : 'detached'; } catch (e) { if (['ENOENT', 'ENOTDIR'].includes(e.code)) return ''; throw e; } }
// asked every second, so it is a look at two or three small files; only where one of them says hold or timing is heavy-run asked, whose judging starts a process
let data = null; const holds = () => { if (data) { let some = fs.existsSync(path.join(data, H.HOLD_NAME)); for (let k = 1; !some && k <= H.MAX_SLOTS; k++) { const l = read(H.slotFile(data, k)); some = !!l && l.timing === true; } if (!some) return { hold: false, timing: false, dir: data }; }
  const s = H.status(); data = s.dir; return { hold: s.holdStands, timing: (s.timingSlots || []).length > 0, dir: s.dir }; };
// the games among the processes, read without stopping the keeper. null: not read. The reading and the rule are heavy-run's own: it is asked once for its command, then handed the answer
const gamesOf = (rows) => rows && H.gamesIn(rows, [BUILDER, ...(H.profile({ env: process.env }).values.games || [])]).map((g) => g.name);
const gamesSoon = () => new Promise((done) => { let cmd = null; const got = H.readProcesses(process.env, (...a) => { cmd = a; return null; }); if (!cmd) return done(gamesOf(got)); execFile(cmd[0], cmd[1], { ...cmd[2] }, (e, stdout) => done(e ? null : gamesOf(H.readProcesses(process.env, () => ({ status: 0, stdout }))))); });

// a keeper touches its .beat every second, so a number that went on to another process is not taken for it
const BEAT_MS = 20000, alive = (s) => !!s && ['opening', 'stands'].includes(s.state) && H.pidAlive(s.pid) && Date.now() - (fs.statSync(at(s.key, '.beat'), { throwIfNoEntry: false }) || { mtimeMs: 0 }).mtimeMs < BEAT_MS;
/** The worlds that stand on this machine now: their state files' own words. */
const worlds = () => (fs.existsSync(dirOf()) ? fs.readdirSync(dirOf()).filter((f) => /^[0-9a-f]{12}\.json$/.test(f)).map((f) => read(path.join(dirOf(), f))).filter(alive) : []);

// ---- the keeper: a process of its own, `node standing.js --keep <key>` ----
async function keep(key) {
  const { openHub } = require('./hubworld.js'), file = at(key, '.json'), job = read(at(key, '.job')), ref0 = refOf(job.root);
  try { require('os').setPriority(0, require('os').constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* the same world, only less polite */ }
  const state = { state: 'opening', key, pid: process.pid, root: job.root, setup: job.setup, kind: job.kind, minutes: job.minutes, ref: ref0, asked: new Date().toISOString() }, beat = () => fs.writeFileSync(at(key, '.beat'), ''); beat(); write(file, state);
  let hub = null, last = Date.now(), unread = 0, games = [], read1 = 0, reading = false, over = false;
  const end = async (why, how = 'ended') => { if (over) return; over = true; console.log(new Date().toISOString(), how, why); write(file, { ...state, state: how, why, at: new Date().toISOString() });
    const late = setTimeout(() => process.exit(0), 4000);   // a browser that will not close goes with this process
    try { if (hub) { await hub.close(); sweep(); } } catch (e) { console.log(String(e)); } clearTimeout(late); process.exit(0); };
  // the browser's own folder, here and not among the machine's temporary files. One that was cut off is found and cleared by the next opening
  const profile = at(key, '.profile'), sweep = () => fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  const look = () => { if (over) return; beat(); let h; try { h = holds(); } catch (e) { return end('the holds could not be read: ' + e.message); }
    const used = read(at(key, '.busy')), busy = !!used && H.pidAlive(used.pid); if (busy) last = Date.now();
    if (!reading && Date.now() - read1 > GAMES_MS) { reading = true; read1 = Date.now(); gamesSoon().then((g) => { reading = false; if (g) { games = g; unread = 0; } else unread++; if (games.length) look(); }); }
    const why = whyEnd({ asked: fs.existsSync(at(key, '.end')) ? 'it was asked to' : '', now: Date.now(), last, busy, idleMs: job.minutes * 60000, ...h, games, unread, ref0, ref: refOf(job.root) }); if (why) end(why); };
  setInterval(look, 1000); try { fs.watch(holds().dir, look); } catch { /* it still looks every second */ } look();
  try { sweep(); hub = await openHub({ root: job.root, ...job.open, anew: !A.lacksLine(job.root), rush: true, flags: ['--user-data-dir=' + profile], hold: true, log: console.log }); } catch (e) { return end(String(e.message || e).slice(0, 1500), 'failed'); }
  if (over) { await hub.close(); return process.exit(0); }
  hub.browser.on('disconnected', () => end('its browser is gone')); last = Date.now();
  await hub.page.evaluate((d) => { window.__hand = true; window.__lightIs = d; }, job.open.date || '');
  Object.assign(state, { state: 'stands', ws: hub.browser.wsEndpoint(), port: hub.port, browser: hub.browser.process().pid, world: hub.world, applied: hub.applied(), errors: [...hub.errors], opened: new Date().toISOString() }); if (!over) write(file, state);
}

// ---- a look ----
const held = (what) => T.refuse(`no look now: ${what}. Nothing was opened or drawn`);
async function free({ fresh }) { const h = holds(); if (h.hold) throw held('an exclusive hold stands'); if (h.timing) throw held('a timing session runs'); if (fresh) { const g = await gamesSoon(); if (!g) throw held('the list of processes could not be read'); if (g.length) throw held(g.join(', ') + ' is open'); } }
async function claim(key, log) { const f = at(key, '.busy'); let said = false; fs.mkdirSync(dirOf(), { recursive: true });
  for (;;) { try { fs.writeFileSync(f, JSON.stringify({ pid: process.pid, at: Date.now() }), { flag: 'wx' }); break; } catch (e) { if (e.code !== 'EEXIST') throw e; } const by = read(f); if (by ? !H.pidAlive(by.pid) : Date.now() - (fs.statSync(f, { throwIfNoEntry: false }) || { mtimeMs: Date.now() }).mtimeMs > 5000) { gone(f); continue; } if (!said) { said = true; log('another look at this world is going on; waiting for it'); } await sleep(200); }
  const drop = () => { const by = read(f); if (by && by.pid === process.pid) gone(f); }; process.once('exit', drop); return () => { process.removeListener('exit', drop); drop(); }; }
async function endWorld(root, why = 'it was asked to') { const key = keyOf(root), s = read(at(key, '.json')); if (!alive(s)) return false; fs.writeFileSync(at(key, '.end'), why); const t = Date.now(); while (H.pidAlive(s.pid)) { if (Date.now() - t > 15000) throw new Error(`the world of ${root} did not end in 15 s (its keeper is process ${s.pid})`); await sleep(100); } gone(at(key, '.end')); return true; }

const servedOf = async (port) => { const r = await fetch(`http://127.0.0.1:${port}/__served`); if (!r.ok) throw new Error('the standing world does not say what it was made from'); return r.json(); };
/** Does what stands answer this look? '' or why not. A film asks for no scale and no body: null. */
const lacks = (has, want) => { for (const k of ['cars', 'scale', 'body']) if (want[k] != null && want[k] !== has[k]) return `it has ${k} ${has[k]} and this look asks for ${want[k]}`; const no = has.out.filter((n) => !want.out.includes(n)); return no.length ? 'it was opened without ' + no.join(', ') : ''; };
const connect = (s) => require('./hubworld.js').puppeteer().connect({ browserWSEndpoint: s.ws, defaultViewport: null, protocolTimeout: 600000 });

/** The page is told to put in what changed and what was left out. -> what to say of it; must: why it cannot stay as it is */
async function putIn({ page, port, plan, more, log, limit = 150000 }) {
  const t0 = Date.now(), r = await fetch(`http://127.0.0.1:${port}/__anew`, { method: 'POST', body: JSON.stringify({ again: [...plan.files, ...plan.refresh] }) }); if (!r.ok) throw new Error('the standing world\'s server took no new files: ' + await r.text());
  const short = (f) => f.slice(A.AREAS.length), versions = Object.fromEntries(Object.entries(await r.json()).filter(([f]) => f.startsWith(A.AREAS)).map(([f, v]) => [short(f), v])); let bell = null;
  const got = await Promise.race([page.evaluate((q) => window.__anew.put(q), { names: more, files: plan.places.map(short), stops: plan.stops, versions }), new Promise((ok) => { bell = setTimeout(() => ok(null), limit); })]); clearTimeout(bell);
  if (!got) return { must: `the places were not in after ${limit / 1000} s` }; if (got.moved.length) return { must: `${got.moved.join(', ')} throws another shadow on the land than before` };
  log(`put in by itself, the rest stayed: ${got.put.join(', ') || (Object.keys(got.failed).length ? 'nothing' : 'nothing, for no place that stands reads it')}${Object.keys(got.failed).length ? '; LEFT OUT, it failed: ' + Object.keys(got.failed).join(', ') : ''}; ${((Date.now() - t0) / 1000).toFixed(1)} s`); return {};
}
async function stand({ root, setup, usual = {}, open, kind = '', minutes = IDLE_MIN, old = false, must = '', log = () => {} }) {
  root = path.resolve(root); const asked = { root, setup: { ...setup }, usual, open, kind, minutes, old, log }, key = keyOf(root), file = at(key, '.json'), drop = await claim(key, log);
  try {
    let s = read(file), stood = alive(s) && s.state === 'stands', changed = [], served = null, plan = null, more = []; await free({ fresh: !stood });
    if (stood) { const cannot = must || A.lacksLine(root) || (A.IDS.every((i) => s.applied.includes(i)) ? '' : 'its files had not all the lines for that when it was opened'); let why = must || (s.kind !== kind ? 'the bench itself has changed since' : s.ref !== refOf(root) ? 'the checkout is on another branch now' : lacks(cannot ? s.setup : { ...s.setup, out: [] }, setup));
      if (!why) { served = await servedOf(s.port); changed = changedSince(root, served); more = s.setup.out.filter((n) => !setup.out.includes(n)); if (changed.length && !old) { for (const c of changed.slice(0, 12)) log(`  ${c.file} ${c.why}`); plan = cannot ? { why: cannot } : A.planOf(root, served, changed); if (plan.why) why = `OLD: ${changed.length} file${changed.length > 1 ? 's have' : ' has'} changed since it was opened, and that cannot be put in by itself (${plan.why})`; }
        else if (more.length && changed.length) why = 'it is old and was opened without ' + more.join(', '); if (!why && more.length && !plan) plan = { files: [], refresh: [], places: [], stops: false }; }
      if (why) { log(`the standing world is not used: ${why}. It is opened anew`); setup = { ...setup, cars: setup.cars ?? s.setup.cars, scale: setup.scale ?? s.setup.scale, body: setup.body ?? s.setup.body, out: setup.out.filter((n) => s.setup.out.includes(n)), wide: (setup.wide || setup.out).filter((n) => s.setup.out.includes(n)) }; changed = []; plan = null; stood = false; } }
    if (!stood) {
      for (const k of Object.keys(usual)) setup[k] = setup[k] ?? usual[k]; setup = { ...setup, out: (A.lacksLine(root) && setup.wide) || setup.out }; delete setup.wide; await endWorld(root);
      const others = worlds().filter((w) => w.key !== key).sort((a, b) => Date.parse(a.opened || a.asked) - Date.parse(b.opened || b.asked)); if (others.length >= MOST) throw T.refuse(`${others.length} worlds stand already, and more would crowd the card: ${others.map((w) => w.root).join(', ')}. End one: --stand end --checkout <it>`);
      if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) T.beHeavy([{ cargo: true, node: [] }], 'a world to stand, ' + path.basename(root), root); await free({ fresh: true });
      const args = open(setup), t0 = Date.now(), env = { ...process.env }; delete env[H.TOKEN_ENV]; gone(at(key, '.end')); gone(file); write(at(key, '.job'), { root, setup, kind, minutes, open: args });
      const said = fs.openSync(at(key, '.log'), 'w'), child = spawn(process.execPath, [__filename, '--keep', key], { detached: true, windowsHide: true, stdio: ['ignore', said, said], env, cwd: dirOf() }); fs.closeSync(said); child.unref(); let dead = 0; child.once('exit', () => { dead = Date.now(); });
      for (;;) { s = read(file); if (s && !['opening'].includes(s.state)) break; if (dead && Date.now() - dead > 1000) throw new Error('the keeper of the world went away; its last words are in ' + at(key, '.log')); if (Date.now() - t0 > 300000) { await endWorld(root); throw new Error('the world did not open in 300 s'); } await sleep(150); }
      if (s.state === 'failed') throw new Error(s.why); if (s.state !== 'stands') throw T.refuse('the world ended while it opened: ' + s.why);
      log(`opened in ${((Date.now() - t0) / 1000).toFixed(0)} s; it stays for ${minutes} minutes after the last look`);
    } else log(`a world stands since ${new Date(s.opened).toLocaleTimeString('en-GB')}${plan ? `; ${[changed.length ? `${changed.length} of its files read otherwise now` : '', more.length ? 'it was opened without ' + more.join(', ') : ''].filter(Boolean).join(', and ')}` : changed.length ? `; OLD, and looked at all the same: ${changed.map((c) => c.file + ' ' + c.why).slice(0, 12).join(', ')}` : ', and no file of it has changed'}`);
    const lost = (e) => { const n = read(file); return n && n.why && n.state !== 'stands' ? T.refuse('the world ended during the look: ' + n.why) : e; };
    let browser; try { browser = await connect(s); } catch (e) { throw lost(e); }
    const page = (await browser.pages()).find((p) => p.url().includes('/__page.html')); if (!page) { await browser.disconnect(); throw new Error('the standing browser has no world in it'); }
    const errors = [...s.errors], heard = [['pageerror', (e) => errors.push(String((e && e.message) || e).slice(0, 400))], ['console', (m) => { if (['error', 'warn', 'warning'].includes(m.type())) errors.push(`${m.type()}: ${m.text().slice(0, 400)}`); }]]; for (const [n, f] of heard) page.on(n, f);
    // between looks the page lies behind the browser's first, blank one and is frozen: told only not to draw, it still took a seventh of a processor. In this order, and back the same way:
    // one that is frozen in front comes back hidden, and never gets a frame again
    const cdp = await page.createCDPSession(), life = (state) => cdp.send('Page.setWebLifecycleState', { state }); await life('active'); await page.bringToFront(); await page.evaluate(() => { window.__hand = false; });
    if (plan) { const did = await putIn({ page, port: s.port, plan, more, log }).catch((e) => { throw lost(e); }); if (did.must) { await browser.disconnect(); drop(); return stand({ ...asked, must: did.must }); }
      s.setup.out = s.setup.out.filter((n) => !more.includes(n)); changed = []; }
    // a place that is left out is said at every look for as long as it is, and no longer
    if (A.IDS.every((i) => s.applied.includes(i))) { const left = (e) => /^error: the area "/.test(e), failed = await page.evaluate(() => window.__anew.failed()); for (let i = errors.length - 1; i >= 0; i--) if (left(errors[i])) errors.splice(i, 1); for (const [n, w] of Object.entries(failed)) errors.push(`error: the area "${n}" is left out: ${w}`); if (plan) { s.errors = s.errors.filter((e) => !left(e)); write(file, s); } }
    const missing = []; let shut = false;
    return { page, browser, world: s.world, port: s.port, errors, missing, standing: s, stood, limit: stood ? 150000 : 300000, old: changed, lost, applied: () => s.applied, refused: () => page.evaluate(() => window.__refused || []), served: async () => { const v = await servedOf(s.port); missing.splice(0, missing.length, ...v.missing); return v; },
      close: async () => { if (shut) return; shut = true; try { await page.evaluate(() => { window.__hand = true; window.__still = null; }); for (const [n, f] of heard) page.off(n, f); const [blank] = (await browser.pages()).filter((q) => q !== page); if (blank) await blank.bringToFront(); await life('frozen'); await browser.disconnect(); } catch (e) { if (alive(read(file))) throw e; } finally { drop(); } } };
  } catch (e) { drop(); throw e; }
}
module.exports = { stand, endWorld, worlds, changedSince, stampOf, wordsIn, whyEnd, refOf, lacks, shaOf, keyOf, dirOf, IDLE_MIN };
if (require.main === module && process.argv[2] === '--keep') keep(process.argv[3]).catch((e) => { console.log(e.stack); process.exit(1); });
