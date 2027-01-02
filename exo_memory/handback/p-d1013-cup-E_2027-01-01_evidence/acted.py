# acted.py <drive>..: where the seat pressed a brake the net did not ask for, on the ground (the kept brake in a bend), by lap
import sys
from fork import laps
for n in sys.argv[1:]:
    L,F,I=laps(n);g=lambda x,c:float(x[F[c]] or 0) if x[F[c]]!='na' else 0
    for k,l in enumerate(L):
        o={}
        for a,b in zip(l,l[1:]):
            if g(a,'phase')==1 and g(a,'p_brake')>.1 and g(a,'foot')>-g(a,'p_brake')+.06:
                z=o.setdefault(int(g(a,'row')//60*60),[0,0]);dt=min(.05,g(b,'t')-g(a,'t'));z[0]+=dt;z[1]+=dt*(g(a,'foot')+g(a,'p_brake'))
        print(n,k,{r:'%.2fs/%.2f'%tuple(v) for r,v in o.items() if v[0]>.03})
