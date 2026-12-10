# Outils de conversion du PDF (archive)

Ces programmes ont servi une fois, pour convertir le PDF de « Al Qawlou l-Jaliyy » en `sources/al-qawlou-l-jaliyy.md`.
Ils sont gardés pour mémoire et pour pouvoir refaire ou contrôler la conversion. Ils attendent le PDF dans
`/tmp/pdfwork/src.pdf` et demandent `pdfplumber` et `pdftotext` (poppler).

- `assemble.py` : la conversion elle-même (texte latin page par page, paragraphes, coupures de mots, marque `[arabe]`).
- `verify.py` : comparaison lettre par lettre avec un second outil d'extraction.
- `tomd.py` : mise au format `sources/` (chapitres, marques de page).
- les autres fichiers sont des étapes d'essai.

Quatre mots ont ensuite été corrigés à la main dans le fichier final (espace en trop au milieu du mot, dû à un
trait d'union invisible du PDF) : « volontairement » (p. 28), « véritablement » (p. 34), « jadha^atou » (p. 102),
« ‘ajnabiyyah » (p. 164).
