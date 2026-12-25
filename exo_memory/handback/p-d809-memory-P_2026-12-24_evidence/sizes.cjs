// the land's and the roads' arrays by size, in node, no GPU: sizes.cjs <checkout>
const R=process.argv[2]+'/app/',T=require(R+'vendor/three/build/three.webgpu.js'),t=()=>performance.now();let a=t();
const N=require(R+'home/world/outside/network.js'),D=require(R+'home/world/outside/landdraw.js'),{JOINS,markEnds}=require(R+'home/world/hub/roads_joins.js'),{rankRoads}=require(R+'home/world/roadside/ring/ranks.js');
const land=require(R+'test/landfile.js').openedLand();const say=(...x)=>{console.log(((t()-a)/1000).toFixed(1).padStart(5)+' s',...x);a=t();},mb=(l)=>([...new Set(l.map(x=>x.buffer||x))].reduce((n,b)=>n+b.byteLength,0)/1048576).toFixed(1);
say('land opened',land.tiles.length,'tiles; heights',mb(land.tiles.map(q=>q.h)),'the file itself',mb([land.sky]));
const all=[...N.ROADS,...JOINS],mats=[new T.MeshBasicMaterial(),new T.MeshBasicMaterial()],arr=(l)=>l.flatMap(o=>[...Object.values(o.geometry.attributes),o.geometry.index].map(x=>x.array));
const groups=[false,true].map((p,i)=>{const list=all.filter(r=>(r.kind==='paved')===p);let g=D.drawRoads({land,roads:list,all,mat:mats[i],dress:(r,rows)=>new Float32Array(4*rows.length)});say('roads drawn',p,mb(arr(g.children)));g=markEnds(g);say(' ends');if(p)rankRoads(g,list);say(' ranks',mb(arr(g.children)));return g;});
const kids=()=>groups.flatMap(g=>g.children),beds=[...new Set(kids().map(o=>o.userData.bed).filter(Boolean))];say('beds',beds.length,mb(beds.flatMap(b=>[b.pos,b.nor])),'rows',beds.reduce((n,b)=>n+b.rows.length,0));
if(D.joinRoads){const J=D.joinRoads(groups);for(const _ of J.steps());say('joined',mb(arr(kids())));}
const tiles=D.drawTiles({land,mat:mats[0],mouthMat:mats[1],mouths:[]});say('tiles',mb(arr(tiles.group.children)));
const far=tiles.group.children.filter(o=>/land-far/.test(o.name));say('far blocks',far.length,mb(arr(far)));
a=t();D.makeShade(land,[]);say('shade');
