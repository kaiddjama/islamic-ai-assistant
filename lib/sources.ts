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
  citation?: string; // forme courte affichée sous chaque citation (ex. « Al Qawlou l-Jaliyy, éd. 2012 »)
}

export interface Passage {
  id: string; // ex : "fiqh-shafii#12"
  source: SourceMeta;
  section?: string; // titre de la section (## ...)
  texte: string; // texte propre, sans les marqueurs de page
  /** Morceaux du texte avec leur page imprimée (marqueurs [[p. N]] du fichier source). */
  pages?: { page: number; debut: number }[];
  /**
   * Pour chaque marque [arabe] du texte : l'image du passage arabe tel qu'il est imprimé dans le livre
   * (décision de Kaid, 10 déc. 2026 : l'arabe est montré en image découpée du livre, jamais retapé).
   */
  arabe?: ArabeImprime[];
}

export interface ArabeImprime {
  debut: number; // position de la marque [arabe] dans le texte
  page: number; // page imprimée
  image: string; // chemin public de l'image, ex : /arabe/al-qawlou-l-jaliyy/p7-1.png
  /** Référence du verset (ex : « Qour'an, Ach-Choura 42:11 »), seulement si Kaid l'a validée. */
  reference?: string;
}

export const MARQUE_ARABE = "[arabe]";

/**
 * Relie chaque marque [arabe] à son image. La carte (fichier <source>.arabe.json, écrit par
 * scripts/images-arabe.py) donne, page par page et dans l'ordre, l'image de chaque marque.
 */
export function attacherArabe(
  passages: Passage[],
  carte: Record<string, string[]>,
  slug: string,
  references: Record<string, string> = {},
): void {
  const rang: Record<number, number> = {};
  for (const p of passages) {
    const liste: ArabeImprime[] = [];
    let i = p.texte.indexOf(MARQUE_ARABE);
    while (i >= 0) {
      const page = pagesForRange(p, i, i + MARQUE_ARABE.length)[0];
      if (page !== undefined) {
        const k = rang[page] ?? 0;
        rang[page] = k + 1;
        const nom = carte[String(page)]?.[k];
        if (nom) {
          const a: ArabeImprime = { debut: i, page, image: `/arabe/${slug}/${nom}` };
          if (references[nom]) a.reference = references[nom];
          liste.push(a);
        }
      }
      i = p.texte.indexOf(MARQUE_ARABE, i + MARQUE_ARABE.length);
    }
    if (liste.length) p.arabe = liste;
  }
}

const PAGE_MARKER = /\s*\[\[p\. (\d+)\]\]\s*/g;

/** Retire les marqueurs [[p. N]] et note à quel endroit du texte commence chaque page. */
export function extractPages(raw: string, pageAtStart?: number): { texte: string; pages: { page: number; debut: number }[]; lastPage?: number } {
  const pages: { page: number; debut: number }[] = [];
  if (pageAtStart !== undefined) pages.push({ page: pageAtStart, debut: 0 });
  let texte = "";
  let last = 0;
  let current = pageAtStart;
  for (const m of raw.matchAll(PAGE_MARKER)) {
    const before = raw.slice(last, m.index);
    texte += before;
    // un marqueur au milieu d'une phrase remplace un espace
    if (texte.length > 0 && !/\s$/.test(texte)) texte += " ";
    current = Number(m[1]);
    if (pages.length && pages[pages.length - 1].debut === texte.length) pages[pages.length - 1].page = current;
    else pages.push({ page: current, debut: texte.length });
    last = m.index + m[0].length;
  }
  texte += raw.slice(last);
  return { texte: texte.trim(), pages, lastPage: current };
}

/** Page(s) imprimée(s) couvrant l'intervalle [start, end) du texte d'un passage. */
export function pagesForRange(p: Passage, start: number, end: number): number[] {
  if (!p.pages?.length) return [];
  const out: number[] = [];
  p.pages.forEach((seg, i) => {
    const segEnd = i + 1 < p.pages!.length ? p.pages![i + 1].debut : Infinity;
    if (seg.debut < end && segEnd > start && !out.includes(seg.page)) out.push(seg.page);
  });
  return out;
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
  let n = 0;

  let buffer: string[] = [];
  let currentPage: number | undefined;
  let pageAtBufferStart: number | undefined;

  const flush = () => {
    const raw = buffer.join("\n\n").trim();
    if (raw) {
      const { texte, pages } = extractPages(raw, pageAtBufferStart);
      if (texte) passages.push({ id: `${slug}#${++n}`, source, section, texte, ...(pages.length ? { pages } : {}) });
    }
    buffer = [];
    pageAtBufferStart = currentPage;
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
    const marks = [...trimmed.matchAll(PAGE_MARKER)];
    if (marks.length) currentPage = Number(marks[marks.length - 1][1]);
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
      citation: meta.citation,
    };
    const passages = splitIntoPassages(body, source, slug);
    const carteArabe = path.join(/*turbopackIgnore: true*/ dir, `${slug}.arabe.json`);
    // Références des versets validées par Kaid (fichier <source>.references.json, image -> référence).
    const fichierRefs = path.join(/*turbopackIgnore: true*/ dir, `${slug}.references.json`);
    const refs = fs.existsSync(fichierRefs) ? JSON.parse(fs.readFileSync(fichierRefs, "utf8")) : {};
    if (fs.existsSync(carteArabe)) attacherArabe(passages, JSON.parse(fs.readFileSync(carteArabe, "utf8")), slug, refs);
    all.push(...passages);
  }

  if (dir === SOURCES_DIR) cache = all;
  return all;
}

/** Libellé lisible d'un passage, pour l'affichage des références. */
export function passageLabel(p: Passage): string {
  // Forme courte (décision A4 de Kaid, 10 déc. 2026) : « Titre court, édition — Chapitre … ».
  if (p.source.citation) {
    const chapitre = p.section?.replace(/^\(Chapitre\)\s*/, "Chapitre ");
    return chapitre ? `${p.source.citation} — ${chapitre}` : p.source.citation;
  }
  const parts = [p.source.titre];
  if (p.source.auteur) parts.push(p.source.auteur);
  if (p.section) parts.push(p.section);
  if (p.source.reference) parts.push(p.source.reference);
  return parts.join(" — ");
}
