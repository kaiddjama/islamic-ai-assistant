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
});
