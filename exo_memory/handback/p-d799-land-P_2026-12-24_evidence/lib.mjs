import fs from 'node:fs';import zlib from 'node:zlib';import {createRequire} from 'node:module';
export const NEW='C:/consonance-scratch/p-d799-land/app/home/world/',OLD='C:/consonance-scratch/p-d799-out/land/main/app/home/world/';
if(fs.existsSync('C:/Consonance/data/heavy-run.hold')){console.log('a hold stands');process.exit(3);}
const req=createRequire(import.meta.url);
export const open=(W,bufs)=>{const raw=zlib.gunzipSync(Buffer.concat(bufs));return req(W+'outside/land.js').parseLand(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length));};
export const landOld=()=>open(OLD,[1,2].map(k=>fs.readFileSync(OLD+`outside/land_${k}.bin`)));
export const landNew=(f)=>open(NEW,[fs.readFileSync(f)]);
export const net=async(W)=>import('file:///'+W+'outside/network.js');
