# w.py: how well the springs' bounce is the game's, by damping and beat: whole drives, and rows 5085-5190 alone
import numpy as np,sys,glob,re
def rd(f):
    a=np.genfromtxt(f,names=True,delimiter='\t');return a
for band in((0,20000),(5085,5190)):
    print('rows',band,'| by damp, beat: rms of the error m/s2 over drives; swing share (sd practice / sd game), corr')
    for dm in('0.02','0.05','0.10','0.15','0.20','0.30'):
        for be in('0.26','0.28','0.30'):
            o=[]
            for x in'HNKTC':
                a=rd(f'w/{x}_{dm}_{be}.tsv');q=(a['row']>=band[0])&(a['row']<band[1])&(a['v']>60);g,p=a['load'][q],a['spring'][q];o.append((np.sqrt(np.mean((g-p)**2)),p.std()/g.std(),np.corrcoef(g,p)[0,1]))
            o=np.array(o);print(dm,be,' '.join('%.1f'%v for v in o[:,0]),'| mean %.2f share %.2f corr %.3f'%tuple(o.mean(0)))
