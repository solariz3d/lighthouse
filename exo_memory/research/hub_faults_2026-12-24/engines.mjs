import fs from 'node:fs';import crypto from 'node:crypto';
const B='file:///C:/Users/nname/Downloads/t180-fresh/app/home/world/sound/';const {readBank}=await import(B+'bank.js');const {recipeOf,partsOf}=await import(B+'recipe.js');
for(const [n,r] of [['OLD','Z:/ac_backup_2026-12-24/cars'],['NEW','G:/SteamLibrary/steamapps/common/assettocorsa/content/cars']]){const by={};
for(const c of fs.readdirSync(r).filter(x=>/t180|proto_|s125/.test(x)&&!/_active|hys_/.test(x))){const f=fs.readFileSync(`${r}/${c}/sfx/${c}.bank`),b=f.buffer.slice(f.byteOffset,f.byteOffset+f.length),k=readBank(b),p=partsOf(k,recipeOf(b));
const names=[...new Set([...p.idle,...p.revs].map(l=>k.samples[l.sample]).filter(Boolean).map(s=>s.name+':'+s.count))].sort();const h=crypto.createHash('sha1').update(names.join()).digest('hex').slice(0,6);
const roots=JSON.stringify([...p.idle,...p.revs].map(l=>[l.root,l.from,l.to,+l.gainDb.toFixed(1),l.semitones]));const h2=crypto.createHash('sha1').update(roots).digest('hex').slice(0,6);
(by[h+' tuning '+h2]??=[]).push(c.replace(/ohyeah2389_|ma_/,''));by[h+' tuning '+h2].n=names.slice(0,4)}
console.log(n);for(const k in by)console.log('  ',k,'|',by[k].join(', '),'|',by[k].n.join(' ; ').slice(0,200))}
