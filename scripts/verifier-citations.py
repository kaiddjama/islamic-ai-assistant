"""Vérifie que chaque citation des documents existe mot pour mot dans le livre, à la page indiquée.

Convention dans docs/ et connaissance/ : une ligne de citation s'écrit
    > texte exact du livre — p. 141
« […] » dans une citation signifie « passage sauté » : chaque morceau doit se trouver sur la page, dans l'ordre.

Usage : python3 scripts/verifier-citations.py   (code de sortie 1 si une citation est fausse)
"""
import re, sys, pathlib

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from livre import RACINE, pages

FICHIER = "al-qawlou-l-jaliyy.md"
LIGNE = re.compile(r"^\s*> (.+?) — p\. (\d+)\s*$")


def verifier_citation(pgs, page, citation):
    texte = pgs.get(page, "")
    position = 0
    for morceau in citation.split("[…]"):
        morceau = " ".join(morceau.split())
        if not morceau:
            continue
        trouve = texte.find(morceau, position)
        if trouve < 0:
            return False
        position = trouve + len(morceau)
    return True


def main():
    pgs = pages(FICHIER)
    total = fautes = 0
    for dossier in ("docs", "connaissance"):
        for f in sorted((RACINE / dossier).rglob("*.md")):
            for n, ligne in enumerate(f.read_text(encoding="utf8").split("\n"), 1):
                m = LIGNE.match(ligne)
                if not m:
                    continue
                total += 1
                if not verifier_citation(pgs, int(m.group(2)), m.group(1)):
                    fautes += 1
                    print(f"✗ {f.relative_to(RACINE)}:{n} — introuvable p. {m.group(2)} : {m.group(1)[:90]}")
    print(f"{total} citation(s) vérifiée(s), {fautes} fausse(s).")
    sys.exit(1 if fautes else 0)


if __name__ == "__main__":
    main()
