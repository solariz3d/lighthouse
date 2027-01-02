# who.py <drive> ...: from the touch to row 5,540: how long each had the foot. rule = replayed through(), exactly as the seat has it; flight part = landing's 0.3
import sys,math
def load(n):
    L=[l.split('\t') for l in open(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv').read().strip().split('\n')];I={}
    for i,k in enumerate(L[0]): I.setdefault(k,i)
    num=lambda x: float(x) if x not in('','na') else 0.0
    return [dict(t=num(l[I['t']]),row=num(l[I['row']]),v=num(l[I['v']]),nose=num(l[I['nose']])*57.3,foot=num(l[I['foot']]),did=num(l[I['p_gas']])-num(l[I['p_brake']]),ph=l[I['phase']],w=sum(num(l[I['load%d'%i]])>0 for i in range(4)),load=sum(num(l[I['load%d'%i]]) for i in range(4))/8338,d=num(l[I['d']])) for l in L[1:]]
print('drive       no  v touch  v5440  v5540  landing ends  s to 5540 | s: brake wished, brake pressed, gas over a brake wish, of it rule, gas wished after first brake')
for n in sys.argv[1:]:
    A=load(n);keep=n.startswith('dr_')
    st=[i for i in range(1,len(A)) if A[i-1]['row']<5300<=A[i]['row']<5340]
    for no,i in enumerate(st,1):
        S=[r for r in A[i:i+700] if r['row']<=5545 and r['t']-A[i]['t']<4]
        k=next((j for j,r in enumerate(S) if r['ph']=='4'),None)
        if k is None: print(n,no,'no landing');continue
        T=S[k:];end=next((r['row'] for j,r in enumerate(T) if r['ph']=='1'),None)
        dt=(T[-1]['t']-T[0]['t'])/max(1,len(T)-1)
        f=next((j for j,r in enumerate(T) if r['foot']<-.5),len(T));U=T[f:]
        v=lambda q:next((r['v']*3.6 for r in T if r['row']>=q),float('nan'))
        over=[r for r in U if r['foot']<-.03 and r['did']>.2]
        rule=[r for r in over if keep]
        print(f"{n:9s} {no}  {T[0]['v']*3.6:5.0f}  {v(5440):5.0f}  {v(5540):5.0f}  {end or 0:6.0f}  {T[-1]['t']-T[0]['t']:5.2f} | {sum(r['foot']<-.03 for r in U)*dt:5.2f} {sum(r['did']<-.03 for r in U)*dt:5.2f} {len(over)*dt:5.2f} {len(rule)*dt:5.2f} {sum(r['foot']>=0 for r in U)*dt:5.2f}  first brake at row {U[0]['row'] if U else 0:.0f}")
