// node kinds.cjs: every build folder (a cargo CACHEDIR.TAG or .rustc_info.json), node_modules and git worktree in the scratch folder, sized from dirs.tsv or by a walk of its own
const fs=require('fs'),path=require('path');const root='C:/consonance-scratch',size=new Map();for(const l of fs.readFileSync('dirs.tsv','utf8').trim().split('\n')){const [b,n,t,p]=l.trim().split('\t');size.set(p.toLowerCase(),{b:+b,t});}
const sz=p=>{const h=size.get(p.replace(/\//g,'\\').toLowerCase());if(h)return h;let b=0,t='';(function w(d){let es;try{es=fs.readdirSync(d,{withFileTypes:true});}catch{return;}for(const e of es){const q=d+'/'+e.name;if(e.isSymbolicLink())continue;if(e.isDirectory())w(q);else{try{const s=fs.statSync(q);b+=s.size;}catch{}}}})(p);return{b,t:'(small)'};};
const out=[];const trees=[];(function w(d,k){let es;try{es=fs.readdirSync(d,{withFileTypes:true});}catch{return;}const names=new Set(es.map(e=>e.name));
 if(k&&(names.has('.rustc_info.json')||(names.has('CACHEDIR.TAG')&&(names.has('debug')||names.has('release'))))){out.push({kind:'build',p:d,...sz(d)});return;}
 if(k&&es.some(e=>e.name==='.git'&&e.isFile()))trees.push(d);if(k&&es.some(e=>e.name==='.git'&&e.isDirectory()))out.push({kind:'clone.git',p:d+'/.git',...sz(d+'/.git')});
 for(const e of es){if(!e.isDirectory()||e.isSymbolicLink()||e.name==='.git')continue;const q=d+'/'+e.name;if(e.name==='node_modules'){out.push({kind:'node_modules',p:q,...sz(q)});continue;}if(k<5&&e.name!=='exo_memory')w(q,k+1);}})(root,0);
const g=x=>(x/1e9).toFixed(1);const by={};for(const o of out){const x=by[o.kind]||(by[o.kind]={n:0,b:0});x.n++;x.b+=o.b;}let all=0;for(const [p,v] of size)if(/^c:\\consonance-scratch\\[^\\]+$/.test(p))all+=v.b;
let wt=0;for(const t of trees){let b=sz(t).b;for(const o of out)if(o.p.startsWith(t+'/'))b-=o.b;wt+=b;}
console.log('scratch',g(all),Object.entries(by).map(([k,v])=>`${k} ${v.n} = ${g(v.b)}`).join('; '),`; worktrees ${trees.length}, their own files = ${g(wt)}`);
const old=out.filter(o=>o.kind==='build').sort((a,b)=>b.b-a.b);for(const o of old.slice(0,60))console.log(g(o.b),o.t,o.p.slice(22));fs.writeFileSync('kinds.json',JSON.stringify({out,trees}));
console.log('build folders under .build:',old.filter(o=>/\/\.build\//.test(o.p)).length,'; others',old.length);
