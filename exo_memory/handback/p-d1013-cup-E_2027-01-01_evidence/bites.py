# bites.py <begin brake> <nose out> <nose home> <floor> <most s> <least m/s> [<nose at most at the begin> <home at most deg/s> <weights at most at the begin>]: a brake begun with the nose out keeps a floor until the nose is home. Where in whole laps on disk would it have pressed what the driver did not, and how much
import sys,collections
from fork import laps
HARD,OUT,HOME,FLOOR,MOST,V=map(float,sys.argv[1:7]);FAR,QUICK,LOAD=map(float,sys.argv[7:10]) if len(sys.argv)>8 else (90,1e9,1e9)
ev=collections.defaultdict(list)
D='eb_p1 eb_p2 eb_c1 dr_cd dr_ca dr_pd sb_a sb_b de_a de_c dg_a dg_b dg_c dd_b dd_c'.split()
for n in D:
    L,F,_=laps(n)
    for k,l in enumerate(L):
        g=lambda x,c:float(x[F[c]] or 0) if x[F[c]]!='na' else 0
        slow=None;hold=False;t0=0;e=None;pt=None;armed=True
        for x in l:
            t=g(x,'t');dt=0 if pt is None else min(.05,t-pt);pt=t
            nose=abs(g(x,'nose'))*57.3;slow=nose if slow is None or dt==0 else slow+(nose-slow)*min(1,dt/.1);rate=(nose-slow)/.1;did=g(x,'p_gas')-g(x,'p_brake');v=g(x,'v')
            if did>-.05 and not hold: armed=True
            if not hold and armed and g(x,'phase')==1 and did<=-HARD and nose>OUT and v>V and v<80 and (FAR>89 or nose<FAR and -QUICK<rate<QUICK and sum(g(x,'load%d'%i) for i in range(4))/8338<LOAD):
                hold=True;armed=False;t0=t;e=[g(x,'row'),v*3.6,nose,0,0,0,f'{n}.{k}']
            if not hold and armed and did<=-HARD: armed=False      # it began elsewhere: no such brake
            if hold:
                if nose<HOME or t-t0>MOST or g(x,'phase')!=1:
                    hold=False;e[5]=t-t0;ev[round(e[0]/40)*40].append(e);continue
                if did>-FLOOR: e[3]+=dt*(did+FLOOR);e[4]+=dt*(did>0)
print('about row: times | km/h | nose at begin | mean s held | extra pressed, full s: middle, most | s the driver wished gas: most')
for r in sorted(ev):
    E=ev[r];m=sorted(x[3] for x in E)
    print(f"{r:5.0f} {len(E):3d} | {min(x[1] for x in E):3.0f}-{max(x[1] for x in E):3.0f} | {min(x[2] for x in E):3.0f}-{max(x[2] for x in E):3.0f} | {sum(x[5] for x in E)/len(E):.2f} | {m[len(m)//2]:.2f} {m[-1]:.2f} | {max(x[4] for x in E):.2f}  {max(E,key=lambda x:x[3])[6]}")
