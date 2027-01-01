import numpy as np
exec(open('tools/fit_foot.py').read().split("roads=sorted")[0])
rec=np.array([r[1] for r in R]); has=ok&np.isfinite(over)&(np.abs(nose)<1.3); fl=has&(foot>.9)
# ceiling by place: how his other drives pressed within 12 rows, and by pace
S=np.full(len(t),np.nan)
idx=np.where(has)[0]
for r in sorted(set(rec[has])):
    te=idx[rec[idx]==r]; tr=idx[rec[idx]!=r]; o=tr[np.argsort(row[tr])]; rr=row[o]; c=np.r_[0,np.cumsum(over[o])]
    a=np.searchsorted(rr,row[te]-12); b=np.searchsorted(rr,row[te]+12); S[te]=np.where(b-a>10,(c[b]-c[a])/np.maximum(b-a,1),np.nan)
k=fl&np.isfinite(S); print('by place, his other drives: auc',round(auc(S[k],over[k]),3),'n',k.sum())
m15=np.abs(N[:,:9]).max(1); m3=np.abs(N[:,:13]).max(1); pm=P[:,:6].max(1)
def tab(nm,v,edges):
    print(nm,' '.join(f'{a:g}-{b:g}:{over[fl&(v>=a)&(v<b)].mean():.2f}({(fl&(v>=a)&(v<b)).sum()})' for a,b in zip(edges,edges[1:]) if (fl&(v>=a)&(v<b)).sum()>50))
tab('need now g',np.abs(N[:,0]),[0,1,2,4,6,9,20]); tab('most need 1.35 s',m15,[0,1,2,4,6,9,14,30]); tab('most need 2.8 s',m3,[0,2,4,6,9,14,30]); tab('km/h',speed*3.6,[100,200,250,300,350,400,450,520]); tab('nose deg',np.degrees(np.abs(nose)),[0,4,8,14,20,30,40,60]); tab('press most .7s',pm,[-5,1,2,4,7,10,20])
# how long after foot goes flat / after the brake
since=np.zeros(len(t))
for i in range(1,len(t)):
    since[i]=since[i-1]+t[i]-t[i-1] if rec[i]==rec[i-1] and foot[i]>.9 else 0
tab('s since flat',since,[0,.2,.5,1,2,4,8,30])
# drop/gain of speed: slope
sl=np.zeros(len(t)); dv=np.r_[0,np.diff(speed)]/np.maximum(np.r_[1,np.diff(t)],.01); tab('gains m/s2',dv,[-60,-10,-3,0,3,6,10,20,60])
try:
    from sklearn.ensemble import HistGradientBoostingClassifier as H
    A=np.c_[F(),m15,m3,since,np.abs(need)]; S=np.zeros(len(t)); n=row[has].max()+1
    for q in range(5):
        te=has&((row//(n/25)).astype(int)%5==q); g=H(max_depth=4,max_iter=80,learning_rate=.08,min_samples_leaf=100).fit(A[has&~te],over[has&~te]); S[te]=g.predict_proba(A[te])[:,1]
    print('trees, road fifths left out: auc of flat',round(auc(S[fl],over[fl]),3))
except Exception as e: print(e)
