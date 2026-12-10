// edit-docs1.js (E, L321 item 1): replays.rs map line and a CHANGELOG Fixed entry; CRLF kept.
const fs = require('fs'), W = 'C:/consonance-scratch/e-l321/wt/';
function edit(f, from, to) { const p = W + f, s = fs.readFileSync(p, 'utf8'); const n = s.split(from).length - 1; if (n !== 1) throw new Error(`${f}: ${n} matches`); fs.writeFileSync(p, s.replace(from, to)); }
edit('MAP.md', "`spot` is the guard (world.rs's: canonical, the replay folder or one sub-folder, else \"refused:\").",
  "`spot` is the guard (world.rs's: canonical, the replay folder or one sub-folder, else \"refused:\"; a network path refused first, before it is looked up, by world.rs `not_remote`, L321).");
edit('CHANGELOG.md', "### Fixed\r\n\r\n- **The world reads only T-180 cars' files",
  "### Fixed\r\n\r\n- **Replays never look up a network path** (L321). Every replay action (play, keep, rename, delete, show) judged its path by canonicalizing it first, so a `\\\\host\\share` path reached out to that host before it was refused. It is now refused before anything is looked up, by the same check the world's reads use (`world.rs` `not_remote`).\r\n- **The world reads only T-180 cars' files");
