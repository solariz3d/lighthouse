const H='H_calm5-end',L='long_him-3',B='both1-best',SP='8151.9,5.28,1,0.0128',out=[];
for(const v of ['q_none-end','q_3-end','t_3-end','long_him-1','long_him-2','long_coach-1','long_coach-2','long_none-1','long_none-at236666','long_copy-1']){out.push(`r3sp_${v}|${SP}|${v}@8152|8152|8620`);out.push(`r3fl_${v}|6000,0,1,0|${H}@6000;${v}@8200|8100|8620`);out.push(`r3gr_${v}|9386,-0.9,1,0|${v}@9386|9386|500`)}
for(const[n,w]of[['him3_copyoverride',`${L}+${L}+${B}`],['H_copyoverride',`${H}+${H}+${B}`],['him3stick_copyfoot',`${L}+${B}`],['copystick_him3foot_copyoverride',`${B}+${L}+${B}`]])out.push(`r3sp_${n}|${SP}|${w}@8152|8152|8620`);
require('fs').writeFileSync('jobs3.txt',out.join('\n'));console.log(out.length);
