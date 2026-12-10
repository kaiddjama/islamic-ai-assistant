"""Outils communs : lire une source et vérifier qu'une citation existe mot pour mot à la page indiquée."""
import re, sys, pathlib

RACINE = pathlib.Path(__file__).resolve().parent.parent
MARQUEUR = re.compile(r"\[\[p\. (\d+)\]\]")


def corps(fichier):
    brut = (RACINE / "sources" / fichier).read_text(encoding="utf8")
    return re.sub(r"^---\n.*?\n---\n", "", brut, flags=re.S)


def pages(fichier):
    """Renvoie {numéro de page: texte de la page} (titres '## ...' retirés, espaces simplifiés)."""
    texte = "\n".join(l for l in corps(fichier).split("\n") if not l.startswith("## "))
    morceaux = MARQUEUR.split(texte)
    resultat = {}
    for i in range(1, len(morceaux), 2):
        resultat[int(morceaux[i])] = " ".join(morceaux[i + 1].split())
    return resultat


def verifier(pgs, page, citation):
    """Vrai si la citation se trouve mot pour mot sur la page (seuls les espaces sont assouplis)."""
    return " ".join(citation.split()) in pgs.get(page, "")
