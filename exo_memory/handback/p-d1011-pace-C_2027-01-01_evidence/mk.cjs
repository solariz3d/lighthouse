const fs=require('fs'),o=(f,id,n,k,off)=>fs.writeFileSync(f,Array.from({length:k},(_,i)=>{const r=Math.round(off+i*n/k);return [id,r,0,20,0,0,0,0,r].join('\t')}).join('\n')+'\n')
const [n]=process.argv.slice(2).map(Number);o('new_th.txt','thunderhead_raceway__no_dogbowls',9394,4,1300);o('new_ce.txt','centrifuge',n,8,900)
