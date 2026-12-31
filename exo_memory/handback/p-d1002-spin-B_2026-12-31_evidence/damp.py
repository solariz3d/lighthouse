# damp.py <learnt.npz> : more damping by the nose's rate, step by step: the miss on the learnt drives (rolled, and row by row), and the spins by their own presses. The judged drives are not shown here
import sys;from whole import *
z=np.load(sys.argv[1]);P,T=z['P'],z['T'];F=sorted(glob.glob(C1+'kept/*.json'));D=drives(F);Y=ready(lay(windows(D,every=22)));Z=points(D);c=np.arange(0,len(Z['a']),3);S=spins(C1+'kept/e_d902_np1.json',E+'e_d902_np1.tsv',starts=(3000,3060,3085),b=3138);n0=abs(Y['nose']).max(0)/RAD
for name,g in(('damp 0',{}),('damp -1',{2:-1}),('damp -2',{2:-2}),('damp -3',{2:-3}),('damp -4',{2:-4}),('damp, way -2',{2:-2,3:-2}),('damp, way -3',{2:-3,3:-3}),('push 5 damp -2',{1:5,2:-2}),('push 10 damp -3',{1:10,2:-3})):
    U=T.copy()
    for a,v in g.items(): U[a]+=v
    m=miss3(P,U,Y);e=abs(press(P,U,Z,c,False)-Z['a'][c]);w=n0>25;print('%-16s 0.24 s %.3f, 0.5 s %.3f, 1 s %.3f | nose past 25: %.2f %.2f %.2f | rows %.3f | np1 at 3138 %s (game %.0f)'%(name,*(x.mean() for x in m),*(x[w].mean() for x in m),e.mean(),' '.join('%.0f'%(roll3(P,U,x)[-1][0]/RAD) for x in S),S[0]['nose'][-1][0]/RAD),flush=True)
