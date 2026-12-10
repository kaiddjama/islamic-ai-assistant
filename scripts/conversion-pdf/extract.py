import pdfplumber, json, re, subprocess, sys
SRC='/tmp/pdfwork/src.pdf'
out=[]
with pdfplumber.open(SRC) as pdf:
    for i,pg in enumerate(pdf.pages, start=1):
        txt=pg.extract_text(x_tolerance=1.5) or ''
        fonts=sorted({c['fontname'].split('+')[-1] for c in pg.chars})
        sizes=sorted({round(c['size'],1) for c in pg.chars})
        out.append({'page':i,'text':txt,'fonts':fonts,'sizes':sizes})
json.dump(out,open('/tmp/pdfwork/plumber.json','w'),ensure_ascii=False)
print('done',len(out))
