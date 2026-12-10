import pdfplumber, json, re, unicodedata, collections
SRC='/tmp/pdfwork/src.pdf'
AR='[arabe]'
SAW='ﷺ'
FIRST,LAST=3,183
def latin_font(fn): return fn.split('+')[-1].startswith('Calibri')
pages=[]
with pdfplumber.open(SRC) as pdf:
    for pn in range(FIRST,LAST+1):
        pg=pdf.pages[pn-1]
        lat=pg.filter(lambda o: o['object_type']!='char' or latin_font(o['fontname']))
        words=lat.extract_words(x_tolerance=1.5,y_tolerance=3)
        lines=[]
        for w in sorted(words,key=lambda w:((w['top']+w['bottom'])/2,w['x0'])):
            mid=(w['top']+w['bottom'])/2
            for L in lines:
                if abs(L['mid']-mid)<4: L['words'].append(w); break
            else: lines.append({'mid':mid,'words':[w]})
        # drop printed page number
        lines=[L for L in lines if not (len(L['words'])==1 and L['words'][0]['text']==str(pn) and L['mid']>600)]
        other=[c for c in pg.chars if not latin_font(c['fontname']) and c['text'].strip()]
        saws=[c for c in other if c['text']==SAW]
        arch=[c for c in other if c['text']!=SAW]
        for c in saws:
            mid=(c['top']+c['bottom'])/2
            cand=[L for L in lines if 2<=mid-L['mid']<=13]
            tok={'text':SAW,'x0':c['x0'],'x1':c['x1'],'saw':True}
            if cand: min(cand,key=lambda L:mid-L['mid'])['words'].append(tok)
            else: arch.append(c)
        arl=[]
        for c in sorted(arch,key=lambda c:(c['top']+c['bottom'])/2):
            mid=(c['top']+c['bottom'])/2
            for L in arl:
                if abs(L['mid']-mid)<6: L['chars'].append(c); break
            else: arl.append({'mid':mid,'chars':[c]})
        for A in arl:
            cs=sorted(A['chars'],key=lambda c:c['x0']); runs=[[cs[0]]]
            for c in cs[1:]:
                if c['x0']-max(x['x1'] for x in runs[-1])>25: runs.append([c])
                else: runs[-1].append(c)
            for run in runs:
                if all(ord(ch)<128 for c in run for ch in c['text']): continue
                x0=min(c['x0'] for c in run); x1=max(c['x1'] for c in run)
                mid=(min(c['top'] for c in run)+max(c['bottom'] for c in run))/2
                tok={'text':AR,'x0':x0,'x1':x1,'ar':True}
                cand=[L for L in lines if abs(L['mid']-mid)<7 and not L.get('aronly')]
                if cand: min(cand,key=lambda L:abs(L['mid']-mid))['words'].append(tok)
                else: lines.append({'mid':mid,'words':[tok],'aronly':True})
        lines.sort(key=lambda L:L['mid'])
        out=[]
        for L in lines:
            ws=sorted(L['words'],key=lambda w:w['x0'])
            txt=' '.join(w['text'] for w in ws)
            txt=re.sub(r'(\[arabe\]\s*)+',AR+' ',txt).strip()
            out.append({'text':unicodedata.normalize('NFC',txt),'x0':min(w['x0'] for w in ws),'x1':max(w['x1'] for w in ws),'aronly':all(w.get('ar') or w.get('saw') for w in ws)})
        wide=[l['x0'] for l in out if l['x1']-l['x0']>250]
        margin=min(wide) if wide else min(l['x0'] for l in out)
        pages.append({'page':pn,'margin':margin,'lines':out})
json.dump(pages,open('/tmp/pdfwork/pages2.json','w'),ensure_ascii=False)

# ---- vocabulary for hyphen decisions
tok_re=r"[A-Za-zÀ-ÿœŒæ’'‘^]+(?:-[A-Za-zÀ-ÿœŒæ’'‘^]+)*"
vocab=set()
for p in pages:
    for l in p['lines']:
        ts=re.findall(tok_re,l['text'])
        if l['text'].rstrip().endswith(('-','\xad')) and ts: ts=ts[:-1]
        vocab|={t.lower() for t in ts}
