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
