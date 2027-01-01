# his3.py: how fast his bounce dies beside ours: height of the spring taken off its own mean over a swing, at each turn
import numpy as np,runpy,io,contextlib
with contextlib.redirect_stdout(io.StringIO()):g=runpy.run_path('his2.py')
def turns(row,x):
    i=[k for k in range(1,len(x)-1) if (x[k]-x[k-1])*(x[k+1]-x[k])<0]
    return ' '.join(f'{row[k]:.0f}:{x[k]:+.0f}' for k in i)
rows=np.arange(5060,5186,2.5)
for k,a in g['O'].items():
    x=1000*np.interp(rows,a[:,0],a[:,4:8].mean(1));print(k,'%3.0f km/h'%(a[-5,8]*3.6),turns(rows,x))
n=g['n'];P=g['P'];import glob
for f,lip in(('043030',73.26),('043910',72.65),('044329',174.23)):
    F=np.array([[n(x) for x in l.rstrip('\n').split('\t')[1:31]] for l in open(glob.glob('../land/lap26/*%s_*.tsv'%f)[0]) if l[0]=='F'and len(l.split('\t'))>=30]);q=F[(F[:,0]>lip-1.6)&(F[:,0]<lip-.05)];row=np.array([P[np.argmin(((P[:,1:4]-p)**2).sum(1)),0] for p in q[:,7:10]]);u,ix=np.unique(row,return_index=True);print(f,'his',turns(rows,1000*np.interp(rows,u,q[ix][:,16:20].mean(1))),'| stick deg, rows 5090-5180: %.1f to %.1f'%(q[(row>5090)&(row<5180),4].min(),q[(row>5090)&(row<5180),4].max()))
