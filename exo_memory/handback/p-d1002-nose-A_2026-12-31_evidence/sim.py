# sim.py: the nose alone, rolled on from the game's own state with the game's load, speed, foot, stick and way; models of what it does with its turning
import numpy as np, pickle, os
from n import *
D2=np.degrees
def windows(names=None,every=6):
    W=[]
    for d in DS:
        if names and d['name'] not in names: continue
        n=len(d['t']); ok=d['ok']&np.isfinite(d['yaw'])&np.isfinite(d['w']); good=np.cumsum(np.r_[0,~ok]); 
        for i in range(12,n-44,every):
            if good[i+43]-good[i-3]==0 and abs(d['nose'][i])<1.0 and np.ptp(d['row'][i:i+42])<400: W.append((d['k'],i))
    return np.array(W)
DS=all_()
for k,d in enumerate(DS): d['k']=k
F=['nose','r','yaw','v','w','p_stick','p_brake','p_gas','burner','gear','push_side','push_along','need_here']
base=np.cumsum([0]+[len(d['t']) for d in DS]); X={f:np.nan_to_num(np.concatenate([d[f] for d in DS])) for f in F}
X['turn']=X['yaw']-X['r']
def roll(W,tau,mode="rate",unsure=None,gain=None,steps=42,sub=4,neutral=1.0,keepf=None,extra=None):
    """tau(v,w,nose)-> s; mode rate: the turning against its way is kept; yaw: the turning of the body"""
    i0=base[W[:,0]]+W[:,1]; nose=X['nose'][i0].copy(); r=X['r'][i0].copy(); y=r+X['turn'][i0]; out=[]; h=.012/sub
    for m in range(steps):
        j=i0+m
        for q in range(sub):
            a=q/sub; mix=lambda f:X[f][j]*(1-a)+X[f][j+1]*a
            v=mix('v'); w=mix('w'); turn=mix('turn'); lag=j+a-DEAD/.012; lj=np.floor(lag).astype(int); u=X['p_stick'][lj]*(1-(lag-lj))+X['p_stick'][lj+1]*(lag-lj)
            br=X['p_brake'][j]; ov=X['burner'][j]*np.where(X['gear'][j]>0,1,neutral); g=X['p_gas'][j]*(X['gear'][j]>0); foot=np.array([br,(1-br)*(1-ov)*(1-g),(1-br)*(1-ov)*g,(1-br)*ov])
            x=np.maximum(w-(.17*v+.0009*v*v),0); s=np.where(nose<0,-1.,1.); ho,hh,k=(S.hold(T,c,nose,x,v,foot) for c in('out','home','keep')); o=u*s
            if keepf is not None: k=k*keepf(v,w,nose)
            if unsure is not None:
                su=np.clip(S.hold(T,"sure",nose,x,v,foot)/unsure[0],0,1); k=k*(unsure[1]+(1-unsure[1])*su); hh=hh*(unsure[2]+(1-unsure[2])*su)
            want=np.where(o>=k,ho*(o-k)/np.maximum(1-k,1e-6),hh*(k-o)/np.maximum(1+k,1e-6)); want=np.clip(np.clip(want,np.minimum(hh,ho),np.maximum(hh,ho)),-1.75,1.75)*s
            if gain is not None: want=want*gain(v,w,nose)
            t=np.maximum(tau(v,w,np.abs(nose)),h)
            if mode=='rate': r=r+(want-r)*h/t
            else: y=y+(want+turn-y)*h/t; r=y-turn
            if extra is not None: 
                e=extra(v,w,nose,X['gear'][j]); 
                r=r+e*h; y=y+e*h
            nose=nose+r*h
        out.append(nose.copy())
    return np.array(out),i0
def err(W,**k):
    N,i0=roll(W,**k); return {m:D2(N[m-1]-X['nose'][i0+m])*np.where(X['nose'][i0+m]<0,-1,1) for m in(21,42)},i0
def split(W,test):
    q=np.array([DS[k]['name'] in test for k in W[:,0]]); return W[~q],W[q]
def show(tag,W,E,i0):
    n0=D2(abs(X['nose'][i0])); br=X['p_brake'][i0]>.2; v=X['v'][i0]*3.6; w=X['w'][i0:i0+1] if 0 else X['w'][i0]
    B={'off 0-8':~br&(n0<8),'8-16':~br&(n0>=8)&(n0<16),'16-24':~br&(n0>=16)&(n0<24),'24-35':~br&(n0>=24)&(n0<35),'on 0-8':br&(n0<8),'on8-16':br&(n0>=8)&(n0<16),'on16-24':br&(n0>=16)&(n0<24),'on24-35':br&(n0>=24)&(n0<35),'v>330 light':(v>330)&(w<50),'v>330 heavy':(v>330)&(w>=50)}
    for m in(21,42): print('%-22s %.2fs'%(tag if m==21 else '',m*.012),' '.join('%s:%.1f/%.1f(%+.1f)'%(k,np.median(abs(E[m][q])),np.percentile(abs(E[m][q]),90),np.mean(np.clip(E[m][q],-40,40))) for k,q in B.items() if q.sum()>10))