MANUAL={('yata','bayyanou'):'join',('contredis','ant'):'join',('sala','tou'):'join',('Jam','ratou'):'join',
        ('inter','ditpour'):'join',('sur','veillant'):'join',('uten','siles'):'join',
        ('Al','hamdou'):'keep',('al','hamdou'):'keep',('lil','hawadith'):'keep',('n’es','tu'):'keep',('non','ressemblance'):'keep',
        ('l','fitr'):'keep',('l','hijarah'):'keep',('préservez','vous'):'keep',
        ('rituel','comme'):'keep?',('et','toute'):'keep?',('hajj','ou'):'keep?'}
log=[]
def join(prev,nxt,pn):
    """prev ends at a line end; nxt begins next line. returns separator and possibly trimmed prev"""
    p=prev.rstrip()
    if p.endswith('\xad'):
        log.append((pn,'join(soft)',p[-20:],nxt[:20])); return p[:-1],''
    if not re.search(r"[A-Za-zÀ-ÿœ’^]-$",p): return p,' '
    left=re.findall(r"([A-Za-zÀ-ÿœŒ’'‘^]+)-$",p)[0]
    m=re.match(r"\s*([A-Za-zÀ-ÿœŒ’'‘^]+)",nxt)
    if not m:
        log.append((pn,'keep(nonword-next)',p[-20:],nxt[:20])); return p,''
    right=m.group(1)
    fullleft=re.findall(tok_re+r"-$",p)[-1][:-1]
    mfull=re.match(r"\s*("+tok_re+")",nxt); fullright=mfull.group(1)
    joined=(fullleft+fullright).lower(); hyph=(fullleft+'-'+fullright).lower()
    pl=p.lower()
    if (left,right) in MANUAL: d=MANUAL[(left,right)]
    elif pl.endswith('c’est-') or (pl.endswith('-à-') and right.lower().startswith('dire')): d='keep'
    elif right[:1].isupper(): d='keep'
    elif joined in vocab and hyph not in vocab: d='join'
    elif hyph in vocab and joined not in vocab: d='keep'
    else: d='AMBIG'
    log.append((pn,d,p[-22:],nxt[:22]))
    if d=='join': return p[:-1],''
    return p,''
# ---- paragraphs
paras=[]  # list of strings with [[p. N]] markers
cur=None
for p in pages:
    pn=p['page']; first=True
    for l in p['lines']:
        t=l['text']
        # collapse letter-spaced justified transliteration (p.84)
        if pn==84 and t.startswith('( A t - t ah i y ya t o u'):
            t=t.replace('( A t - t ah i y ya t o u','(At-tahiyyatou'); log.append((pn,'collapse-letterspacing','( A t - t a h i y y a t o u','(At-tahiyyatou'))
        marker=f'[[p. {pn}]]' if first else None
        first=False
        newpar = (l['x0']>p['margin']+8) and not l['aronly']
        if cur is None or newpar:
            if cur is not None: paras.append(cur)
            cur=(marker+' ' if marker else '')+t
        else:
            if l['aronly'] or cur.rstrip().endswith(AR):
                cur=cur.rstrip()+' '+((marker+' ') if marker else '')+t
            else:
                prev,sep=join(cur,t,pn)
                if marker:
                    # marker goes at the word boundary: if the word is split across pages, put marker before the split word
                    if sep=='':
                        k=max(prev.rfind(' '),0)
                        cur=prev[:k]+' '+marker+prev[k:]+t
                    else: cur=prev+' '+marker+' '+t
                else: cur=prev+sep+t
paras.append(cur)
json.dump(paras,open('/tmp/pdfwork/paras.json','w'),ensure_ascii=False)
json.dump(log,open('/tmp/pdfwork/hyphlog.json','w'),ensure_ascii=False)
print(len(paras),'paragraphs');print(collections.Counter(x[1] for x in log))
for x in log:
    if x[1] in('AMBIG','keep?','keep(nonword-next)','collapse-letterspacing'): print(x)
