import numpy as np
from miss import *
R=rows(D);s=np.sign(R['nose']);e=(R['across']-R['pg'])*s;pg=R['pg']*s;q=(~R['jolt'])&(abs(e)<25)&(R['L']>3)
print('n',q.sum(),'dropped as wild',(~R['jolt']).sum()-q.sum());T=R['track'];N=R['name'];n=abs(R['nose'])*57.3;v=R['v'];L=R['L']
print('share of the push that is missing, middle, by load (down) and nose (across 3 8 15 20 25 30), all tracks; then speed 40 60 75 90 110 130')
for a,b in((20,40),(40,60),(60,80),(80,100),(100,120),(120,140),(140,170)):
    m=q&(L>=a)&(L<b);f=lambda k:'%+.3f(%d)'%(np.median(e[k]/np.maximum(pg[k],3)),k.sum()) if k.sum()>80 else '-'
    print('%d..%d'%(a,b),' | '.join(f(m&(n>=x)&(n<y)) for x,y in zip((3,8,15,20,25),(8,15,20,25,35))),'||',' | '.join(f(m&(n>8)&(v>=x)&(v<y)) for x,y in zip((40,60,75,90,110),(60,75,90,110,140))),'||',' '.join(t[:2]+f(m&(n>8)&(T==t)) for t in('thund','sakur','eagle','centr')))
dL=R['dL']/500;un=R['un']*s;one=np.ones(len(s));g=R['gas'];br=R['brake'];bu=R['burner']
sets={'nothing':[],'load':[pg*np.maximum(L-50,0)/100],'load+late':[pg*np.maximum(L-50,0)/100,dL*50*.5],'late':[dL*50*.5],'uneven':[un],'uneven+late':[un,dL*25],'bank':[R['side']*s],'warp':[abs(R['warp'])*v*v],'warp+':[R['warp']*s*v*v],'way turning':[(R['turn']*s)*10],'foot':[pg*g,pg*br,pg*bu],'all':[pg*np.maximum(L-50,0)/100,dL*25,un,R['side']*s,abs(R['warp'])*v*v,pg*g,pg*br,pg*bu,one]}
w=q&(n>8)
print('learnt on three tracks, asked of the fourth: miss (root of mean square)')
for k,X in sets.items():
    o=[]
    for t in('thund','sakur','eagle','centr'):
        a=w&(T!=t);c=w&(T==t)
        if X: M=np.stack(X,1);b=np.linalg.lstsq(M[a],e[a],rcond=None)[0];p=M[c]@b
        else: b=[];p=0
        o.append('%s %.2f mean %+.2f'%(t[:2],np.sqrt(np.mean((e[c]-p)**2)),np.mean(e[c]-p)))
    print('%-12s'%k,' | '.join(o),np.round(np.linalg.lstsq(np.stack(X,1)[w],e[w],rcond=None)[0],3) if X else '')
