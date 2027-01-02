# byname.py <set>: every pass by its own name out of forces.tsv (physics, no order assumed): the jump, the pedals, where it ended; and the decisions laid on by time and place, not by order
import sys;sys.path.insert(0,'Z:/consonance/e-d1012/land');import landings as l,pickle
S=sys.argv[1];P={};how={}
for x in open(f'{S}/read.txt'):
    p=x.split()
    if len(p)>3 and '.' in p[0] and p[1] in('ok','LOST'): how[p[0]]=(p[1],p[2])
with open(f'{S}/forces.tsv') as h:
    c=h.readline().rstrip('\n').split('\t');K=[c.index(k) for k in('row','t','kmh','gas','brake','nose','ground','x','y','z')]+[c.index('load%d'%i) for i in range(4)];n=c.index('pass')
    for x in h:
        x=x.rstrip('\n').split('\t')
        if x[2]: P.setdefault(x[n],[]).append([float(x[k]) for k in K])
D=[p for p in l.passes(l.rows(f'{S}/seat.tsv'))]
sig=lambda R,q:next((r for r in R if r>=q),None)
def at(R,q): return next((r for r in R if r[0]>=q and r[0]<q+40),None)
out={}
j=0
for name,R in P.items():
    w=name.split('.')[0];reach=at(R,5160);e=at(R,5540);f=at(R,5580);big=next((r for r in R if abs(r[5])>90 and r[2]>20),None);last=max(r[0] for r in R)
    U=[r for r in R if 5430<=r[0]<=5580];tb=sum((b[1]-a[1])*(a[4]>.5) for a,b in zip(U,U[1:]) if b[1]-a[1]<.1);tg=sum((b[1]-a[1])*(a[3]>.05) for a,b in zip(U,U[1:]) if b[1]-a[1]<.1)
    where='-' if how[name][0]=='ok' else ('over 90 at row %.0f'%big[0] if big else 'stood')+', last row %.0f'%last
    o=None
    if reach and e:
        for k in range(j,min(j+4,len(D))):
            E=next((r for r in D[k] if 5540<=r['row']<5580),None)
            if E and abs(E['v']-e[2])<4 and abs(D[k][0]['t']-R[0][1])<1e9: o=l.one(D[k]);j=k+1;break
    out[name]=dict(how=how[name],e=e and e[2],f=f and f[2],big=big and big[0],last=last,tb=tb,tg=tg,o=o)
    print(f"{name:10s}{how[name][0]:5s}{how[name][1]:9s} 5540 {e[2] if e else 0:4.0f}  5580 {f[2] if f else 0:4.0f}  brake>half {tb:4.2f} s  gas {tg:4.2f} s | "+(f"down {o['T']['row']:.0f} {o['T']['v']:.0f} km/h d {o['T']['d']:4.1f}, gas wished {o['gas']:.2f}, over a wished brake {o['against']:.2f}" if o else 'no decisions')+f" | {where}")
pickle.dump(out,open(f'{S}/byname.pkl','wb'))
for w in('from','one','end'):
    A=[v for k,v in out.items() if k.startswith(w+'.')]
    J=[v for v in A if v['e']];bad=[v for v in J if v['how'][0]=='LOST' and v['last']<5830 or v['f'] and v['f']>340]
    print(f"{w}: {len(A)} passes, {len(J)} came to the landing; lost before the jump {len(A)-len(J)}; 5,540: {min(v['e'] for v in J):.0f} to {max(v['e'] for v in J):.0f}, over 350: {sum(v['e']>350 for v in J)}; lost in the bend behind it or past it: {sum(v['how'][0]=='LOST' for v in J)}")
