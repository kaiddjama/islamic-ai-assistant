import json, re, unicodedata, collections
d=json.load(open('/tmp/pdfwork/plumber.json'))
ARABIC=r'֐-ۿݐ-ݿࢠ-ࣿﭐ-ﷹﷻ-﻿-‪-‮‎‏�'
QURAN_PAGES={3,10,11,13,14,37,38,131}
def is_quran_run(run):
    return bool(re.search(r'[ﭐ-ﷹﷻ-﻿-]', run)) and not re.search(r'[؀-ۿ]', run)
pages={}
for p in d:
    n=p['page']; t=unicodedata.normalize('NFC',p['text'])
    lines=t.split('\n')
    # drop the printed page number (a line that is only the number)
    lines=[l for l in lines if l.strip()!=str(n)]
    pages[n]=lines
# collect hyphen candidates over whole doc first to build vocabulary
def words(s): return re.findall(r"[A-Za-zÀ-ÿœŒæ’'^]+(?:-[A-Za-zÀ-ÿœŒæ’'^]+)*", s)
alltext=' '.join(' '.join(v) for v in pages.values())
vocab=collections.Counter(w.lower() for w in re.findall(r"[A-Za-zÀ-ÿœŒæ’'^-]+", alltext))
json.dump({str(k):v for k,v in pages.items()},open('/tmp/pdfwork/lines.json','w'),ensure_ascii=False)
# hyphen analysis
cases=[]
for n,lines in pages.items():
    for i in range(len(lines)-1):
        l=lines[i].rstrip()
        if re.search(r'[A-Za-zÀ-ÿœ’^]-$',l) or l.endswith('\xad'):
            left=re.findall(r"[A-Za-zÀ-ÿœŒ’'^-]+[-\xad]$",l)
            right=re.findall(r"^\s*([A-Za-zÀ-ÿœŒ’'^-]+)",lines[i+1])
            cases.append((n,left[0] if left else l[-15:],right[0] if right else lines[i+1][:15]))
print(len(cases))
json.dump(cases,open('/tmp/pdfwork/hyph.json','w'),ensure_ascii=False)
