const H='H_calm5-end',L='long_him-3',B='both1-best',SP='8151.9,5.28,1,0.0128',out=[];
const mixes={him3:L,'copystick_him3foot':`${B}+${L}`,'him3stick_Hfoot':`${L}+${H}`,H:H,'Hstick_him3foot':`${H}+${L}`,'copystick_Hfoot':`${B}+${H}`,copy:B};
for(const[n,w]of Object.entries(mixes)){for(const s of[8200,8250,8300])out.push(`sp${s}_${n}|${SP}|${L}@8152;${w}@${s}|8152|8620`);
 out.push(`sp0_${n}|${SP}|${w}@8152|8152|8620`);
 for(const s of[8200,8280])out.push(`fl${s}_${n}|6000,0,1,0|${H}@6000;${L}@7600;${w}@${s}|8100|8620`);
 out.push(`fH8200_${n}|6000,0,1,0|${H}@6000;${w}@8200|8100|8620`)}
require('fs').writeFileSync('jobs1.txt',out.join('\n'));console.log(out.length);
