# say.py <car> .. : what land.sh found, the game's own word beside it
import sys,re,glob
G={'lrule1':'LOST','kmore1':'held','kmore1g':'held','mmore2':'held','ufar':'held','ufarb':'held','ufarsak':'held','ufarsakb':'held'}
for k in ('touch','jump'):
    print(k); cs=sys.argv[1:]; print('  %-10s %-5s'%('','game')+' '.join('%16s'%c for c in cs))
    for d in G:
        o=[]
        for c in cs:
            try: o.append(' '.join(re.findall(r'lost (\d+)',open('exam/%s.%s.%s'%(c,k,d)).read())) or 'ERROR')
            except OSError: o.append('')
        if any(o): print('  %-10s %-5s'%(d,G[d])+' '.join('%16s'%x for x in o))
