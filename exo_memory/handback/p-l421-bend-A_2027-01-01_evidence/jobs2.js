const H='H_calm5-end',L='long_him-3',B='both1-best',K='long_coach-3',SP='8151.9,5.28,1,0.0128',out=[],FL=`6000,0,1,0|${H}@6000;${L}@7600;`;
const sp=(n,legs,slow='')=>out.push(`r2sp_${n}|${SP}|${L}@8152;${legs}|8152|8620|${slow}`),fl=(n,legs,slow='')=>out.push(`r2fl_${n}|${FL}${legs}|8100|8620|${slow}`);
for(const[n,w]of[['LHL',`${L}+${H}+${L}`],['LLH',`${L}+${L}+${H}`],['BHL',`${B}+${H}+${L}`],['BLH',`${B}+${L}+${H}`]]){sp(n,`${w}@8200`);fl(n,`${w}@8200`)}
for(const s of[8320,8340,8360,8380,8400]){sp(`Hfrom${s}`,`${H}@${s}`);}for(const s of[8240,8260,8300,8320,8340,8360])fl(`Hfrom${s}`,`${H}@${s}`);
for(const[n,w]of[['him3',L],['copystick',`${B}+${L}`],['copy',B],['H',H]])for(const k of['1.0','0.95','0.9','0.85','0.8'])sp(`${n}_x${k}`,`${w}@8290`,`x${k}@8300`);
const C={coach3:K,H,coachstick_Hfoot:`${K}+${H}`,Hstick_coachfoot:`${H}+${K}`};
for(const[n,w]of Object.entries(C)){out.push(`r2csp_${n}|${SP}|${w}@8152|8152|8620`);out.push(`r2cgr_${n}|9386,-0.9,1,0|${w}@9386|9386|500`);out.push(`r2c48_${n}|3000,0,1,0|${H}@3000;${K}@4100;${w}@4600|4500|5050`)}
require('fs').writeFileSync('jobs2.txt',out.join('\n'));console.log(out.length);
