# hislap.py <twist:car.npz> .. : the learnt turning alone on the kept-out lap: his own path, load, speed and presses, the nose rolled 1 s from each tenth of a second. Past 35 degrees: miss, and how many go round (over 90) or come apart by more than 25
import sys;from whole import *
import axles
D=drives(['../test/his_lap.json']);X=ready(windows(D,every=5));t=D[0]['R'][X['i'],0];ok=(t>18.8)&(t<118);n0=abs(X['nose'][0])/RAD;s=np.sign(X['nose'][0]);np.save('lap_t.npy',t)
for a in sys.argv[1:]:
    k,c=a.split(':',1);axles.KT=float(k);z=np.load(c+'.npz');O=roll3(z['P'],z['T'],X);e=(O[50]-X['nose'][50])/RAD*s
    for lo,hi in((20,35),(35,90)):
        q=ok&(n0>=lo)&(n0<hi);print('%-10s nose %d-%d n %d | after 1 s, + too far out: 1 in 10 %+.1f middle %+.1f 9 in 10 %+.1f | over 25 apart %d'%(c.split('/')[-1],lo,hi,q.sum(),*np.percentile(e[q],(10,50,90)),(abs(e[q])>25).sum()))
