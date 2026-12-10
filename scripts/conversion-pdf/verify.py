import json,re,subprocess,unicodedata,difflib
paras=json.load(open('/tmp/pdfwork/paras.json'))
full='\n'.join(paras)
parts=re.split(r'\[\[p\. (\d+)\]\]',full)
mine={}
for i in range(1,len(parts),2): mine[int(parts[i])]=parts[i+1]
# word split across pages: marker was placed before the word, so the fragment moved to next page; handle by comparing whole-document stream as well
def norm(s):
    s=unicodedata.normalize('NFC',s).replace('[arabe]','')
    return ''.join(ch for ch in s if ord(ch)<0x590 and not ch.isspace() and ch not in '-\xad')
tot_mine=''.join(norm(mine[p]) for p in sorted(mine))
ref=''
for p in range(3,184):
    t=subprocess.run(['pdftotext','-f',str(p),'-l',str(p),'/tmp/pdfwork/src.pdf','-'],capture_output=True,text=True).stdout
    t=t.replace('\f','')
    lines=[l for l in t.split('\n')]
    # remove printed page number (last non-empty line equal to p)
    idx=[i for i,l in enumerate(lines) if l.strip()]
    if idx and lines[idx[-1]].strip()==str(p): lines[idx[-1]]=''
    ref+=norm('\n'.join(lines))
print(len(tot_mine),len(ref))
i=j=0;n=0;W=400
A,B=tot_mine,ref
while i<len(A) and j<len(B):
    if A[i]==B[j]: i+=1;j+=1;continue
    sm=difflib.SequenceMatcher(None,A[i:i+W],B[j:j+W],autojunk=False)
    ops=sm.get_opcodes()
    # consume up to the start of the last equal block
    last=[o for o in ops if o[0]=='equal'][-1]
    for op,i1,i2,j1,j2 in ops:
        if op!='equal' and i1<=last[1]:
            n+=1; print(op,repr(A[max(0,i+i1-25):i+i2+25]),'||',repr(B[max(0,j+j1-25):j+j2+25]))
    i+=last[1]; j+=last[3]
print('tail',len(A)-i,len(B)-j,'differences:',n)
