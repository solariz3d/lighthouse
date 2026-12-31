# write.py <learnt .npz> <name> : the two car texts of the new form, from b30's (its push across and along stay) -> files/<name>_0.82.txt, files/<name>_1.txt
import sys,os,numpy as np
z=np.load(sys.argv[1]);P,T=z['P'],z['T'];os.makedirs('files',exist_ok=True);src=sys.argv[3] if len(sys.argv)>3 else 'b30'
f=lambda a:','.join('%.5g'%x for x in a)
for mu in('0.82','1'):
    L=open('Z:/consonance/b-d1002/carfile/files/%s_%s.txt'%(src,mu)).read().rstrip('\n').split('\n');assert L[0]=='car 1';L[0]='car 2';i=[k for k,l in enumerate(L) if l.startswith('dead=')];assert len(i)==1;L[i[0]]='dead=0'
    L+=['axles,'+f(list(P)+[.82])]+['%s,%s'%(k,f(t)) for k,t in zip(('still','keen','damp','way'),T)];open('files/%s_%s.txt'%(sys.argv[2],mu),'w',newline='\n').write('\n'.join(L)+'\n')
print(sys.argv[2],L[i[0]],len(P))
