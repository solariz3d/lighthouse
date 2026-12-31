# region.py <learnt.npz> <part 0|1> : damping -3 (-2 the way too in "both") in one region only: rolled and row miss on the learnt drives, the spin; writes each car for the coach
import sys,subprocess;from whole import *
z=np.load(sys.argv[1]);P,T=z['P'],z['T'];F=sorted(glob.glob(C1+'kept/*.json'));D=drives(F);Y=ready(lay(windows(D,every=24)));Z=points(D);c=np.arange(0,len(Z['a']),3);S=spins(C1+'kept/e_d902_np1.json',E+'e_d902_np1.tsv',starts=(3000,3085),b=3138);A=slice(None)
R=[('n0_1',(A,slice(0,2))),('n0_2',(A,slice(0,3))),('n0_3',(A,slice(0,4))),('n2_4',(A,slice(2,5))),('n4_7',(A,slice(4,8))),('w_lo',(A,A,slice(0,4))),('w_hi',(A,A,slice(4,11))),('brk',(0,)),('off',(1,)),('gas',(slice(2,4),)),('v_lo',(A,A,A,slice(0,5))),('v_hi',(A,A,A,slice(5,11)))]
for nm,ix in [('none',None)]*(sys.argv[2]=='0')+R[int(sys.argv[2])::2]:
    U=T.reshape(4,4,NN,NL,NS).copy()
    if ix is not None: U[2][ix]-=3
    U=U.reshape(4,-1);m=miss3(P,U,Y);e=abs(press(P,U,Z,c,False)-Z['a'][c]);np.savez('tmp_%s'%sys.argv[2],P=P,T=U);subprocess.run([sys.executable,'write.py','tmp_%s.npz'%sys.argv[2],'g_'+nm],stdout=subprocess.DEVNULL,check=True);print('%-5s 0.24 s %.3f 0.5 s %.3f 1 s %.3f | rows %.3f | np1 %s'%(nm,*(x.mean() for x in m),e.mean(),' '.join('%.0f'%(roll3(P,U,x)[-1][0]/RAD) for x in S)),flush=True)
