# the same question on the 26 recorded laps of the player, by foot and nose; and what the swing keeps
import glob,swing,numpy as np
K=swing.K; swing.D=None
src=open('swing.py').read().split("import glob\nrows=[]")[1].split("if __name__")[0]
import json
from swing import car,hold,R
def go(D):
    ns={'D':D,'json':json,'np':np,'car':car,'hold':hold,'R':R,'glob':glob,'Q':'','K':K}; exec("rows=[]"+src,ns); return ns['rows']
H=[(str(i),p,'2') for i,p in enumerate(sorted(glob.glob(K+'his_1230*.json')))]
rows=go(H)
for nm,cond in (('brake',lambda b,g,o:b>.8),('off',lambda b,g,o:(b<.1)&(g<.2)),('flat',lambda b,g,o:(g>.8)&(o<.5)),('over',lambda b,g,o:o>.5)):
    for a,b in((5,12),(12,20),(20,30),(30,40),(40,60)):
        E=[];nd=0;PR=[];AL=[]
        for n,good,N,P,br,ga,ov,e,V,pr,al in rows:
            m=good&cond(br,ga,ov)&(N>=a)&(N<b)&(P>2)&np.isfinite(e); nd+=m.sum()>0; E.append(e[m]); PR.append(pr[m]); AL.append(P[m])
        E=np.concatenate(E); PR=np.concatenate(PR); AL=np.concatenate(AL)
        if len(E)<20: print(nm,a,b,len(E)); continue
        hi=np.concatenate([E[PR>.8]]); print('%-6s %2d-%2d n %5d in %2d laps  game less file: middle %.2f (10 %.2f, 90 %.2f); where it swings out faster than 0.8: n %4d %.2f; press %.1f g'%(nm,a,b,len(E),nd,np.median(E),*np.percentile(E,[10,90]),len(hi),np.median(hi) if len(hi) else np.nan,np.median(AL)))
