const fs=require('fs'),f='C:/consonance-scratch/e-d952-out/trial/app/home/world/themes/og.js';let t=fs.readFileSync(f,'utf8');
const one=(a,b)=>{const n=t.split(a).length-1;if(n!==1)throw new Error(n+' '+a);t=t.replace(a,()=>b)};
one('const low = rtt(lit);','const most = (c) => max(c.r, max(c.g, c.b)), low = rtt(vec4(lit.rgb.div(most(lit).add(1)), 1));');
one('const all = vec4(full.getTextureNode().rgb, 1);','const got = full.getTextureNode(), all = vec4(got.rgb.div(float(1).sub(most(got)).max(0.002)), 1);');fs.writeFileSync(f,t);console.log('squeezed')
