import { describe, expect, it } from "vitest";
import { selectPassages } from "../lib/search";
import { parseFrontMatter, splitIntoPassages, type Passage } from "../lib/sources";
import { formatConversation } from "../lib/answer";
import { JE_NE_SAIS_PAS, PAS_D_ENSEIGNEMENT, PRECISION_NECESSAIRE, verifyAnswer } from "../lib/verify";

// Textes neutres : les tests vérifient la mécanique, pas un contenu religieux.
const source = { fichier: "test.md", titre: "Livre de test", auteur: "Auteur", reference: "Éd. 2020" };
const passages: Passage[] = [
  { id: "test#1", source, section: "Chapitre A", texte: "La première règle du chapitre A dit ceci, très clairement." },
  { id: "test#2", source, section: "Chapitre B", texte: "Le chapitre B parle d'un autre sujet entièrement différent." },
];
const label = (p: Passage) => `${p.source.titre} — ${p.section}`;

describe("verifyAnswer", () => {
  it("accepte une réponse dont les extraits existent mot pour mot", () => {
    const r = verifyAnswer(
      {
        statut: "repondu",
        reponse: "Réponse.",
        citations: [{ passage_id: "test#1", extrait: "La première règle du chapitre A dit ceci" }],
      },
      passages,
      label,
    );
    expect(r.statut).toBe("repondu");
  });

  it("tolère les différences d'espaces, de majuscules et d'apostrophes", () => {
    const r = verifyAnswer(
      { statut: "repondu", reponse: "R.", citations: [{ passage_id: "test#2", extrait: "parle d’un  AUTRE sujet" }] },
      passages,
      label,
    );
    expect(r.statut).toBe("repondu");
  });

  it("rejette un extrait inventé", () => {
    const r = verifyAnswer(
      { statut: "repondu", reponse: "R.", citations: [{ passage_id: "test#1", extrait: "une phrase qui n'existe pas" }] },
      passages,
      label,
    );
    expect(r).toMatchObject({ statut: "inconnu", reponse: JE_NE_SAIS_PAS });
  });

  it("rejette un identifiant de passage inconnu", () => {
    const r = verifyAnswer(
      { statut: "repondu", reponse: "R.", citations: [{ passage_id: "test#9", extrait: "La première règle du chapitre A" }] },
      passages,
      label,
    );
    expect(r.statut).toBe("inconnu");
  });

  it("rejette une réponse sans citation", () => {
    expect(verifyAnswer({ statut: "repondu", reponse: "R.", citations: [] }, passages, label).statut).toBe("inconnu");
  });

  it("rejette si une seule des citations est fausse", () => {
    const r = verifyAnswer(
      {
        statut: "repondu",
        reponse: "R.",
        citations: [
          { passage_id: "test#1", extrait: "La première règle du chapitre A" },
          { passage_id: "test#2", extrait: "phrase inventée de toutes pièces" },
        ],
      },
      passages,
      label,
    );
    expect(r.statut).toBe("inconnu");
  });

  it("renvoie la phrase prévue quand le modèle dit ne pas savoir", () => {
    const r = verifyAnswer({ statut: "inconnu", reponse: "", citations: [] }, passages, label);
    expect(r.reponse).toBe(JE_NE_SAIS_PAS);
  });

  it("ne donne jamais de leçon : une demande d'enseignement reçoit la phrase fixe, sans texte du modèle", () => {
    const r = verifyAnswer(
      {
        statut: "enseignement",
        reponse: "Voici un cours complet que le modèle aurait écrit…",
        citations: [{ passage_id: "test#1", extrait: "La première règle du chapitre A dit ceci" }],
      },
      passages,
      label,
    );
    expect(r).toEqual({ statut: "enseignement", reponse: PAS_D_ENSEIGNEMENT });
  });

  it("ne devine pas une question de suite peu claire : demande de reformuler, sans texte du modèle", () => {
    const r = verifyAnswer(
      {
        statut: "precision",
        reponse: "Je suppose que vous parlez de…",
        citations: [{ passage_id: "test#1", extrait: "La première règle du chapitre A dit ceci" }],
      },
      passages,
      label,
    );
    expect(r).toEqual({ statut: "precision", reponse: PRECISION_NECESSAIRE });
  });
});

describe("formatConversation", () => {
  it("met les échanges précédents dans une balise à part, échappée, et rien quand il n'y en a pas", () => {
    expect(formatConversation([])).toBe("");
    const t = formatConversation([{ question: "Q <1>", reponse: "R & 1" }]);
    expect(t).toContain("<conversation>");
    expect(t).toContain("Q &lt;1&gt;");
    expect(t).toContain("R &amp; 1");
  });
});

