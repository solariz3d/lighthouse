# the same, but only what was felt BEFORE any car brakes (rows 5,200 to E) is taken over; both ways round
from swap_in import *
at=lambda d,y,r:y[np.argmin(abs(d['row']-r))]
L_,Tr=['LOST_a','LOST_b2','LOST_as2'],['THRU_b1','thru_as1','thru_red']; j=names.index('push_along')
print('push along (g) and the foot pressed, by row'); 
for k,d in D.items(): print('%-9s'%k,' '.join('%d:%.2f/%.1f'%(r,at(d,d['X'][:,j],r)*5,at(d,d['foot'],r)) for r in range(5396,5462,5)))
own=[names.index(n) for n in names if n.startswith('own_')]
for E in (5425,5434):
  for name,A_,B_ in (('lost lap feels what a whole one felt',L_,Tr),('whole lap feels what a lost one felt',Tr,L_)):
    M={}
    for a in A_:
        A=D[a]; m=(A['row']>=5200)&(A['row']<=E); base=at(A,run(A['X'])[:,1],E+3)
        sets={n:[i] for i,n in enumerate(names) if np.any(A['X'][:,i])}; sets['ALL']=list(range(159)); sets['own presses']=own; sets['ALL but push_along']=[i for i in range(159) if i!=j]
        for n,s in sets.items():
            for b in B_:
                B=D[b]; X=A['X'].copy()
                for i in s: X[m,i]=np.interp(A['row'][m],B['row'],B['X'][:,i])
                M.setdefault(n,[]).append(at(A,run(X)[:,1],E+3)-base)
    s=sorted(M.items(),key=lambda t:-abs(np.mean(t[1])))[:7]; print(f'to row {E}, {name}: foot at {E+3} moves by',' | '.join('%s %.2f (%.2f..%.2f)'%(n,np.mean(x),min(x),max(x)) for n,x in s))
