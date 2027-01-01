// hooks.cjs: run in hook/: the scratch doors (force, set, sprung, lift) put into a plain copy of place/
const fs=require('fs');const un=f=>fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/\r/g,''));for(const f of fs.readdirSync('place/src'))if(f.endsWith('.rs'))un('place/src/'+f);
const S='C:/consonance-scratch/a-l421-out/same/';eval(fs.readFileSync(S+'patch.js','utf8').replace(/^const fs=require\('fs'\),/m,'const '));
const b=fs.readFileSync(S+'patch_b.js','utf8').split('\n').find(l=>l.startsWith("P('place/src/lib.rs'"));const P=(F,L)=>{let s=fs.readFileSync(F,'utf8');for(const[a,b]of L){if(s.split(a).length!==2)throw Error('not once: '+a.slice(0,70));s=s.replace(a,()=>b)}fs.writeFileSync(F,s)};eval(b);
P('place/src/lib.rs',[['let air = self.world.tracks[c.track].car.air(c.v); c.comes(','let t = &self.world.tracks[c.track]; let air = t.car.air(c.v); c.tilt = 0.0; c.tips = t.road.at(c.row, c.d).pressed(c.way) * c.v; c.comes(']]);
