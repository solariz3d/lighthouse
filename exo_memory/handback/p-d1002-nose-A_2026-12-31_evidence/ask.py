from sim import *
W=windows(every=1); i=np.unique(base[W[:,0]]+W[:,1]); name=np.concatenate([np.full(len(d['t']),k) for k,d in enumerate(DS)])
rp=np.gradient(np.convolve(X['r'],np.ones(3)/3,'same'),.012); lag=DEAD/.012; l0=int(lag); u=np.concatenate([d['u'] for d in DS])
h={c:np.concatenate([d['h_'+c] for d in DS]) for c in('out','home','keep')}; want=np.concatenate([d['want'] for d in DS]); s=np.where(X['nose']<0,-1,1)
off=(X['p_brake'][i]<.05); n=abs(X['nose'][i])
print('off the brake, nose under 20: rate = g x file power x stick - b x nose - T x its change + c x turn; file itself fitted the same way beside it (g,b). n, g, b[1/s], T[s] | file g, b | rate-want lean out deg/s')
for lo,hi in((40,60),(60,80),(80,90),(90,97),(97,115)):
  for a,b in((10,30),(30,45),(45,70),(70,120)):
    q=i[off&(n<.35)&(X['v'][i]>=lo)&(X['v'][i]<hi)&(X['w'][i]>=a)&(X['w'][i]<b)]
    if len(q)<60: continue
    P=(h['out'][q]-h['home'][q])/2; A=np.c_[P*u[q],-X['nose'][q],-rp[q]]; 
    def rob(A,y):
        w=np.ones(len(y))
        for _ in range(12): c=np.linalg.lstsq(A*w[:,None],y*w,rcond=None)[0]; e=abs(y-A@c); w=1/np.sqrt(np.maximum(e,.05))
        return c
    c=rob(A,X['r'][q]); f=rob(A[:,:2],want[q]); drives=len(set(name[q]))
    print('%3d-%3d km/h w %3d-%3d: n%5d in %2d | g %.2f b %+.2f T %.3f | %.2f %+.2f | %+.0f | power %.0f deg/s'%(lo*3.6,hi*3.6,a,b,len(q),drives,*c,*f,D2(np.median((X['r'][q]-want[q])*s[q])),D2(np.median(P))))
print('in neutral against in gear, burner on, v>75, nose<20: rate-want out, deg/s')
for nm,c in(('neutral',X['gear'][i]==0),('gear',X['gear'][i]>0)):
    for a,b in((10,45),(45,120)):
        q=i[off&(n<.35)&(n>.05)&(X['v'][i]>75)&(X['burner'][i]>.9)&c&(X['w'][i]>=a)&(X['w'][i]<b)]; print(nm,a,b,len(q),'%.0f'%D2(np.median((X['r'][q]-want[q])*s[q])))
