const {ROAD,N,at,arch}=require('C:/consonance-scratch/p-d797-out/rig.cjs'),{p,y,s,w,lean}=ROAD,a=N.at,A=arch.position,o=[];
const tar=(i,v)=>y[i]+lean[i]*v-Math.max(0,.02-Math.abs(lean[i]))*Math.abs(v);
const nor=i=>{const u=p[i-1],v=p[i+1],l=Math.hypot(v[0]-u[0],v[1]-u[1]);return[-(v[1]-u[1])/l,(v[0]-u[0])/l]};
let over=[1e9],under=[-1e9],side=[1e9],bare=0;const arcSide=[1e9],arcUp=[1e9],deck=[1e9,0];
for(let i=a.from+1;i<a.to;i++){const n=nor(i),onArch=Math.abs(s[i]-s[a.up])<27,h=w[i]/2;
 if(!onArch)for(let v=-h-1;v<=h+1;v+=.5){const g=tar(i,Math.max(-h,Math.min(h,v)))-at(p[i][0]+n[0]*v,p[i][1]+n[1]*v);if(g<over[0])over=[g,s[i],v];if(g>under[0])under=[g,s[i],v];}
 // rock beside a car: the first place outward that stands 0.5 m over the tar's edge, up to 2 m over it
 if(!onArch)for(const k of[-1,1])for(let v=h;v<30;v+=.25){if(at(p[i][0]+n[0]*v*k,p[i][1]+n[1]*v*k)-tar(i,h*k)>.5){if(v-h<side[0])side=[v-h,s[i],k];break;}}
}
// the arch: over and beside the lower road
for(let i=a.low-20;i<=a.low+20;i++){const n=nor(i);for(let q=0;q<A.length;q+=3){const x=A[q]+a.x-p[i][0],z=A[q+2]+a.z-p[i][1],t=x*-0+0,al=x*n[1]-z*n[0],v=x*n[0]+z*n[1];if(Math.abs(al)>1.01)continue;const up=A[q+1]+a.under-y[i];if(up>60)continue;if(Math.abs(v)<=w[i]/2&&up>0&&up<arcUp[0]){arcUp[0]=up;arcUp[1]=s[i];}if(up>0.3&&up<5&&Math.abs(v)-w[i]/2<arcSide[0]){arcSide[0]=Math.abs(v)-w[i]/2;arcSide[1]=s[i];}}}
// the arch's two ends under the ground: the least depth of the end rings; and no hole between deck and nose
const r=arch.ring,n=A.length/3/r;let ends=[1e9];for(const c of[0,n-1])for(let k=0;k<r;k++){const q=3*(c*r+k),d=at(A[q]+a.x,A[q+2]+a.z)-(A[q+1]+a.under);if(d<ends[0])ends=[d,A[q].toFixed(1),(A[q+1]).toFixed(1),A[q+2].toFixed(1)];}
// what carries the tar over the arch: ground or arch, the lower face of the gap
let carry=[-1e9];for(let i=0;i<p.length;i++)if(Math.abs(s[i]-s[a.up])<40){const m=nor(i);for(let v=-w[i]/2;v<=w[i]/2;v+=.5){const x=p[i][0]+m[0]*v,z=p[i][1]+m[1]*v;let top=at(x,z);for(let q=0;q<A.length;q+=3)if(Math.hypot(A[q]+a.x-x,A[q+2]+a.z-z)<1.3&&A[q+1]+a.under>y[i]-3)top=Math.max(top,A[q+1]+a.under);const g=tar(i,v)-top;if(g>carry[0])carry=[g,s[i],v];if(g<deck[0]){deck[0]=g;deck[1]=s[i];}}}
const f=q=>q.map(v=>typeof v==='number'?v.toFixed(2):v).join(' @ ');
console.log(`needle ${s[a.from].toFixed(0)}..${s[a.to].toFixed(0)} up ${s[a.up].toFixed(0)} low ${s[a.low].toFixed(0)} apart ${(a.over-a.under).toFixed(1)}\ntar over ground least ${f(over)}\ntar over ground most ${f(under)}\nroom to rock beside tar ${f(side)}\narch room over tar ${f(arcUp)}\narch room beside tar ${f(arcSide)}\narch ends least depth ${f(ends)}\nover the arch: least ${f(deck)} most ${f(carry)}`);
