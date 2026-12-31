# is the turning from load that lies front or rear at rest missing in the car file, and only where the file is not sure? residual (game - file) of the swing over 0.1 s against that turning's own swing
import json,glob,numpy as np
from swing import car,hold,R
S='C:/consonance-scratch/'; K=S+'lib-swarm2-1231/CAR/kept/'; Q=S+'a-l420-out/kept/'; M,IY,B,H=850,1182.2,1.715,.33
def one(p,rot,k=5):
    c=car(R+rot+'.txt'); J=json.load(open(p)); A=np.array([x if x else [np.nan]*16 for x in J['R']]); t,v,nose,rate,turn,along,press,side,slope,stick,gas,brake,over,gear,h,ok=A.T; s=np.where(nose<0,-1.,1.); N=np.nan_to_num(nose);P=np.nan_to_num(press);V=np.nan_to_num(v)
    st=np.r_[[np.nan]*2,(stick[:-2]+stick[1:-1])/2]; foot=np.nan_to_num(np.array([brake,(1-brake)*(1-over)*(1-gas),(1-brake)*(1-over)*gas,(1-brake)*over])); lag=float(c['lag'])
    hd=lambda q,PP: hold(c,q,N,PP,V,foot); out,home,keep,sure=(hd(x,P) for x in('out','home','keep','sure')); u=st*s
    want=np.where(u>=keep,out*(u-keep)/np.maximum(1-keep,1e-6),home*(keep-u)/np.maximum(1+keep,1e-6)); f=lambda x,j:np.r_[x[j:],np.full(j,np.nan)]
    pr=rate*s; x=pr.copy()
    for j in range(k): x=x+(f(want,j)-x)*(1-np.exp(-.02/lag))
    # rest loads, front less rear, from the measured pushes (nose out taken as left)
    an=np.abs(N); on=np.nan_to_num(along-slope); ac=np.nan_to_num((v*turn-side)*s); gas,over=np.nan_to_num(gas),np.nan_to_num(over); ax=np.cos(an)*on+np.sin(an)*ac; air=float(c['down'])*V+float(c['more'])*V*V; W=np.maximum(P+air,.1); jet=(5733*.4*gas+3600*over)/M
    tip=((ax-jet)*H-jet*.77)/(4*B); lf=np.clip(W/4-tip,0,None); lr=np.clip(W/4+tip,0,None); 
    def push(L): return np.cos(an)*hd('across',L*4-air)-np.sin(an)*hd('along',L*4-air)
    T=B*(push(lf)-push(lr))/2*M/IY      # rad/s2, + out
    sw=T*lag*(1-np.exp(-.02*k/lag)); real=f(pr,k); g=(ok==1)&(f(ok,k)==1)&(np.abs(f(nose,k)-nose)<.6)&(an>.08)&(an<.9)&np.isfinite(real)&np.isfinite(x)&np.isfinite(sw)&(P/9.81>2)
    return dict(e=(real-x)[g],sw=sw[g],sure=sure[g],nose=np.degrees(an)[g],brake=brake[g],gas=gas[g])
cat=lambda L:{k:np.concatenate([x[k] for x in L]) for k in L[0]}
G={'his':cat([one(p,'2') for p in sorted(glob.glob(K+'his_1230*.json'))]),'sak':one(K+'e-l418-out_drive3.json','3'),'cen':one(K+'e-l418-out_drive4.json','4'),'th':cat([one(p,'2') for p in (K+'e-l418-out_drive2.json',Q+'e-l420-out_drive2b.json',Q+'e-l420-out_drive2c.json')]),'84':cat([one(Q+'e-l420-out_drive84%s.json'%z,'2') for z in ('','b')])}
print('share of that turning the file lacks (1 all of it, 0 none), and the miss without and with that much / with all of it')
for a,b in ((0,.05),(.05,.3),(.3,.6),(.6,.9),(.9,1.01)):
    for w,X in G.items():
        m=(X['sure']>=a)&(X['sure']<b)
        if m.sum()<30: continue
        e,q=X['e'][m],X['sw'][m]; k=np.sum((e-e.mean())*(q-q.mean()))/np.sum((q-q.mean())**2); r=lambda z:np.sqrt(np.mean(z**2)); print('sure %.2f-%.2f %-4s n %5d share %5.2f  miss %.3f -> %.3f ; mean turning %.2f nose %.0f'%(a,b,w,m.sum(),k,r(e),r(e-q),np.mean(np.abs(q)),np.median(X['nose'][m])))
for w,X in G.items():
    m=(X['nose']>28)&(X['brake']>.6); 
    if m.sum()>5: print('brake, past 28 deg',w,m.sum(),'sure',np.round(np.median(X['sure'][m]),2),'game less file %.2f, that turning %.2f'%(np.median(X['e'][m]),np.median(X['sw'][m])))
    m=(X['nose']>28)&(X['gas']>.8)&(X['brake']<.1)
    if m.sum()>5: print('gas,   past 28 deg',w,m.sum(),'sure',np.round(np.median(X['sure'][m]),2),'game less file %.2f, that turning %.2f'%(np.median(X['e'][m]),np.median(X['sw'][m])))
