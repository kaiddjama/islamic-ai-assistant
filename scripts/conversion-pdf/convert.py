import pdfplumber, json, re, unicodedata, collections, sys
SRC='/tmp/pdfwork/src.pdf'
AR='[arabe]'
def is_latin_font(fn): return fn.split('+')[-1].startswith('Calibri')
def keep_char(c):
    return is_latin_font(c['fontname']) or c['text']=='ﷺ'
pages=[]
with pdfplumber.open(SRC) as pdf:
    for pn,pg in enumerate(pdf.pages,1):
        chars=pg.chars
        lat=pg.filter(lambda o: o['object_type']!='char' or keep_char(o))
        words=lat.extract_words(x_tolerance=1.5,y_tolerance=3,keep_blank_chars=False,use_text_flow=False)
        # arabic clusters
        arch=[c for c in chars if not keep_char(c) and c['text'].strip()]
        arlines=[]
        for c in sorted(arch,key=lambda c:(c['top']+c['bottom'])/2):
            mid=(c['top']+c['bottom'])/2
            for L in arlines:
                if abs(L['mid']-mid)<6: L['chars'].append(c); break
            else: arlines.append({'mid':mid,'chars':[c]})
        aruns=[]
        for L in arlines:
            cs=sorted(L['chars'],key=lambda c:c['x0'])
            run=[cs[0]]
            for c in cs[1:]:
                if c['x0']-max(x['x1'] for x in run)>25: aruns.append(run); run=[c]
                else: run.append(c)
            aruns.append(run)
        # lines of latin words
        lines=[]
        for w in sorted(words,key=lambda w:((w['top']+w['bottom'])/2,w['x0'])):
            mid=(w['top']+w['bottom'])/2
            for L in lines:
                if abs(L['mid']-mid)<4: L['words'].append(w); break
            else: lines.append({'mid':mid,'words':[w]})
        for run in aruns:
            x0=min(c['x0'] for c in run); x1=max(c['x1'] for c in run)
            top=min(c['top'] for c in run); bot=max(c['bottom'] for c in run); mid=(top+bot)/2
            tok={'text':AR,'x0':x0,'x1':x1,'top':top,'bottom':bot,'ar':True}
            best=None
            for L in lines:
                if abs(L['mid']-mid)<7 and (best is None or abs(L['mid']-mid)<abs(best['mid']-mid)): best=L
            if best: best['words'].append(tok)
            else: lines.append({'mid':mid,'words':[tok]})
        lines.sort(key=lambda L:L['mid'])
        out=[]
        for L in lines:
            ws=sorted(L['words'],key=lambda w:w['x0'])
            txt=' '.join(w['text'] for w in ws)
            txt=re.sub(r'(\[arabe\]\s*)+',AR+' ',txt).strip()
            out.append({'text':unicodedata.normalize('NFC',txt),'x0':ws[0]['x0'],'x1':ws[-1]['x1'],'mid':L['mid'],'only_ar':all(w.get('ar') for w in ws)})
        pages.append({'page':pn,'lines':out})
json.dump(pages,open('/tmp/pdfwork/pages.json','w'),ensure_ascii=False)
print('ok')
