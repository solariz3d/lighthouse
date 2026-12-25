// what stays behind each step of the roads' making, in node after collections: stay.cjs <checkout>
const R=process.argv[2]+'/app/',T=require(R+'vendor/three/build/three.webgpu.js'),N=require(R+'home/world/outside/network.js'),D=require(R+'home/world/outside/landdraw.js'),{JOINS,markEnds}=require(R+'home/world/hub/roads_joins.js'),{rankRoads}=require(R+'home/world/roadside/ring/ranks.js'),S=require(R+'home/world/roadside/index.js'),roads=[...N.ROADS,...JOINS];
let was=[0,0];const wait=()=>new Promise(r=>setTimeout(r,60)),say=async(n)=>{for(let k=0;k<3;k++){gc();await wait();}const m=process.memoryUsage(),now=[m.heapUsed/1048576,m.arrayBuffers/1048576];console.log(n.padEnd(34),'objects',(now[0]-was[0]).toFixed(1).padStart(7),' arrays',(now[1]-was[1]).toFixed(1).padStart(7));was=now;};
(async()=>{await say('start');const land=require(R+'test/landfile.js').openedLand();await say('the land');const mat=new T.MeshBasicMaterial();
const groups=[false,true].map(p=>{const list=roads.filter(r=>(r.kind==='paved')===p),g=markEnds(D.drawRoads({land,roads:list,all:roads,mat,dress:S.bare}));return p?rankRoads(g,list):g;});await say('roads drawn');
let beds=new Map();for(const g of groups)for(const{userData:u}of g.children)if(u.bed){beds.set(u.road,u.bed);delete u.bed;}
let it=S.gather({land,roads,mark:require(R+'home/world/roadside/skins.js').markOf,beds}),got;for(;;){const q=it.next();if(q.done){got=q.value;break;}}it=null;await say('gathered, beds held');beds=null;await say('beds dropped');
const keep=[S.stand(got,new Proxy({},{get:()=>mat}))];await say('stood');got.bags=null;await say('bags dropped');
try{const C=require(R+'home/world/roadside/castshade.js');keep.push(C.openCasts({land,casts:got.casts,mat,sun:new T.Vector3(.3,.8,.2),night:{value:0}}));await say('casts opened');}catch(e){console.log('casts:',e.message.slice(0,80));}
const h=got.halos;got=null;await say('all but halos dropped');keep.push(h,groups);if(D.joinRoads){const J=D.joinRoads(groups);for(const _ of J.steps());keep.push(J);await say('roads joined');}
keep.push(D.drawTiles({land,mat,mouthMat:mat,mouths:[]}));await say('tiles');console.log(keep.length);})();
