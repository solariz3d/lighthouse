import sys
for n in sys.argv[1:]:
    f=open(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv');h=f.readline().rstrip('\n').split('\t');I={}
    for i,k in enumerate(h): I.setdefault(k,i)
    last=-99;print('##',n,'row km/h gas gear nose h loads spring0-3 push_along weight slip0-3 turbine rpm phase')
    for l in f:
        v=l.split('\t');g=lambda k:float(v[I[k]] or 0)
        r=g('row')
        if 4140<=r<=4230 and g('t')<120 and r-last>=4:
            last=r;print('%.0f %.0f %.1f g%d %.0f h%.2f | %s | %s | %.2f %.2f | %s | %.2f %.2f ph%d cut?burner %.2f'%(r,g('v')*3.6,g('p_gas'),g('gear'),g('nose')*57.3,g('h'),' '.join('%.0f'%g('load%d'%k) for k in range(4)),' '.join('%.3f'%g('spring%d'%k) for k in range(4)),g('push_along'),g('weight'),' '.join('%.2f'%g('slip%d'%k) for k in range(4)),g('turbine'),g('rpm'),g('phase'),g('burner')))
