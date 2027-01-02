# jacks.py: the jacks' hold at the big jump beside where and how fast it comes down, whole laps and bench, from the decisions (p_jacks)
import landings as l,sys
def rows(f):
    L=[x.split('\t') for x in open(f).read().strip().split('\n')];I={}
    for i,k in enumerate(L[0]): I.setdefault(k,i)
    return L,I
def add(f):
    R=l.rows(f);L,I=rows(f)
    for r,x in zip(R,L[1:]): r['j']=float(x[I['p_jacks']] or 0);r['b']=float(x[I['p_burner']] or 0)
    return l.passes(R)
T=[]
for n in 'dr_ca dr_cd dr_ce dr_pc dr_pd dr_pe lg43a lg43b gr43a gr43b'.split():
    for i,P in enumerate(add(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv'),1): T.append((f'{n}.{i}',P))
names=[x.split()[0]+('X' if 'LOST' in x[:22] else '') for x in open('long/read.txt') if '.' in x.split(' ')[0] and ('ok ' in x[:22] or 'LOST' in x[:22])]
T+=list(zip(names,add('long/seat.tsv')))
out=[]
for n,P in T:
    o=l.one(P)
    if not o: continue
    S=[r for r in P if r['row']<5300];hold=sum(r['j']>0 for r in S)*.012
    a=next(i for i,r in enumerate(P) if r['ph']==3);b=next(i for i,r in enumerate(P) if r['ph']==4 and r['row']>5300)
    out.append((hold,o['T']['row'],o['T']['v'],n,(b-a)*.012,sum(r['b']>0 for r in P[a:b])*.012,o['E']['v'] if o['E'] else 0,o['gas'],o['lip']['v']))
for x in sorted(out): print('hold %.2f  down at %.0f %3.0f km/h  %-9s air %.2f s burner in air %.2f  5540: %3.0f  gas wished %.2f  lip %.0f'%(x[0],x[1],x[2],x[3],*x[4:]))
