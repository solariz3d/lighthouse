# felt.py <set> <pass> <from> <to> <step>: what the net felt and wished, a pass of a bench
import sys
S,n=sys.argv[1:3];a,b,s=map(float,sys.argv[3:6]);L=[l.rstrip('\n').split('\t') for l in open(f'{S}/decisions.tsv')];F={};I={}
for i,k in enumerate(L[0]): F.setdefault(k,i);I[k]=i
q=a
for l in L[1:]:
    if l[0]!=n: continue
    f=lambda k:float(l[F[k]] or 0) if l[F[k]]!='na' else 0
    if f('row')>=q and f('row')<b: print(f"{n} {f('row'):5.0f} d {f('d'):5.2f} {f('v')*3.6:4.0f} nose {f('nose')*57.3:5.1f} along {(l[I['push_along']] if 'push_along' in I else l[F['along']]):>7} load {sum(f('load%d'%i) for i in range(4))/8338:4.1f} g{f('gear'):.0f} wish {f('foot'):5.2f} did {f('p_gas')-f('p_brake'):5.2f} stick {f('p_stick'):5.2f}");q=f('row')+s
