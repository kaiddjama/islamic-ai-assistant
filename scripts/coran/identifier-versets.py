"""Identifie les versets du Qour'an imprimés dans le PDF avec les polices du Mushaf (QCF_Pxxx).

Usage : python3 scripts/coran/identifier-versets.py livre.pdf
Chaque signe d'une police QCF_Pxxx est un mot de la page xxx du Mushaf de Médine.
Le code du signe est comparé au champ `code_v1` de l'API officielle de quran.com.
Rien n'est deviné : un signe sans correspondance est affiché comme « inconnu ».
"""
import json, subprocess, sys
import pdfplumber

API = "https://api.quran.com/api/v4/verses/by_page/{p}?words=true&word_fields=code_v1,text_uthmani,v1_page&per_page=50"

def mots_de_page(p, cache={}):
    if p not in cache:
        sortie = subprocess.run(["curl", "-sS", "-f", API.format(p=p)], capture_output=True, check=True)
        data = json.loads(sortie.stdout)
        table = {}
        for v in data["verses"]:
            for w in v["words"]:
                if w["v1_page"] == p:
                    # un mot peut avoir 2 signes : le mot puis son signe de pause (ex. ۖ)
                    for n, signe in enumerate(w["code_v1"]):
                        typ = w["char_type_name"] if n == 0 else "signe de pause du mot"
                        table[signe] = (v["verse_key"], w["position"], typ, w["text_uthmani"])
        cache[p] = table
    return cache[p]

with pdfplumber.open(sys.argv[1]) as pdf:
    for i, page in enumerate(pdf.pages, 1):
        polices = {}
        for c in page.chars:
            f = c["fontname"].split("+")[-1]
            if f.startswith("QCF_P") and c["text"].strip():
                polices.setdefault(int(f[5:]), []).append(c["text"])
        for p, signes in polices.items():
            t = mots_de_page(p)
            trouves = sorted({t[s] for s in signes if s in t}, key=lambda m: (m[0], m[1]))
            inconnus = [hex(ord(s)) for s in signes if s not in t]
            for cle, pos, typ, texte in trouves:
                print(f"page livre {i} | Mushaf p.{p} | {cle} mot {pos} ({typ}) | {texte}")
            if inconnus:
                print(f"page livre {i} | Mushaf p.{p} | signes sans mot (pauses/ornements) : {inconnus}")
