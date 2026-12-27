const top=(n)=>{const c=n.split(' < '),i=c.lastIndexOf('desert'),t=i>0?c[i-1]:'';const m=/^area-(.+)$/.exec(t);return m?m[1]:t||'(hub)'};
const load=(f)=>{const g=require(f),o={};for(const e of['hub','roof','protos']){o[e]={steps:g.shots[e].runs.all.steps,hiding:g.shots[e].runs.all.hiding,by:{}};for(const q of g.shots[e].runs.all.l){const b=o[e].by[top(q.n)]=o[e].by[top(q.n)]||{p:0,d:0,s:0,l:[]};b.p++;b.d+=q.draws;b.s+=q.seen;b.l.push([q.n.split(' < ')[0],q.draws,q.seen])}}return o};
const a=load('../e-d935-out/places.json'),b=load('./places.json');
for(const e of['hub','protos']){console.log('##',e,'steps',a[e].steps,b[e].steps,'hiding',a[e].hiding,b[e].hiding);
for(const n of 'visitors sand_sofa goose_boat gastown rim_notch north_pool cable_ferry dishes first_line motel mine nuclear lines desert-land desert-ring desert-roadside desert-roads (hub)'.split(' ')){const x=a[e].by[n],y=b[e].by[n];console.log(n.padEnd(18),'old',x?`${x.p}p d${x.d} s${x.s}`:'-','| new',y?`${y.p}p d${y.d} s${y.s}`:'-')}}
for(const n of['visitors','goose_boat','sand_sofa'])console.log(n,'OLD',JSON.stringify(a.protos.by[n]&&a.protos.by[n].l),'NEW',JSON.stringify(b.protos.by[n]&&b.protos.by[n].l))
