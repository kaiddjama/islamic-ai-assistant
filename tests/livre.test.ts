import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadPassages, passageLabel } from "../lib/sources";
import { looseText, verifyAnswer } from "../lib/verify";

/**
 * Contrôle croisé sur le vrai livre : chaque citation écrite dans docs/ et connaissance/
 * (ligne « > texte — p. N ») doit être retrouvée par l'application, avec le même numéro de page.
 * Le programme Python (scripts/verifier-citations.py) fait le même contrôle de son côté :
 * deux programmes indépendants doivent donc être d'accord sur le texte et sur les pages.
 */
const racine = process.cwd();
const passages = loadPassages(path.join(racine, "sources"));

function fichiersMd(dossier: string): string[] {
  const abs = path.join(racine, dossier);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs, { withFileTypes: true }).flatMap((e) => {
    const rel = path.join(dossier, e.name);
    if (e.isDirectory()) return fichiersMd(rel);
    return e.name.endsWith(".md") ? [rel] : [];
  });
}

const citations = [...fichiersMd("docs"), ...fichiersMd("connaissance")].flatMap((f) =>
  fs
    .readFileSync(path.join(racine, f), "utf8")
    .split("\n")
    .map((l) => /^\s*> (.+?) — p\. (\d+)\s*$/.exec(l))
    .filter((m): m is RegExpExecArray => m !== null)
    // « […] » = passage sauté : on contrôle le premier morceau.
    .map((m) => ({ fichier: f, texte: m[1].split("[…]")[0].trim(), page: Number(m[2]) }))
    .filter((c) => c.texte.length >= 15),
);

describe("Al Qawlou l-Jaliyy (vrai livre)", () => {
  it("est chargé en entier", () => {
    expect(passages.length).toBeGreaterThan(100);
    const pages = new Set(passages.flatMap((p) => (p.pages ?? []).map((s) => s.page)));
    for (let n = 3; n <= 183; n++) expect(pages.has(n), `page ${n} absente`).toBe(true);
  });

  it("retrouve chaque citation des documents, à la bonne page", () => {
    expect(citations.length).toBeGreaterThan(50);
    const aCheval: string[] = [];
    for (const c of citations) {
      const cible = passages.find((p) => looseText(p.texte).includes(looseText(c.texte)));
      if (!cible) {
        // Une citation peut être à cheval sur deux passages (découpe technique) : on les compte à part.
        aCheval.push(`${c.fichier} p. ${c.page} : ${c.texte.slice(0, 60)}`);
        continue;
      }
      const r = verifyAnswer(
        { statut: "repondu", reponse: "x", citations: [{ passage_id: cible.id, extrait: c.texte }] },
        passages,
        passageLabel,
      );
      expect(r.statut, c.texte).toBe("repondu");
      if (r.statut === "repondu") expect(r.citations[0].pages, c.texte).toContain(c.page);
    }
    expect(aCheval, aCheval.join("\n")).toHaveLength(0);
  });

  it("relie chaque marque [arabe] à une image découpée du livre, qui existe", () => {
    const texteComplet = passages.map((p) => p.texte).join("\n");
    const nbMarques = texteComplet.split("[arabe]").length - 1;
    const reliees = passages.flatMap((p) => p.arabe ?? []);
    expect(nbMarques).toBe(102);
    expect(reliees).toHaveLength(nbMarques);
    for (const a of reliees) {
      expect(fs.existsSync(path.join(racine, "public", a.image)), a.image).toBe(true);
      expect(a.image, "l'image porte le numéro de sa page").toContain(`/p${a.page}-`);
    }
  });

  it("montre l'image de l'arabe sous une citation qui contient la marque (tachahhoud, p. 84)", () => {
    const extrait = "(At-tahiyyatou [arabe] l-moubarakatou s-salawatou";
    const cible = passages.find((p) => looseText(p.texte).includes(looseText(extrait)));
    expect(cible).toBeDefined();
    const r = verifyAnswer(
      { statut: "repondu", reponse: "x", citations: [{ passage_id: cible!.id, extrait }] },
      passages,
      passageLabel,
    );
    expect(r.statut).toBe("repondu");
    if (r.statut === "repondu") expect(r.citations[0].arabe).toEqual([{ image: "/arabe/al-qawlou-l-jaliyy/p84-1.png", page: 84 }]);
  });

  it("ne montre aucune image sous une citation sans arabe", () => {
    const extrait = "le contrat est annulé lorsqu’une apostasie arrive";
    const cible = passages.find((p) => looseText(p.texte).includes(looseText(extrait)));
    const r = verifyAnswer(
      { statut: "repondu", reponse: "x", citations: [{ passage_id: cible!.id, extrait }] },
      passages,
      passageLabel,
    );
    expect(r.statut).toBe("repondu");
    if (r.statut === "repondu") expect(r.citations[0].arabe).toBeUndefined();
  });
  it("donne la référence validée par Kaid sous l'arabe d'un verset (p. 10, Ach-Choura 42:11), et aucune à la p. 90", () => {
    const refs = JSON.parse(fs.readFileSync(path.join(racine, "sources", "al-qawlou-l-jaliyy.references.json"), "utf8"));
    const images = Object.keys(refs).filter((k) => !k.startsWith("_"));
    expect(images).toHaveLength(15);
    for (const nom of images) expect(fs.existsSync(path.join(racine, "public", "arabe", "al-qawlou-l-jaliyy", nom)), nom).toBe(true);
    const tous = passages.flatMap((p) => p.arabe ?? []);
    expect(tous.find((a) => a.image.endsWith("/p10-1.png"))?.reference).toBe("Qour'an, Ach-Choura 42:11");
    expect(tous.find((a) => a.image.endsWith("/p90-1.png"))?.reference).toBeUndefined();
    expect(tous.find((a) => a.image.endsWith("/p128-2.png"))?.reference).toBeUndefined();
    expect(tous.find((a) => a.image.endsWith("/p158-1.png"))?.reference).toBeUndefined();
  });
});
