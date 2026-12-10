"""Construit la « carte » d'un livre de sources/ : plan des chapitres et index des termes.

Tout est mécanique (aucune déduction) : le plan reprend les titres du livre,
l'index donne les pages où un mot du livre apparaît réellement.

Usage : python3 scripts/carte.py
"""
import re, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from livre import RACINE, MARQUEUR, corps, pages

FICHIER = "al-qawlou-l-jaliyy.md"
SORTIE = RACINE / "connaissance" / "al-qawlou-l-jaliyy"

# Termes du livre à indexer : (libellé affiché, expression recherchée).
# La liste des termes est un simple outil de recherche ; les pages sont calculées par le programme.
TERMES = [
    # Croyance
    ("attributs de Allah", r"attributs?"), ("deux témoignages", r"deux témoignages"),
    ("mécréance / mécréant", r"mécréan"), ("apostasie / apostat", r"apostas|apostat"),
    ("prophètes", r"prophètes"), ("destinée", r"destinée"), ("anges", r"\banges?\b"),
    ("tombe", r"\btombes?\b"), ("Jour du jugement", r"Jour du jugement"), ("paradis", r"paradis"),
    ("enfer", r"\benfer\b"), ("grands péchés", r"grands? péchés?"), ("repentir", r"repentir|se repent"),
    ("intention", r"\bintentions?\b"), ("personne responsable (moukallaf)", r"responsable"),
    # Purification
    ("woudou’", r"woudou"), ("ghousl", r"ghousl"), ("tayammoum", r"tayammoum"), ("istinja’", r"istinja"),
    ("najaçah", r"najaçah"), ("hadath", r"hadath"), ("jounoub", r"jounoub"), ("menstrues", r"menstrues"),
    ("lochies", r"lochies"), ("maniyy", r"maniyy"), ("eau", r"\beau\b"),
    # Prière
    ("temps de la prière", r"temps de la prière|temps des? (cinq )?prières?|le temps du|son temps"),
    ("qiblah", r"qiblah"), ("zone de pudeur", r"zone de pudeur"), ("takbir", r"takbir"), ("Fatihah", r"Fatihah"),
    ("rak^ah", r"rak\^ah"), ("inclination", r"inclination"), ("prosternation", r"prosternation"),
    ("tachahhoud", r"tachahhoud"), ("salam", r"\bsalam\b"), ("imam", r"\bimam\b"),
    ("prière en assemblée", r"assemblée"), ("prière du vendredi (joumou^ah)", r"vendredi|joumou\^ah"),
    ("deux discours", r"deux discours"), ("voyage / voyageur", r"voyage"), ("rattrapage", r"rattrap"),
    ("prière funéraire", r"funéraire"), ("tuteur", r"tuteurs?"), ("enfant", r"\benfants?\b"),
    # Zakat
    ("zakat", r"zakat"), ("seuil", r"\bseuils?\b"), ("zakat de la fin du jeûne (fitr)", r"fin du jeûne|fitr"),
    ("sa^", r"\bsa\^"), ("moudd", r"moudd"), ("or et argent", r"\bl’or\b|\bd’or\b|\bl’argent\b|d’argent"),
    ("commerce", r"commerce"), ("pauvres / miséreux", r"pauvres?|miséreux"),
    # Jeûne
    ("jeûne", r"jeûn"), ("Ramadan", r"Ramadan"), ("expiation", r"expiation"), ("fidyah", r"fidyah"),
    # Pèlerinage
    ("pèlerinage (hajj)", r"pèlerinage|\bhajj\b"), ("^oumrah", r"\^oumrah"), ("état de rituel", r"rituel"),
    ("tawaf", r"tawaf"), ("^Arafah", r"\^Arafah"), ("Ka^bah", r"Ka\^bah"),
    # Transactions et famille
    ("halal / haram", r"\bhalal\b|\bharam\b|licite|illicite"), ("vente", r"\bventes?\b|vendre"),
    ("riba", r"\briba\b"), ("contrat", r"\bcontrats?\b"), ("dette", r"\bdettes?\b"), ("salaire", r"salaire|salarié"),
    ("mariage", r"mariage"), ("divorce", r"divorc"), ("période d’attente", r"période d’attente"),
    ("charge obligatoire (nafaqah)", r"nafaqah|charge obligatoire"), ("héritage", r"hérit"),
    ("orphelin", r"orphelin"), ("waqf", r"waqf|awqaf"),
    # Péchés et conduite
    ("mensonge", r"mensong|mentir"), ("médisance", r"médisance"), ("regarder", r"\bregard"),
    ("instruments de musique", r"instruments?"), ("vin / alcool", r"\bvin\b|alcool|enivr"),
    ("vol / usurpation", r"\bvol\b|voler|usurp"), ("tromperie / fraude", r"tromp|fraud|dup"),
    ("ordonner le bien, interdire le mal", r"ordonner le bien|interdire le mal"),
    ("science de la religion", r"science de la religion"), ("savant(s)", r"\bsavants?\b"),
    ("fatwa / avis", r"fatwa|avis de jurisprudence"), ("transmission (apprendre auprès d’un savant)", r"transmission"),
    ("Qour’an", r"Qour’an"), ("hadith", r"\bhadith"), ("Ach-Chafi^iyy / chafi^ites", r"Chafi\^i"),
]


