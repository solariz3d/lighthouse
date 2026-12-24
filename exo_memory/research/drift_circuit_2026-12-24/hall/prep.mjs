import fs from 'node:fs';import {pathToFileURL} from 'node:url';
const {plainCar}=await import(pathToFileURL('C:/consonance-scratch/b-d795-ringlight/app/home/world/roadside/ring/cars_plain.js'));const c=plainCar().near;
fs.writeFileSync('car.json',JSON.stringify({p:Array.from(c.position),i:Array.from(c.index),e:Array.from(c.extra)}));
const d=JSON.parse(fs.readFileSync('drift_hall_2026-12-24.json','utf8')).ways,o={};for(const[n,w]of Object.entries(d))o[n]=w.p.map(([x,z,wd])=>[+(-3400-x).toFixed(2),+(-(2350-z)).toFixed(2),wd]);fs.writeFileSync('roads.json',JSON.stringify(o));
