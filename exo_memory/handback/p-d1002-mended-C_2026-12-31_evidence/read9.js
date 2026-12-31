// node read.js <version folder> [...]: Thunderhead in the exam: its own 200 starts, and the 800 others that 1000 starts add (a part's first 50 cars stay the same ones)
const fs=require('fs'),{execFileSync}=require('child_process'),path=require('path'),D='Z:/consonance/c-d1002/',O=D+'again/read9'
fs.mkdirSync(O,{recursive:true})
for(const v of process.argv.slice(2)){const n=path.basename(v),f=`${O}/${n}.tsv`
 if(!fs.existsSync(f))execFileSync(D+'exe9/exam.exe',[D+'again/thunder.txt','C:/consonance-scratch/c-l420/driver/brain/page/page.txt',v+'/weights.txt','--starts','1000','--threads',process.env.T||'4','--out',O],{windowsHide:true})
 const L=fs.readFileSync(f,'utf8').trim().split('\n').slice(1).map(l=>l.split('\t'))
 for(const who of [...new Set(L.map(l=>l[1]))]){const part=q=>{const x=L.filter(l=>l[1]===who&&(+l[2]%250<50)===q),lost=x.filter(l=>l[5]!=='-').length,km=x.reduce((a,l)=>a+ +l[4],0)/1000;return`${lost} of ${x.length} lost, ${(lost/km*100).toFixed(1)} per 100 km`}
  console.log(`${n}\t${who}\ttheir own starts: ${part(true)}\tother starts: ${part(false)}`)}}
