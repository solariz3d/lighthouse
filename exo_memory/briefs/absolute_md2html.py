import sys, io, re, html
src, dst = sys.argv[1], sys.argv[2]
L = io.open(src, encoding='utf-8').read().split('\n')
MK = re.compile(r'\[((?:HIS|PICK|E\b|LIB|SWARM|DOC|BUILT|MINE|3P|FORK)[^\]]*)\]')
def inl(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<em>\1</em>', t)
    return MK.sub(r'<span class="mk">[\1]</span>', t)
out, i, n, first_h1 = [], 0, len(L), True
item = re.compile(r'^(\s*)([-*]|\d+\.)\s+(.*)$')
def is_block_start(s):
    return (not s.strip()) or s.startswith('#') or s.startswith('|') or s.strip() == '---' or item.match(s)
while i < n:
    s = L[i]
    if not s.strip(): i += 1; continue
    if s.strip() == '---': out.append('<hr>'); i += 1; continue
    m = re.match(r'^(#{1,4})\s+(.*)$', s)
    if m:
        k = len(m.group(1)); cls = ''
        if k == 1 and first_h1: cls = ' class="title"'; first_h1 = False
        elif k == 1: cls = ' class="part"'
        out.append('<h%d%s>%s</h%d>' % (k, cls, inl(m.group(2)), k)); i += 1; continue
    if s.startswith('    ') and (i == 0 or not L[i-1].strip()):
        blk = []
        while i < n and (L[i].startswith('    ') or (not L[i].strip() and i + 1 < n and L[i+1].startswith('    '))):
            blk.append(L[i][4:] if L[i].strip() else ''); i += 1
        out.append('<pre>%s</pre>' % html.escape('\n'.join(blk), quote=False)); continue
    if s.startswith('|'):
        rows = []
        while i < n and L[i].startswith('|'):
            rows.append([c.strip() for c in L[i].strip().strip('|').split('|')]); i += 1
        body = [r for r in rows if not all(re.match(r'^:?-{2,}:?$', c) for c in r)]
        out.append('<table><thead><tr>' + ''.join('<th>%s</th>' % inl(c) for c in body[0]) + '</tr></thead><tbody>')
        for r in body[1:]:
            out.append('<tr>' + ''.join('<td>%s</td>' % inl(c) for c in r) + '</tr>')
        out.append('</tbody></table>'); continue
    if item.match(s):
        stack = []  # (indent, tag)
        while i < n:
            m = item.match(L[i])
            if not m:
                if L[i].strip() and L[i].startswith('  ') and not L[i].lstrip().startswith('|'):
                    out[-1] += ' ' + L[i].strip(); i += 1; continue
                break
            ind = len(m.group(1)); tag = 'ol' if m.group(2)[0].isdigit() else 'ul'
            while stack and ind < stack[-1][0]:
                out.append('</li></%s>' % stack.pop()[1])
            if stack and ind == stack[-1][0]:
                out.append('</li>')
                if stack[-1][1] != tag:
                    out.append('</%s>' % stack.pop()[1]); out.append('<%s>' % tag); stack.append((ind, tag))
            else:
                out.append('<%s>' % tag); stack.append((ind, tag))
            out.append('<li>\x00' + m.group(3)); i += 1
        while stack: out.append('</li></%s>' % stack.pop()[1])
        continue
    para = [s.strip()]; i += 1
    while i < n and not is_block_start(L[i]):
        para.append(L[i].strip()); i += 1
    out.append('<p>%s</p>' % inl(' '.join(para)))
out = [('<li>' + inl(e[5:])) if e.startswith('<li>\x00') else e for e in out]
css = """
@page { size: Letter; margin: 19mm 18mm 20mm 18mm; @bottom-center { content: counter(page); font: 9pt Georgia, serif; color: #777; } }
body { font: 10.6pt/1.46 Georgia, 'Times New Roman', serif; color: #161616; }
h1,h2,h3,h4 { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.2; break-after: avoid; }
h1.title { font-size: 25pt; margin: 62mm 0 6mm; }
h1.part { font-size: 17pt; break-before: page; border-bottom: 1.2pt solid #222; padding-bottom: 2mm; margin-top: 0; }
h2 { font-size: 13pt; margin: 7mm 0 2mm; }
h3 { font-size: 11pt; margin: 5mm 0 1.5mm; }
p { margin: 0 0 2.6mm; orphans: 3; widows: 3; }
ul, ol { margin: 0 0 2.6mm; padding-left: 5.5mm; } li { margin: 0 0 1.1mm; }
table { border-collapse: collapse; width: 100%; margin: 2mm 0 4mm; font-size: 9.1pt; line-height: 1.32; }
th, td { border: 0.5pt solid #999; padding: 1.3mm 1.8mm; vertical-align: top; text-align: left; }
th { background: #eee; font-family: 'Segoe UI', Arial, sans-serif; } tr { break-inside: avoid; }
code { font: 9pt Consolas, monospace; background: #f1f1f1; padding: 0 1px; }
pre { font: 8.4pt/1.35 Consolas, monospace; background: #f4f4f4; padding: 2mm 3mm; margin: 1mm 0 3.5mm; white-space: pre-wrap; break-inside: avoid; }
hr { border: 0; border-top: 0.5pt solid #bbb; margin: 5mm 0; }
.mk { color: #8a8a8a; font-size: 82%; font-family: 'Segoe UI', Arial, sans-serif; }
"""
doc = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The Absolute: the whole story, second draft</title><style>%s</style></head><body>%s</body></html>' % (css, '\n'.join(out))
io.open(dst, 'w', encoding='utf-8').write(doc)
print('html bytes', len(doc), 'blocks', len(out))
