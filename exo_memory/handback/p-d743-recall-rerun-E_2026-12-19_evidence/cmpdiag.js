// D743 (E): compare this diag's pools to D742's, and find targets and the reader's picks in each pool. Prints labels only.
const fs=require('fs');const T={P2:[/third_place\/2026-09-15\.md/,/journal\/2026-12-16\.md/],P3:[/journal\/2026-12-16\.md/],P4:[/handback\/p-libcore-review-.*_2026-12-14\.md/,/third_place\/to_the_librarian_small_core_2026-12-14\.md/],Q1:[]};
for(const id of ['P2','P3','P4','Q1']){const a=JSON.parse(fs.readFileSync(`diag/${id}.json`,'utf8')),b=JSON.parse(fs.readFileSync(`../e-d742-recall-control/diag/${id}.json`,'utf8'));
const same=JSON.stringify(a.pool)===JSON.stringify(b.pool);
const tg=a.pool.map((l,i)=>[l,i+1]).filter(([l])=>T[id].some(r=>r.test(l))).map(([l,i])=>`${l}@${i}`);
const picks=s=>[...new Set((s||'').match(/[^\s`'"*\[\]()]+?\.md:\d+/g)||[])];
const pa=picks(a.stdout),pb=picks(b.stdout);
console.log(id,'pool',a.pool.length,'same-as-D742',same,'| targets in pool:',tg.join(' ')||'none','\n  D743 diag picks:',pa.map(p=>p+(a.pool.includes(p)?'':'(not in pool)')).join(', '),'\n  D742 diag picks:',pb.join(', '));}
