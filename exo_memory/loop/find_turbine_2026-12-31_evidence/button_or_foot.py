import csv,collections as C
L=[l.rstrip('\n').split('\t') for l in open('Z:/consonance/e-d1003/drives/e_d903_kmore1.tsv')];c=L[0].index;L=L[1:]
print([k for k in ('turbine','burner','heat_core','heat_frame') ])
S=C.defaultdict(list);up=0;dn=0;last=None
for p,q in zip(L,L[1:]):
    if float(q[c('row')])<300:continue
    t=float(q[c('t')]);o=float(q[c('p_burner')])>.5
    if last is None or o!=last[0]:last=(o,t)
    since=t-last[1];g=float(q[c('p_gas')]);n=abs(float(q[c('nose')]))*57.3;u=float(q[c('turbine')])
    if not o and since>.6:S[('off>.6s','nose<10' if n<10 else 'nose 10-20' if n<20 else 'nose>20','gas>.9' if g>.9 else 'gas .4-.9' if g>.4 else 'gas<.4')].append(u)
    if o:S[('on','since %.1f'%(min(since,.8)//.1*.1))].append((u,float(q[c('burner')])))
for k,v in sorted(S.items()):
    print(k,len(v),('turbine %.2f'%(sum(v)/len(v)) if not isinstance(v[0],tuple) else 'turbine %.2f flame %.2f'%(sum(x[0] for x in v)/len(v),sum(x[1] for x in v)/len(v))))
for h in('heat_core','heat_frame'):
    try:print(h,'max',max(float(x[c(h)]) for x in L))
    except ValueError as e:print(e)
