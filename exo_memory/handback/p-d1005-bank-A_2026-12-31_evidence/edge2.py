import numpy as np
from miss import *
R=rows(D);s=np.sign(R['nose']);pg=R['pg']*s;e=(R['across']-R['pg'])*s;al=R['onward']-sm(R['along_g']);ins=np.sign(R['across']);out=np.where(ins>0,R['right'],R['left']);ok=(R['L']>20)&(pg>8)
# one visit: unbroken stay under 0.4 m; per visit its means, so that a long one does not count for many
i=np.where(ok&(out<.4))[0];v=np.split(i,np.where((np.diff(i)>12)|(R['name'][i][1:]!=R['name'][i][:-1]))[0]+1);print('visits under 0.4 m:',len(v))
dy=np.gradient(R['yaw'])/.012
for k in v: print('%-9s %-5s row %5d..%5d  %.2f s  least room %+.2f  push kept %.2f  braked %+6.1f  speed %3.0f>%3.0f km/h  yaw jump inside %+.2f rad/s  crosswise %.2f'%(R['name'][k[0]],R['track'][k[0]],R['row'][k[0]],R['row'][k[-1]],R['t'][k[-1]]-R['t'][k[0]],out[k].min(),(R['across'][k]*s[k]).sum()/pg[k].sum(),al[k].mean(),R['v'][k[0]]*3.6,R['v'][k[-1]]*3.6,(R['yaw'][k]*ins[k]).min()-(R['yaw'][k]*ins[k])[0],np.median((abs((R['l0']+R['l3'])-(R['l1']+R['l2']))/np.maximum(R['load'],5))[k])))
