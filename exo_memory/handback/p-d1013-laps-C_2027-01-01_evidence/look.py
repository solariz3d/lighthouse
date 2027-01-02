# at the moment the gas comes back after a hard brake pressed with the nose out: how hard is the road ahead (need over press, by the page's own looks)
import pickle,numpy as np
P=pickle.load(open('p.pkl','rb'));E=[]
for n in P:
    w,I,L=P[n];c=lambda q:L[:,I[q]];r=c('row');b=c('p_brake');g=c('p_gas');no=np.abs(c('nose')*57.3);t=c('t')
    nd=np.array([np.abs(c('need_%02d'%k))*15/1350 for k in range(16)]);pr=np.array([np.maximum(c('press_%02d'%k)*10/1350,1) for k in range(16)]);i=1;q=nd/pr
    while i<len(r)-80:
        if b[i]>=.4 and b[i-1]<.4 and c('v')[i]>40 and c('phase')[i]==1:
            s=i
            while b[s]>.05:s-=1
            k=next((j for j in range(i,i+50) if g[j]>.05),None)
            if k and no[s]>20:
                lost=n[:2] in('dd','dg');E.append((int(r[i]//40*40),n,r[i],r[k],(t[k]-t[s]),c('v')[k]*3.6,q[1:7,k].max(),q[1:10,k].max(),nd[1:7,k].max(),(b[s:k].sum()*.012),no[k]));i=k
        i+=1
import collections;B=collections.defaultdict(list)
for e in E:
    z='7300-60 '+('LOST' if e[1][:2] in('dd','dg') else 'quick' if e[1] in('sb_a.2','sb_b.2') else 'clean') if 7290<e[2]<7365 else str(e[0]);B[z].append(e)
print('place, laps | gas s after the press began | km/h | need/press ahead to 0.9 s, to 1.6 s | need g to .9 s | brake given s | nose then')
for z in sorted(B,key=lambda z:B[z][0][2]):
    a=np.array([e[4:] for e in B[z]]);print('%-16s%3d '%(z,len(a)),' | '.join('%.2f to %.2f'%(a[:,j].min(),a[:,j].max()) for j in range(a.shape[1])))
