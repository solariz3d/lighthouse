// his typed words to LIB and LIB's answers, newest last. node his.js [n]
const fs=require('fs'),f='C:/Consonance/data/board.jsonl',n=fs.statSync(f).size,L=900000,b=Buffer.alloc(L),h=fs.openSync(f,'r');fs.readSync(h,b,0,L,n-L);
let o=[];for(const l of b.toString().split('\n').slice(1)){try{const j=JSON.parse(l),t=String(j.text),p=String(j.pane||j.id||'');if(!p.startsWith('0c0c0c0b')||t.length>6000||/^\s*(<pasted|\[Image|<task|\[chair)/.test(t))continue;o.push((j.role||j.kind)+' '+(j.ts||j.at||'')+': '+t.slice(0,1800))}catch{}}
console.log(o.slice(-(+process.argv[2]||5)).join('\n\n'));
