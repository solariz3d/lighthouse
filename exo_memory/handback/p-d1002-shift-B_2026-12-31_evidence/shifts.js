// every change of gear in a drive read into rows. node shifts.js <x.tsv> [profile.csv]
const fs=require('fs'),D=180/Math.PI
const lips=f=>{if(!f)return[];const a=fs.readFileSync(f,'utf8').trim().split(/\r?\n/).slice(1).map(l=>+l.split(',')[7]);return a.map((v,i)=>!v&&a[(i+1)%a.length]?i:-1).filter(i=>i>=0)}
const L=lips(process.argv[3]);if(L.length)console.log('lips at rows',L.join(' '))
const l=fs.readFileSync(process.argv[2],'utf8').trim().split(/\r?\n/),c=l[0].split('\t'),at={};c.forEach((k,i)=>{if(!(k in at))at[k]=i})
const R=l.slice(1).map(x=>x.split('\t').map(Number)),g=(r,k)=>r[at[k]]
console.log('t\trow\twish\trpm\tkm/h\tnose\tdeg/s\tweight g\tphase\tto lip m\tgas\tburner\tin after s')
for(let i=1;i<R.length;i++){const a=R[i-1],r=R[i];if(g(r,'p_gear')===g(a,'p_gear'))continue
let j=i;while(j<R.length&&g(R[j],'gear')!==g(r,'p_gear')&&j-i<80)j++
const b=R[Math.max(0,i-5)],m=[0,1,2,3].reduce((s,k)=>s+g(r,'load'+k),0),row=g(r,'row')
console.log([g(r,'t').toFixed(2),row.toFixed(0),g(a,'gear')+'>'+g(r,'p_gear'),g(a,'rpm').toFixed(0),(g(r,'v')*3.6).toFixed(0),(g(r,'nose')*D).toFixed(1),((g(r,'nose')-g(b,'nose'))*D/(g(r,'t')-g(b,'t'))).toFixed(0),(m/1000).toFixed(1)+'kN',g(r,'phase'),L.length?Math.min(...L.map(x=>(x-row+9393*2)%9393)).toFixed(0):'',g(r,'p_gas').toFixed(2),g(r,'p_burner'),((j-i)*0.012).toFixed(2)].join('\t'))}
