# how fast the nose swings (over 0.1 s) against the car file that never saw the track: by foot, nose, press. + = the game swings it farther OUT than the file
import json,numpy as np
S='C:/consonance-scratch/'; K=S+'lib-swarm2-1231/CAR/kept/'; Q=S+'a-l420-out/kept/'; R=S+'lib-swarm3-1231/9/rot/'
def car(p):
    o={};rows={}
    for l in open(p).read().split('\n')[1:]:
        if '=' in l[:12] and l[0].isalpha(): k,v=l.split('=',1); o[k]=v
        elif ',' in l: k,v=l.split(',',1); rows[k]=np.array([float(x) for x in v.split(',')])
    n=[int(o[k+'N']) for k in('nose','load','speed')]; o['t']={k:v.reshape(4,*n) for k,v in rows.items()}; o['ax']=[(float(o[k+'0']),float(o[k+'D']),int(o[k+'N'])) for k in('nose','load','speed')]; return o
def hold(c,k,nose,press,v,foot):
    X=[np.abs(nose),press/9.81,v]; I=[];F=[]
    for x,(a,d,n) in zip(X,c['ax']): q=np.clip((x-a)/d,0,n-1.0001); I.append(q.astype(int)); F.append(q-q.astype(int))
    T=c['t'][k]; out=np.zeros(len(nose))
    for f in range(4):
        for b in range(8):
            w=np.ones(len(nose))
            for j in range(3): w=w*(F[j] if b>>j&1 else 1-F[j])
            out+=foot[f]*w*T[f,I[0]+(b&1),I[1]+(b>>1&1),I[2]+(b>>2&1)]
    return out
D=[('2',K+'e-l418-out_drive2.json','2'),('3',K+'e-l418-out_drive3.json','3'),('4',K+'e-l418-out_drive4.json','4')]+[(n,None,'2') for n in('2b','2c','84','84b')]
import glob
rows=[]; D=D if __name__=="__main__" else []
for n,p,r in D:
    p=p or [x for x in glob.glob(Q+'*.json') if x.endswith('drive%s.json'%n)][0]
    J=json.load(open(p)); c=car(R+r+'.txt'); A=np.array([x if x else [np.nan]*16 for x in J['R']]); t,v,nose,rate,turn,along,press,side,slope,stick,gas,brake,over,gear,h,ok=A.T
    s=np.where(nose<0,-1.,1.); lag=float(c['lag']); late=0; k=5   # 0.02 s steps
    L=int(round(late/.02)); st=np.r_[np.full(L,np.nan),stick[:-L]] if L else stick
    foot=np.array([brake,(1-brake)*(1-over)*(1-gas),(1-brake)*(1-over)*gas,(1-brake)*over]); P=np.nan_to_num(press); N=np.nan_to_num(nose); V=np.nan_to_num(v); foot=np.nan_to_num(foot)
    out,home,keep=(hold(c,x,N,P,V,foot) for x in('out','home','keep')); u=st*s; want=np.where(u>=keep,out*(u-keep)/np.maximum(1-keep,1e-6),home*(keep-u)/np.maximum(1+keep,1e-6)); sw=float(c.get('swing',9)); want=np.clip(want,-sw,sw)
    pr=rate*s; 
    pred=pr.copy()
    for j in range(k): pred=pred+(np.r_[want[j:],np.full(j,np.nan)]-pred)*(1-np.exp(-.02/lag))
    real=np.r_[pr[k:],np.full(k,np.nan)]; good=(ok==1)&(np.r_[ok[k:],np.zeros(k)]==1)&(np.abs(np.r_[nose[k:],np.full(k,np.nan)]-nose)<.6)
    rows.append((n,good,np.degrees(np.abs(nose)),P/9.81,brake,gas,over,real-pred,V,pr,along))
if __name__=='__main__':
    print('drive foot   nose   n  middle of (game - file) rad/s, and 25..75')
    for nm,cond in (('brake',lambda b,g,o:b>.8),('off',lambda b,g,o:(b<.1)&(g<.2)),('flat',lambda b,g,o:(g>.8)&(o<.5)),('over',lambda b,g,o:o>.5)):
        for a,b in((5,12),(12,20),(20,30),(30,45)):
            z=[]
            for n,good,N,P,br,ga,ov,e,V,pr,al in rows:
                m=good&cond(br,ga,ov)&(N>=a)&(N<b)&(P>2)&np.isfinite(e); z.append('%s: %3d %5.2f'%(n,m.sum(),np.median(e[m]) if m.sum()>4 else np.nan))
            print('%-6s %2d-%2d  '%(nm,a,b)+' | '.join(z))
