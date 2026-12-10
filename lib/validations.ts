/**
 * Points du livre que Kaid a tranchés lui-même (il a étudié auprès d'un savant).
 * Chaque point dit seulement comment lire des passages du livre : il n'ajoute aucune règle nouvelle.
 * Ajouter un point uniquement sur décision de Kaid, avec la date.
 */
export const VALIDATIONS_KAID: string[] = [
  // B1 — décision de Kaid du 10 décembre 2026 (« 7 ans ordonner, 10 ans corriger »).
  "Âge de l'enfant et prière : la p. 52 (ordonner la prière à partir de sept ans lunaires) et la p. 112 (corriger à partir de dix ans lunaires) ne se contredisent pas. Pour une question sur ce sujet, cite les deux passages côte à côte.",
  // B2 — décision de Kaid du 10 décembre 2026 (« je ne sais pas »).
  "Phrase inachevée des p. 143-144 (« Mais si la femme apostasie et reste apostate jusqu'à la fin de la période d'attente post maritale. ») : elle ne dit pas ce qu'il advient de la compensation de séparation dans ce cas. Sur ce cas précis, statut = \"inconnu\".",
];

export function formatValidations(): string {
  if (VALIDATIONS_KAID.length === 0) return "";
  return (
    "\n\nPrécisions validées par Kaid, le responsable des sources. Elles disent seulement comment lire certains passages ; " +
    "tu cites toujours le livre lui-même, jamais ces précisions :\n" +
    VALIDATIONS_KAID.map((v) => `- ${v}`).join("\n")
  );
}

/**
 * A3 — décision de Kaid du 10 décembre 2026 (« Répondre + voyez un savant ») : sur les sujets sensibles,
 * l'assistant répond avec le livre et ajoute toujours un renvoi vers un savant pour le cas de la personne.
 * Le sujet est reconnu de façon mécanique : une réponse est « sensible » dès qu'une citation vient de ces pages.
 * p. 25 à 41 : paroles et actes de mécréance ; p. 42 à 44 : jugements de l'apostat ;
 * p. 11, 13, 28, 30, 151 : personnes ou groupes nommés.
 */
export const PAGES_SENSIBLES: Record<string, number[]> = {
  "al-qawlou-l-jaliyy.md": [11, 13, 28, 30, 151, ...Array.from({ length: 20 }, (_, i) => 25 + i)],
};

export const AVERTISSEMENT_SENSIBLE =
  "Sujet sensible : ce qui précède rapporte seulement le texte du livre. Pour votre cas ou celui d'une personne, demandez à un savant.";

export function estSensible(citations: { fichier: string; pages: number[] }[]): boolean {
  return citations.some((c) => c.pages.some((p) => (PAGES_SENSIBLES[c.fichier] ?? []).includes(p)));
}
