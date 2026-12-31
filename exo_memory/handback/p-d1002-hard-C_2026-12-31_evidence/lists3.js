// my list with Bravo's car file and Alpha's ground: a road's folder is taken from his list, all else stays
const fs=require('fs'),O='Z:/consonance/c-d1002/g3/',rd=f=>fs.readFileSync(f,'utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#'));fs.mkdirSync(O,{recursive:true})
const g=new Map(rd('Z:/consonance/a-d1002/ground/roads.txt').slice(1).map(l=>[l.split('|')[0],l.split('|')]));let n=0
const all=rd('Z:/consonance/c-d1002/new/roads.txt').map((l,i)=>{if(!i)return l;const r=l.split('|'),q=g.get(r[0]);if(!q||q[4]!==r[4])throw new Error(l);if(q[1]!==r[1]){n++;r[1]=q[1]}return r.join('|')})
const w=(f,re)=>fs.writeFileSync(O+f,all.filter((l,i)=>!i||re.test(l)).join('\n')+'\n');w('roads.txt',/./);w('thunder.txt',/^thunder/);w('sakura.txt',/^sakura/);w('laproads.txt',/^(thunder|sakura|centrifuge|eagleton__eagleton\|)/);console.log(n,'road folder(s) changed')
