# held.py : two cures tried on the record alone (the car does not answer): N, the felt push along the nose may not rise again within S s of a hard brake's start; K, the foot itself kept. What the foot would wish at the Cup, and how often each speaks elsewhere
import pickle,numpy as np
from net import step
P=pickle.load(open('p.pkl','rb'));Z=pickle.load(open('net.pkl','rb'));D=pickle.load(open('laps.pkl','rb'));S=50
print('lap | brake in full s, 0.6 s from the press at the Cup: as driven, N held number, K kept foot (over .25) | elsewhere in the lap, rows where it speaks over .2 of foot for 5 decisions or more: N ; K')
for k in P:
    n,l=k.split('.');a,b=D[n]['cut'][int(l)-1:int(l)+1];N=Z[n]['N'];X=Z[n]['X'][a:b];H=Z[n]['H'];w,I,L=P[k];r=L[:,I['row']];pb=L[:,I['p_brake']];no=np.abs(L[:,I['nose']]*57.3);ph=L[:,I['phase']];j=N['in'].index('push_along')
    base=np.clip(Z[n]['O'][a:b,1],-1,1);h=H[a-1].copy();low=None;cnt=0;oN=[];kp=0;kc=0;oK=[]
    st=[i for i in range(1,len(r)) if pb[i]>=.25 and pb[i-1]<.25 and no[i]>20 and ph[i]==1 and L[i,I['v']]>40]
    starts=set(st);out=np.zeros(len(r))
    hh=H[a-1].copy()
    for i,x in enumerate(X):
        x=x.copy()
        if i in starts and cnt<=0:cnt=S;low=x[j]
        if cnt>0:low=min(low,x[j]);x[j]=low;cnt-=1
        o,hh=step(N,x,hh);oN.append(np.clip(o[1],-1,1))
        if i in starts and kc<=0:kc=S;kp=0
        if kc>0:kp=max(kp,-base[i]);oK.append(min(base[i],-kp));kc-=1
        else:oK.append(base[i])
    oN=np.array(oN);oK=np.array(oK);i0=np.where((r>7290)&(pb>.05))[0][0];q=slice(i0,i0+50);f=lambda o:np.maximum(0,-o[q]).sum()*.012
    def els(o):
        m=np.where(np.abs(o-base)>.2)[0];g=np.split(m,np.where(np.diff(m)>8)[0]+1);return ' '.join('%d'%r[x[0]] for x in g if len(x)>=5 and not 7295<r[x[0]]<7365)
    print('%-8s%-10s %.2f  %.2f  %.2f | N: %s | K: %s'%(k,w,f(base),f(oN),f(oK),els(oN),els(oK)))
