import os, sys, re
root, out, cap = sys.argv[1], sys.argv[2], int(sys.argv[3])
dirs_in = ['journal','third_place','librarian','research','cards','record','map','briefs','pinned','spread']
rows = []; n = 0
def add(p, rel):
    global n
    try: txt = open(p, encoding='utf-8', errors='replace').read()
    except Exception: return
    heads = [re.sub(r'\s+', ' ', l.strip())[:100] for l in txt.splitlines() if re.match(r'^#{1,3} ', l)]
    m = re.search(r'^description:\s*(.+)$', txt[:1500], re.M)
    if m: heads = [m.group(1).strip().strip('"')[:220]] + heads
    if not heads:
        heads = [next((l.strip() for l in txt.splitlines() if l.strip()), '')[:100]]
    n += 1
    rows.append(rel + '  (' + str(len(txt)) + ' B)')
    rows.extend('    ' + h for h in heads[:cap])
exo = os.path.join(root, 'exo_memory')
for f in sorted(os.listdir(exo)):
    if f.endswith('.md'): add(os.path.join(exo, f), 'exo_memory/' + f)
for dname in dirs_in:
    for d, dirs, files in os.walk(os.path.join(exo, dname)):
        dirs[:] = [x for x in dirs if not x.endswith('_evidence') and x not in ('node_modules',)]
        for f in sorted(files):
            if f.endswith('.md'):
                p = os.path.join(d, f); add(p, 'exo_memory/' + os.path.relpath(p, exo).replace('\\', '/'))
for d, dirs, files in os.walk(os.path.join(root, 'essay')):
    for f in sorted(files):
        if f.endswith('.md'):
            p = os.path.join(d, f); add(p, os.path.relpath(p, root).replace('\\', '/'))
open(out, 'w', encoding='utf-8').write('\n'.join(rows) + '\n')
print('files', n, 'lines', len(rows))
