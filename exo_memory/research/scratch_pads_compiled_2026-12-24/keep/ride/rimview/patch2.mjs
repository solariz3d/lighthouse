// node patch2.mjs : the second look of the view over the edge. No seam, crisp mesas, higher ranges, a rail to stand at.
import fs from 'node:fs';
if (!fs.existsSync('make_v1.mjs')) fs.copyFileSync('make.mjs', 'make_v1.mjs');
let s = fs.readFileSync('make_v1.mjs', 'utf8');
const once = (a, b) => { if (s.split(a).length !== 2) throw new Error('not once (' + (s.split(a).length - 1) + '): ' + a.slice(0, 70)); s = s.replace(a, () => b); };
// thinner air
once("'1.-exp(-l/41000.)')", "'1.-exp(-l/62000.)')");
// one desert colour for both lands: a function in the shared head, so the edge of the square cannot show
once("landF = cut(\"const pl=prog(\", \"const pt=prog(\")", `landF = cut("const pl=prog(", "const pt=prog(").replace('in vec2 Q;void main(){', 'in vec2 Q;uniform vec3 X;'+DES+'void main(){').replace('float wob=', 'float ed=smoothstep(5200.,7300.,max(abs(w.x),abs(w.z)));sand=mix(sand,desert(w.xz,df,length(w.xz)),ed);float wob=').replace('smoothstep(60.,240.,w.y)*.8);', 'smoothstep(60.,240.,w.y)*.8*(1.-ed*step(w.y,60.)));').replace('Q.x);end(', 'Q.x*(1.-.62*cloud(w.xz)));end(')`);
once("import fs from 'node:fs';", `import fs from 'node:fs';
const DES = 'float cloud(vec2 p){return smoothstep(.52,.70,vn(p/3600.+X.x*vec2(.011,.006))*.7+vn(p/1300.+X.x*vec2(.016,.008))*.3);}vec3 desert(vec2 p,float df,float r){float a1=vn(p/2600.),a2=vn(p/610.),a3=mix(vn(p/140.),.5,smoothstep(9000.,24000.,df)),a4=mix(vn(p/31.),.5,smoothstep(2500.,8000.,df)),go=smoothstep(9300.,10900.,r);vec3 s=mix(vec3(.60,.39,.25),vec3(.70,.49,.33),a1*.6+a2*.25+a3*.15);s=mix(s,vec3(.45,.35,.22),smoothstep(.55,.8,vn(p/3900.+4.)*.6+a2*.4)*.55*smoothstep(7000.,10500.,r));s*=.93+.14*a4;float pl=smoothstep(.70,.75,vn(p/5200.+vec2(2.3,7.1))+(a2-.5)*.08);s=mix(s,vec3(.88,.83,.76),pl*step(r,40000.)*.9*go);float wa=abs(vn(p/1900.+vec2(a1*2.,8.))-.5);return mix(s,vec3(.33,.36,.20),smoothstep(.024,.004,wa)*.6*go);}';`);
// the outside's own shader: the same desert, beds and streaks on the mesas
const i0 = s.indexOf("const pw=prog("), i1 = s.indexOf("${sky}${gl2}"); if (i0 < 0 || i1 < 0) throw new Error('pw');
s = s.slice(0, i0) + `const pw=prog(VS('layout(location=1)in vec3 n;layout(location=2)in vec2 q;out vec3 N;out vec2 Q;','N=n;Q=q;'),HEAD+\\\`in vec3 w;in vec3 N;in vec2 Q;uniform vec3 X;\${DES}void main(){vec3 m=normalize(N);float df=length(w-E),r=length(w.xz),a2=vn(w.xz/610.);vec3 sand=desert(w.xz,df,r);
float y=w.y+r*r/12742000.+vn(w.xz/900.)*16.;float b1=vn(vec2(y/30.,2.)),b2=vn(vec2(y/9.,5.)),run=vn(vec2((w.x+w.z)/85.,y/260.))*.6+vn(vec2((w.x-w.z)/34.,y/140.))*.4;vec3 rock=mix(vec3(.37,.15,.085),vec3(.66,.34,.20),b1*.65+b2*.35);rock=mix(rock,vec3(.74,.53,.38),smoothstep(.72,.86,b1)*.5);rock*=.72+.5*run;
float rg=smoothstep(38000.,46000.,r);rock=mix(rock,mix(vec3(.30,.25,.26),vec3(.46,.38,.35),b1),rg);float steep=mix(smoothstep(.90,.74,m.y),smoothstep(.995,.95,m.y+(a2-.5)*.02),rg);vec3 a=mix(mix(sand,vec3(.72,.53,.38),Q.y),rock,steep);
end(fog(lit(a,m,Q.x*(1.-.62*cloud(w.xz))),w));}\\\`);
const pk=prog(VS('layout(location=1)in vec3 n;layout(location=2)in vec3 q;out vec3 N;out vec3 Q;','N=n;Q=q;'),HEAD+\\\`in vec3 w;in vec3 N;in vec3 Q;void main(){float g=vn(w.xz*9.)*.5+vn(w.xz*2.3+w.y*3.)*.5;end(fog(lit(Q*(.82+.36*g),normalize(N),1.),w));}\\\`);
` + s.slice(i1);
// the height rule: no more noise mesas, higher and sharper ranges
once("const m=fb(x/7800+11,z/7800+4),lift=ss(9800,13500,r)*(1-ss(38000,46000,r)),tall=150+260*vn(x/9000+3,z/9000);const mesa=lift*tall*(ss(.565,.605,m)*.62+ss(.625,.655,m)*.38);", '');
once('far=ss(40000,52000,r)*(380+1250*Math.pow(rg,2.2)*(.6+.7*vn(x/23000,z/23000)))', 'far=ss(39000,50000,r)*(420+2700*Math.pow(rg,1.9)*(.45+.8*vn(x/21000,z/21000)))');
once('return plain+mesa+far};', 'return plain+far};');
// the mesas, each a small body of its own
once('const ground=(x,z)=>samp(N,x,z)??wild(x,z);', `const MES=[];{const V=[[D.spots.west,__YW__,[[7600,-2600,900,300],[11500,3300,1500,390],[17500,-900,1900,430],[24000,-7600,2300,410],[27000,6800,2600,450]]],[D.spots.east,__YE__,[[6900,2900,800,270],[10500,-3100,1400,360],[16500,1700,2100,430],[23500,-6900,2300,400],[29000,7600,2700,440]]]];for(const[p,y,l]of V)for(const[d,o,R,h]of l){const f=[Math.sin(y),Math.cos(y)];MES.push({x:p[0]+f[0]*d-f[1]*o,z:p[2]+f[1]*d+f[0]*o,R,h})}
 for(let k=0;MES.length<32&&k<400;k++){const t=h2(k,3)*6.2832,r=12500+24000*h2(k,9),R=700+1900*h2(k,5),x=Math.cos(t)*r,z=Math.sin(t)*r;if(MES.every(m=>Math.hypot(m.x-x,m.z-z)>(m.R+R)*1.9))MES.push({x,z,R,h:190+250*h2(k,7)})}
 MES.forEach((m,k)=>{m.s=k*3.7+1;m.st=.8+.5*h2(k,21);m.a=h2(k,22)*3.1416;m.y=wild(m.x,m.z)-14})}
const mrad=(m,t)=>{const c=Math.cos(t),s=Math.sin(t);return m.R*(.62+.62*fb(c*1.15+m.s,s*1.15+m.s*.7)+.13*vn(c*5+m.s,s*5)+.09*vn(c*14,s*14+m.s))},PROF=[[1.46,0],[1.05,.33],[1.0,.70],[.968,.72],[.945,.985],[.925,1],[0,1.012]];
const mesaH=(x,z)=>{for(const m of MES){let a=x-m.x,b=z-m.z;if(a*a+b*b>m.R*m.R*5)continue;const c=Math.cos(m.a),s=Math.sin(m.a),u=(a*c+b*s)/m.st,v=(b*c-a*s)*m.st,q=Math.hypot(u,v)/mrad(m,Math.atan2(v,u));if(q<1.46){for(let k=1;k<PROF.length;k++)if(q>=PROF[k][0]){const[p,h]=PROF[k-1],[p1,h1]=PROF[k];return m.h*(h+(h1-h)*(p-q)/(p-p1))}}}return 0};
const ground=(x,z)=>samp(N,x,z)??wild(x,z)+mesaH(x,z);`);
// add the mesas to the outside's one mesh
once("return{V,I:new Uint32Array(I)}})();\n${HEADS}", `const VV=[],W=112;let o0=(SEG+1)*(RNG+1);for(const m of MES){const c=Math.cos(m.a),s=Math.sin(m.a);for(let k=1;k<PROF.length;k++){const top=k===PROF.length-1;for(let i=0;i<=W;i++){const t=(i%W)/W*6.28318,r=mrad(m,t),e=.02,dr=(mrad(m,t+e)-mrad(m,t-e))/(2*e);let nu=Math.cos(t)*r+Math.sin(t)*dr,nv=Math.sin(t)*r-Math.cos(t)*dr;const nl=Math.hypot(nu,nv)||1;nu/=nl*m.st;nv*=m.st/nl;for(let e=0;e<2;e++){const[p,h]=PROF[k-1+e],u=Math.cos(t)*r*p*m.st,v=Math.sin(t)*r*p/m.st,x=m.x+u*c-v*s,z=m.z+u*s+v*c,run=(PROF[k-1][0]-PROF[k][0])*r,rise=(PROF[k][1]-PROF[k-1][1])*m.h,n=top?[0,1,0]:norm([(nu*c-nv*s)*rise,run,(nu*s+nv*c)*rise]);VV.push(x,m.y+m.h*h-drop(x,z),z,...n,1,k>1?1:.35)}if(i<W){const q=o0+i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}o0+=(W+1)*2}}
 const A=new Float32Array(V.length+VV.length);A.set(V);A.set(VV,V.length);return{V:A,I:new Uint32Array(I)}})();
// where he stands: a strip of road, a shoulder and a rail at the drop
const stand=(()=>{const V=[],I=[];for(const[p,y]of[[D.spots.west,__YW__],[D.spots.east,__YE__]]){const f=[Math.sin(y),Math.cos(y)],Y=p[1]+7-1.7,at=(u,v,h)=>[p[0]-f[1]*u+f[0]*v,Y+h,p[2]+f[0]*u+f[1]*v],dir=(u,v,h)=>[-f[1]*u+f[0]*v,h,f[0]*u+f[1]*v],quad=(a,b,c,d,n,k)=>{const o=V.length/9;for(const q of[a,b,c,d])V.push(...at(...q),...dir(...n),...k);I.push(o,o+1,o+2,o,o+2,o+3)},box=(u0,u1,v0,v1,h0,h1,k)=>{quad([u0,v0,h1],[u1,v0,h1],[u1,v1,h1],[u0,v1,h1],[0,0,1],k);quad([u0,v0,h0],[u1,v0,h0],[u1,v0,h1],[u0,v0,h1],[0,-1,0],k);quad([u0,v1,h0],[u1,v1,h0],[u1,v1,h1],[u0,v1,h1],[0,1,0],k);quad([u0,v0,h0],[u0,v1,h0],[u0,v1,h1],[u0,v0,h1],[-1,0,0],k);quad([u1,v0,h0],[u1,v1,h0],[u1,v1,h1],[u1,v0,h1],[1,0,0],k)};
 const L=90,steel=[.52,.49,.45],sand=[.60,.41,.27];box(-L,L,-1.6,3.5,-1,-.03,sand);box(-L,L,-10.4,-1.6,-1,0,[.085,.085,.09]);box(-L,L,-1.95,-1.8,0,.006,[.75,.74,.70]);for(let u=-L;u<L;u+=9)box(u,u+3,-6.1,-5.95,0,.006,[.75,.60,.22]);box(-L,L,-16,-10.4,-1,-.03,sand);
 quad([-L,3.5,-.03],[L,3.5,-.03],[L,30,-38],[-L,30,-38],[0,.82,.57],[.50,.28,.18]);for(let u=-L+.7;u<L;u+=4)box(u-.07,u+.07,2.62,2.76,-.1,.73,[.42,.39,.35]);box(-L,L,2.52,2.62,.46,.58,steel);box(-L,L,2.55,2.62,.58,.64,[.27,.24,.22]);box(-L,L,2.52,2.62,.64,.77,steel)}return{V:new Float32Array(V),I:new Uint32Array(I)}})();
\${HEADS}`);
// near plane twice: the wide world first, then the rail in front of it
once("zn=5,zf=110000,PR=new Float32Array([t/A,0,0,0,0,t,0,0,0,0,(zf+zn)/(zn-zf),-1,0,0,2*zf*zn/(zn-zf),0]),", "PJ=(zn,zf)=>new Float32Array([t/A,0,0,0,0,t,0,0,0,0,(zf+zn)/(zn-zf),-1,0,0,2*zf*zn/(zn-zf),0]),");
once("M=mul(PR,V);", "M=mul(PJ(5,120000),V),MN=mul(PJ(.15,400),V);");
once("if(on)put(pw,G2);", "if(on)put(pw,G2);if(cur!=='air'){gl.clear(gl.DEPTH_BUFFER_BIT);put(pk,G3,MN)}");
once("let G1,G2,on=true", "let G1,G2,G3,on=true");
once("G2=make(outer,[3,3,2],8);", "G2=make(outer,[3,3,2],8);G3=make(stand,[3,3,3],9);");
once("__YW__,-.12,62]", "__YW__,-.09,62]"); once("__YE__,-.12,62]", "__YE__,-.09,62]");
once(".replace('__YW__', '1.75').replace('__YE__', '-1.6')", ".replaceAll('__YW__', '1.75').replaceAll('__YE__', '-1.6')");
once('shade(x,y,z,w):0,r],o*8)', 'shade(x,y,z,w):0,0],o*8)');
fs.writeFileSync('make.mjs', s);
console.log('make.mjs written', s.length);
