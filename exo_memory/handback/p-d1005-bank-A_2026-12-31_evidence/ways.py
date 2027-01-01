import numpy as np
from miss import D,load
o={}
for n,t in D:
    a=np.loadtxt('rolls/%s.old'%n,skiprows=1,ndmin=2);b=np.loadtxt('rolls/%s.new'%n,skiprows=1,ndmin=2);d=load(n)
    for x,y in zip(a,b):
        if not(np.isfinite(x[6]+y[6]) and abs(x[6])<15 and x[5]>5 and x[3]>=3 and x[2]>65): continue
        q=(d['row']>=x[0])&(d['row']<x[0]+80);o.setdefault((t[:5],'left' if np.median(d['across'][q])>0 else 'right'),[]).append((x[6],y[6],int(x[0]//150)))
for k,v in sorted(o.items()): v=np.array(v);print(k[0],'turning',k[1],'n %d at %d places | k_1 %+.2f, half of them %+.2f to %+.2f | with the rule %+.2f, half %+.2f to %+.2f'%(len(v),len(set(v[:,2])),np.median(v[:,0]),*np.percentile(v[:,0],(25,75)),np.median(v[:,1]),*np.percentile(v[:,1],(25,75))))
