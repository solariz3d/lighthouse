// the switch: what the page is given in place of the checkout's own lines. The checkout is only read
const W='/world/',P=[],add=(file,from,to)=>P.push({id:'p'+P.length,file:W+file,from,to});
const D='outside/desert.js';
add(D,'const along = alongRoads()','const along = (window.__order ? Promise.resolve() : alongRoads())');
add(D,'loader = loadAreas({ ctx, parent: group, compile, kit, arrive, next:','if (window.__gate) await window.__gate(kit); loader = loadAreas({ ctx, order: window.__order || ORDER, parent: group, compile: window.__timed ? window.__timed(compile) : compile, kit, arrive: window.__gate ? null : arrive, next:');
add(D,'await loader.done; if (gone) return;','await loader.done; if (window.__stood) window.__stood(); if (gone) return;');
add(D,'order: STOP_ORDER, modules','order: window.__order ? [] : STOP_ORDER, modules');
const K='kit/index.js';
add(K,"const load = (rel) => { if (!files.has(rel)) files.set(rel, get(","const load = (rel) => { const B = window.__B; if (B.live && B.mode === 'new') { if (!files.has(rel)) { const s = B.partIn(THREE, B.named(rel)); shapes.push(s); files.set(rel, Promise.resolve(s)); } return files.get(rel); } if (B.live && B.mode === 'write' && !files.has(rel)) { const p = load0(rel).then((s) => { B.vals.set(rel, B.partOut(s)); return s; }); files.set(rel, p); return p; } return load0(rel); };\n  const load0 = (rel) => { if (!files.has(rel)) files.set(rel, get(");
const S='areas/solartower/index.js';
add(S,'let ring = all.next(); while (!ring.done) { await soon(); ring = all.next(); }',"const kr = window.__B.next('rings'); let ring; if (kr) { const v = []; for (let i = 0; i < kr.length; i += 3) v.push([kr[i], kr[i + 1], kr[i + 2]]); ring = { value: v }; } else { ring = all.next(); while (!ring.done) { await soon(); ring = all.next(); } window.__B.put('rings', Float64Array.from(ring.value.flat())); }");
const G='areas/solartower/ground.js';
add(G,'for (const q of RINGS) await strip(circle(q.r), q.half);',"const ks = window.__B.next('strips'); if (!ks) for (const q of RINGS) await strip(circle(q.r), q.half);");
add(G,'for (const s of SPOKES) if (!s.paved) await strip(','if (!ks) for (const s of SPOKES) if (!s.paved) await strip(');
add(G,'await strip(circle(FENCE + 5), 4); await rest();',"if (!ks) { await strip(circle(FENCE + 5), 4); window.__B.put('strips', { pos: new Float32Array(pos), at: new Float32Array(at), ix: new Uint32Array(ix), long: new Uint32Array(long) }); } await rest();");
add(G,"g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aWay', new THREE.Float32BufferAttribute(at, 3));","g.setAttribute('position', ks ? new THREE.BufferAttribute(ks.pos, 3) : new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aWay', ks ? new THREE.BufferAttribute(ks.at, 3) : new THREE.Float32BufferAttribute(at, 3));");
add(G,'g.setIndex(ix);','g.setIndex(ks ? new THREE.BufferAttribute(ks.ix, 1) : new THREE.BufferAttribute(new Uint32Array(ix), 1));');
add(G,'f.setIndex(long);','f.setIndex(ks ? new THREE.BufferAttribute(ks.long, 1) : new THREE.BufferAttribute(new Uint32Array(long), 1));');
add(G,'to = await stepped(reachSteps(land, r0, r1, n))',"to = window.__B.next('reach') || window.__B.put('reach', Float64Array.from(await stepped(reachSteps(land, r0, r1, n))))");
const F='areas/solartower/field.js';
add(F,'strew = async (each, make) => { const at','strew = async (each, make) => { const kb = window.__B.next(\'strew\'); if (kb) return { at: kb.at, m: per(kb.m, 16) }; const at');
add(F,'return { at, m: per(all.slice(0, 16 * c), 16) }; };',"const cut = all.slice(0, 16 * c); window.__B.put('strew', { at, m: cut }); return { at, m: per(cut, 16) }; };");
const J='kit/pack.js';
add(J,'for (const [mat, all] of by) { const sides = all.some(',"for (const [mat, all] of by) { const kj = window.__B.next('join'), sides = all.some(");
add(J,'f = new Float32Array(points * S), ix = new Uint32Array(','f = kj ? kj.f : new Float32Array(points * S), ix = kj ? kj.ix : new Uint32Array(');
add(J,'for (const { g, M, tone, home } of all) { const { position: p }','if (!kj) for (const { g, M, tone, home } of all) { const { position: p }');
add(J,'g.setIndex(new THREE.BufferAttribute(ix, 1)); bound(g); root',"g.setIndex(new THREE.BufferAttribute(ix, 1)); if (kj) window.__B.ballsOn(THREE, g, kj); else { bound(g); window.__B.put('join', { f, ix, ...window.__B.balls(g) }); } root");
const H='kit/shadow.js';
add(H,'export function landPatch(heightAt, cx, cz, radius, cell, lift) {',"export function landPatch(...a) { const B = window.__B, k = B.next('patch'); if (k) { const g = new THREE.BufferGeometry(); for (const [n, s] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(n, new THREE.BufferAttribute(k[n], s)); g.setIndex(new THREE.BufferAttribute(k.ix, 1)); B.ballsOn(THREE, g, k); return g; } const g = landPatch0(...a), t = g.attributes; B.put('patch', { position: t.position.array, normal: t.normal.array, uv: t.uv.array, ix: g.index.array, ...B.balls(g) }); return g; }\nfunction landPatch0(heightAt, cx, cz, radius, cell, lift) {");
module.exports=P;
if(require.main===module){const fs=require('fs');let bad=0;for(const p of P){const t=fs.readFileSync('C:/consonance-scratch/e-d797-seams/app/home'+p.file,'utf8').replace(/\r\n/g,'\n'),n=t.split(p.from).length-1;if(n!==1){bad++;console.log(p.id,p.file,n,'x',p.from)}}console.log(P.length,'patches,',bad,'bad');
 // each patched file still parses
 const by=new Map();for(const p of P){const f=p.file;if(!by.has(f))by.set(f,fs.readFileSync('C:/consonance-scratch/e-d797-seams/app/home'+f,'utf8').replace(/\r\n/g,'\n'));by.set(f,by.get(f).replace(p.from,()=>p.to))}
 for(const[f,t]of by){const o='parse_'+f.replace(/\W/g,'_')+'.mjs';fs.writeFileSync(o,t);const r=require('child_process').spawnSync(process.execPath,['--check',o],{encoding:'utf8'});console.log(f,r.status?r.stderr.slice(0,400):'parses');fs.unlinkSync(o)}}
