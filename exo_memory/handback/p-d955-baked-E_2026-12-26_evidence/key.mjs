// does the word change when what the tower is made of changes? one letter each, in code near and far, and in a shape file
import fs from 'fs';import{pathToFileURL,fileURLToPath}from'url';
const R='C:/consonance-scratch/e-d797-seams/app/home/world/',{keyOf}=await import(pathToFileURL(R+'kept/key.js')),u=(f)=>pathToFileURL(R+f).href;let asked=new Set();
const word=(touch,withData)=>{const get=async(url)=>{asked.add(url);let b;try{b=new Uint8Array(fs.readFileSync(fileURLToPath(url)))}catch{return null}if(touch&&url.endsWith(touch)){b=b.slice();b[b.length-1]^=1}return b},data=withData?[['tower.glb',(()=>{const b=new Uint8Array(fs.readFileSync(R+'assets/solartower/tower.glb'));if(touch==='tower.glb')b[b.length-1]^=1;return b})()]]:[];return keyOf({code:[u('areas/solartower/index.js')],data,get})};
const a=await word(null,true);console.log('same again:',a===await word(null,true));
for(const f of['solartower/layout.js','kit/pack.js','kit/surface.js','vendor/three/build/three.core.js','kit/surfaces.json'])console.log(f,'touched -> another word:',a!==await word(f,true));
console.log('tower.glb touched, given as data:',a!==await word('tower.glb',true),'| not given:',(await word(null,false))!==(await word('tower.glb',false)));console.log('files the word reads:',asked.size);
