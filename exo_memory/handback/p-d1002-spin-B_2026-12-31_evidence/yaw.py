# yaw.py: the nose rolled on with the drive's own load, speed, stick, foot and way, by four forms of how its turning follows what the car file wants. b30's tables in all of them
#  rate: the turning against the way chases, late by t   yaw: the body's own turning chases   cap: and no quicker than k rad/s2 for each g on the wheels   load: late by t x (30 m/s2 / load)
import sys,io,contextlib,numpy as np
sys.path.insert(0,'Z:/consonance/a-d1002/nose')
with contextlib.redirect_stdout(io.StringIO()):
    import n as N,sim
from sim import S,D2
F='Z:/consonance/b-d1002/carfile/files/';E='Z:/consonance/e-d1002/drives/'
def load(paths,car):
    N.T=sim.T=S.car(F+car+'.txt'); sim.DS=[N.rd(p) for p in paths]
    for k,d in enumerate(sim.DS): d['k']=k
    sim.base=np.cumsum([0]+[len(d['t']) for d in sim.DS]); sim.X={f:np.nan_to_num(np.concatenate([d[f] for d in sim.DS])) for f in sim.F}; sim.X['turn']=sim.X['yaw']-sim.X['r']
def roll(i0,steps,mode,t,tl=None,cap=None,sub=2,gain=1.,trace=None):
    X=sim.X;T=sim.T;nose=X['nose'][i0].copy();r=X['r'][i0].copy();y=r+X['turn'][i0];h=.012/sub;out=[]
    for m in range(steps):
        j=i0+m
        for q in range(sub):
            a=q/sub;mix=lambda f:X[f][j]*(1-a)+X[f][j+1]*a
            v=mix('v');w=np.maximum(mix('w'),0);turn=mix('turn');lag=j+a-N.DEAD/.012;lj=np.floor(lag).astype(int);u=X['p_stick'][lj]*(1-(lag-lj))+X['p_stick'][lj+1]*(lag-lj)
            br=X['p_brake'][j];ov=X['burner'][j];g=X['p_gas'][j]*(X['gear'][j]>0);foot=np.array([br,(1-br)*(1-ov)*(1-g),(1-br)*(1-ov)*g,(1-br)*ov])
            x=np.maximum(w-(.17*v+.0009*v*v),0);s=np.where(nose<0,-1.,1.);ho,hh,k=(S.hold(T,c,nose,x,v,foot) for c in('out','home','keep'));o=u*s*gain
            want=np.where(o>=k,ho*(o-k)/np.maximum(1-k,1e-6),hh*(k-o)/np.maximum(1+k,1e-6));want=np.clip(np.clip(want,np.minimum(hh,ho),np.maximum(hh,ho)),-1.75,1.75)*s
            tt=np.where(w<9.81,.077,t) if tl is None else np.clip(t*(tl/np.maximum(w,.3)),t,3.)
            z=r if mode=='rate' else y
            d=((want if mode=='rate' else want+turn)-z)/np.maximum(tt,h)
            if cap is not None: d=np.clip(d,-cap*w/9.81,cap*w/9.81)
            if mode=='rate': r=r+d*h;y=r+turn
            else: y=y+d*h;r=y-turn
            nose=nose+r*h
        out.append(nose.copy())
    return np.array(out)
FORMS={'as it is':('rate',.03),'yaw':('yaw',.03)}
FORMS.update({'yaw cap %g'%c:('yaw',.03,None,c) for c in(1.,1.5,2,3,4,6)});FORMS.update({'yaw load %g'%c:('yaw',.03,c) for c in(20,40,80,160)});FORMS.update({'rate cap 2':('rate',.03,None,2.),'rate cap 3':('rate',.03,None,3.)})
if __name__=='__main__':
    sets=(('Thunderhead older',N.OLD,'b30_0.82'),('the spins',[E+'e_d902_%s.tsv'%x for x in('np1','np12','wild')],'b30_0.82'),('hfoot',[E+'e_d902_hfoot.tsv'],'b30_0.82'),('Sakura',[E+'e_d902_np1sakura.tsv'],'b30_1'),('Centrifuge',[E+'e_d902_np1centri.tsv',E+'e_d902_wildcentri.tsv'],'b30_1'))
    print('miss of the nose, degrees, mean of 0.25 and 0.5 s, 25 at most: all | light wheels under 3 g | nose over 12');res={}
    for nm,ps,car in sets:
        load(ps,car);W=sim.windows(every=8);i0=sim.base[W[:,0]]+W[:,1];w=np.array([sim.X['w'][i:i+20].mean() for i in i0]);n0=D2(abs(sim.X['nose'][i0]));print(nm,len(W),(w<30).sum(),(n0>12).sum())
        for f,a in FORMS.items():
            o=roll(i0,42,*a);e=[np.minimum(abs(D2(o[m-1]-sim.X['nose'][i0+m])),25) for m in(21,42)];e=(e[0]+e[1])/2;res.setdefault(f,[]).append('%.2f %.2f %.2f'%(e.mean(),e[w<30].mean(),e[n0>12].mean()))
        if nm=='the spins':
            for f,a in FORMS.items():
                q=[]
                for k,d in enumerate(sim.DS):
                    for r0 in(3000,3060):
                        i=int(np.where((d['row']>=r0)&(d['t']>5))[0][0]);e=int(np.where((d['row']>=3121)&(d['t']>5))[0][0]);q.append('%4.0f'%D2(roll(np.array([sim.base[k]+i]),e-i,*a)[-1][0]))
                    q.append('(%.0f)'%D2(d['nose'][e]))
                res[f].append('nose at 3121 from 3000, 3060 (game): '+' '.join(q))
    for f in res: print(f.ljust(14),' | '.join(res[f]))
