import type { Passage } from "./sources";

/** Réponse obligatoire quand aucune source ne couvre la question. */
export const JE_NE_SAIS_PAS = "Je ne sais pas, demandez à un savant.";

export interface Citation {
  passage_id: string;
  extrait: string;
}

export interface ModelAnswer {
  statut: "repondu" | "inconnu";
  reponse: string;
  citations: Citation[];
}

export interface VerifiedCitation extends Citation {
  label: string;
}

export type VerifiedAnswer =
  | { statut: "repondu"; reponse: string; citations: VerifiedCitation[] }
  | { statut: "inconnu"; reponse: string; raison: string };

const MIN_EXTRAIT_CHARS = 15;

/** Compare deux textes en ignorant majuscules, espaces multiples et variantes d'apostrophes/guillemets. */
export function looseText(s: string): string {
  return s
    .toLowerCase()
    .replace(/[‘’ʼ`´]/g, "'")
    .replace(/[“”«»]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/\s+/g, " ")
    .trim();
}

export function unknown(raison: string): VerifiedAnswer {
  return { statut: "inconnu", reponse: JE_NE_SAIS_PAS, raison };
}

/**
 * Le garde-fou principal : une réponse n'est montrée que si CHAQUE citation
 * renvoie à un passage réellement envoyé ET que l'extrait cité s'y trouve mot pour mot.
 * Au moindre doute, on répond "Je ne sais pas, demandez à un savant."
 */
export function verifyAnswer(
  answer: ModelAnswer | null | undefined,
  passagesSent: Passage[],
  labelOf: (p: Passage) => string,
): VerifiedAnswer {
  if (!answer) return unknown("réponse illisible");
  if (answer.statut !== "repondu") return unknown("le modèle n'a pas trouvé de source");
  if (!answer.reponse?.trim()) return unknown("réponse vide");
  if (!answer.citations?.length) return unknown("aucune citation");

  const byId = new Map(passagesSent.map((p) => [p.id, p]));
  const verified: VerifiedCitation[] = [];

  for (const c of answer.citations) {
    const passage = byId.get(c.passage_id);
    if (!passage) return unknown(`passage inconnu : ${c.passage_id}`);
    const extrait = c.extrait?.trim() ?? "";
    if (extrait.length < MIN_EXTRAIT_CHARS) return unknown(`extrait trop court : ${c.passage_id}`);
    if (!looseText(passage.texte).includes(looseText(extrait))) {
      return unknown(`extrait introuvable mot pour mot dans ${c.passage_id}`);
    }
    verified.push({ passage_id: c.passage_id, extrait, label: labelOf(passage) });
  }

  return { statut: "repondu", reponse: answer.reponse.trim(), citations: verified };
}
