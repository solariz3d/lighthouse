// node trial.cjs [degrees]: hogback's lines, as the worktree has them, laid over the land as it was baked (land0/), sampled on the grid they ask for, then flooded as the test does,
// from the hub and from every road's points (a car crosses a bridge, a flood over land does not). Says shut or open, and where it gets over.
const path = require('path'), fs = require('fs'), zlib = require('zlib'), T = 'C:/consonance-scratch/e-d812-whole/', O = T + 'app/home/world/outside/', L = require(O + 'land.js'), { HALVES } = require(O + 'landfile.js');
const b = zlib.gunzipSync(Buffer.concat(HALVES.map((n) => fs.readFileSync(path.join(__dirname, 'land0', n))))), land = L.parseLand(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
const ss = (a, c, v) => { const t = Math.min(1, Math.max(0, (v - a) / (c - a))); return t * t * (3 - 2 * t); }, mix = (a, c, t) => a + (c - a) * t;
const src = fs.readFileSync(T + 'tools/hub-land.cjs', 'utf8').split(/\r?\n/), noise = new Function(src.slice(19, 25).join('\n') + '\nreturn noise;')();
const HB = require(T + 'tools/land/hogback.cjs'), back = HB({ noise, ss, mix }), NET = require(O + 'network.js'), near = new Set(back.NEAR.map(([x, z]) => Math.floor((x + 7680) / 640) + ',' + Math.floor((z + 7680) / 640)));
const only = (x, z) => back.raise(x, z, land.at(x, z), false), memo = new Map(), g = (x, z) => { const k = x * 40000 + z; let y = memo.get(k); if (y === undefined) memo.set(k, y = z < -400 && Math.hypot(x, z) > 5000 ? only(x, z) : land.at(x, z)); return y; };
const at = (x, z) => { if (z > -400 || Math.hypot(x, z) < 5000) return land.at(x, z); const s = near.has(Math.floor((x + 7680) / 640) + ',' + Math.floor((z + 7680) / 640)) ? 5 : 10, a = Math.floor(x / s) * s, c = Math.floor(z / s) * s, u = (x - a) / s, v = (z - c) / s; return (g(a, c) * (1 - u) + g(a + s, c) * u) * (1 - v) + (g(a, c + s) * (1 - u) + g(a + s, c + s) * u) * v; };
const C = 8, F = L.HALF - 40, N = Math.floor(2 * F / C) + 1, H = new Float32Array(N * N); let moved = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * C - F, z = j * C - F; H[j * N + i] = at(x, z); }
const cell = ([x, z]) => Math.round((z + F) / C) * N + Math.round((x + F) / C), roads = NET.ROADS.flatMap((R) => R.p.map(cell));
for (const [name, start] of [['hub', [cell([0, 0])]], ['hub and every road', [cell([0, 0]), ...roads]]]) for (const deg of process.argv[2] ? [Number(process.argv[2])] : [45, 48, 52]) {
  const climb = Math.tan(deg * Math.PI / 180) * C, from = new Int32Array(N * N).fill(-1), q = new Int32Array(N * N); let a = 0, n = 0, end = -1; for (const k of start) if (from[k] === -1) { from[k] = -2; q[n++] = k; }
  while (a < n) { const k = q[a++], i = k % N, j = (k / N) | 0; if (!i || !j || i === N - 1 || j === N - 1) { end = k; break; } for (const d of [1, -1, N, -N]) if (from[k + d] === -1 && H[k + d] - H[k] <= climb) { from[k + d] = k; q[n++] = k + d; } }
  if (end < 0) { console.log(name, deg, 'SHUT'); continue; }
  const way = []; for (let k = end; k >= 0; k = from[k]) way.push([(k % N) * C - F, ((k / N) | 0) * C - F, Math.round(H[k])]);
  // of the way out, the place where it crosses the first line on the outside: the last point more than 60 m from a line's points on its way in, told every few steps
  console.log(name, deg, 'OPEN, out at', way[0].slice(0, 2).join(','), '; the last 1.5 km of the way:', way.slice(0, 190).filter((_, i) => i % 12 === 0).map((w) => w.join('/')).join('  '));
}

// the test's own planted lane, which has to be found
{ const G=(k)=>{const x=(k%N)*C-F,z=((k/N)|0)*C-F;return Math.abs(x+2500)<30&&z<-6000?Math.min(H[k],5):H[k]},seen=new Uint8Array(N*N),q=[cell([0,0])];seen[q[0]]=1;let out=false;for(let a=0;a<q.length;a++){const k=q[a],i=k%N,j=(k/N)|0;if(!i||!j||i===N-1||j===N-1){out=[i*C-F,j*C-F];break}for(const d of[1,-1,N,-N])if(!seen[k+d]&&G(k+d)-G(k)<=C){seen[k+d]=1;q.push(k+d)}}console.log('the lane',out?'FOUND at '+out:'NOT FOUND') }
// my own line's margin: the steepest a car could climb before it gets out in the south, the older lines of the north and east left out
for(const deg of [46,48,50,52,54]){const climb=Math.tan(deg*Math.PI/180)*C,seen=new Uint8Array(N*N),q=roads.filter(k=>((k/N)|0)*C-F<-2500);q.forEach(k=>seen[k]=1);let out=null;for(let a=0;a<q.length;a++){const k=q[a],i=k%N,j=(k/N)|0;if((j*C-F)>-2300)continue;if(!i||!j||i===N-1){out=[i*C-F,j*C-F];break}for(const d of[1,-1,N,-N])if(!seen[k+d]&&H[k+d]-H[k]<=climb){seen[k+d]=1;q.push(k+d)}}console.log('the south alone',deg,out?'open at '+out:'shut')}
