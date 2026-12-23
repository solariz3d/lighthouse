'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const shelf=require('C:/consonance-scratch/o-d764-shelf/consonance/benches/lib/shelf.js');
const W=path.join(__dirname,'w2');fs.rmSync(W,{recursive:true,force:true});fs.mkdirSync(path.join(W,'mine'),{recursive:true});fs.mkdirSync(path.join(W,'root'));
const his=path.join(W,'mine','keep.txt');fs.writeFileSync(his,'his');fs.chmodSync(his,0o444);
const head=(name,type,link,size)=>{const b=Buffer.alloc(512);b.write(name,0);b.write('0000644\0',100);b.write('0000000\0',108);b.write('0000000\0',116);b.write(size.toString(8).padStart(11,'0')+'\0',124);b.write('00000000000\0',136);b.write('        ',148);b.write(type,156);b.write(link,157);b.write('ustar\0'+'00',257);let s=0;for(const x of b)s+=x;b.write(s.toString(8).padStart(6,'0')+'\0 ',148);return b;};
const body=Buffer.alloc(512);body.write('a');
for(const [w,t,l] of [['symlink out','2','../../../../../mine/keep.txt'],['hard link, relative out','1','../../../../../mine/keep.txt'],['hard link, absolute','1',his.replace(/\\/g,'/')]]){
 const tar=Buffer.concat([head('a.txt','0','',1),body,head('ln.txt',t,l,0),Buffer.alloc(1024)]),h=crypto.createHash('sha256').update(tar).digest('hex');
 let r;try{const g=shelf.open({name:'demo',files:{t:{file:'t.tar',bytes:tar.length,sha256:h,what:'x'}}},'t',{root:path.join(W,'root'),where:{dir:'',repo:'me/box'},run:(a)=>{fs.writeFileSync(path.join(a[a.indexOf('-D')+1],h),tar);return{status:0,stdout:''}}});r='OPENED, left '+JSON.stringify(g.drop());}catch(e){r='REFUSED '+e.message.split('\n')[0].slice(0,220);}
 console.log(w+':',r,'| his file:',fs.existsSync(his)?fs.readFileSync(his,'utf8'):'GONE','read-only',!(fs.statSync(his).mode&0o200),'| scratch',JSON.stringify(fs.readdirSync(path.join(W,'root'),{recursive:true})));
}
