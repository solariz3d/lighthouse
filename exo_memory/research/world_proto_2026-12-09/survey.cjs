// survey.cjs: what a car kn5 holds (shaders, texture formats, mesh count), read with the builder's own readers. Read only.
const fs=require('fs'),path=require('path');const S='./builder-ea93c66/';
const {readKn5}=require(S+'tools/kn5.cjs');const {readLook}=require(S+'app/preview/kn5look.js');
const AC='C:/Program Files (x86)/Steam/steamapps/common/assettocorsa/content/cars/';
for (const car of process.argv.slice(2)){const f=AC+car+'/'+car+'.kn5';const t0=Date.now();const k=readKn5(f), L=readLook(fs.readFileSync(f));
 const fmt={};for(const t of L.textures){const b=t.bytes;let k2=b.toString('latin1',0,4)==='DDS '?('DDS:'+(b.readUInt32LE(80)&4?b.toString('latin1',84,88):(b.readUInt32LE(88)+'bit'))):(b[0]===0x89?'PNG':b[0]===0xff?'JPG':'?');fmt[k2]=(fmt[k2]||0)+1;}
 const sh={};for(const m of L.materials)sh[m.shader]=(sh[m.shader]||0)+1;
 let tris=0;for(const m of k.meshes)tris+=m.idx.length/3;
 console.log(car,{ms:Date.now()-t0,meshes:k.meshes.length,tris,textures:L.textures.length,fmt,shaders:sh,skins:fs.readdirSync(AC+car+'/skins')});}
