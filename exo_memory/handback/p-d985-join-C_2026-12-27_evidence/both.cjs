// keep both sides of each conflict, a line that stands in both once; says how many blocks it joined
const fs=require('fs');for(const f of process.argv.slice(2)){const L=fs.readFileSync(f,'utf8').split('\n');const o=[];let s=0,a=[],n=0;
for(const l of L){if(l.startsWith('<<<<<<< ')){s=1;a=[];n++;continue}if(s&&l.startsWith('||||||| ')){s=3;continue}if(s&&l.trimEnd()==='======='){s=2;continue}if(s===2&&l.startsWith('>>>>>>> ')){s=0;o.push(...a);continue}
if(s===1){a.push(l);continue}if(s===3)continue;if(s===2){if(l.trim()&&a.some(x=>x.trimEnd()===l.trimEnd()))continue;a.push(l);continue}o.push(l)}
if(s)throw new Error('open conflict in '+f);fs.writeFileSync(f,o.join('\n'));console.log(f,n,'joined')}
