// node lv.js <level.js's own words>: level.js with figures of SET changed for a trial, in memory: LV='LANE:0,OFF:0'
const Module=require('module'),path=require('path'),load=Module.prototype._compile,F='C:/consonance-scratch/a-l420/driver/real/levels/level.js'
Module.prototype._compile=function(src,file){if(/[\\/]levels[\\/]level\.js$/.test(file))for(const x of (process.env.LV||'').split(',').filter(Boolean)){const [k,v]=x.split(':'),r=new RegExp('(\\n  (?:[^\\n]*, )?'+k+': )[-\\d.]+');if(!r.test(src))throw new Error('no '+k);src=src.replace(r,(_,a)=>a+v)}return load.call(this,src,file)}
process.argv[1]=path.resolve(F);Module._load(process.argv[1],null,true)
