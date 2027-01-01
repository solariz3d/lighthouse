# w2.py: best damping by speed, by how hard the car swings, by nose, by the road's own asking (beat .26 and .28)
import numpy as np
D=('0.02','0.05','0.10','0.15','0.20','0.30');R={}
def rd(f):return np.genfromtxt(f,names=True,delimiter='\t')
for be in('0.26','0.28'):
    G=[]
    for x in'HNKTC':
        A=[rd(f'w/{x}_{d}_{be}.tsv') for d in D];n=min(len(a) for a in A);a=A[0][:n];assert all(abs(b['t'][:n]-a['t']).max()<1e-3 for b in A)
        g=a['load'];k=25;m=lambda y:np.convolve(y,np.ones(2*k+1)/(2*k+1),'same');sd=np.sqrt(np.maximum(m(g*g)-m(g)**2,0));rs=np.sqrt(np.maximum(m(a['road']**2)-m(a['road'])**2,0));
        G.append(np.column_stack([a['v'],sd,abs(np.degrees(a['nose'])),rs,m(g),a['row']]+[(b['spring'][:n]-g)**2 for b in A]))
    G=np.vstack(G);G=G[(G[:,5]<5190)|(G[:,5]>5600)]
    def show(name,c,cuts,sel=None):
        s=np.ones(len(G),bool) if sel is None else sel
        for lo,hi in zip(cuts,cuts[1:]):
            q=s&(G[:,c]>=lo)&(G[:,c]<hi)
            if q.sum()<150:continue
            e=np.sqrt(G[q][:,6:].mean(0));print(be,f'{name} {lo:>4}-{hi:<4} n {q.sum():5d}',' '.join('%5.1f'%v for v in e),'best',D[e.argmin()])
    show('speed',0,[35,50,60,70,80,90,100,130]);show('swing sd',1,[0,5,8,12,18,30,90]);show('nose',2,[0,3,8,15,30,60]);show('road sd',3,[0,3,6,10,16,30,90])
    q=(G[:,1]>12)&(G[:,2]<4);show('straight, swings: speed',0,[35,60,70,80,90,100,130],q);show('straight, swings: road sd',3,[0,5,10,16,30,90],q)
    q=(G[:,1]>10)&(G[:,1]>G[:,3]*1.3);show('swings more than asked: speed',0,[35,60,70,80,90,100,130],q);show('  by nose',2,[0,3,8,15,60],q);show('  by mean load',4,[0,20,35,50,80,200],q)
