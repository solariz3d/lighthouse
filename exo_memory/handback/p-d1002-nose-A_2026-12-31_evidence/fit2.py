from fit import *
print('======== unsure'); q0=base[A[:,0]]+A[:,1]; U=A[(abs(X['nose'][q0])>.14)&(X['v'][q0]>40)]; print('windows nose over 8, over 144 km/h:',len(U))
i=np.unique(base[windows(every=1)[:,0]]+windows(every=1)[:,1]); s=np.where(X['nose']<0,-1,1); su=np.concatenate([d['h_sure'] for d in DS]); want=np.concatenate([d['want'] for d in DS]); nm=np.concatenate([np.full(len(d['t']),k) for k,d in enumerate(DS)]); n=D2(abs(X['nose']))
print('rate-want outward, deg/s, by sure and nose; off | on the brake (n, drives)')
for a,b in((8,16),(16,24),(24,45)):
    for l,h in((0,.1),(.1,.25),(.25,.5),(.5,1)):
        o=[]
        for br in(X['p_brake']<.05,X['p_brake']>.5):
            z=i[(br&(n>=a)&(n<b)&(su>=l)&(su<h)&(X['v']>40))[i]]; o.append('%+4.0f (%d, %d)'%(D2(np.median((X['r'][z]-want[z])*s[z])),len(z),len(set(nm[z]))) if len(z)>15 else '-')
        print('nose %d-%d sure %.2f-%.2f: %s'%(a,b,l,h,' | '.join(o)))
bx=dict(extra=ex(*best)); r2=[]
for s0,mk,mh in itertools.product((.15,.3,.6),(0.,.5,1.),(.4,.7,1.)):
    if mk==1 and mh==1: continue
    r2.append((score(U,tau=one,unsure=(s0,mk,mh),**bx)[0],(s0,mk,mh)))
r2.sort(); print('with the first alone',round(score(U,tau=one,**bx)[0],3)); [print('%.3f'%r[0],r[1]) for r in r2[:6]]
for r in r2[:2]:
    s_,E,i0=score(B,tau=one,unsure=r[1],**bx); print('-- left out',r[1],round(s_,3)); show('both',B,E,i0)
