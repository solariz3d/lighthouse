// node go.cjs <out> --<setting> <value> ...: the picture bench's own run, with a station folder beside its results
const path=require('path'),fs=require('fs'),R='C:/consonance-scratch/e-d797-seams-rec/consonance/benches/',B=require(R+'bench.js'),card=B.readCards().find((c)=>c.name==='map-stills'),given={};
for(let i=3;i<process.argv.length;i+=2)given[process.argv[i].slice(2)]=process.argv[i+1];
const out=path.resolve(__dirname,process.argv[2]),station=path.join(__dirname,'station');fs.mkdirSync(out,{recursive:true});fs.mkdirSync(station,{recursive:true});
require(R+'world/map-stills/run.js').run({inputs:B.settings(card,given),station,out,log:console.log}).then((x)=>{process.exitCode=x||0},(e)=>{console.error(e&&e.message);process.exitCode=2});
