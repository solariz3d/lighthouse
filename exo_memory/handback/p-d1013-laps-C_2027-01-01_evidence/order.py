# who goes first at the letting go: the push along the nose or the foot. Lowest point of each after the press, and when each has come a third of the way from there to where it is at its next top
import pickle,numpy as np
P=pickle.load(open('p.pkl','rb'))
print('s from the first brake: push lowest, foot hardest | push up by 100 from its lowest, foot eased by 0.1 | lead of the push s')
for n in sorted(P,key=lambda n:P[n][0]):
    w,I,L=P[n];c=lambda q:L[:,I[q]];r=c('row');i=np.where((r>7290)&(c('p_brake')>.05))[0][0];a=c('push_along')[i:i+30];f=c('foot')[i:i+30]
    u=int(a[:22].argmin());v=int(f[:22].argmin());x=next(k for k in range(u,30) if a[k]>a[u]+100);y=next(k for k in range(v,30) if f[k]>f[v]+.1)
    print('%-8s%-10s %.2f %5.0f  %.2f %.2f | %.2f  %.2f | %+.3f'%(n,w,u*.012,a[u],v*.012,f[v],x*.012,y*.012,(y-x)*.012))
