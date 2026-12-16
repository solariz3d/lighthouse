// D726 scroll: merge "tui":"default" and env.CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN="1" into each live seat's
// .claude/settings.local.json, old file kept beside as settings.local.json.bak-d726. Fails loud; never overwrites a backup.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = 'C:/Consonance/instances';
const SEATS = ['main', 'librarian', 'third-place', 'harmonia', 'sibling-3d57124e', 'sibling-5bf9d657',
  'sibling-0845a868', 'sibling-07b8a48f', 'sibling-36313935', 'sibling-372c8abc'];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const dry = process.argv.includes('--dry');

let failed = 0;
for (const seat of SEATS) {
  const f = path.join(ROOT, seat, '.claude', 'settings.local.json');
  const bak = f + '.bak-d726';
  try {
    if (!fs.existsSync(f)) throw new Error('no settings.local.json (packet: create one; none expected here)');
    if (fs.existsSync(bak)) throw new Error('backup already exists, refusing to overwrite it');
    const before = fs.readFileSync(f);
    const j = JSON.parse(before.toString('utf8'));
    if (j === null || typeof j !== 'object' || Array.isArray(j)) throw new Error('top level is not an object');
    if ('tui' in j && j.tui !== 'default') throw new Error('tui already set to ' + JSON.stringify(j.tui));
    if (j.env !== undefined && (j.env === null || typeof j.env !== 'object' || Array.isArray(j.env))) throw new Error('env is not an object');
    j.tui = 'default';
    j.env = Object.assign({}, j.env || {}, { CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN: '1' });
    const out = JSON.stringify(j, null, 2) + (before.toString('utf8').endsWith('\n') ? '\n' : '');
    if (dry) { console.log(seat, 'DRY', out.replace(/\n/g, ' ')); continue; }
    fs.copyFileSync(f, bak, fs.constants.COPYFILE_EXCL);
    const pre = sha(before), bk = sha(fs.readFileSync(bak));
    if (pre !== bk) throw new Error('backup sha mismatch ' + bk + ' vs ' + pre);
    fs.writeFileSync(f, out);
    const back = JSON.parse(fs.readFileSync(f, 'utf8'));
    console.log(seat.padEnd(18), 'pre', pre.slice(0, 16), 'bak', bk.slice(0, 16), 'same', pre === bk,
      'tui', back.tui, 'env.CCDAS', back.env.CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN, 'keys', Object.keys(back).join(','));
  } catch (e) {
    failed++;
    console.error(seat, 'FAILED:', e.message);
  }
}
if (failed) { console.error(failed, 'seat(s) failed'); process.exit(1); }
