'use strict';
// The tries for D764 tryread. Made-up folders, a stand-in for gh; only try 1 talks to the real repository, and only reads.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawnSync, execFileSync } = require('child_process');
const O = 'C:/consonance-scratch/o-d764-shelf/consonance/benches/';
const shelf = require(O + 'lib/shelf.js'), bench = require(O + 'bench.js');
const EV = __dirname, W = path.join(EV, 'w'); fs.rmSync(W, { recursive: true, force: true });
const mk = (...p) => { const d = path.join(W, ...p); fs.mkdirSync(d, { recursive: true }); return d; };
const put = (d, n, t) => { const f = path.join(d, n); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); return f; };
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const tree = (d) => fs.existsSync(d) ? fs.readdirSync(d, { recursive: true }).map(String) : [];
const say = (...a) => process.stdout.write(a.join(' ') + '\n');
const tryIt = (f) => { try { return ['ok', f()]; } catch (e) { return ['REFUSED', e.message.split('\n')[0].slice(0, 260)]; } };
const TAR = 'C:/Windows/System32/tar.exe';

// a stand-in for GitHub: a folder
function hub(vis = 'PRIVATE', { fail } = {}) {
  const dir = mk('hub' + crypto.randomBytes(3).toString('hex')), calls = [];
  const run = (a) => {
    calls.push(a.slice(0, 2).join(' '));
    if (a[0] === 'repo') return { status: 0, stdout: vis + '\n' };
    if (a[1] === 'upload') { if (fail) return { status: 1, stderr: 'network down' }; fs.copyFileSync(a[3], path.join(dir, path.basename(a[3]))); return { status: 0, stdout: '' }; }
    if (a[1] === 'view') return { status: 0, stdout: JSON.stringify({ assets: fs.readdirSync(dir).map((n) => ({ name: n, size: fs.statSync(path.join(dir, n)).size, digest: 'sha256:' + sha(path.join(dir, n)) })) }) };
    if (a[1] === 'download') { const n = a[a.indexOf('-p') + 1]; if (!fs.existsSync(path.join(dir, n))) return { status: 1, stderr: 'no assets match' }; fs.copyFileSync(path.join(dir, n), path.join(a[a.indexOf('-D') + 1], n)); return { status: 0, stdout: '' }; }
    return { status: 1, stderr: 'unknown ' + a };
  };
  return { dir, run, calls };
}
const cardIn = (files) => { const dir = mk('card' + crypto.randomBytes(3).toString('hex')); const c = { name: 'demo', ...(files ? { files } : {}), out: 'x' }; fs.writeFileSync(path.join(dir, 'bench.json'), JSON.stringify(c, null, 2) + '\n'); return { ...c, dir }; };
const entry = (f, file) => ({ file, bytes: fs.statSync(f).size, sha256: sha(f), what: 'made up' });
const which = process.argv[2];

