"""
Découpe, dans le PDF du livre, chaque passage écrit en arabe et l'enregistre en image.
Décision de Kaid (10 déc. 2026) : l'arabe est affiché tel qu'il est imprimé, sans rien retaper.

Chaque marque [arabe] du fichier sources/al-qawlou-l-jaliyy.md correspond, dans l'ordre de la page, à un passage
arabe du PDF. Ce programme refait le même repérage que la conversion (scripts/conversion-pdf/assemble.py),
vérifie que le nombre de passages trouvés par page est égal au nombre de marques, puis enregistre :
  public/arabe/al-qawlou-l-jaliyy/p<page>-<n>.png   (n = rang du passage dans la page, à partir de 1)
  sources/al-qawlou-l-jaliyy.arabe.json            (pour chaque page, l'image de chaque marque, dans l'ordre)
Les morceaux d'un même passage (signes voyelles détachés, colonne arabe d'un tableau) sont réunis en une image ;
les lettres latines qui débordent dans le cadre sont effacées.

Usage : python3 scripts/images-arabe.py /chemin/vers/le-livre.pdf
"""
import re, sys, pathlib
import pdfplumber

RACINE = pathlib.Path(__file__).resolve().parent.parent
SOURCE = RACINE / "sources" / "al-qawlou-l-jaliyy.md"
SORTIE = RACINE / "public" / "arabe" / "al-qawlou-l-jaliyy"
CARTE = RACINE / "sources" / "al-qawlou-l-jaliyy.arabe.json"  # lue par l'application (lib/sources.ts)
SAW = "ﷺ"
FIRST, LAST = 3, 183
MARGE = 3  # points autour du texte arabe


def latin_font(fn):
    return fn.split("+")[-1].startswith("Calibri")


def marques_par_page():
    texte = SOURCE.read_text(encoding="utf8")
    compte, page = {}, None
    for m in re.finditer(r"\[\[p\. (\d+)\]\]|\[arabe\]", texte):
        if m.group(1):
            page = int(m.group(1))
        else:
            compte[page] = compte.get(page, 0) + 1
    return compte


def passages_arabes(pg, pn):
    """Même repérage que assemble.py : renvoie, dans l'ordre du texte, les boîtes des marques [arabe] de la page."""
    lat = pg.filter(lambda o: o["object_type"] != "char" or latin_font(o["fontname"]))
    words = lat.extract_words(x_tolerance=1.5, y_tolerance=3)
    lines = []
    for w in sorted(words, key=lambda w: ((w["top"] + w["bottom"]) / 2, w["x0"])):
        mid = (w["top"] + w["bottom"]) / 2
        for L in lines:
            if abs(L["mid"] - mid) < 4:
                L["words"].append(w)
                break
        else:
            lines.append({"mid": mid, "words": [w]})
    lines = [L for L in lines if not (len(L["words"]) == 1 and L["words"][0]["text"] == str(pn) and L["mid"] > 600)]
    other = [c for c in pg.chars if not latin_font(c["fontname"]) and c["text"].strip()]
    saws = [c for c in other if c["text"] == SAW]
    arch = [c for c in other if c["text"] != SAW]
    for c in saws:
        mid = (c["top"] + c["bottom"]) / 2
        cand = [L for L in lines if 2 <= mid - L["mid"] <= 13]
        tok = {"text": SAW, "x0": c["x0"], "x1": c["x1"], "saw": True}
        if cand:
            min(cand, key=lambda L: mid - L["mid"])["words"].append(tok)
        else:
            arch.append(c)
    arl = []
    for c in sorted(arch, key=lambda c: (c["top"] + c["bottom"]) / 2):
        mid = (c["top"] + c["bottom"]) / 2
        for A in arl:
            if abs(A["mid"] - mid) < 6:
                A["chars"].append(c)
                break
        else:
            arl.append({"mid": mid, "chars": [c]})
    for A in arl:
        cs = sorted(A["chars"], key=lambda c: c["x0"])
        runs = [[cs[0]]]
        for c in cs[1:]:
            if c["x0"] - max(x["x1"] for x in runs[-1]) > 25:
                runs.append([c])
            else:
                runs[-1].append(c)
        for run in runs:
            if all(ord(ch) < 128 for c in run for ch in c["text"]):
                continue
            box = (min(c["x0"] for c in run), min(c["top"] for c in run), max(c["x1"] for c in run), max(c["bottom"] for c in run))
            mid = (box[1] + box[3]) / 2
            tok = {"text": "[arabe]", "x0": box[0], "x1": box[2], "ar": True, "box": box}
            cand = [L for L in lines if abs(L["mid"] - mid) < 7 and not L.get("aronly")]
            if cand:
                min(cand, key=lambda L: abs(L["mid"] - mid))["words"].append(tok)
            else:
                lines.append({"mid": mid, "words": [tok], "aronly": True})
    lines.sort(key=lambda L: L["mid"])
    boites = []
    for L in lines:
        groupe = None
        for w in sorted(L["words"], key=lambda w: w["x0"]):
            if w.get("ar"):
                b = w["box"]
                groupe = b if groupe is None else (min(groupe[0], b[0]), min(groupe[1], b[1]), max(groupe[2], b[2]), max(groupe[3], b[3]))
            else:
                # un mot latin (ou ﷺ) sépare deux marques ; les marques collées n'en font qu'une
                if groupe is not None and not w.get("saw"):
                    boites.append(groupe)
                    groupe = None
                elif groupe is not None and w.get("saw"):
                    boites.append(groupe)
                    groupe = None
        if groupe is not None:
            boites.append(groupe)
    return boites


