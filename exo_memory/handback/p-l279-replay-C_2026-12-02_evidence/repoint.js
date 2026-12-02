// repoint.js <evidence dir>: pane C, L279 replay read. The room's census.js and list.js, repointed to L and to my copies by replacing exactly their path
// constants (each anchor must appear exactly once; nothing else in either file changes): the parser D:nname/Desktop/blackbox -> L's C:/Users/zackn/blackbox; the kn5
// reader D:nname/Downloads/t180-fresh/tools/kn5.cjs -> the builder's on L; the replay folder -> rp/ beside the copies (it holds only my replay copy); the tracks
// folder -> tracks/ beside the copies (my track copy under its own folder name). Writes census_L.js, list_L.js.
const fs = require('fs'), path = require('path'), E = process.argv[2];
const SWAP = [
  ["require('C:/Users/nname/Desktop/blackbox/ui/acreplay.js')", "require('C:/Users/zackn/blackbox/ui/acreplay.js')"],
  ["require('C:/Users/nname/Downloads/t180-fresh/tools/kn5.cjs')", "require('C:/Users/zackn/Downloads/t180-track-builder/tools/kn5.cjs')"],
  ["const TR='G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks';", "const TR=path.join(__dirname,'tracks');"],
  ["const RD='C:/Users/nname/Documents/Assetto Corsa/replay';", "const RD=path.join(__dirname,'rp');"],
  ["const dir='C:/Users/nname/Documents/Assetto Corsa/replay';", "const dir=path.join(__dirname,'rp');"],
];
for (const [src, dst] of [['census.js', 'census_L.js'], ['list.js', 'list_L.js']]) {
  let s = fs.readFileSync(path.join(E, src), 'utf8'), n = 0;
  for (const [a, b] of SWAP) { const c = s.split(a).length - 1; if (c === 1) { s = s.replace(a, b); n++; } else if (c > 1) throw new Error(`${src}: ${a} found ${c} times`); }
  fs.writeFileSync(dst, s); console.log(dst, 'swaps', n);
}
