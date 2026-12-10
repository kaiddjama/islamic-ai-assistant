import json,re
c=json.load(open('/tmp/pdfwork/hyph.json'))
lines=json.load(open('/tmp/pdfwork/lines.json'))
# build a single-line text (no line joins) vocabulary from tokens fully inside lines
toks=[]
for v in lines.values():
    for l in v:
        toks+=re.findall(r"[A-Za-zÀ-ÿœŒ’'^]+(?:-[A-Za-zÀ-ÿœŒ’'^]+)*",l)
vocab=set(t.lower() for t in toks)
res=[]
for n,l,r in c:
    soft=l.endswith('\xad')
    lastpart=re.split(r'[-\xad]',l.rstrip('-\xad'))[-1]
    joined=(lastpart+r).lower()
    hyph=(lastpart+'-'+r).lower()
    if soft: dec='JOIN(soft)'
    elif l.lower().endswith(('c’est-à-','c’est-')) or (l.lower().endswith('-à-') and r.lower().startswith('dire')): dec='KEEP(cad)'
    elif r[:1].isupper(): dec='KEEP(translit/cap)'
    elif joined in vocab and hyph not in vocab: dec='JOIN(vocab)'
    elif hyph in vocab and joined not in vocab: dec='KEEP(vocab)'
    elif hyph in vocab and joined in vocab: dec='AMBIG(both)'
    else: dec='AMBIG(none)'
    res.append((n,l,r,dec,joined))
json.dump(res,open('/tmp/pdfwork/hyphres.json','w'),ensure_ascii=False)
import collections
print(collections.Counter(x[3] for x in res))
for x in res:
    if x[3].startswith(('AMBIG','KEEP(vocab)','KEEP(translit')): print(x)
