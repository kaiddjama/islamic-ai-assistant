# Rapport de conversion — « Al Qawlou l-Jaliyy » (édition française 2012)

## Ce qui a été fait

- Le PDF (185 pages) a été converti en un fichier texte : `sources/al-qawlou-l-jaliyy.md`.
- Pages reprises : 3 à 183 (tout le contenu). Pages laissées de côté : 1–2 (titre, éditeur) et 184–185
  (tableaux de translittération).
- 38 sections : l'introduction, puis les 37 chapitres avec les titres du livre. 303 paragraphes.
- Chaque page porte une marque invisible pour l'utilisateur (`[[p. 141]]`) : c'est ce qui permet d'afficher le
  numéro de page imprimé sous chaque citation.
- Les parenthèses du livre sont gardées : elles entourent le texte d'origine (imprimé en couleur dans le livre),
  le reste est le commentaire.

## Comment la fidélité a été vérifiée

1. Le texte a été extrait avec deux outils différents, puis comparé **lettre par lettre** sur les pages 3 à 183 :
   197 120 lettres d'un côté, 197 162 de l'autre. Les 21 écarts ont tous été examinés et expliqués (numéros de page
   imprimés, parenthèses appartenant à un passage en arabe, ordre de lecture de trois pages, un chiffre de note).
   Aucune lettre du texte français ne diffère.
2. Les coupures de mots en fin de ligne ont été relues une par une (52 mots recollés, 62 traits d'union gardés).
3. Les espaces entre les mots sont ceux du fichier PDF lui-même, y compris ses défauts (question B5 : Kaid a décidé le 10 décembre 2026 de ne rien corriger).
4. Plusieurs pages ont été comparées à l'œil avec l'image de la page (p. 3, 6, 10, 84).
5. J'ai lu le livre en entier, de la page 3 à la page 183.

## Limites connues (dites honnêtement)

- **L'arabe n'est pas repris.** Les passages en écriture arabe sont remplacés par `[arabe]`. La transcription en
  lettres latines et la traduction française du livre sont gardées. (Question A5.)
- **Les lettres soulignées** de la transcription (qui distinguent certaines lettres arabes) ne sont pas conservées :
  un fichier texte ne garde pas le soulignement.
- **La couleur** (texte d'origine en couleur, commentaire en noir) n'est pas conservée : seules les parenthèses
  marquent la différence.
- **Une note de bas de page** (p. 132) n'a pas été retrouvée. (Question B3 : Kaid a décidé le 10 décembre 2026 de la laisser absente.)
- **Aucune vraie réponse de l'assistant n'a pu être testée** : il faut une clé API Anthropic, que je n'ai pas ici.
  Les programmes de contrôle (citations, pages, rejet des réponses non conformes) sont testés, eux.

## La « carte » du livre (dossier `connaissance/al-qawlou-l-jaliyy/`)

- `plan.md` : les 38 sections avec leurs pages.
- `index-des-termes.md` : 91 termes du livre avec toutes les pages où chacun apparaît (recherche mécanique).
- `renvois.md` : les endroits où le livre dit lui-même « comme on l'a vu précédemment » ou « plus loin », avec les
  deux passages cités. Aucun lien n'a été ajouté par déduction.

## Contrôle automatique des citations

`python3 scripts/verifier-citations.py` relit tous les documents de `docs/` et `connaissance/` et vérifie que chaque
citation existe mot pour mot dans le livre, à la page indiquée. Résultat actuel : toutes les citations sont exactes.
