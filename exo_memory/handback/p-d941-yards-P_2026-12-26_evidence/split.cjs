// split.cjs <stage 1..5> <out root>: the files of the finished change, with only the first <stage> places in. final/ and head/ hold the two ends
const fs=require('fs'),path=require('path'),O=__dirname,[,,S,root]=process.argv,stage=+S;
const order=['motel','drive-in','station west','visitors','station town'],inn=new Set(order.slice(0,stage));
const rd=(d,f)=>fs.readFileSync(path.join(O,'split',d,f),'utf8'),wr=(f,s)=>{const p=path.join(root,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s);};
const cut=(s,a,b)=>{const i=s.indexOf(a);if(i<0)throw Error('no '+a);const j=s.indexOf(b,i+a.length);if(j<0)throw Error('no end '+b);return s.slice(0,i)+s.slice(j);};
const W='app/home/world/',file={motel:W+'areas/stops/motel.js','drive-in':W+'areas/cinema/index.js','station west':W+'areas/stops/west.js','station town':W+'areas/stops/town.js',visitors:W+'areas/stops/visitors.js'};
for(const p of order)wr(file[p],rd(inn.has(p)?'final':'head',file[p]));
// the table: a row is its comment line and what follows up to the next one
let y=rd('final',W+'hub/roads_yards.js').split('\n');const open=y.findIndex(l=>l.startsWith('export const YARDS')),end=y.findIndex((l,i)=>i>open&&l.startsWith('};'));
const keep=[];for(let i=open+1;i<end;){let j=i+1;while(j<end&&!y[j].startsWith('  // '))j++;const row=y.slice(i,j),m=row.map(l=>/^  '?([a-z -]+?)'?: \{ on:/.exec(l)).filter(Boolean);if(m.length!==1)throw Error('row '+i+' has '+m.length);if(m[0][1]==='station east'||inn.has(m[0][1]))keep.push(...row);i=j;}
y=[...y.slice(0,open+1),...keep,...y.slice(end)];wr(W+'hub/roads_yards.js',y.join('\n'));
let n=rd('final',W+'outside/network.js');for(const p of order)if(!inn.has(p)&&p!=='visitors'){const a=`, '${p}'`,l=n.indexOf('OPEN = ['),e=n.indexOf(']',l),t=n.slice(l,e);if(!t.includes(a))throw Error(p);n=n.slice(0,l)+t.replace(a,'')+n.slice(e);}wr(W+'outside/network.js',n);
let r=rd('head',W+'roadside/ring/ranks.js');if(stage===5)r=rd('final',W+'roadside/ring/ranks.js');else{const was="['station west', 'station town', 'motel', 'drive-in'].flatMap",left=['station west','station town','motel','drive-in'].filter(p=>!inn.has(p));if(!r.includes(was))throw Error('ranks');
 r=left.length?r.replace(was,`[${left.map(q=>`'${q}'`).join(', ')}].flatMap`):r.replace(/\.\.\.Object\.fromEntries\(\[[^\]]*\]\.flatMap\(\(n\) => \['first', 'second'\]\.map\(\(k\) => \[`\$\{n\}, \$\{k\} way in`, off\(45\)\]\)\)\), /,'');}wr(W+'roadside/ring/ranks.js',r);
wr(W+'hub/roads_joins.js',rd(stage===5?'final':'head',W+'hub/roads_joins.js'));
wr('app/test/hub-network.test.js',rd('final','app/test/hub-network.test.js'));
let t=rd('final','app/test/hub-yards.test.js').split('\n');t=t.filter(l=>!(l.startsWith("test('")&&((/drive-in/.test(l.slice(0,110))&&!inn.has('drive-in'))||(/station town/.test(l.slice(0,110))&&!inn.has('station town')))));
t=t.map(l=>{if(!l.startsWith('const WAYS'))return l;const rows=[...l.matchAll(/'?([a-z -]+?)'?: (\[\[\[.*?\]\], \[-?\d+, -?\d+\]\])/g)];if(rows.length!==5)throw Error('ways '+rows.length);return `const WAYS = { ${rows.filter(q=>inn.has(q[1].trim())).map(q=>q[0].trim()).join(', ')} };`;});
if(stage===1)t=t.filter(l=>!/^\/\/ trodden earth|^const rutsNear/.test(l));wr('app/test/hub-yards.test.js',t.join('\n'));
wr('MAP.md',rd('final','MAP.md'));
const c=rd('final','CHANGELOG.md'),i=c.indexOf('- **Every other stop along the roads'),j=c.indexOf('\r\n- ',i+5);if(i<0||j<0)throw Error('changelog');
const say={motel:'The motel\'s court runs out wide to the road behind a thin strip of sand','drive-in':'the drive-in cinema, which no road reached, is a fan of trodden earth behind one way that parts in two, with a worn lane behind each row of banks','station west':'LONG HAUL lies open along its front for lorries, with a bank of sand and a row of stones at the corner','station town':'LAST GAS is trodden earth with the tracks of wheels in it',visitors:'the visitors\' stop has two short mouths round an island'};
const head=stage===5?'Every other stop along the roads has':'More of the stops along the roads have',text=`- **${head} a yard of ${stage===5?'its':'their'} own shape too, one piece with the road.** They lay on a rectangle of tar with two straight strips to the highway, all alike, and a car crossed sand to get in.\r\n  ${order.filter(p=>inn.has(p)).map(p=>say[p]).join(';\r\n  ')}.\r\n  Each is drawn after a real place of its kind seen from above. The buildings stand where they stood. \`hub/roads_yards.js\`, \`outside/network.js\`, \`roadside/ring/ranks.js\`, the places' own files.`;
wr('CHANGELOG.md',c.slice(0,i)+text+c.slice(j));