describe("sources", () => {
  it("lit l'en-tête et découpe par sections", () => {
    const { meta, body } = parseFrontMatter("---\ntitre: T\nauteur: A\n---\n## S1\n\nTexte un.\n\n## S2\n\nTexte deux.\n");
    expect(meta).toEqual({ titre: "T", auteur: "A" });
    const ps = splitIntoPassages(body, { fichier: "x.md", titre: "T" }, "x");
    expect(ps.map((p) => [p.id, p.section, p.texte])).toEqual([
      ["x#1", "S1", "Texte un."],
      ["x#2", "S2", "Texte deux."],
    ]);
  });

  it("envoie toutes les sources quand elles sont petites", () => {
    expect(selectPassages("n'importe quoi", passages)).toHaveLength(2);
  });
});

describe("pages", () => {
  it("retire les marqueurs de page et retrouve la page d'un extrait", () => {
    const body = "## Chapitre\n\n[[p. 12]] Début de la page douze, la phrase continue [[p. 13]] sur la page treize ici.\n\nAutre paragraphe de la page treize.";
    const ps = splitIntoPassages(body, { fichier: "x.md", titre: "T" }, "x");
    expect(ps).toHaveLength(1);
    expect(ps[0].texte).not.toContain("[[");
    const label = () => "T";
    const one = verifyAnswer({ statut: "repondu", reponse: "R.", citations: [{ passage_id: "x#1", extrait: "Début de la page douze" }] }, ps, label);
    expect(one.statut === "repondu" && one.citations[0].pages).toEqual([12]);
    const both = verifyAnswer({ statut: "repondu", reponse: "R.", citations: [{ passage_id: "x#1", extrait: "la phrase continue sur la page treize" }] }, ps, label);
    expect(both.statut === "repondu" && both.citations[0].pages).toEqual([12, 13]);
    const next = verifyAnswer({ statut: "repondu", reponse: "R.", citations: [{ passage_id: "x#1", extrait: "Autre paragraphe de la page treize" }] }, ps, label);
    expect(next.statut === "repondu" && next.citations[0].pages).toEqual([13]);
  });
});

describe("modèles", () => {
  it("n'accepte que les modèles autorisés et calcule le coût", async () => {
    const { choisirModele, coutDollars, MODELE_PAR_DEFAUT } = await import("../lib/modeles");
    expect(choisirModele("claude-sonnet-5-5")).toBe("claude-sonnet-5-5");
    expect(choisirModele("un-autre-modele")).toBe(MODELE_PAR_DEFAUT);
    expect(choisirModele(undefined)).toBe(MODELE_PAR_DEFAUT);
    // 1 million de jetons lus en cache + 1 000 jetons de sortie sur Sonnet : 0,10 $ + 0,01 $
    const c = coutDollars("claude-sonnet-5-5", {
      input_tokens: 0,
      output_tokens: 1000,
      cache_read_input_tokens: 1_000_000,
    });
    expect(c).toBeCloseTo(0.11, 6);
  });
});

describe("sujets sensibles (A3)", () => {
  it("reconnaît une citation venant des pages sensibles du livre, et seulement elles", async () => {
    const { estSensible } = await import("../lib/validations");
    expect(estSensible([{ fichier: "al-qawlou-l-jaliyy.md", pages: [43] }])).toBe(true);
    expect(estSensible([{ fichier: "al-qawlou-l-jaliyy.md", pages: [151] }])).toBe(true);
    expect(estSensible([{ fichier: "al-qawlou-l-jaliyy.md", pages: [58, 59] }])).toBe(false);
    expect(estSensible([{ fichier: "autre-livre.md", pages: [43] }])).toBe(false);
  });
});

describe("étiquette sous les citations (A4)", () => {
  it("utilise la forme courte quand l'en-tête la donne", async () => {
    const { passageLabel } = await import("../lib/sources");
    const p = {
      id: "x#1",
      source: { fichier: "x.md", titre: "Titre long", auteur: "Auteur", reference: "Éd.", citation: "Titre, éd. 2012" },
      section: "(Chapitre) des piliers de la prière",
      texte: "…",
    };
    expect(passageLabel(p)).toBe("Titre, éd. 2012 — Chapitre des piliers de la prière");
  });
});

describe("mode test réservé (code CODE_TEST)", () => {
  it("est fermé sans réglage, et n'accepte que le bon code", async () => {
    const { codeTestValide } = await import("../lib/modeles");
    const avant = process.env.CODE_TEST;
    delete process.env.CODE_TEST;
    expect(codeTestValide("1")).toBe(false);
    expect(codeTestValide("")).toBe(false);
    process.env.CODE_TEST = "court";
    expect(codeTestValide("court")).toBe(false); // moins de 8 caractères : refusé
    process.env.CODE_TEST = "un-code-secret-42";
    expect(codeTestValide("un-code-secret-42")).toBe(true);
    expect(codeTestValide("un-code-secret-43")).toBe(false);
    expect(codeTestValide(null)).toBe(false);
    if (avant === undefined) delete process.env.CODE_TEST;
    else process.env.CODE_TEST = avant;
  });
});
