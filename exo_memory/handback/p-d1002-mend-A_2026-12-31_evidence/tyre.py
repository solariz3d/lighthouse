import numpy as np, push as Q, swing as S
from concurrent.futures import ThreadPoolExecutor
P=Q.P; pk=np.radians(9.5); m=np.nanmedian
def more(f):
    p='C:/consonance-scratch/e-l420-out/'+f; h=open(p).readline().rstrip('\n').split('\t'); return np.genfromtxt(p,skip_header=1,delimiter='\t',usecols=[h.index(k) for k in ['slip0','slip1','slip2','slip3','load0','load1','load2','load3','rod_front','rod_rear']],invalid_raise=False).T
with ThreadPoolExecutor(9) as e: M=np.concatenate(list(e.map(more,Q.F)),1)
D=Q.D; sl=M[:4]; L=M[4:8]; sd=np.where(D['nose']<0,-1,1); mu=np.array([np.interp(L[k],Q.g[:,0],Q.g[:,1]) for k in range(4)])*.82; peak=pk*(1+.12*(L/3000-1)); cap=mu*L/850
br=D['p_brake']; F=lambda s:1-(1-np.clip(s,0,1))**3
# brake torque per wheel, N at the tread, m/s2 of the car
def force(bias=.64,T=5500.):
    want=np.array([bias,bias,1-bias,1-bias])[:,None]*T*np.nan_to_num(br)/.4/850/1.0
    sy=np.abs(np.tan(np.clip(sl,-1.4,1.4)))/np.tan(np.radians(1))*np.radians(1)/peak
    lo=np.zeros_like(cap);hi=np.full_like(cap,30.)
    fx=lambda x:F(np.hypot(sy,x))*x/np.maximum(np.hypot(sy,x),1e-6)*cap
    for _ in range(30):
        mid=(lo+hi)/2; g=fx(mid)<want; lo=np.where(g,mid,lo); hi=np.where(g,hi,mid)
    s=np.hypot(sy,lo); return F(s)*sy/np.maximum(s,1e-6)*cap,fx(lo),lo>25,want,sy
for T in (5500.,11000.):
    fy,fx,lock,want,sy=force(T=T); sg=np.sign(sl)
    ref=np.abs((sg*fy).sum(0)); print('torque',T)
    for nm,c in(('brake>.8',br>.8),('.2-.8',(br>.2)&(br<=.8)),('none',br<.05)):
      for a,b in((0,8),(8,16),(16,24),(24,35),(35,60)):
        q=D['ok']&c&(D['n']>=a)&(D['n']<b)
        if q.sum()<8: continue
        side=np.abs(D['ac'][q]*np.cos(D['nose'][q])*1); print(f"{nm:9}{a:3}-{b:2} n{q.sum():6} slip deg "+' '.join('%5.1f'%np.degrees(m((sl[k]*sd)[q])) for k in range(4))+f" rods {np.degrees(m((M[8]*sd)[q])):+5.1f} {np.degrees(m((M[9]*sd)[q])):+5.1f} | game across {m(D['ac'][q]):5.1f} on {m(D['on'][q]):6.1f} | tyres across {m(ref[q]):5.1f} brake {m(fx.sum(0)[q]):5.1f} front/rear across {m((sg*fy*-1)[:2].sum(0)[q]*np.sign(np.nanmedian((sl*-1*sd)[0][q]))):5.1f} {m(np.abs((sg*fy)[2:].sum(0))[q]):5.1f} locked {np.mean(lock[:,q]):.2f} file {m(D['h_across'][q]):.1f}; miss of tyres {m(ref[q]-D['ac'][q]):+.1f}, file {m(D['h_across'][q]-D['ac'][q]):+.1f}")
