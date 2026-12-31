# how long the nose's own swing lasts: the lag that foretells the swing 0.1 s on best, by how far the nose is out, by foot. Learnt on the player's laps, judged on all others
import json,glob,numpy as np
from swing import car,hold,R
S='C:/consonance-scratch/'; K=S+'lib-swarm2-1231/CAR/kept/'; Q=S+'a-l420-out/kept/'; LAGS=[.02,.03,.05,.07,.1,.14,.2,.28,.4]
def one(p,rot,k=5):
    c=car(R+rot+'.txt'); J=json.load(open(p)); A=np.array([x if x else [np.nan]*16 for x in J['R']]); t,v,nose,rate,turn,along,press,side,slope,stick,gas,brake,over,gear,h,ok=A.T; s=np.where(nose<0,-1.,1.); N=np.nan_to_num(nose);P=np.nan_to_num(press);V=np.nan_to_num(v)
    st=stick
    foot=np.nan_to_num(np.array([brake,(1-brake)*(1-over)*(1-gas),(1-brake)*(1-over)*gas,(1-brake)*over])); out,home,keep=(hold(c,x,N,P,V,foot) for x in('out','home','keep')); u=st*s
    want=np.where(u>=keep,out*(u-keep)/np.maximum(1-keep,1e-6),home*(keep-u)/np.maximum(1+keep,1e-6)); f=lambda x,j:np.r_[x[j:],np.full(j,np.nan)]
    pr=rate*s; real=f(pr,k); good=(ok==1)&(f(ok,k)==1)&(np.abs(f(nose,k)-nose)<.6)&(np.abs(nose)>.08)&(np.sign(f(nose,k))==np.sign(nose)); Z=[]
    for lag in LAGS:
        x=pr.copy(); 
        for j in range(k): x=x+(f(want,j)-x)*(1-np.exp(-.02/lag))
        Z.append(x)
    ac=hold(c,'across',N,P,V,foot); top=np.max([hold(c,'across',np.full(len(N),q),P,V,foot) for q in np.radians(np.arange(0,56,5))],0); use=ac/np.maximum(top,1e-3)
    Z=np.array(Z); g=good&np.isfinite(real)&np.isfinite(Z).all(0)&(P/9.81>2); return dict(real=real[g],Z=Z[:,g],nose=np.degrees(np.abs(nose))[g],brake=brake[g],gas=gas[g],over=over[g],pr=pr[g],use=use[g],press=P[g]/9.81,want=want[g])
def cat(L): return {k:np.concatenate([x[k] for x in L],-1) for k in L[0]}
H=cat([one(p,'2') for p in sorted(glob.glob(K+'his_1230*.json'))])
O={n:one(p,r) for n,p,r in (('sak',K+'e-l418-out_drive3.json','3'),('cen',K+'e-l418-out_drive4.json','4'),('th',K+'e-l418-out_drive2.json','2'),('84',Q+'e-l420-out_drive84.json','2'),('84b',Q+'e-l420-out_drive84b.json','2'))}
def tab(X,sel): e=((X['Z'][:,sel]-X['real'][sel])**2); return np.sqrt(e.mean(1)) if sel.sum()>15 else np.full(len(LAGS),np.nan)
if __name__=='__main__':
    print('miss of the swing 0.1 s on, rad/s, for lags',LAGS)
    for nm,c in (('brake',lambda X:X['brake']>.6),('no brake',lambda X:X['brake']<.1)):
        for a,b in ((5,12),(12,20),(20,30),(30,45),(45,70)):
            for who,X in (('his',H),)+tuple(O.items()):
                m=c(X)&(X['nose']>=a)&(X['nose']<b); z=tab(X,m)
                if np.isfinite(z[0]): print('%-8s %2d-%2d %-4s n %5d '%(nm,a,b,who,m.sum()),' '.join('%.2f'%x for x in z),' best',LAGS[int(np.argmin(z))])
    print('by use of the tyres (what it holds at this nose of the most it holds)')
    for a,b in ((0,.5),(.5,.7),(.7,.85),(.85,.95),(.95,1.01)):
        for sg,q in (('out',lambda X:X['pr']>.5),('home',lambda X:X['pr']<-.5)):
            m=(H['use']>=a)&(H['use']<b)&q(H); z=tab(H,m)
            if np.isfinite(z[0]): print('use %.2f-%.2f %-4s n %5d '%(a,b,sg,m.sum()),' '.join('%.2f'%x for x in z),' best',LAGS[int(np.argmin(z))])
