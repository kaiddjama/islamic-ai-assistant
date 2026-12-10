import { pagesForRange, type Passage } from "./sources";

/** Réponse obligatoire quand aucune source ne couvre la question. */
export const JE_NE_SAIS_PAS = "Je ne sais pas, demandez à un savant.";

/**
 * Réponse fixe quand on demande à l'assistant d'enseigner (cours, leçon, « apprends-moi »).
 * Décision de Kaid (10 déc. 2026) : l'assistant n'enseigne pas, il répond seulement à des questions
 * et renvoie vers un savant.
 */
export const PAS_D_ENSEIGNEMENT =
  "Cet assistant n'enseigne pas. Posez une question précise, ou adressez-vous à un savant pour apprendre ce sujet.";

/**
 * Réponse fixe quand une question de suite (« et pour la femme ? ») ne dit pas clairement à quoi elle se rapporte.
 * Décision de Kaid (10 déc. 2026) : le chat se souvient de la conversation ; mais au moindre doute
 * l'assistant demande de reformuler au lieu de deviner.
 */
export const PRECISION_NECESSAIRE =
  "Je ne suis pas sûr de comprendre à quoi se rapporte votre question. Pouvez-vous l'écrire en entier, en reprenant le sujet ?";

export interface Citation {
  passage_id: string;
  extrait: string;
}

export interface ModelAnswer {
  statut: "repondu" | "inconnu" | "enseignement" | "precision";
  reponse: string;
  citations: Citation[];
}

export interface VerifiedCitation extends Citation {
  label: string;
  pages: number[]; // page(s) imprimée(s) du livre où se trouve l'extrait
  /** Images de l'arabe imprimé contenu dans l'extrait (une fois chacune, dans l'ordre). */
  arabe?: { image: string; page: number; reference?: string }[];
}

export type VerifiedAnswer =
  | { statut: "repondu"; reponse: string; citations: VerifiedCitation[] }
  | { statut: "inconnu"; reponse: string; raison: string }
  | { statut: "enseignement"; reponse: string }
  | { statut: "precision"; reponse: string };

const MIN_EXTRAIT_CHARS = 15;

/**
 * Version "souple" d'un texte pour la comparaison : ignore majuscules, espaces et
 * variantes d'apostrophes/guillemets. Renvoie aussi, pour chaque caractère gardé,
 * sa position dans le texte d'origine (pour retrouver la page).
 */
export function looseWithMap(s: string): { text: string; map: number[] } {
  let text = "";
  const map: number[] = [];
  for (let i = 0; i < s.length; i++) {
    let ch = s[i].toLowerCase();
    if (/\s/.test(ch)) continue; // les espaces sont ignorés
    if (/[\u2018\u2019\u02bc`´]/.test(ch)) ch = "'";
    else if (/[\u201c\u201d«»]/.test(ch)) ch = '"';
    else if (/[\u2013\u2014]/.test(ch)) ch = "-";
    else if (ch === "\u2026") ch = "...";
    for (const c of ch) {
      text += c;
      map.push(i);
    }
  }
  return { text, map };
}

export function looseText(s: string): string {
  return looseWithMap(s).text;
}

export function unknown(raison: string): VerifiedAnswer {
  return { statut: "inconnu", reponse: JE_NE_SAIS_PAS, raison };
}

/** Les images d'arabe imprimé dont la marque [arabe] se trouve dans l'extrait. */
export function arabeDansExtrait(
  p: Passage,
  start: number,
  end: number,
): { arabe?: { image: string; page: number; reference?: string }[] } {
  const vues = new Set<string>();
  const arabe: { image: string; page: number; reference?: string }[] = [];
  for (const a of p.arabe ?? []) {
    if (a.debut >= start && a.debut < end && !vues.has(a.image)) {
      vues.add(a.image);
      arabe.push(a.reference ? { image: a.image, page: a.page, reference: a.reference } : { image: a.image, page: a.page });
    }
  }
  return arabe.length ? { arabe } : {};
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
  // Demande de cours ou de leçon : jamais de texte libre du modèle, seulement la phrase fixe.
  if (answer.statut === "enseignement") return { statut: "enseignement", reponse: PAS_D_ENSEIGNEMENT };
  if (answer.statut === "precision") return { statut: "precision", reponse: PRECISION_NECESSAIRE };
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
    const hay = looseWithMap(passage.texte);
    const needle = looseText(extrait);
    const at = hay.text.indexOf(needle);
    if (at < 0) return unknown(`extrait introuvable mot pour mot dans ${c.passage_id}`);
    const start = hay.map[at];
    const end = hay.map[at + needle.length - 1] + 1;
    // On affiche le texte du livre lui-même (pas la copie du modèle), avec sa page.
    verified.push({
      passage_id: c.passage_id,
      extrait: passage.texte.slice(start, end),
      label: labelOf(passage),
      pages: pagesForRange(passage, start, end),
      ...arabeDansExtrait(passage, start, end),
    });
  }

  return { statut: "repondu", reponse: answer.reponse.trim(), citations: verified };
}
