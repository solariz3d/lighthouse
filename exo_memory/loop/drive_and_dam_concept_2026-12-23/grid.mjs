import fs from 'fs';const B='./src/app/home/world/';const land=await import(B+'outside/land.js');
const f=fs.readFileSync(new URL(B+'outside/land.bin',import.meta.url));const L=land.parseLand(f.buffer.slice(f.byteOffset,f.byteOffset+f.length),[]);const D=Math.PI/180,n=641,half=4600;
const ax=Float32Array.from({length:n},(_,i)=>{const t=2*i/(n-1)-1;return Math.sign(t)*(.32*Math.abs(t)+.68*Math.abs(t)**2.4)*half});const h=new Float32Array(n*n);
for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=ax[i],z=ax[j];h[j*n+i]=L.at(x*Math.cos(15*D)+z*Math.cos(105*D),x*Math.sin(15*D)+z*Math.sin(105*D))}
const hd=Buffer.alloc(4);hd.writeInt32LE(n);fs.writeFileSync('ground.bin',Buffer.concat([hd,Buffer.from(ax.buffer),Buffer.from(h.buffer)]));console.log(n*n,'points, closest',(ax[321]-ax[320]).toFixed(1),'m');