def plages(nums):
    """[100,101,102,105] -> '100–102, 105'"""
    nums = sorted(set(nums))
    out, i = [], 0
    while i < len(nums):
        j = i
        while j + 1 < len(nums) and nums[j + 1] == nums[j] + 1:
            j += 1
        out.append(str(nums[i]) if i == j else f"{nums[i]}–{nums[j]}")
        i = j + 1
    return ", ".join(out)


def chapitres(fichier):
    """Liste (titre, première page, dernière page) à partir des titres '## ' du fichier."""
    lignes = corps(fichier).split("\n")
    res, page = [], None
    for l in lignes:
        if l.startswith("## "):
            res.append({"titre": l[3:].strip(), "debut": None, "fin": None, "paragraphes": 0})
            continue
        if not res:
            continue
        nums = [int(n) for n in MARQUEUR.findall(l)]
        if l.strip():
            res[-1]["paragraphes"] += 1
            # Un paragraphe qui ne commence pas par un marqueur continue la page en cours.
            if res[-1]["debut"] is None:
                res[-1]["debut"] = nums[0] if l.lstrip().startswith("[[p.") or page is None else page
        if nums:
            page = nums[-1]
        if l.strip():
            res[-1]["fin"] = page
    return res


def main():
    SORTIE.mkdir(parents=True, exist_ok=True)
    pgs = pages(FICHIER)
    chaps = chapitres(FICHIER)

    plan = [
        "# Plan du livre « Al Qawlou l-Jaliyy » (édition française 2012)",
        "",
        "Fichier produit par `scripts/carte.py`. Les titres sont ceux du livre, les pages sont celles imprimées.",
        "",
        "| n° | Chapitre (mots du livre) | Pages | Paragraphes |",
        "|---|---|---|---|",
    ]
    for i, c in enumerate(chaps):
        p = str(c["debut"]) if c["debut"] == c["fin"] else f"{c['debut']}–{c['fin']}"
        plan.append(f"| {i} | {c['titre']} | {p} | {c['paragraphes']} |")
    (SORTIE / "plan.md").write_text("\n".join(plan) + "\n", encoding="utf8")

    index = [
        "# Index des termes du livre « Al Qawlou l-Jaliyy »",
        "",
        "Fichier produit par `scripts/carte.py`. Pour chaque terme : toutes les pages où le mot apparaît réellement",
        "dans le livre (recherche mécanique, sans interprétation). Sert à retrouver tous les endroits où le livre",
        "parle d'un sujet, y compris hors du chapitre principal.",
        "",
    ]
    vides = []
    for libelle, motif in TERMES:
        rx = re.compile(motif, re.I)
        trouve = {p: len(rx.findall(t)) for p, t in pgs.items() if rx.search(t)}
        if not trouve:
            vides.append(libelle)
            continue
        index.append(f"- **{libelle}** ({sum(trouve.values())} fois) : p. {plages(trouve)}")
    (SORTIE / "index-des-termes.md").write_text("\n".join(index) + "\n", encoding="utf8")

    print(f"{len(chaps)} sections, {len(TERMES) - len(vides)} termes indexés.")
    if vides:
        print("Termes introuvables dans le livre (retirés de l'index) :", ", ".join(vides))


if __name__ == "__main__":
    main()
