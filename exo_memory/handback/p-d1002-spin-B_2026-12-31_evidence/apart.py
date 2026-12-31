# apart.py <learnt.npz> : the push on the yaw taken apart, on the game's own rows of one braking place, and on the practice car's states at the same place
import sys;from whole import *
z=np.load(sys.argv[1]);P,T=z['P'],z['T']
def show(tag,A):      # columns: label, nose, yaw, way, v, load, stick, gas, brake, burner, mu, acc of the game or nan
    lab,n,y,tu,v,w,u,g,b,o,mu,a=[np.array(x,float) for x in zip(*A)];X=ready(dict(v=v[None],w=w[None],brake=b[None],over=o[None],gas=g[None]));q=np.clip(abs(n)/(5*RAD),0,10.9999);i=q.astype(int);q=q-i;I=X['I'][:,0]+i*(NL*NS);W=X['W'][:,0];t=((T[:,I]*W).sum(1)*(1-q)+(T[:,I+NL*NS]*W).sum(1)*q)*mu**P[NAMES.index('mu')];s=np.where(n<0,-1,1);B=acc(P,n,y,v,w,u,g,b,o,mu,tu)
    print(tag);print('  row  km/h nose yaw  way  g stick | game acc | sum = axles, still, stick, rate, way')
    for k in range(len(n)): c=(B[k],s[k]*ramp(n[k])*t[0,k],t[1,k]*u[k],t[2,k]*(y[k]-tu[k]),t[3,k]*tu[k]);print('  %5d %3.0f %+5.1f %+.2f %+.2f %4.1f %+.2f | %6.1f | %+6.1f = %s'%(lab[k],v[k]*3.6,n[k]/RAD,y[k],tu[k],w[k],u[k],a[k],sum(c),' '.join('%+5.1f'%x for x in c)))
d=drives([C1+'kept/e-l418-out_drive4.json'])[0];R=d['R'];vv=R[:,1]*3.6;c=[i for i in range(60,len(R)-60) if vv[i]>474 and vv[i]<490 and R[i,11]>.9 and abs(R[i,2]/RAD-14.2)<1.5 and vv[i+30]<430][:1];i0=c[0]-6;A=[]
for i in range(i0,i0+72,4): r=R[i];A.append((14690+(i-i0)*2.4,r[2],r[3]+r[4],r[4],r[1],(r[6]+.17*r[1]+.0009*r[1]**2)/9.81,r[9],r[10],r[11],r[12],d['grip']/.82,((R[i+2,3]+R[i+2,4])-(R[i-2,3]+R[i-2,4]))/.08))
show('GAME, Centrifuge after row 14690',A)
A=[];L=[l.split()[1:] for l in open('log/r5.cen.tr') if l.startswith('TR')];nx=14728
for k,l in enumerate(L):
    x=[float(q) for q in l]
    if nx<=x[1]<14800: A.append((x[1],x[3]*RAD,x[4],x[5],x[6]/3.6,x[7],x[8],max(x[9],0),max(-x[9],0),x[10],1/.82,(float(L[k+3][4])-float(L[k-3][4]))/.072));nx=x[1]+6
show('PRACTICE',A)
