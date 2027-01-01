import numpy as np
from miss import *
R=rows(D);s=np.sign(R['nose']);pg=R['pg']*s;e=(R['across']-R['pg'])*s;al=R['onward']-sm(R['along_g']);ins=np.sign(R['across']);out=np.where(ins>0,R['right'],R['left']);inn=np.where(ins>0,R['left'],R['right']);ok=(R['L']>20)&(pg>8)&(abs(e)<60)&(abs(al)<60)
diag=abs((R['l0']+R['l3'])-(R['l1']+R['l2']))/np.maximum(R['load'],5)
print('by room left on the outside, m: n, drives | share of push missing (middle) | size of miss | pushed along less than the sums, mean | share of rows with a blow (>9 m/s2 braked) | wheels crosswise')
for nm,x in(('OUTSIDE',out),('inside',inn)):
    for a,b in((-9,-.3),(-.3,0),(0,.3),(.3,.7),(.7,1.5),(1.5,3),(3,30)):
        q=ok&(x>=a)&(x<b)
        if q.sum()<25: continue
        print('%-8s %5.1f..%4.1f n %6d in %2d | %+.3f | %.1f | %+.2f | %.3f | %.2f'%(nm,a,b,q.sum(),len(set(R['name'][q])),np.median(e[q]/pg[q]),np.sqrt((e[q]**2).mean()),al[q].mean(),(al[q]<-9).mean(),np.median(diag[q])))
q=ok&(out<.3)
from collections import Counter
print('where, outside under 0.3 m:',Counter((t,int(r//50*50)) for t,r in zip(R['track'][q],R['row'][q])).most_common(16))
