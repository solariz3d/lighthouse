// the list asked for: every Mach 6 replay, may it teach, and why
const fs=require('fs');const L=['facts0.jsonl','facts1.jsonl'].flatMap(f=>fs.readFileSync(f,'utf8').trim().split('\n').map(JSON.parse)).filter(o=>/mach6/.test(o.f)).sort((a,b)=>a.day<b.day?-1:1);
const seen=new Map();let yes=0,no=0,mi=0,dup=0,unread=0;const out=['| driven | track | min | nose | turbine at most | top km/h | teaches | why |','|---|---|---|---|---|---|---|---|'];
for(const o of L){const ok=o.rows>0&&o.boost;const k=ok?o.track+'|'+(o.sec/60).toFixed(1)+'|'+o.top.toFixed(0)+'|'+o.boost.join():null;let why,t='no';
 if(!ok){unread++;why='cannot be read: '+(o.err&&/locate/.test(o.err)?'the reader finds no car in it':'no usable frames')}
 else if(seen.has(k)){dup++;why='the same drive as the line above from that day'}
 else{seen.set(k,1);if(o.boost[6]<=76){t='YES';yes++;why='today\'s car; but it is the 101.2 s lap, the test: stays out of the lessons'}else{no++;mi+=o.sec/60;why='the car before 0.13.0'+(o.back>.05?'; nose against the way '+Math.round(o.back*100)+' % of the time':'')}}
 out.push(`| ${o.day.slice(0,10)} | ${o.track||'?'} | ${ok?(o.sec/60).toFixed(1):'-'} | ${ok?(o.noseIn===null?'no slide':'right'):'-'} | ${ok?o.boost[6]:'-'} | ${ok&&o.top?o.top.toFixed(0):'-'} | ${t} | ${why} |`)}
fs.writeFileSync('list.md',out.join('\n')+'\n');console.log('files',L.length,'| today\'s car',yes,'| older',no,mi.toFixed(0)+' min','| doubles',dup,'| not read',unread);
console.log('boost top, lowest among older:',Math.min(...L.filter(o=>o.rows>600&&o.boost[6]>76).map(o=>o.boost[6])));
