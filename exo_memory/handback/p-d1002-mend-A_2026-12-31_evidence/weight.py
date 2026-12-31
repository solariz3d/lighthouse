import json,glob,numpy as np, swing_path, push as Q
import swing as S
m=np.nanmedian; D=Q.D
c=S.car('C:/consonance-scratch/lib-swarm3-1231/9/rot/2.txt'); X=[]
for p in sorted(glob.glob('C:/consonance-scratch/a-l420-out/kept/*.json')):
    J=json.load(open(p)); A=np.array([x if x else [np.nan]*16 for x in J['R']],float); t,v,nose,rate,turn,along,press,side,slope,stick,gas,brake,over,gear,h,ok=A.T; s=np.where(nose<0,-1.,1.)
    f=np.nan_to_num(np.array([brake,(1-brake)*(1-over)*(1-gas),(1-brake)*(1-over)*gas,(1-brake)*over])); ha=S.hold(c,'across',np.nan_to_num(nose),np.nan_to_num(press),np.nan_to_num(v),f)
    X.append((np.degrees(abs(nose)),brake,press+.17*v+.0009*v*v,ha-s*(turn*v-side),(ok==1)&(press>5),v))
K=[np.concatenate([x[k] for x in X]) for k in range(5+1)]
for a,b in((16,24),(24,45)):
    for w0,w1 in((10,35),(35,50),(50,70),(70,90),(90,130),(130,400)):
        q=D['ok']&(D['p_brake']>.5)&(D['n']>=a)&(D['n']<b)&(D['w']>=w0)&(D['w']<w1); r=K[4]&(K[1]>.5)&(K[0]>=a)&(K[0]<b)&(K[2]>=w0)&(K[2]<w1)&np.isfinite(K[3]); e=D['h_across']-D['ac']
        by=[(m(e[q&(D['f']==f)])) for f in Q.F if (q&(D['f']==f)).sum()>5]
        print(a,b,'weight',w0,w1,'| nine n%d %s by drive [%s]'%(q.sum(),'%+.1f'%m(e[q]) if q.sum()>4 else '-',' '.join('%+.0f'%x for x in by)),'| others n%d %s'%(r.sum(),'%+.1f'%m(K[3][r]) if r.sum()>4 else '-'))
