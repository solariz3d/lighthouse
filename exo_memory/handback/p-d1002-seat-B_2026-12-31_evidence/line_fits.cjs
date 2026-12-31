// line_fits.cjs <road folder>: the flight's line beside each road is of the same making: as many rows (n=), and each place the road keeps (every=) where the line has it
const fs=require('fs'),d=process.argv[2];let bad=0;
for(const f of fs.readdirSync(d).filter(x=>/_road\.txt$/.test(x))){const id=/^t180_one_(.+)_road/.exec(f)[1],p=`${d}/line/t180_profile_${id}.csv`;if(!fs.existsSync(p)){console.log(id+': NO LINE, no car can be built for it');continue}
 const t=fs.readFileSync(`${d}/${f}`,'latin1'),get=(k)=>+new RegExp(`^${k}=(.*)$`,'m').exec(t)[1],n=get('n'),every=get('every'),L=fs.readFileSync(p,'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(',').map(Number));
 const R=t.split(/\r?\n/).filter(l=>/^-?[\d.]+[ ,\t]/.test(l)).map(l=>l.trim().split(/[ ,\t]+/).map(Number)),at=[1,2,3].map(i=>R[0].findIndex((v)=>Math.abs(v-L[0][i])<0.02));let far=NaN;
 if(L.length===n&&at.every(c=>c>=0))far=Math.max(...R.map((r,j)=>j*every<n?Math.hypot(...[0,1,2].map(i=>r[at[i]]-L[j*every][i+1])):0));const ok=far<0.05;if(!ok)bad++;console.log(`${id}: n ${n}, the line ${L.length} rows, ${R.length} places compared, most apart ${far.toFixed(3)} m ${ok?'ok':'RED'}`)}
process.exit(bad?1:0)
