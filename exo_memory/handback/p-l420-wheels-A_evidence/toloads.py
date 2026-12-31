# note tables -> text for `practice loads`
import sys,numpy as np
sys.path.insert(0,'C:/consonance-scratch/a-l420-out/w'); from spring import note
W='C:/consonance-scratch/a-l420-out/w/'
def slope(t,x,k=5):
    o=np.zeros_like(x); 
    a=np.arange(-k,k+1)
    c=a/ (a*a).sum()/0.003
    o[k:-k]=np.convolve(x,c[::-1],'valid'); return o
for n in sys.argv[1:]:
    N=note(n); ph=[l.split('\t')[11] for l in open(W+n+'.tsv').read().split('\n')[1:] if len(l.split('\t'))>40][:len(N['t'])]; st=[l.split('\t')[10] for l in open(W+n+'.tsv').read().split('\n')[1:] if len(l.split('\t'))>40]
    ph=np.array(ph); st=np.array(st); t=N['t']; way=np.unwrap(N['psi']); ws=slope(t,way); vs=slope(t,N['v']); ns=slope(t,np.unwrap(N['nose']))
    good=(ph!='air')&(ph!='landing')&(st=='road')&(N['v']>20)&(np.abs(N['nose'])<1.2)&(np.abs(ws)<4)&(np.abs(vs)<120)
    jump=np.r_[True,(np.abs(np.diff(t)-.003)>.002)|(np.abs(np.diff(N['row']))>2)|(np.abs(np.diff(N['d']))>.5)]
    for i in np.where(jump)[0]: good[max(0,i-6):i+6]=False
    out=['t\trow\td\tspeed\tway\tnose\tway_turns\tspeed_grows\trate\tstick\tbrake\tgas\toverride\tlf\trf\tlr\trr\tturbine\tburnernow']; late=25
    for i in range(late,len(t)):
        if not good[i]:
            if out[-1]!='': out.append('')
            continue
        out.append('\t'.join('%.6g'%x for x in (t[i],N['row'][i],N['d'][i],N['v'][i],way[i],N['nose'][i],ws[i],vs[i],ns[i],-N['stick'][i-late],N['brake'][i],N['gas'][i],N['burner'][i],N['load0'][i],N['load1'][i],N['load2'][i],N['load3'][i],N['turbine'][i],N['burner'][i])))
    open(W+n+'.loads','w').write('\n'.join(out)+'\n'); print(n,len(out),'x',N['row'].min(),N['row'].max(),N['x'][100])