if (which === 'real') {   // 1. from the card alone, store out of reach, settings only the repo, as on L
  const root = mk('root-real'), card = bench.readCards().find((c) => c.name === 'map-stills');
  const where = shelf.settings();
  say('settings here: dir', JSON.stringify(where.dir), 'repo set', !!where.repo);
  const t = Date.now(), r = shelf.resolve(card, { against: 'shelf:hub-pass' }, { root, log: say });
  const fs1 = tree(r.inputs.against).filter((n) => fs.statSync(path.join(r.inputs.against, n)).isFile());
  say('files', fs1.length, 'png/jpg', fs1.filter((n) => /\.(png|jpe?g)$/i.test(n)).length, 'whole call', (Date.now() - t) / 1000, 's');
  say('drop left', JSON.stringify(r.drop()), 'root holds', JSON.stringify(tree(root)));
} else {
  const root = mk('root'), store = mk('store'), where = { dir: '', repo: 'me/box' };
  // 2. a changed byte, fetched and from the store
  { const h = hub(), f = put(mk('a'), 'big.bin', Buffer.alloc(200000, 7)), e = entry(f, 'big.bin'), b = fs.readFileSync(f); b[100000] ^= 1;
    fs.writeFileSync(path.join(h.dir, e.sha256), b); fs.writeFileSync(path.join(store, e.sha256), b);
    say('2 changed byte, fetched:', ...tryIt(() => shelf.open(cardIn({ big: e }), 'big', { root, where, run: h.run }).path), '| left', JSON.stringify(tree(path.join(root, 'benches'))));
    say('2 changed byte, store:', ...tryIt(() => shelf.open(cardIn({ big: e }), 'big', { root, where: { ...where, dir: store }, run: h.run }).path), '| left', JSON.stringify(tree(path.join(root, 'benches'))));
    fs.writeFileSync(path.join(h.dir, e.sha256), fs.readFileSync(f)); const g = shelf.open(cardIn({ big: e }), 'big', { root, where, run: h.run }); say('2 control, right bytes: opened', sha(g.path) === e.sha256, '| left', JSON.stringify(g.drop())); }
  const go = (src, h, name = 'thing', st = store) => tryIt(() => { const r = shelf.shelve(cardIn(), src, { name, what: 'w', ours: 'mine' }, { root, where: { dir: st, repo: 'me/box' }, run: h.run }); return 'SENT ' + r.entry.file; });
  // 3. a repo that is not private
  for (const v of ['PUBLIC', 'INTERNAL', '', 'private']) { const h = hub(v), st = mk('st3' + (v || 'none')); say('3 answers', JSON.stringify(v) + ':', ...go(put(mk('root', 'p'), 'n.txt', 'plain ' + v), h, 'thing', st), '| calls', h.calls.join(','), '| sent', tree(h.dir).length, 'stored', tree(st).length); }
  { const h = hub('PRIVATE'); say('3 control PRIVATE:', ...go(put(mk('root', 'p'), 'n.txt', 'plain ok'), h), '| sent', tree(h.dir).length); }
  // 4. a link in the fetched folder: put there by the bench, and one carried by the archive
  { const mine = mk('mine'); put(mine, 'keep.txt', 'his'); put(mine, 'a.txt', 'his a');
    const src = mk('src4'); put(src, 'a.txt', 'a'); put(src, 'sub/a.txt', 'b'); const t = path.join(W, 't4.tar'); execFileSync(TAR, ['-cf', t, '-C', src, '.']);
    const h = hub(), e = entry(t, 't.tar'); fs.copyFileSync(t, path.join(h.dir, e.sha256));
    const g = shelf.open(cardIn({ t: e }), 't', { root, where, run: h.run });
    fs.symlinkSync(mine, path.join(g.path, 'jump'), 'junction');                       // an extra link
    fs.rmSync(path.join(g.path, 'sub'), { recursive: true }); fs.symlinkSync(mine, path.join(g.path, 'sub'), 'junction');   // a fetched folder swapped for a link that holds a file of the same name
    const left = g.drop();
    say('4 links put in: left', left.length, '| his files', JSON.stringify(tree(mine)), fs.readFileSync(path.join(mine, 'a.txt'), 'utf8'));
    say('   still in scratch', JSON.stringify(tree(path.join(root, 'benches'))));
    // an archive that carries a junction / symlink
    const s2 = mk('src5'); put(s2, 'a.txt', 'a'); const kind = tryIt(() => fs.symlinkSync(path.join(mine, 'a.txt'), path.join(s2, 'ln.txt'), 'file'))[0]; if (kind !== 'ok') fs.symlinkSync(mine, path.join(s2, 'ln'), 'junction');
    const t2 = path.join(W, 't5.tar'); execFileSync(TAR, ['-cf', t2, '-C', s2, '.']); const e2 = entry(t2, 't.tar'); fs.copyFileSync(t2, path.join(h.dir, e2.sha256));
    say('4 archive holding a', kind === 'ok' ? 'file link:' : 'junction:', ...tryIt(() => shelf.open(cardIn({ t: e2 }), 't', { root, where, run: h.run }).path), '| his files', JSON.stringify(tree(mine)));
    say('   listed', JSON.stringify(spawnSync(TAR, ['-tvf', t2], { encoding: 'utf8' }).stdout.split(/\r?\n/).filter(Boolean).map((l) => l.slice(0, 10) + ' ' + l.split(' ').slice(-3).join(' '))));
    for (const d of [mk('root', 'withlink')]) { put(d, 'x.txt', 'x'); fs.symlinkSync(mine, path.join(d, 'jump'), 'junction'); const hh = hub(); say('4 shelving a folder with a link:', ...go(d, hh), '| sent', tree(hh.dir).length); } }
  // doubt 1. other makers' files, asked from inside the car's folder
  { const skin = mk('root', 'x', 'content', 'cars', 'some_car', 'skins', '00_red'); put(skin, 'body.dds', 'DDS \0 paint'); put(skin, 'livery.png', '\x89PNG\0');
    const data = mk('root', 'y', 'content', 'cars', 'some_car', 'data'); put(data, 'tyres.ini', '[FRONT]'); put(data, 'power.lut', '0|1');
    for (const [w, s] of [['skin folder', skin], ['data without car.ini', data], ['one tyres.ini', path.join(data, 'tyres.ini')], ['control, from x', path.join(W, 'root', 'x')]]) { const h = hub(); say('d1', w + ':', ...go(s, h), '| sent', tree(h.dir).length); } }
  // doubt 2. a name that holds an address; the account name in the archive
  { const d = mk('root', 'names'); put(d, 'mail someone@example.com.txt', 'x'); const h = hub(); say('d2 address in a file name:', ...go(d, h));
    const u = require('os').userInfo().username, f = tree(h.dir)[0]; say('d2 account name in the archive header:', f ? fs.readFileSync(path.join(h.dir, f)).toString('latin1').includes(u) : 'nothing sent'); }
  // doubt 3. failed upload
  { const st = mk('st-fail'), h = hub('PRIVATE', { fail: true }); say('d3 upload fails:', ...go(put(mk('root', 'q'), 'n.txt', 'fail me'), h, 'thing', st), '| store holds', tree(st).length); }
  // doubt 5. a list cut short
  { const b = shelf.baseOf(root); fs.mkdirSync(path.join(b, '999999-ab'), { recursive: true }); fs.writeFileSync(path.join(b, '999999-ab', 'big'), 'x'); fs.writeFileSync(path.join(b, '999999-ab.json'), '{"pid":99'); shelf.sweep(root, () => false); say('d5 cut-short list swept:', !fs.existsSync(path.join(b, '999999-ab'))); }
}
