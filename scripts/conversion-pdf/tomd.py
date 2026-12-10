import json,re
paras=json.load(open('/tmp/pdfwork/paras.json'))
OV={52:'(Chapitre) concernant les jugements de l’apostat',73:'(Chapitre) concernant l’exposé des obligations du woudou’'}
out=['---',
'titre: Al Qawlou l-Jaliyy — Résumé rassemblant la Connaissance Indispensable de la Religion',
'auteur: Section des Recherches et des Etudes Islamiques de l’Association des Projets de Bienfaisance Islamiques',
'reference: Première Edition, 2012 / 1433 H, DARUL-MASHARI^, Beyrouth - Liban',
'type: fiqh',
'---','',
'## Introduction (avant le premier chapitre)','']
toc=[]
page=3
for i,p in enumerate(paras):
    m=re.search(r'\(Chapitre\)',p)
    if m:
        before=re.findall(r'\[\[p\. (\d+)\]\]',p[:m.start()])
        pg=int(before[-1]) if before else page
        t=re.sub(r'\[\[p\. \d+\]\] ?','',p[m.start():])
        if i in OV: t=OV[i]
        else:
            e=re.search(r'[.:]',t); print('NOEND',i,t[:120]) if not e else None; t=t[:e.start()].strip() if e else t[:80]
        t=re.sub(r'\s+',' ',t)
        out+=['## '+t,'']; toc.append((pg,t))
    ms=re.findall(r'\[\[p\. (\d+)\]\]',p)
    if ms: page=int(ms[-1])
    assert not p.lstrip().startswith('#')
    out+=[p,'']
open('/home/claude/islamic-ai-assistant/sources/al-qawlou-l-jaliyy.md','w').write('\n'.join(out))
json.dump(toc,open('/tmp/pdfwork/toc.json','w'),ensure_ascii=False)
print(len(toc)); print(open('/home/claude/islamic-ai-assistant/sources/al-qawlou-l-jaliyy.md').read()[:1500])
