# run4.py <all | noT> <out> [ridge] [rounds] : the final learning. base and tables; noT leaves every network drive on Thunderhead out
import sys,time;from whole import *
t=time.time();who,out=sys.argv[1:3];rg=float(sys.argv[3]) if len(sys.argv)>3 else .003;R=int(sys.argv[4]) if len(sys.argv)>4 else 240
F=[f for f in sorted(glob.glob(C1+'kept/*.json')) if who=='all' or 'np1' not in f];X=ready(lay(windows(drives(F),every=14)));P=fit({k:a for k,a in X.items() if k not in('F','I','W')},it=12,many=1200,say=False,P=P0)
Z=points(drives(F));n0=abs(Z['n'])/RAD;q=np.where(n0<6,.3,1.)*np.where(Z['brake'][0]>.5,3,1.)*np.where(n0>20,2,1.);lo=Z['mu']<1.1;q=q*np.where(lo,.5/lo.mean(),.5/(~lo).mean());Z['p']=q/q.sum()
T=learn(P,X,Z,float(os.environ.get('ROW','0')),rounds=R,seed=int(os.environ.get('SEED','2')),ridge=rg);np.savez(out,P=P,T=T);print('learnt %.0f s'%(time.time()-t));tell(P,T) if os.environ.get('TELL','1')=='1' else None;print(who,len(F),'drives, %.0f s'%(time.time()-t))
