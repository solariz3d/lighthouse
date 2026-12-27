// mk.cjs, run inside a copy's app/home/world: shots "dark -- lone 4" (no ceiling), "calm" (the ceiling as it is), "low" (one of 5), each from the same table angle
const fs=require('fs');const ed=(f,a,b)=>{let s=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');if(s.split(a).length!==2)throw Error(f+' not once: '+a);fs.writeFileSync(f,s.replace(a,()=>b));};
ed('world.js','    const tellFrame = () => {\n',`    let offFor = null; const switchOff = () => { const n = idle.state().name || ''; if (n === offFor) return; offFor = n; window.__most = / -- lone/.test(n) ? 1e6 : / -- low/.test(n) ? 5 : 14; const m = / (\\d)$/.exec(n); if (m) for (const sl of slots) sl.angle = +m[1] * 1.3; };
    const tellFrame = () => { switchOff();
`);
ed('themes/og.js','const calm = new WeakMap()','const MOSTU = uniform(14); const calm = new WeakMap()');ed('themes/og.js','float(MIRROR.MOST).div','MOSTU.div');ed('themes/og.js','    renderer.setMRT(null); renderer.setRenderTarget(to); try','    MOSTU.value = window.__most || 14; renderer.setMRT(null); renderer.setRenderTarget(to); try');
ed('idleshots.js','for (const s of SHOTS) for (const [k, x] of',`{ const part = (a, b, u) => a.map((q, i) => (typeof q === 'number' && typeof b[i] === 'number' ? q + (b[i] - q) * u : q)), s = SHOTS.find((q) => q.name === 'dark against the open side');
  for (const k of [2, 4, 5]) for (const w of ['lone', 'calm', 'low']) SHOTS.push({ ...s, name: 'dark -- ' + w + ' ' + k, dur: s.dur * 0.35, cam: [part(s.cam[0], s.cam[1], 0.45), part(s.cam[0], s.cam[1], 0.8)] }); }
for (const s of SHOTS) for (const [k, x] of`);
