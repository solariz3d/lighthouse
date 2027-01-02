# fork.py <from> <to> <step> <drive.lap>..: what the net felt and wished at rows, lap by lap, off the decisions on disk. push along and side in g, nose degrees, load in weights
import sys
a,b,s=map(float,sys.argv[1:4]) if __name__=="__main__" else (0,0,0)
def laps(n):
    L=[l.split('\t') for l in open(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv').read().strip().split('\n')];I={}
    for i,k in enumerate(L[0]): I[k]=i            # the later of two like names is the page's own
    F={}
    for i,k in enumerate(L[0]): F.setdefault(k,i)
    out=[[]]
    for x in L[1:]:
        r=float(x[F['row']] or 0)
        if out[-1] and r<1000 and float(out[-1][-1][F['row']] or 0)>8000: out.append([])
        out[-1].append(x)
    return [l for l in out if len(l)>1500],F,I
if __name__=='__main__':
    for z in sys.argv[4:]:
        n,k=z.split('.');L,F,I=laps(n)
        # the first is the run in from the pits, so lap .2 is the first timed one
        P=[x for x in L if any(7300<=float(y[F['row']] or 0)<7310 for y in x)]
        k=int(k)
        Q=None;c=0
        R=open(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv')
        R.close()
        Q=P[min(len(P)-1,k-2)]
        print('==',z,len(P));q=a
        for x in Q:
            g=lambda c:float(x[F[c]] or 0) if x[F[c]]!='na' else 0
            p=lambda c:float(x[I[c]] or 0) if x[I[c]]!='na' else 0
            r=g('row')
            if r>=q and r<b:
                print(f"{r:5.0f} d {g('d'):5.2f} {g('v')*3.6:4.0f} nose {g('nose')*57.3:5.1f} yaw {g('yaw'):5.2f} along {p('push_along'):6.2f} side {p('push_side'):6.2f} weight {p('weight'):5.2f} turn {p('turn_yaw'):5.2f} left {p('left'):5.2f} right {p('right'):5.2f} load {sum(g('load%d'%i) for i in range(4))/8338:4.1f} g{g('gear'):.0f} wish {g('foot'):5.2f} did {g('p_gas')-g('p_brake'):5.2f} st {g('p_stick'):5.2f} ov {g('p_burner'):.0f} turb {g('turbine'):.2f} rpm {g('rpm'):.0f}");q=r+s
