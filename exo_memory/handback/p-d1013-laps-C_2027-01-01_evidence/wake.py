# the seat's own rule run over the record: when is `hopping` true, and does the pressed foot differ from the wished one
import pickle,numpy as np
P=pickle.load(open('p.pkl','rb'))
for n,(w,I,L) in P.items():
    c=lambda k:L[:,I[k]]
    S=sum(np.maximum(0,c(f'load{i}')) for i in range(4));r=c('row');ph=c('phase');hp=None;q=0;aw=[]
    lim=1.5*c('load0')[0]*0+1.5*6463.5
    for i in range(1,len(r)):
        p=ph[i-1]
        if p==4 and hp is None:hp=0;q=0
        if hp is None:continue
        hp+=.012;q=q+.012 if S[i]>=lim else 0
        if p==3 or hp>3 or p!=4 and q>=.35:hp=None;continue
        aw.append(i)
    aw=np.array(aw);g=np.split(aw,np.where(np.diff(aw)>1)[0]+1) if len(aw) else []
    m=(r>7000)&(r<7360);fo=np.clip(c('foot'),-1,1);d=np.where(m&(np.abs(c('p_brake')-np.maximum(0,-fo))>.05))[0];e=np.where(m&(np.abs(c('p_gas')-np.maximum(0,fo))>.05))[0]
    d2=np.where((r>7360)&(r<7450)&((np.abs(c('p_gas')-np.maximum(0,fo))>.05)|(np.abs(c('p_brake')-np.maximum(0,-fo))>.05)))[0]
    print(n,w,'awake rows',[(int(r[x[0]]),int(r[x[-1]])) for x in g],'| pressed not wished 7000-7360: brake',len(d),'gas',len(e),[int(r[x]) for x in e[:1]],[int(r[x]) for x in e[-1:]],'7360-7450',len(d2))
