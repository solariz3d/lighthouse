// mklib.js <census.js>: pane C, L279 replay read. Writes censuslib.js: census.js's surface code (loadSurface, probe, the vector helpers, section) verbatim, except that
// loadSurface takes the mesh filter as a regex (MESH), keys its cache by it and keeps more than one surface.
const fs = require('fs'), s = fs.readFileSync(process.argv[2], 'utf8').split('\n');
const a = s.findIndex((l) => l.startsWith('const surfCache')), b = s.findIndex((l) => l.startsWith('function runReplay'));
let body = s.slice(a, b).join('\n');
const rep = (x, y) => { if (body.split(x).length !== 2) throw new Error('anchor: ' + x); body = body.replace(x, y); };
rep("const ok=builder?(/^1ROAD/.test(m.name)&&!/CATCH/.test(m.name)):/^" + String.fromCharCode(92) + "d/.test(m.name);", 'const ok=MESH.test(m.name);');
rep('function loadSurface(folder,config){', 'function loadSurface(folder,config,MESH){');
rep("const key=folder+'|'+(config||'');", "const key=folder+'|'+(config||'')+'|'+MESH;");
rep('surfCache.clear();', '');
fs.writeFileSync('censuslib.js', `// censuslib.js: pane C, L279 replay read. census.js lines ${a + 1}-${b} (exo_memory/research/t180_what_separates_a_break_2026-11-27_evidence/census.js), verbatim except:
// loadSurface takes the mesh filter as a regex (MESH), keys its cache by it and keeps more than one surface. The kn5 reader is the builder's tools/kn5.cjs on L.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {readKn5}=require('C:/Users/zackn/Downloads/t180-track-builder/tools/kn5.cjs');
const G=9.81, CELL=4;
${body}
module.exports={loadSurface,probe,section,sub,dot,cross,mul,add,norm};
`);
console.log('lines', a + 1, b);
