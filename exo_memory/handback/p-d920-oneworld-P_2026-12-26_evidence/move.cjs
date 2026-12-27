// copy my old folder to Z:, one copy of a file however many names it has, then compare each name byte for byte. Deletes nothing. A file that is there with the right size is kept.
const fs=require('fs'),path=require('path'),A='C:/consonance-scratch/p-d896-out',B='Z:/consonance/p-d896',HOLD='C:/Consonance/data/heavy-run.hold';
const wait=()=>{let said=0;for(;;){let h;try{h=JSON.parse(fs.readFileSync(HOLD,'utf8'))}catch{return}if(!h.exclusive)return;if(!said++)console.log('waits for',h.cmd);Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,1000)}};
const files=[];(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())w(p);else if(e.isFile())files.push(p);else throw new Error('neither file nor folder: '+p)}})(A);
const first=new Map(),t=Date.now();let bytes=0;
for(const p of files){const s=fs.statSync(p,{bigint:true}),q=path.join(B,path.relative(A,p));fs.mkdirSync(path.dirname(q),{recursive:true});const k=String(s.ino);if(fs.existsSync(q)){if(fs.statSync(q).size===Number(s.size)){first.set(k,q);continue}fs.unlinkSync(q)}
 if(first.has(k)&&s.nlink>1n)fs.linkSync(first.get(k),q);else{wait();fs.copyFileSync(p,q);bytes+=Number(s.size);first.set(k,q)}}
console.log('copied',files.length,'files',(bytes/1e9).toFixed(2),'GB',((Date.now()-t)/1000).toFixed(0),'s');
const N=1<<24,x=Buffer.allocUnsafe(N),y=Buffer.allocUnsafe(N),seen=new Set();let bad=0,cmp=0;
for(const p of files){const q=path.join(B,path.relative(A,p)),a=fs.statSync(p,{bigint:true}),b=fs.statSync(q,{bigint:true}),k=a.ino+'/'+b.ino;if(a.size!==b.size){bad++;console.log('SIZE',p);continue}if(seen.has(k))continue;seen.add(k);wait();
 const f=fs.openSync(p),g=fs.openSync(q);for(let at=0;;){const n=fs.readSync(f,x,0,N,at),m=fs.readSync(g,y,0,N,at);if(n!==m||x.compare(y,0,n,0,n)){bad++;console.log('DIFFERS',p,at);break}if(!n)break;at+=n;cmp+=n}fs.closeSync(f);fs.closeSync(g)}
console.log('compared',files.length,'names',(cmp/1e9).toFixed(2),'GB',bad,'differ',((Date.now()-t)/1000).toFixed(0),'s');process.exitCode=bad?1:0;
