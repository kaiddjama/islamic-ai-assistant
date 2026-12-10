import fs from "node:fs";
import path from "node:path";

/**
 * Une "source" = un fichier fourni par Kaid dans le dossier sources/.
 * Un "passage" = un petit morceau de cette source, que l'assistant peut citer.
 */
export interface SourceMeta {
  fichier: string;
  titre: string;
  auteur?: string;
  reference?: string; // édition, tome, traducteur, lien...
  type?: string; // coran | hadith | fiqh | autre
}

export interface Passage {
  id: string; // ex : "fiqh-shafii#12"
  source: SourceMeta;
  section?: string; // titre de la section (## ...)
  texte: string;
}

const SOURCES_DIR = path.join(process.cwd(), "sources");
const MAX_PASSAGE_CHARS = 1500;

/** Lit l'en-tête "--- clé: valeur ---" en haut d'un fichier. */
export function parseFrontMatter(raw: string): { meta: Record<string, string>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { meta: {}, body: raw };
  const meta: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  return { meta, body: raw.slice(match[0].length) };
}

/** Découpe un texte en passages : une section par titre "## ...", puis par paragraphes si trop long. */
export function splitIntoPassages(body: string, source: SourceMeta, slug: string): Passage[] {
  const passages: Passage[] = [];
  let section: string | undefined;
  let buffer: string[] = [];
  let n = 0;

  const flush = () => {
    const texte = buffer.join("\n\n").trim();
    if (texte) passages.push({ id: `${slug}#${++n}`, source, section, texte });
    buffer = [];
  };

  for (const block of body.split(/\r?\n\s*\r?\n/)) {
    const trimmed = block.trim();
    if (!trimmed) continue;
    const heading = trimmed.match(/^#{1,6}\s+(.+)$/);
    if (heading && !trimmed.includes("\n")) {
      flush();
      section = heading[1].trim();
      continue;
    }
    const currentLength = buffer.join("\n\n").length;
    if (currentLength > 0 && currentLength + trimmed.length > MAX_PASSAGE_CHARS) flush();
    buffer.push(trimmed);
  }
  flush();
  return passages;
}

let cache: Passage[] | null = null;

/** Charge toutes les sources. Les fichiers commençant par "_" sont ignorés (exemples, brouillons). */
export function loadPassages(dir: string = SOURCES_DIR): Passage[] {
  if (cache && dir === SOURCES_DIR) return cache;
  // turbopackIgnore : le dossier sources/ est déjà embarqué via next.config.ts.
  if (!fs.existsSync(/*turbopackIgnore: true*/ dir)) return [];

  const files = fs
    .readdirSync(/*turbopackIgnore: true*/ dir)
    .filter((f) => /\.(md|txt)$/i.test(f) && !f.startsWith("_") && f.toLowerCase() !== "readme.md")
    .sort();

  const all: Passage[] = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(/*turbopackIgnore: true*/ dir, file), "utf8");
    const { meta, body } = parseFrontMatter(raw);
    const slug = file.replace(/\.(md|txt)$/i, "");
    const source: SourceMeta = {
      fichier: file,
      titre: meta.titre || slug,
      auteur: meta.auteur,
      reference: meta.reference,
      type: meta.type,
    };
    all.push(...splitIntoPassages(body, source, slug));
  }

  if (dir === SOURCES_DIR) cache = all;
  return all;
}

/** Libellé lisible d'un passage, pour l'affichage des références. */
export function passageLabel(p: Passage): string {
  const parts = [p.source.titre];
  if (p.source.auteur) parts.push(p.source.auteur);
  if (p.section) parts.push(p.section);
  if (p.source.reference) parts.push(p.source.reference);
  return parts.join(" — ");
}
