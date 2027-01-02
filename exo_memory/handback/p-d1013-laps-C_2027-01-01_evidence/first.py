import pickle,numpy as np
D=pickle.load(open('laps.pkl','rb'));P={}
for n,o in D.items():
    h=o['h'];M=o['M'];I={}
    for i,k in enumerate(h):I.setdefault(k,i)
    for k in(1,2):
        if k+1>=len(o['cut']):continue
        a,b=o['cut'][k:k+2];L=M[a:b]
        if L[-1,I['row']]<7600:continue
        P[f'{n}.{k+1}']=(o['who'],I,L)
pickle.dump(P,open('p.pkl','wb'))
if __name__=='__main__':
    for n,(w,I,L) in P.items():
        r=L[:,I['row']];ph=L[:,I['phase']];i=np.where(np.diff(ph))[0]
        print(n,w,[(int(r[j+1]),int(ph[j+1])) for j in i if r[j+1]>5000 and r[j+1]<7900])
    K='v d nose yaw way gear slip0 slip1 slip2 slip3 heat_core heat_frame turbine rpm stick own_foot push_along push_side weight grip grip_road load0 load1 load2 load3 h pitch roll burner'.split()
    for row in(5900,6600,6900,7100,7230,7300,7355):
        print('\nrow',row);print('%-8s'%''+' '.join('%7s'%k[:7] for k in K))
        for n,(w,I,L) in sorted(P.items(),key=lambda x:x[1][0]):
            r=L[:,I['row']];i=np.argmax(r>=row);print('%-8s'%n+' '.join('%7.2f'%(L[i,I[k]]*(3.6 if k=='v' else 1)) for k in K),w)
