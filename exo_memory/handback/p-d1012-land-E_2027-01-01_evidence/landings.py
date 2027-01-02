# landings.py <seat.tsv of a bench> <read.txt> [--laps drive ..]: for every pass the jump (lip, touch, 5,540) and who had the foot; whole laps the same way, in one table
import sys,statistics as st
def rows(f):
    L=[l.split('\t') for l in open(f).read().strip().split('\n')];I={}
    for i,k in enumerate(L[0]): I.setdefault(k,i)
    n=lambda l,k:float(l[I[k]]) if l[I[k]] not in('','na') else 0.0
    return [dict(t=n(l,'t'),row=n(l,'row'),v=n(l,'v')*3.6,nose=n(l,'nose')*57.3,d=n(l,'d'),foot=n(l,'foot'),did=n(l,'p_gas')-n(l,'p_brake'),ph=int(n(l,'phase')),w=sum(n(l,'load%d'%i)>0 for i in range(4)),load=sum(n(l,'load%d'%i) for i in range(4))/8338) for l in L[1:]]
def passes(R):
    c=[i for i in range(1,len(R)) if R[i-1]['row']<5100<=R[i]['row']<5160 or (R[i]['row']<5160 and R[i]['row']>=5100 and R[i-1]['row']>R[i]['row']+50)]
    return [R[i:(c[k+1] if k+1<len(c) else i+1200)] for k,i in enumerate(c)]
def one(P):
    S=[r for r in P if r['row']<6000];lip=next((r for i,r in enumerate(S) if r['ph']==3 and r['row']<5300),None);a=next((i for i,r in enumerate(S) if r['ph']==4 and r['row']>5300),None)
    if not lip or a is None: return None
    T=S[a];U=S[a:];z=next((i for i,r in enumerate(U) if r['row']>=5540),len(U));at=lambda q:next((r for r in U if r['row']>=q),None);E=at(5540)
    f=next((i for i,r in enumerate(U) if r['foot']<-.5),None);X=U[f:z] if f is not None else []
    dt=.012;off=next((i for i,r in enumerate(X) if r['foot']>-.05),None)
    return dict(lip=lip,T=T,E=E,end=max(r['row'] for r in S),first=X[0]['row'] if X else 0,wish=sum(r['foot']<-.03 for r in X)*dt,brake=sum(r['did']<-.03 for r in X)*dt,mean=-sum(min(0,r['did']) for r in X)*dt,against=sum(r['foot']<-.03 and r['did']>.2 for r in X)*dt,gas=sum(r['foot']>.05 for r in X)*dt,w4=sum(r['w']==4 for r in X)/max(1,len(X)),nose=max((abs(r['nose']) for r in U[:z]),default=0))
def show(n,o,how=''):
    if not o: print(n.ljust(13)+'no flight found '+how);return
    l,T,E=o['lip'],o['T'],o['E']
    print(n.ljust(13)+f"{l['v']:4.0f} {l['d']:5.1f} {l['nose']:5.1f} |{T['row']:5.0f} {T['v']:4.0f} {T['d']:5.1f} {T['nose']:5.1f} |"+(f"{E['v']:4.0f} {E['d']:5.1f} {E['nose']:5.1f} |" if E else '   not reached   |')+f"{o['first']:5.0f} {o['wish']:5.2f} {o['brake']:5.2f} {o['mean']:5.2f} {o['against']:5.2f} {o['gas']:5.2f} {o['w4']*100:4.0f}% {o['nose']:4.0f} | {o['end']:5.0f} {how}")
if __name__=='__main__':
    print('pass         lip: v     d  nose |touch: row v  d  nose |5540: v  d  nose |brake from, s wished, pressed, full s, gas on wish, gas wished, 4 wheels, most nose | last row')
    if '--laps' in sys.argv:
        k=sys.argv.index('--laps')
        for n in sys.argv[k+1:]:
            for i,P in enumerate(passes(rows(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv')),1): show(f'{n}.{i}',one(P))
        sys.argv=sys.argv[:k]
    if len(sys.argv)>1:
        names=[(l.split()[0],l.split()[1],l.split()[2]) for l in open(sys.argv[2]) if '.' in l.split(' ')[0] and ('ok ' in l[:22] or 'LOST' in l[:22])]
        B=passes(rows(sys.argv[1]));print(f'{len(B)} passes in the decisions, {len(names)} in the record');G={}
        for (n,ok,how),P in zip(names,B):
            o=one(P);show(n,o,ok+' '+how);G.setdefault(n.split('.')[0],[]).append((o,ok))
        for g,L in G.items():
            V=[o['E']['v'] for o,_ in L if o and o['E']]
            print(f"{g}: lost {sum(k=='LOST' for _,k in L)} of {len(L)}; 5,540: "+(f"{st.mean(V):.0f} km/h, {min(V):.0f} to {max(V):.0f}, over 350: {sum(v>350 for v in V)}" if V else '-'))
