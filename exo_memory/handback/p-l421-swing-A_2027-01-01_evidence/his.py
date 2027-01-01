# his.py: his jumps at this lip, from his recordings: the last 0.45 s before it: turning (from where the car looks), his stick, the springs' height, the jacks' button
import numpy as np,glob,bisect
h=open('C:/consonance-scratch/e-l421-out/read/hcalm5-grid.tsv');H=h.readline().rstrip('\n').split('\t');ix=[H.index(c) for c in('row','x','y','z')];R=[]
for l in h:
    w=l.split('\t')
    try:r=[float(w[i]) for i in ix]
    except (ValueError,IndexError):continue
    if 5050<r[0]<5200:R.append(r)
R=np.array(R);T=[]
for f in sorted(glob.glob('../land/lap26/*.tsv')):
    S,F,B,J=[],[],[],[]
    for l in open(f):
        w=l.rstrip('\n').split('\t')
        if w[0]=='S' and len(w)>22:S.append([float(x) if x!='na' else np.nan for x in w[1:23]])
        elif w[0]=='F' and len(w)>29:F.append([float(x) if x!='na' else np.nan for x in w[1:31]])
        elif w[0]=='J':J.append(w[1:])
        elif w[0]=='B':B.append(w[1:])
    if not S or not J:continue
    S=np.array(S);F=np.array(F)
    for j in J:
        t=float(j[0]);i=np.searchsorted(S[:,0],t)
        if i<30 or i>=len(S):continue
        p=S[i,9:12];k=np.argmin(((R[:,1:]-p)**2).sum(1));
        if ((R[k,1:]-p)**2).sum()>225 or R[k,0]<5170:continue
        q=S[max(0,i-60):i+6];head=np.unwrap(np.arctan2(q[:,17],q[:,19]));way=np.unwrap(np.arctan2(q[:,14],q[:,16]));yaw=np.degrees(np.gradient(head,q[:,0]));yaw=np.convolve(yaw,np.ones(3)/3,'same')
        tt=q[:,0]-t;a=(tt>-.5)&(tt<.0);nose=np.degrees((head-way+np.pi)%(2*np.pi)-np.pi)
        fr=F[(F[:,0]>t-.5)&(F[:,0]<=t)]
        print(f[-32:-22],'lip t %.2f %s km/h'%(t,j[1]),'kick from %s to %s s'%(j[10],j[11]) if len(j)>11 else '','| yaw last .5 s %.0f to %.0f deg/s, at the lip %.1f'%(yaw[a].min(),yaw[a].max(),yaw[a][-1]),'| nose %.1f to %.1f'%(nose[a].min(),nose[a].max()),'| stick %.0f to %.0f deg'%(q[a,6].min(),q[a,6].max()),'| gas %.1f'%q[a,4].mean())
        if len(fr):
            tr=fr[:,16:20].mean(1);print('     ms:height mm (mean spring travel) ',' '.join('%.0f:%.0f'%((fr[k,0]-t)*1000,tr[k]*1000) for k in range(0,len(fr),max(1,len(fr)//16))))
        print('     ms yaw nose stick',' '.join('%.0f:%.0f/%.1f/%.0f'%(tt[k]*1000,yaw[k],nose[k],q[k,6]) for k in np.flatnonzero(a)[::2]));print('     buttons',[b for b in B if t-1.2<float(b[0])<t+.1])
