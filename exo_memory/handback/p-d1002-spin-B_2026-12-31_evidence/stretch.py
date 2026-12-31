# stretch.py <learnt.npz> : on the Centrifuge drives, the stretches where the new form is more than 3 degrees worse than b30 after 1 s, joined; what the car was doing there
import sys;from whole import *
z=np.load(sys.argv[1]);P,T=z['P'],z['T'];B=np.r_[P0,E0]
for nm,f in(('np1centri',C1+'judge/e_d902_np1centri.json'),('wildcentri','new/e_d902_wildcentri.json'),('the older driver',C1+'kept/e-l418-out_drive4.json'),('older, Sakura',C1+'kept/e-l418-out_drive3.json')):
    D=drives([f]);Y=ready(lay(windows(D,every=5)));R=Y['nose'];a=abs(roll2(B,Y,plain=True)[50]-R[50])/RAD;O=roll3(P,T,Y);b=abs(O[50]-R[50])/RAD;q=b>a+3;t=D[0]['R'][Y['i'],0];print(nm,'windows',len(q),'worse by 3:',q.sum(),'better by 3:',(a>b+3).sum(),'| mean without them %.2f > %.2f'%(a[~q].mean(),b[~q].mean()))
    i=np.where(q)[0];G=np.split(i,np.where(np.diff(t[i])>.4)[0]+1) if len(i) else []
    for g in sorted(G,key=lambda g:-b[g].sum())[:7]:
        m=g[len(g)//2];s=1 if R[50,m]>0 else -1;print('   t %.1f to %.1f | b30 %.1f new %.1f | km/h %.0f>%.0f  g %s | nose %s | new %s | stick %s | brake %.1f over %.1f gas %.1f'%(t[g[0]],t[g[-1]],a[g].mean(),b[g].mean(),Y['v'][0,m]*3.6,Y['v'][50,m]*3.6,' '.join('%.0f'%x for x in Y['w'][::10,m]),' '.join('%+.0f'%(x/RAD) for x in R[::10,m]),' '.join('%+.0f'%(x/RAD) for x in O[::10,m]),' '.join('%+.2f'%x for x in Y['u'][::10,m]),Y['brake'][:,m].mean(),Y['over'][:,m].mean(),Y['gas'][:,m].mean()))
