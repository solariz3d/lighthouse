import json,glob,numpy as np,sys
sys.path.insert(0,'C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-l420-wheels-A_evidence')
import swing as S
K='C:/consonance-scratch/lib-swarm2-1231/CAR/kept/'; Q='C:/consonance-scratch/a-l420-out/kept/'; R='C:/consonance-scratch/lib-swarm3-1231/9/rot/'; D2=np.degrees
L=[('Thunder',Q+'e-l418-out_drive2.json','2'),('Thunder b',Q+'e-l420-out_drive2b.json','2'),('Thunder c',Q+'e-l420-out_drive2c.json','2'),('SAKURA','kept/e-l418-out_drive3.json','3'),('CENTRIF','kept/e-l418-out_drive4.json','4')]
for n,p,r in L:
    J=json.load(open(p)); c=S.car(R+r+'.txt'); A=np.array([x if x else [np.nan]*16 for x in J['R']],float); t,v,nose,rate,turn,along,press,side,slope,stick,gas,brake,over,gear,h,ok=A.T
    N,P,V=map(np.nan_to_num,(nose,press,v)); s=np.where(nose<0,-1.,1.); w=P+.17*V+.0009*V*V; f=np.nan_to_num(np.array([brake,(1-brake)*(1-over)*(1-gas),(1-brake)*(1-over)*gas,(1-brake)*over]))
    o,hh,k=(S.hold(c,x,N,np.maximum(P,0),V,f) for x in('out','home','keep')); u=stick*s; want=np.where(u>=k,o*(u-k)/np.maximum(1-k,1e-6),hh*(k-u)/np.maximum(1+k,1e-6)); pr=rate*s; good=(ok==1)&(brake<.05)&(gear>0)&np.isfinite(pr)&np.isfinite(want)
    out=[]
    for lo,hi in((60,85),(85,95),(95,125)):
        for a,b in((0,40),(40,70),(70,200)):
            q=good&(V>=lo)&(V<hi)&(w>=a)&(w<b)&(abs(N)<.35)&(abs(N)>.02)
            if q.sum()<25: out.append('-'); continue
            y=(pr-want)[q]; x=abs(N[q]); e=np.ones(len(y))
            for _ in range(12): G=np.c_[x,np.ones(len(x))]; m=np.linalg.lstsq(G*e[:,None],y*e,rcond=None)[0]; e=1/np.sqrt(np.maximum(abs(y-G@m),.05))
            out.append('n%d lean %+.0f, per rad %+.1f'%(q.sum(),D2(np.median(y)),np.median(y/np.maximum(x,.05))))
    print('%-10s'%n,J.get('grip'),' || '.join(' | '.join(out[3*j:3*j+3]) for j in range(3)))
print('columns: 216-306 km/h (light, middle, heavy) || 306-342 || 342-450')
