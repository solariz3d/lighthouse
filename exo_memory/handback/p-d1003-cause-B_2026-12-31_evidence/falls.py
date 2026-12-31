# falls.py <twist:car.npz> .. : at each fall and at the places the game got through: left over by rows (evened), and the nose rolled by the drive's own presses and path
import sys;from whole import *
import axles
CARS=[(float(a.split(':')[0]),a.split(':')[1]) for a in sys.argv[1:]]
PL=[('hardcen',9835,9876,(9840,9850,9858)),('widecen',9835,9895,(9840,9850,9858)),('wupcen',9835,9895,(9840,9850,9858)),('hard2eag',1790,1862,(1795,1815,1835)),('hardsak',640,722,(640,680,700)),('hard',3060,3125,(3040,3070,3095)),('wild',3060,3125,(3040,3070,3095))]
for n,a,b,st in PL:
    f='../new/e_d902_%s.json'%n;d=drives([f])[0];R=d['R'];rw=np.load('../learn/road/e_d902_%s.npy'%n)[:,4]%dict(cen=36300,sak=1e9,eag=8627,th=9393)[next((t for t in('cen','sak','eag') if t in n),'th')];i=np.where((rw[:len(R)]>=a)&(rw[:len(R)]<b)&(R[:,15]==1)&(R[:,0]>3))[0];i0,i1=i[0],i[-1];Z=points([d]);s=np.sign(np.nanmean(R[i,2]))
    al=np.arange(12,len(R)-12);j=lambda q:R[al+q];ok=np.all([np.isfinite(j(q)[:,1])&(j(q)[:,15]==1) for q in range(-3,8)],0)&(R[al,1]>36)&np.isfinite(R[al,9]);al=al[ok];m=np.where((al>=i0)&(al<=i1))[0]
    print('==',n,'rows',' '.join('%.0f'%rw[x] for x in al[m][::4]));print('   nose',' '.join('%+.0f'%(R[x,2]/RAD) for x in al[m][::4]))
    for K,c in CARS:
        axles.KT=K;z=np.load(c+'.npz');P,T=z['P'],z['T'];e=(Z['a'][m]-press(P,T,Z,m,False))*s;e=np.convolve(e,np.ones(5)/5,'same');o=[]
        for q in st:
            k=np.where((rw[:len(R)]>=q)&(R[:,0]>3))[0][0];X=windows([d],every=1,n=max(8,i1-k-2));w=np.where(X['i']==k)[0]
            if not len(w): o.append('%d -'%q);continue
            x=ready(part(X,w[:1]));g=roll3(P,T,x)[:,0]/RAD*s;t=x['nose'][:,0]/RAD*s;o.append('%d: %.0f (game %.0f)'%(q,g[-1],t[-1]))
        print('   %-12s left over'%c.split('/')[-1],' '.join('%+.1f'%q for q in e[::4]),'| nose at the end from',', '.join(o))
