# tab.py <step> <from> <to> <who:name[:k]>.. : passes row by row
import pickle,sys,numpy as np
R=pickle.load(open('Z:/consonance/c-d1012/his/passes.pkl','rb'));st,a,b=map(int,sys.argv[1:4])
for w in sys.argv[4:]:
    q=w.split(':');c=[p for p in R if p['who']==q[0] and p['name']==q[1]];p=c[int(q[2]) if len(q)>2 else 0]
    print('##',w);F=p.get('F');he=q[0]=='he'
    if he:
        cF=p['cF'];ix=[cF.index('ld'+k) for k in('FL','FR','RL','RR')]
    for r in range(a,b+1,st):
        if r>p['row'].max():break
        i=int(np.argmax(p['row']>=r));g=lambda k:p[k][i]
        if he:
            j=int(np.abs(F[:,0]-g('t')).argmin());l=F[j,ix];yr=np.gradient(p['head'],p['t'])[i]
            print('%d t%.2f %3.0f g%d nose%5.1f yr%5.0f way%5.1f d%5.1f h%4.1f ld %s air%d | stick%5.2f gas%.2f br%.2f btn%d'%(r,g('t')-p['t'][0],g('kmh'),g('gear'),g('nose'),yr,g('way'),g('d'),g('h'),' '.join('%5.2f'%x for x in l),F[j,-1],g('stick'),g('gas'),g('brake'),g('btn')))
        else:
            print('%d t%.2f %3.0f g%d nose%5.1f yaw%6.2f way%5.1f d%5.1f h%4.1f ld %s | stick%5.2f/%5.2f foot%5.2f gas%.2f br%.2f ov%.0f/%.1f j%.0f ph%.0f'%(r,g('t')-p['t'][0],g('kmh'),g('gear'),np.degrees(g('nose')),g('yaw'),g('way'),g('d'),g('h'),' '.join('%5.0f'%g('load%d'%k) for k in range(4)),g('stick'),g('p_stick'),g('foot'),g('p_gas'),g('p_brake'),g('override'),g('p_burner'),g('p_jacks'),g('phase')))
