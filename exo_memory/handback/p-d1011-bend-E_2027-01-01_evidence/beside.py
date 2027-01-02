# beside.py <bench name> <pass no>...: passes of the bench by the row, beside two whole laps: speed, nose, turning, gas, brake, across the road, height
import sys,numpy as np
sys.argv_,A=sys.argv,sys.argv[1:]
sys.argv=['x','Z:/consonance/e-d1011/bend/empty','--line','Z:/consonance/b-d1002/roads/line/t180_profile_thunderhead_raceway__no_dogbowls.csv','--from','1780','--to','2460','--at','1800']
src=open('C:/consonance-scratch/e-l420/driver/real/bench_read.py',encoding='utf8').read(); src=src[:src.index('F, E = frames')]; exec(src)
S=[]
F,E=frames(f'Z:/consonance/e-d1006/car/{A[0]}/runs/E-1-{A[0]}/rec')
for n in A[1:]:
    b=next(float(e[1]) for e in E if e[3]=='pass_begin' and e[9].startswith(f'no={n};')); S.append((f'bench {n}',F[(F[:,0]>=b)&(F[:,0]<b+9)]))
for n,t in (('lg43b',36.6),('gr43a',36.6),('jw101b',36.6)):
    G,_=frames(f'Z:/consonance/e-d1006/car/e_d906_{n}/runs/E-1-e_d906_{n}/rec'); S.append((n,G[(G[:,0]>=t)&(G[:,0]<t+9)]))
T=[(n,G,rows(G),nose(G)) for n,G in S]
print('row  '+'  '.join(n.ljust(40) for n,*_ in T)+'\n     '+'  '.join('km/h nose turn gas brake across up c8'.ljust(40) for _ in T))
mid=np.array(P)
for q in [1788,1792,1800,1810,1820,1840,1860,1880,1900,1920,1940,1960,1980,2000,2020,2040,2080,2120]:
    o_=[]
    for n,G,R,N in T:
        k=int(np.argmax(R>=q)); a,b=max(0,k-12),min(len(G)-1,k+12); i=q-o.A; d=mid[i+3]-mid[i-3]; d/=np.linalg.norm(d); s=np.cross([0,1,0],d); s/=np.linalg.norm(s); tr=((G[b,10]-G[a,10]+540)%360-180)/(G[b,0]-G[a,0])
        o_.append(('%3.0f %4.0f %4.0f  %.1f %.1f  %5.1f %5.2f %.2f'%(G[k,4],N[k],tr,G[k,7],G[k,8],(G[k,1:4]-mid[i])@s,G[k,19],G[k,20])).ljust(40))
    print(q,'  '.join(o_))
