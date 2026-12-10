/**
 * Modèles Claude autorisés et leurs prix (dollars par million de jetons, décembre 2026).
 * Sert au mode test : comparer Opus et Sonnet sur les mêmes questions, avec le coût de chaque réponse.
 * Prix à revérifier sur la page de tarifs d'Anthropic s'ils changent.
 */
export interface Modele {
  id: string;
  nom: string;
  entree: number; // jetons d'entrée normaux
  sortie: number; // jetons de sortie (dont la réflexion)
  cacheEcriture: number; // écriture en cache (5 minutes) = 1,25 × l'entrée
  cacheLecture: number; // lecture du cache
}

export const MODELES: Record<string, Modele> = {
  "claude-opus-5-5": { id: "claude-opus-5-5", nom: "Opus 5.5", entree: 4, sortie: 20, cacheEcriture: 5, cacheLecture: 0.2 },
  "claude-sonnet-5-5": {
    id: "claude-sonnet-5-5",
    nom: "Sonnet 5.5",
    entree: 2,
    sortie: 10,
    cacheEcriture: 2.5,
    cacheLecture: 0.1,
  },
};

/**
 * Mode test réservé à Kaid (décision du 10 déc. 2026, quand l'app a été ouverte aux testeurs).
 * Il ne marche qu'avec le code secret CODE_TEST que Kaid met lui-même dans Vercel (au moins 8 caractères).
 * Sans ce réglage, le mode test est fermé pour tout le monde.
 */
export function codeTestValide(code: unknown): boolean {
  const attendu = process.env.CODE_TEST ?? "";
  if (attendu.length < 8 || typeof code !== "string" || code.length !== attendu.length) return false;
  let diff = 0;
  for (let i = 0; i < attendu.length; i++) diff |= attendu.charCodeAt(i) ^ code.charCodeAt(i);
  return diff === 0;
}

export const MODELE_PAR_DEFAUT = process.env.CLAUDE_MODEL || "claude-opus-5-5";

/** Renvoie le modèle demandé s'il est autorisé, sinon le modèle par défaut. */
export function choisirModele(demande: unknown): string {
  return typeof demande === "string" && demande in MODELES ? demande : MODELE_PAR_DEFAUT;
}

export interface Usage {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens?: number | null;
  cache_read_input_tokens?: number | null;
}

/** Coût estimé d'un appel, en dollars. Renvoie null si le modèle n'est pas dans la liste des prix. */
export function coutDollars(modele: string, u: Usage): number | null {
  const m = MODELES[modele];
  if (!m) return null;
  const total =
    u.input_tokens * m.entree +
    (u.cache_creation_input_tokens ?? 0) * m.cacheEcriture +
    (u.cache_read_input_tokens ?? 0) * m.cacheLecture +
    u.output_tokens * m.sortie;
  return total / 1_000_000;
}
