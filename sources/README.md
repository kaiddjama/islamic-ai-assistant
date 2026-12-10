# Dossier des sources

C'est ici que vont **toutes** les ressources sur lesquelles l'assistant a le droit de s'appuyer.
L'assistant ne répond qu'à partir de ce qui se trouve dans ce dossier. S'il est vide, ou si aucune source ne
couvre la question, l'assistant répond « Je ne sais pas, demandez à un savant. »

Source présente : `al-qawlou-l-jaliyy.md` (Al Qawlou l-Jaliyy, édition française 2012, pages 3 à 183).
Sa conversion est décrite dans `docs/rapport-de-conversion.md`.

## Format d'un fichier

Un fichier texte `.md` (ou `.txt`) par livre, recueil ou document. En haut du fichier, un petit en-tête :

```
---
titre: Titre exact du livre ou du document
auteur: Nom de l'auteur
reference: Édition, traducteur, année, tome (ou lien)
type: coran | hadith | fiqh | autre
citation: Forme courte affichée sous chaque citation (facultatif), ex. « Al Qawlou l-Jaliyy, éd. 2012 »
---

## Titre de la première section (ex. : Chapitre des ablutions)

Texte de la section, copié tel quel depuis la source.

## Titre de la section suivante

...
```

- Chaque titre `## ...` crée une section. Le titre de section apparaît dans la référence affichée à l'utilisateur,
  donc il est utile d'y mettre le chapitre, le numéro de hadith ou la sourate et le verset.
- Le texte doit être copié **sans modification** : l'assistant doit citer des phrases mot pour mot,
  et un programme vérifie que la phrase citée existe vraiment dans le fichier.
- Numéros de page : une marque `[[p. 141]]` placée dans le texte indique que ce qui suit se trouve à la page 141
  du livre imprimé. Elle n'est jamais montrée à l'utilisateur ; elle sert à afficher « p. 141 » sous la citation.
- `[arabe]` remplace un passage en écriture arabe qui n'a pas pu être repris de façon sûre.
- Les fichiers dont le nom commence par `_` sont ignorés (voir `_exemple-format.md`).

## Vérifier les sources

```
npm run check-sources
```

Affiche combien de fichiers et de passages ont été trouvés, et signale les en-têtes manquants.
