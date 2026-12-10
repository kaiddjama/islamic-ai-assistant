import fs from "node:fs";
import path from "node:path";
import { FULL_CORPUS_CHAR_LIMIT } from "../lib/search";
import { loadPassages, parseFrontMatter } from "../lib/sources";

const dir = path.join(process.cwd(), "sources");
const files = fs
  .readdirSync(dir)
  .filter((f) => /\.(md|txt)$/i.test(f) && !f.startsWith("_") && f.toLowerCase() !== "readme.md");

let problems = 0;
for (const f of files) {
  const { meta } = parseFrontMatter(fs.readFileSync(path.join(dir, f), "utf8"));
  for (const key of ["titre", "auteur", "reference"]) {
    if (!meta[key]) {
      console.warn(`⚠️  ${f} : « ${key} » manquant dans l'en-tête`);
      problems++;
    }
  }
}

const passages = loadPassages(dir);
const chars = passages.reduce((s, p) => s + p.texte.length, 0);
console.log(`${files.length} fichier(s), ${passages.length} passage(s), ${chars.toLocaleString("fr-FR")} caractères.`);
console.log(
  chars <= FULL_CORPUS_CHAR_LIMIT
    ? "→ Toutes les sources seront envoyées à chaque question (mode le plus fiable)."
    : "→ Sources volumineuses : seuls les passages les plus proches de la question seront envoyés.",
);
if (problems) process.exitCode = 1;
