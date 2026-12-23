const fs=require('fs');
const edit=(p,list)=>{let s=fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n');for(const [a,b] of list){const n=s.split(a).length-1;if(n!==1)throw new Error(p+': '+n+' times: '+a.slice(0,90));s=s.replace(a,()=>b);}fs.writeFileSync(p,s);console.log('ok',p);};
module.exports=edit; if(require.main!==module) return;
{ const p='outside/sky.js'; const L=fs.readFileSync(p,'utf8').split('\n'), i=L.findIndex(l=>l.includes('no jump at a re-bake)')); if(i<0) throw new Error('no line');
  L.splice(i+1,0,"//   keyAt(light)  the one light that throws shadows, for daylight.js lightAt(date): { dir, col, moon }. The sun while it is up; well after sunset the moon,",
  "//            as strong as its phase and height make it. col is the light on a face square to it, colour and strength in one; the change from one to the",
  "//            other falls where both are dark, so nothing jumps");
  fs.writeFileSync(p,L.join('\n').trimEnd()+`

export const MOON = [0.050, 0.064, 0.098];   // the full, high moon on a face square to it
const ramp = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function keyAt(l) {
  if (l.elev > -1) { const k = skyAt(l.elev); return { dir: l.toSun, col: k.sunCol.map((c) => c * k.oSun * l.sunUp), moon: false }; }
  const s = l.moon.illum * ramp(0, 10, l.moon.elev) * ramp(-1, -8, l.elev);
  return { dir: l.moon.toMoon, col: MOON.map((c) => c * s), moon: true };
}
`); }
edit('outside/sky.js',[['oSun: 2.6,','oSun: 3.4,'],['oSun: 1.5,','oSun: 2.0,']]);
edit('hub/sun.js',[["import { skyAt, keyAt } from","import { skyAt, keyAt, MOON } from"],["const keyMax = [0.050, 0.064, 0.098];\n",""],["Math.max(...keyMax)","Math.max(...MOON)"]]);
// the ring's angles: a world may give its own
edit('ringlayout.js',[["export const slotPhi = (i, n) => (2 * Math.PI * i) / n + Math.PI / 2;   // slot 0 nearest +z",
"// slot i's angle: evenly spaced, slot 0 nearest +z; or bays[i], the angles of a world that sets its own (the hub's, hub/sizes.js: og.build's `bays`)\nexport const slotPhi = (i, n, bays = null) => (bays ? bays[i] : (2 * Math.PI * i) / n + Math.PI / 2);"]]);
let og=fs.readFileSync('themes/og.js','utf8'); const k=og.split('slotPhi(i, N)').length-1, q=og.split('slotPhi(chosen(), N)').length-1; og=og.split('slotPhi(i, N)').join('slotPhi(i, N, bays)').split('slotPhi(chosen(), N)').join('slotPhi(chosen(), N, bays)');
fs.writeFileSync('themes/og.js',og); console.log('og slotPhi',k,q);
edit('hub/bays.js',[["{ CEIL } = S","{ ceil: CEIL } = S"]]);