ECART_V = 10   # points : deux morceaux arabes plus proches que cela verticalement…
ECART_H = 30   # …et horizontalement forment un seul passage, s'il n'y a aucun mot latin entre eux


def latins(pg):
    return [c for c in pg.chars if latin_font(c["fontname"]) and c["text"].strip()]


def contient_latin(box, lat):
    x0, t, x1, b = box
    return any(x0 + 0.5 < (c["x0"] + c["x1"]) / 2 < x1 - 0.5 and t + 0.5 < (c["top"] + c["bottom"]) / 2 < b - 0.5 for c in lat)


def union(a, b):
    return (min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3]))


def regrouper(boites, lat):
    """Réunit les morceaux d'un même passage (signes voyelles détachés, colonne d'un tableau)."""
    blocs = [[i] for i in range(len(boites))]
    cadres = list(boites)
    change = True
    while change:
        change = False
        for i in range(len(cadres)):
            for j in range(i + 1, len(cadres)):
                a, b = cadres[i], cadres[j]
                dv = max(0, max(a[1], b[1]) - min(a[3], b[3]))
                dh = max(0, max(a[0], b[0]) - min(a[2], b[2]))
                u = union(a, b)
                if dv <= ECART_V and dh <= ECART_H and not contient_latin(u, lat):
                    cadres[i] = u
                    blocs[i] += blocs[j]
                    del cadres[j], blocs[j]
                    change = True
                    break
            if change:
                break
    return cadres, blocs


RES = 220


def image_du_bloc(pg, box, lat):
    x0, t, x1, b = box
    zone = (max(0, x0 - MARGE), max(0, t - MARGE), min(pg.width, x1 + MARGE), min(pg.height, b + MARGE))
    im = pg.crop(zone).to_image(resolution=RES).original.convert("RGB")
    k = RES / 72
    from PIL import ImageDraw, ImageOps
    d = ImageDraw.Draw(im)
    # efface les lettres latines qui débordent dans le cadre (ligne du dessus ou du dessous)
    for c in lat:
        if c["x1"] < zone[0] or c["x0"] > zone[2] or c["bottom"] < zone[1] or c["top"] > zone[3]:
            continue
        d.rectangle([(c["x0"] - zone[0]) * k - 1, (c["top"] - zone[1]) * k - 1, (c["x1"] - zone[0]) * k + 1, (c["bottom"] - zone[1]) * k + 1], fill="white")
    encre = ImageOps.invert(im.convert("L")).point(lambda v: 255 if v > 40 else 0).getbbox()
    if encre:
        p = 8
        im = im.crop((max(0, encre[0] - p), max(0, encre[1] - p), min(im.width, encre[2] + p), min(im.height, encre[3] + p)))
    return im


def main(pdf_path):
    import json
    attendu = marques_par_page()
    if SORTIE.exists():
        for f in SORTIE.glob("p*.png"):
            f.unlink()
    SORTIE.mkdir(parents=True, exist_ok=True)
    total, ecarts, carte = 0, [], {}
    with pdfplumber.open(pdf_path) as pdf:
        for pn in range(FIRST, LAST + 1):
            pg = pdf.pages[pn - 1]
            boites = passages_arabes(pg, pn)
            if len(boites) != attendu.get(pn, 0):
                ecarts.append((pn, len(boites), attendu.get(pn, 0)))
                continue
            if not boites:
                continue
            lat = latins(pg)
            cadres, blocs = regrouper(boites, lat)
            ordre = sorted(range(len(cadres)), key=lambda i: min(blocs[i]))
            par_marque = [None] * len(boites)
            for n, i in enumerate(ordre, start=1):
                nom = f"p{pn}-{n}.png"
                image_du_bloc(pg, cadres[i], lat).save(str(SORTIE / nom))
                for m in blocs[i]:
                    par_marque[m] = nom
                total += 1
            carte[str(pn)] = par_marque
    CARTE.write_text(json.dumps(carte, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
    n_marques = sum(attendu.values())
    print(f"{total} image(s) pour {n_marques} marque(s) [arabe] ; carte écrite dans {CARTE.relative_to(RACINE)}.")
    for pn, trouve, att in ecarts:
        print(f"  ÉCART p. {pn} : {trouve} passage(s) arabe(s) trouvé(s), {att} marque(s) dans le texte")
    return 1 if ecarts else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "/tmp/pdfwork/src.pdf"))
