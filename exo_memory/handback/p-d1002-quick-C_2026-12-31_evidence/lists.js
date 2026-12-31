// my list with the newly learnt car file on every road; all else, the coach on Thunderhead too, as in the runs so far
const fs=require('fs'),O=__dirname.replace(/\\/g,'/')+'/',rd=f=>fs.readFileSync(f,'utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#'))
const mine=rd('Z:/consonance/a-d1002/roads_all_tyres.txt'),b=new Map(rd('Z:/consonance/b-d1002/carfile/roads_all_b30.txt').slice(1).map(l=>[l.split('|')[0],l.split('|')]))
if(mine[0]!==rd('Z:/consonance/b-d1002/carfile/roads_all_b30.txt')[0])throw new Error('other figures')
const all=[mine[0],...mine.slice(1).map(l=>{const r=l.split('|'),q=b.get(r[0]);if(!q||q[4]!==r[4]||q[1]!==r[1])throw new Error(l);r[2]=q[2];return r.join('|')})]
const w=(n,re)=>fs.writeFileSync(O+n,all.filter((l,i)=>!i||re.test(l)).join('\n')+'\n');w('roads.txt',/./);w('thunder.txt',/^thunder/);w('sakura.txt',/^sakura/);w('laproads.txt',/^(thunder|sakura|centrifuge|eagleton__eagleton\|)/);console.log(all.length-1,'roads')
