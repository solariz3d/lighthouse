import fs from 'node:fs';import zlib from 'node:zlib';import {pathToFileURL} from 'node:url';
const O='C:/Users/nname/Downloads/t180-fresh/app/home/world/outside/',L=await import(pathToFileURL(O+'land.js')),raw=zlib.gunzipSync(Buffer.concat((fs.existsSync(O+'land.bin')?['land']:['land_1','land_2']).map(n=>fs.readFileSync(O+n+'.bin')))),land=L.parseLand(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length));
const H=(x,y)=>land.at(-3400-x/1.5,2350-y/1.5);


// the ground for the picture: every 3 m, x and z in metres from the bowl's own middle
const n=[];const X0=560,Y0=150,NX=340,NY=310,S=4.5/1.5*1.0;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)n.push(+H(X0+i*3,Y0+j*3).toFixed(2));fs.writeFileSync('ground.json',JSON.stringify({X0,Y0,NX,NY,step:3,h:n}));
