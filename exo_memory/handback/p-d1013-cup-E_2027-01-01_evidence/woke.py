# woke.py <drive>..: every timed lap: s from row 3,980 to 7,650, the big jump (lip, jacks' hold), rows after it where the flight part was awake, heats at 7,300, km/h at 7,355
import sys
from fork import laps
for n in sys.argv[1:]:
    L,F,I=laps(n)
    allx=[x for l in L for x in l]
    for k,l in enumerate(L):
        g=lambda x,c:float(x[F[c]] or 0) if x[F[c]]!='na' else 0
        s=next((i for i in range(1,len(l)) if g(l[i-1],'row')<3980<=g(l[i],'row')<3990),None)
        if s is None: continue
        M=l[s:]
        M=[x for x in M if g(x,'row')<7650]
        at=lambda q,c:next((g(x,c) for x in M if q<=g(x,'row')<q+15),0)
        ph=[int(g(x,'row')) for x in M if g(x,'phase')!=1 and g(x,'row')>5700]
        lip=next((g(x,'v')*3.6 for x in M if g(x,'phase')==3 and g(x,'row')>5000),0)
        j=sum(g(x,'p_jacks')>0 for x in M if 5120<g(x,'row')<5300)*.012
        print(n,k,'s %.1f'%(at(7600,'t')-at(3980,'t')),'lip %.0f hold %.2f'%(lip,j),'flight part after 5,700:',(ph[0],ph[-1],len(ph)) if ph else 'none','heat %.0f %.0f'%(at(7300,'heat_core'),at(7300,'heat_frame')),'7300: %.0f d %.2f 7355: %.0f'%(at(7300,'v')*3.6,at(7300,'d'),at(7355,'v')*3.6))
