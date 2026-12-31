# say.py <folder>: the three held-out tracks side by side
import json,sys
O=[json.load(open(f'{sys.argv[1]}/{sys.argv[2] if len(sys.argv)>2 else 'out'}_{h}.json')) for h in ('th','sa','ce')]; print('unsent swings',O[0]['events'],'minutes on the ground',O[0]['minutes']); print('\nHow far off the foretelling of the nose is, degrees (all moments / nose over 11 degrees out). Fitted on two tracks, tried on the third: Thunderhead | Sakura | Centrifuge')
for h in ('0.05','0.1','0.2','0.3'):
    print('after',h,'s'); [print('  '+k.ljust(22),' | '.join(f"{o['foretell'][k+'|'+h][0]:.2f} / {o['foretell'][k+'|'+h][1]:.2f}" for o in O)) for k in dict.fromkeys(x.split('|')[0] for x in O[0]['foretell'])]
print('\nAlarms before an unsent swing: caught of all, middle lead s, share caught 0.1 s or more before')
for r in ('6','20'):
    print('crying wolf',r,'times a minute'); [print('  '+k.ljust(46),' | '.join(f"{o['alarm'][k][r][0]}/{o['alarm'][k][r][1]} {o['alarm'][k][r][2] if o['alarm'][k][r][2] is not None else '-'} {o['alarm'][k][r][3]:.2f}" for o in O)) for k in O[0]['alarm']]
