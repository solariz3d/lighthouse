import json,glob,numpy as np, swing_path, push as Q
import swing as S
m=np.nanmedian; D=Q.D; c=S.car('C:/consonance-scratch/lib-swarm3-1231/9/rot/2.txt'); g=Q.g; X=[]
off=lambda n,p,v:S.hold(c,'across',np.nan_to_num(n),np.maximum(np.nan_to_num(p),0),np.nan_to_num(v),np.array([np.zeros(len(n)),np.ones(len(n)),np.zeros(len(n)),np.zeros(len(n))]))
for p in sorted(glob.glob('C:/consonance-scratch/a-l420-out/kept/*.json')):
    J=json.load(open(p)); A=np.array([x if x else [np.nan]*16 for x in J['R']],float); t,v,nose,rate,turn,along,press,side,slope,stick,gas,brake,over,gear,h,ok=A.T; s=np.where(nose<0,-1.,1.)
    w=press+.17*v+.0009*v*v; f=np.nan_to_num(np.array([brake,(1-brake)*(1-over)*(1-gas),(1-brake)*(1-over)*gas,(1-brake)*over]))
    X.append(np.c_[np.degrees(abs(nose)),brake,w,s*(turn*v-side),off(nose,press,v),.82*np.interp(w*850/4,g[:,0],g[:,1])*w,(ok==1)&(press>5),v,S.hold(c,'across',np.nan_to_num(nose),np.maximum(np.nan_to_num(press),0),np.nan_to_num(v),f),S.hold(c,'along',np.nan_to_num(nose),np.maximum(np.nan_to_num(press),0),np.nan_to_num(v),f)])
O=np.concatenate(X).T
pr=D['w']-(.17*D['v']+.0009*D['v']**2); N=np.array([D['n'],np.nan_to_num(D['p_brake']),D['w'],D['ac'],off(D['nose'],pr,D['v']),D['cap'],D['ok'],D['v'],D['h_across'],D['h_along']])
if __name__=='__main__':
    for nm,A in(('others',O),('nine',N)):
        n,b,w,ac,of,cap,ok,v,ha,al=A; q0=(ok>0)&(b>.8)&(of>5)&np.isfinite(ac)
        for a0,a1 in((8,16),(16,24),(24,40)):
            print(nm,a0,a1,' | '.join('w%d n%d game/off %.2f file/off %.2f brake %.2f of cap, used off %.2f'%(x0,q.sum(),m((ac/of)[q]),m((ha/of)[q]),m((-al/cap)[q]),m((of/cap)[q])) for x0,x1 in((20,35),(35,50),(50,70),(70,90),(90,130),(130,300)) for q in[q0&(n>=a0)&(n<a1)&(w>=x0)&(w<x1)] if q.sum()>5))
