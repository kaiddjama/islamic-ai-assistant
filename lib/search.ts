import type { Passage } from "./sources";

/**
 * Choix des passages envoyés à Claude.
 *
 * - Si toutes les sources tiennent dans la limite, on envoie TOUT (le plus fiable :
 *   rien ne peut être "raté" par la recherche).
 * - Sinon, on garde les passages qui partagent le plus de mots avec la question.
 *   C'est une recherche par mots-clés simple ; elle pourra être remplacée plus tard
 *   par une recherche "par le sens" (embeddings) si les sources deviennent très grandes.
 */

// Environ 4 caractères par token : 600 000 caractères ≈ 150 000 tokens.
export const FULL_CORPUS_CHAR_LIMIT = 600_000;
const TOP_K = 40;

const STOPWORDS = new Set(
  (
    "le la les un une des du de d l au aux et ou en dans sur pour par avec sans ce cet cette ces " +
    "qui que quoi dont ou est sont etre a ont il elle ils elles on je tu nous vous se sa son ses " +
    "leur leurs mon ma mes ton ta tes ne pas plus moins tres comment pourquoi quand quel quelle " +
    "quels quelles est-ce y a-t-il faut peut doit"
  ).split(/\s+/),
);

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // enlève les accents
    .replace(/[''`]/g, " ")
    .replace(/[^a-z0-9؀-ۿ\s-]/g, " ");
}

export function tokenize(text: string): string[] {
  return normalize(text)
    .split(/[\s-]+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

export function selectPassages(question: string, passages: Passage[]): Passage[] {
  const total = passages.reduce((sum, p) => sum + p.texte.length, 0);
  if (total <= FULL_CORPUS_CHAR_LIMIT) return passages;

  const terms = new Set(tokenize(question));
  if (terms.size === 0) return [];

  // Pondération simple : un mot rare dans les sources compte plus qu'un mot fréquent.
  const docFreq = new Map<string, number>();
  const tokenized = passages.map((p) => new Set(tokenize(`${p.section ?? ""} ${p.texte}`)));
  for (const set of tokenized) for (const t of terms) if (set.has(t)) docFreq.set(t, (docFreq.get(t) ?? 0) + 1);

  const scored = passages
    .map((p, i) => {
      let score = 0;
      for (const t of terms) {
        if (tokenized[i].has(t)) score += Math.log(1 + passages.length / (docFreq.get(t) ?? 1));
      }
      return { p, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, TOP_K).map((s) => s.p);
}
