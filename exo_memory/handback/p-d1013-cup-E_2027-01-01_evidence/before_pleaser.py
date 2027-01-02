# before_pleaser.py: he beside our two drivers, rows 5,820 to 6,560: speed, pedals, nose, gear, place; seconds by part
import pickle,numpy as np
R=pickle.load(open('Z:/consonance/c-d1012/his/passes.pkl','rb'))
he=[p for p in R if p['who']=='he' and p['row'].max()>6090]
for p in he: print('he',p['name'],int(p['row'].min()),int(p['row'].max()),end=' ; ')
print();P={}
with open('four/forces.tsv') as h:
    c=h.readline().rstrip().split('\t');K=[c.index(k) for k in('row','t','kmh','gas','brake','nose','gear')]
    for x in h:
        x=x.split('\t')
        if x[2]: P.setdefault(x[0],[]).append([float(x[k]) for k in K])
A,B=(np.array(P[n]) for n in('Ckeep.1','Pkeep.1'))
g=lambda p,k,q:float(np.interp(q,p['row'],np.asarray(p[k],float)))
print('row | '+' | '.join('he '+p['name'] for p in he[:2])+' | C | P')
for q in range(5840,6100,13):
    o=['%3.0f g%.1f b%.1f n%4.0f G%.0f'%tuple(g(p,k,q) for k in('kmh','gas','brake','nose','gear')) for p in he[:2]]
    for M in(A,B):
        i=int(np.argmax(M[:,0]>=q));o.append('%3.0f g%.1f b%.1f n%4.0f G%d'%(M[i,2],M[i,3],M[i,4],M[i,5],M[i,6]))
    print(q,'| '+' | '.join(o))
for q in range(6100,6560,40):
    o=[('%3.0f n%4.0f'%(g(p,'kmh',q),g(p,'nose',q)) if q<p['row'].max() else '  -  ') for p in he[:2]]
    for M in(A,B): i=int(np.argmax(M[:,0]>=q));o.append('%3.0f n%4.0f'%(M[i,2],M[i,5]))
    print(q,'| '+' | '.join(o))
