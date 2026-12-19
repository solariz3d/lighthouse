// D738 E, batch item 8: what feeds the intake row's "live index +N B" (main.rs light_the_librarian_worst_case_intake_is_under_145_000).
// The row adds index(live shelf) - index(test shelf): the "## BY DIRECTORY" section of librarian_shelf_light_at, rebuilt here by its
// own rule (main.rs :11739-11756, collect_md :9956): one line per LIGHT_SHELF_DIRS dir, "- `<dir>` -- <n> .md file(s)<suffix>, newest
// written `<rel>`. List: `ls \"<dir>\"`", plus the leading "\n## BY DIRECTORY ..." header (the index closure starts at that header's "\n").
// The test shelf is the same dirs under <scratch root>/w1-worst-<pid>, empty but for librarian/ (below). The "live" side is the room of
// the CHECKOUT THAT RUNS THE TEST (room_master_path under cargo test), not the room at ~/.consonance.json: pass that checkout's exo_memory.
// handback_index() is off under cargo test, so no handback line on either side. Reads only; prints numbers and names.
//   node index_extra.js <live exo_memory root> <test scratch root> <pid>
const fs = require('fs'), path = require('path');
const [LIVE, SCRATCH, PID] = process.argv.slice(2);
if (!LIVE || !SCRATCH || !PID) { console.error('usage: index_extra.js <live exo_memory root> <test scratch root> <pid>'); process.exit(2); }
if (!fs.existsSync(LIVE)) { console.error('no such room: ' + LIVE); process.exit(2); }
// The test shelf's librarian/ is not empty: the row copies README.md, LEDGER.md and the letter in, then writes yesterday's and today's
// notes (main.rs :12275-12284), so that line has 5 files and its newest is today's note (written last; fs::copy keeps the copies' old mtimes).
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const TEST_LIB = ['README.md', 'LEDGER.md', 'letter', ymd(new Date(Date.now() - 864e5)) + '.md', ymd(new Date()) + '.md'];
const DIRS = ['', 'record', 'memory', 'librarian', 'spread', 'research', 'map', 'journal', 'loop'];
const win = (p) => p.replace(/\//g, '\\');   // Rust's Path::display on Windows keeps the separators it was given; root.join adds '\'
function collect(d, recurse, out) {
  let ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { if (e.code === 'ENOENT') return; throw e; }
  for (const e of ents) {
    const q = path.join(d, e.name);
    if (e.isDirectory()) { if (recurse && e.name !== 'attic') collect(q, true, out); }
    else if (e.isFile() && e.name.endsWith('.md')) out.push(q);
  }
}
function section(root, live) {
  const parts = [];
  let s = '\n## BY DIRECTORY -- open these by path\n\n';
  for (const dir of DIRS) {
    const d = dir ? win(path.join(root, dir)) : win(root);
    const files = []; if (live) collect(d, dir !== '', files);
    let newest = '', nb = null;
    // Rust: SystemTime (100 ns on Windows) and max_by_key, which keeps the LAST of equal maxima; a checkout writes thousands of files
    // within a second or two, so mtimeMs ties and sub-millisecond order decide "newest". Nanoseconds, and >= so the last tie wins.
    for (const f of files) { const t = fs.statSync(f, { bigint: true }).mtimeNs; if (nb === null || t >= nb.t) nb = { t, f }; }
    if (!live && dir === 'librarian') { files.push(...TEST_LIB); nb = { t: 0n, f: path.join(d, TEST_LIB[TEST_LIB.length - 1]) }; }
    if (nb) newest = `, newest written \`${path.relative(root, nb.f).replace(/\\/g, '/')}\``;
    const line = `- \`${d}\` -- ${files.length} .md file(s)${dir === '' ? ' at the top level (BOOT is above)' : ''}${newest}. List: \`ls "${d}"\`\n`;
    s += line;
    parts.push({ dir: dir || '(top)', files: files.length, newest: nb ? path.relative(root, nb.f).replace(/\\/g, '/') : '', newestAt: nb && nb.t ? new Date(Number(nb.t / 1000000n)).toISOString() : '', newestBytes: Buffer.byteLength(newest), lineBytes: Buffer.byteLength(line) });
  }
  return { bytes: Buffer.byteLength(s), parts };
}
const live = section(win(LIVE), true);
const test = section(win(path.join(SCRATCH, `w1-worst-${PID}`)), false);
const newestTotal = live.parts.reduce((a, p) => a + p.newestBytes, 0) - test.parts.reduce((a, p) => a + p.newestBytes, 0);
const countDigits = live.parts.reduce((a, p) => a + String(p.files).length, 0) - test.parts.reduce((a, p) => a + String(p.files).length, 0);
const rootDelta = (Buffer.byteLength(win(LIVE)) - Buffer.byteLength(win(path.join(SCRATCH, `w1-worst-${PID}`)))) * 2 * DIRS.length;
console.log(`index_extra ${live.bytes - test.bytes} B = newest-file segments ${newestTotal} (live less the test's librarian note) + count digits ${countDigits} + root path difference ${rootDelta} (2 per line x ${DIRS.length} lines)`);
for (const p of live.parts) console.log(`  ${p.dir.padEnd(10)} ${String(p.files).padStart(5)} files  newest ${p.newestBytes} B  ${p.newestAt}  ${p.newest}`);
