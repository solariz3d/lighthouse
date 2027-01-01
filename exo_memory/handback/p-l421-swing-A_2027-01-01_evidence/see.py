# see.py <name> [from to every]: one drive over the lip, every step: time to the lip, place, turning and its rate, body, hands, loads, slips, springs
import sys,numpy as np
D={'H':'C:/consonance-scratch/e-l421-out/read/hcalm5-grid.tsv','N':'C:/consonance-scratch/e-l421-out/read/e_d421_none3.tsv','K':'Z:/consonance/e-d1003/drives/e_d903_kmore1.tsv','T':'C:/consonance-scratch/e-l420-out/e_d420_t3grid.tsv','C':'C:/consonance-scratch/e-l421-out/read/copy4p.tsv'}
def load(k):
    L=[l.rstrip('\n').split('\t') for l in open(D[k])];h=L[0];o={}
    i=h.index('row');R=[l for l in L[1:] if len(l)==len(h) and 4900<float(l[i] or 0)<5480]
    for c in dict.fromkeys(h):
        if c in('x','y','z') or '_0' in c or '_1' in c:continue
        try:o[c]=np.array([float(l[h.index(c)]) for l in R])
        except ValueError:pass
    return o
if __name__=='__main__':
    o=load(sys.argv[1]);a,b,e=(float(x) for x in(sys.argv[2:5]+['5130','5195','1'][len(sys.argv)-2:]));e=int(e);q=np.flatnonzero((o['row']>a)&(o['row']<b))[::e]
    print(sys.argv[1],'dt',np.median(np.diff(o['t'])),[k for k in o]);lip=o['t'][np.flatnonzero((o['row']>5185)&(sum(o['load%d'%i] for i in range(4))<100))[0]]
    print('ms\trow\tkmh\td\tnose\tturn\troll\tpitch\tstick\tpst\tjack\tpj\tdown stay up\tload kN\tslip x100\tspring mm\trod\tside g\talong')
    for i in q:
        f=lambda c,m=1,p=1:f"{o[c][i]*m:.{p}f}";g=lambda c,m,p=0:' '.join(f(c+str(j),m,p) for j in range(4))
        print('\t'.join([f"{(o['t'][i]-lip)*1000:.0f}",f('row'),f('v',3.6,0),f('d'),f('nose',57.3),f('yaw',57.3),f('roll',57.3),f('pitch',57.3),f('stick',100,0),f('p_stick',100,0),f('jacks',1,0),f('p_jacks',1,0),f('down',1,2)+' '+f('stay',1,2)+' '+f('up',1,2),g('load',1e-3,1),g('slip',100,1),g('spring',1000),f('rod_front',1,3)+' '+f('rod_rear',1,3),f('push_side',1,2),f('along',1,2)]))
