# by the game's own numbers alone: push to the side for each N on the wheels (share), by nose, in today's and last night's drives; no practice in it
import glob,statistics as S,math
W=872
def rd(p):
    L=open(p).read().split('\n');h=L[0].split('\t');I={}
    for i,c in enumerate(h): I.setdefault(c,i)
    J={c:i for i,c in enumerate(h)};Q=[]
    for l in L[300:]:
        x=l.split('\t')
        if len(x)<60: continue
        N=sum(float(x[I[f'load{i}']] or 0) for i in range(4))/W/9.81
        if 3<N<8 and 50<float(x[I['v']])<95 and .2<float(x[I['foot']])<1.1: Q.append((abs(float(x[I['nose']]))*57.3,abs(float(x[J['push_side']]))*3/4049*12,abs(float(x[J['push_along']]))*3/4049*5,N,float(x[J['weight']])*3/4049*10))
    return Q
def line(t,ps):
    Q=[q for p in ps for q in rd(p)]
    print(t.ljust(12),len(ps),'drives |',' '.join('%d-%d: %.3f (%d)'%(a,b,S.median([q[1]/q[3] for q in Q if a<=q[0]<b]),sum(a<=q[0]<b for q in Q)) for a,b in((12,16),(16,20),(20,25),(25,30),(30,36),(36,45))),'| told weight / load %.4f'%S.median([q[4]/q[3] for q in Q]))
R='Z:/consonance/e-d1006/read/e_d906_';N='C:/consonance-scratch/e-l421-out/read/e_d421_'
line('last night',[N+x+'.tsv' for x in('big2r','big2s','good2','oca13','up','him4','box')])
line('morning',[R+x+'.tsv' for x in('as42a','as43a','gr43a','lg43a')])
line('today',[R+x+'.tsv' for x in('dr_ca','dr_cd','sb_a','de_a','dr_pc')])
