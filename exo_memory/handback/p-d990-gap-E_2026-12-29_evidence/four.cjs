const fs=require('fs'),O='G:/t180-land-trial/';const base=JSON.parse(fs.readFileSync(O+'e3_seat.json')),car=base.find(s=>s.name==='seat-c93'),rules=base.filter(s=>/^rule/.test(s.name));
const v=(name,camera,fov)=>({...car,name,view:{camera,...(fov?{fov}:{})}});
fs.writeFileSync(O+'e4_views.json',JSON.stringify([v('own',0),v('f30',0,30),v('f50',0,50),v('f60',0,60),v('f75',0,75),v('f120',0,120),v('chase',2),v('round',1),v('board',5),v('back',0),rules[0]],null,1));
fs.writeFileSync(O+'e4_short.json',JSON.stringify([v('own',0),rules[0]],null,1));
for(const d of [0,1,2,4,5])fs.writeFileSync(O+`e4_wd${d}.json`,JSON.stringify({set:[{file:'cfg/video.ini',section:'ASSETTOCORSA',key:'WORLD_DETAIL',value:String(d)}]}));
const p=(name,stops,more={})=>({name,track:'t180b_e3_seat',stops,hour:12,date:'2026-12-21',settle:1.5,watch:1,'load-limit':60,'tour-limit':170,...more});
fs.writeFileSync(O+'e4_list.json',JSON.stringify({parts:[p('views','e4_views.json'),...[0,1,2,4,5].map(d=>p('detail-'+d,'e4_short.json',{settings:`e4_wd${d}.json`,'tour-limit':60}))]}));
