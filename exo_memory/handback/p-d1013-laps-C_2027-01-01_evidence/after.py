import pickle,numpy as np
P=pickle.load(open('p.pkl','rb'))
print('by row: gas first after brake | nose at 7355 | then: gas s 7340-7440, largest nose 7360-7440, 7445: km/h d way | brake on again row, s over .5 to 7600 | wheels light | d -7.5 at row | last')
for n in sorted(P,key=lambda n:P[n][0]):
    w,I,L=P[n];c=lambda q:L[:,I[q]];r=c('row');t=c('t');g=c('p_gas');b=c('p_brake');m=lambda a,z:(r>=a)&(r<z);at=lambda k,x:np.interp(x,r,c(k))
    i0=np.where((r>7290)&(b>.05))[0][0];ig=i0+np.where(g[i0:]>.05)[0][0];i1=np.where((r>7400)&(b>.5))[0]
    ig2=next((i for i in range(i0,len(r)) if g[i]>.05 and g[i:i+25].min()>.05),i0)
    off=np.where((r>7450)&(c('d')<-8.5))[0];q=np.where(m(7360,7440))[0]
    print('%-8s%-10s gas first %d, for good %d (%.2f s after) | nose %.0f | gas %.2f s, nose most %.0f | %3.0f km/h d%5.1f way%4.0f nose %.0f | brake again %s, %.2f s | 7550: %3.0f km/h d %.1f nose %.0f way %.0f | over 8.5 at %s | last %.0f'%(n,w,r[ig],r[ig2],t[ig2]-t[i0],at('nose',7355)*57.3,(g*m(7340,7440)).sum()*.012,c('nose')[q].min()*57.3,at('v',7445)*3.6,at('d',7445),at('way',7445),at('nose',7445)*57.3,int(r[i1[0]]) if len(i1) else '-',((b>.5)&m(7400,7600)).sum()*.012,at('v',7550)*3.6,at('d',7550),at('nose',7550)*57.3,at('way',7550),int(r[off[0]]) if len(off) and r[off[0]]<7800 else '-',r[-1]))
