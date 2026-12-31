# the wider order for gate.cjs, out of the first one (p-l420-place-A_evidence/order.cjs): tonight's drives, and the rows where the game threw each car. Paths are the laptop's
import json
S='C:/consonance-scratch/'; o=json.load(open(S+'a-l420-out/order.json')); by={d['name']:d for d in o['drives']}; E=S+'e-l420-out/'
o['dll']=o['dll'].replace('/target/','/target2/'); o['exe']=o['exe'].replace('/target/','/target2/')      # cargo build --release with CARGO_TARGET_DIR a-l420-out/target2
by['fallen_thunderhead']['fell']=[2090,4287]; by['fallen_sakura']['fell']=[3440]
def new(n,k): d={**by['rd1_thunderhead'],'name':n,'line':'lost','fell':[7347],'car':E+k}; d.pop('most'); return d
o['drives']+=[new('thunderhead_084','drive84/car/cars/e_d420_throw084/data'),new('thunderhead_082','drive82/car/cars/e_d420_throw082/data')]
f={d['name']:d for d in o['follow']}; o['follow']+=[{**f['drive2'],'name':n,'drive':S+'a-l420-out/%s.tsv'%n} for n in ('drive2b','drive2c')]      # made by follow.cjs
json.dump(o,open(S+'a-l420-out/order2.json','w'),indent=1)
