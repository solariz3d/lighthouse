const fs=require('fs'),p=require('path');const root=process.argv[2];const C=p.join(root,'content','cars');
const says=(x)=>{const l=String(x).toLowerCase();return l.includes('t-180')||l.includes('t180');};
let ids=[],why={id:0,tag:0,name:0},jsonErr=0;
for(const id of fs.readdirSync(C)){const d=p.join(C,id);if(!fs.statSync(d).isDirectory())continue;
 let v=null;const jp=p.join(d,'ui','ui_car.json');if(fs.existsSync(jp)){const t=fs.readFileSync(jp).toString("utf8").replace(/^\uFEFF/,"");try{v=JSON.parse(t);}catch(e){try{v=JSON.parse(t.replace(/[\u0000-\u001f]/g," ").replace(/,(\s*[\]}])/g,"$1"));}catch(e2){jsonErr++;}}}
 const m=[];if(id.toLowerCase().includes('t180'))m.push('id');
 if(v&&Array.isArray(v.tags)&&v.tags.some(t=>typeof t==='string'&&['t180','t-180'].includes(t.trim().toLowerCase())))m.push('tag');
 if(v&&typeof v.name==='string'&&says(v.name))m.push('name');
 if(m.length){ids.push(id);m.forEach(k=>why[k]++);} }
const by=new Map(ids.map(i=>[i.toLowerCase(),i]));const A='_active';
const folded=ids.filter(i=>i.toLowerCase().endsWith(A)&&by.has(i.toLowerCase().slice(0,-A.length)));
console.log(JSON.stringify({scanned_folders:ids.length,matched_by:why,unparsed_json:jsonErr,folded_actives:folded.length,N:ids.length-folded.length,non_id_matches:ids.filter(i=>!i.toLowerCase().includes('t180')).length}));
