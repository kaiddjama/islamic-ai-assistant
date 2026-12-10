# Assistant IA — Questions sur l'islam

Application web en français qui répond à des questions précises sur l'islam,
**uniquement à partir des sources fournies** dans le dossier `sources/`. École de référence : shafi'ite.
Public : grand public.

**L'assistant n'enseigne pas** (décision de Kaid, 10 décembre 2026) : pas de cours, pas de leçon. C'est une
passerelle vers un savant. À une demande d'enseignement, il répond par une phrase fixe qui renvoie vers un savant.

Si aucune source ne couvre une question, la réponse est toujours :
**« Je ne sais pas, demandez à un savant. »**

## Comment ça marche (en simple)

1. **Les sources** : chaque livre ou document est un fichier texte dans `sources/`
   (le format est expliqué dans `sources/README.md`). Le programme les découpe en petits passages numérotés.
2. **La recherche** : quand quelqu'un pose une question, on choisit les passages à montrer à Claude.
   Tant que les sources ne sont pas trop grandes (environ 150 000 « tokens », soit plusieurs livres),
   on les envoie **toutes**, ce qui est le plus fiable. Au-delà, on garde les passages les plus proches de la question.
3. **La réponse** : Claude (modèle `claude-opus-5-5`) reçoit des règles strictes : ne rien inventer,
   ne pas interpréter, citer chaque affirmation, et répondre « Je ne sais pas » au moindre doute.
4. **Le contrôle** : avant d'afficher la réponse, le programme vérifie que **chaque phrase citée existe
   mot pour mot** dans les sources. Si une seule citation est fausse, toute la réponse est remplacée par
   « Je ne sais pas, demandez à un savant. »
5. **L'affichage** : la réponse est montrée avec, en dessous, chaque extrait cité et sa référence exacte
   (livre, auteur, chapitre, édition).

## Limite honnête

Le contrôle automatique prouve que les **extraits cités** sont réels. Il ne peut pas prouver à 100 %
que la **phrase de résumé** écrite par l'IA les reflète parfaitement. C'est pour ça que les extraits
sont toujours affichés à côté, et qu'il faut tester l'assistant avec des questions préparées avant
de l'ouvrir au public.

## Lancer en local

```bash
npm install
cp .env.example .env.local   # puis coller la clé API Anthropic dans .env.local
npm run dev                  # http://localhost:3000
```

## Commandes utiles

| Commande | Rôle |
|---|---|
| `npm run dev` | Lance l'application en local |
| `npm test` | Vérifie le garde-fou (citations inventées rejetées, etc.) |
| `npm run check-sources` | Compte les sources et signale les en-têtes manquants |
| `npm run build` | Prépare la version de production (ce que fait Vercel) |

## Mise en ligne sur Vercel

L'application n'est **pas ouverte au public** : c'est un test privé, tant que les questions de la partie A
(`docs/questions-pour-kaid.md`) n'ont pas toutes une réponse.

1. Le projet Vercel est relié à ce dépôt GitHub : chaque modification poussée sur `main` redéploie automatiquement.
2. **Protection** : dans *Settings → Deployment Protection*, « Vercel Authentication » doit être réglé sur
   **All Deployments**. Seule une personne connectée au compte Vercel du projet peut alors ouvrir l'application.
   Ne pas changer ce réglage avant la décision d'ouvrir au public.
3. **Clé API** : dans *Settings → Environment Variables*, le propriétaire ajoute lui-même `ANTHROPIC_API_KEY`
   (type « Sensitive », environnement Production). La clé ne doit jamais être écrite dans une conversation,
   un fichier du dépôt ou un message. Après l'ajout, il faut redéployer (*Deployments → … → Redeploy*).
4. **Dépense** : chaque question envoie le livre entier à Claude. Fixer une limite de dépense mensuelle dans la
   console Anthropic (réglages de facturation, limites de dépense). L'application n'a pas encore de limite du
   nombre de questions par jour : c'est à ajouter avant toute ouverture au public.

## Mode test (comparer les modèles)

Réservé au propriétaire (décision de Kaid, 10 déc. 2026). Une seule fois : dans Vercel, Settings → Environment
Variables, ajouter `CODE_TEST` (un code secret d'au moins 8 caractères, Production), puis redéployer.
Ensuite ajouter `?test=<ce code>` à l'adresse : on peut alors choisir Opus 5.5, Sonnet 5.5 ou les deux, et voir
sous chaque réponse le temps et le coût estimé (prix dans `lib/modeles.ts`). Sans le bon code, le serveur refuse
le choix du modèle et ne montre aucun coût ; sans `CODE_TEST` réglé, le mode test est fermé pour tout le monde.
Les questions à poser sont dans `docs/questions-test.md`.

## Organisation du code

```
app/page.tsx          Interface en forme de messagerie (bulles) ; la conversation sert seulement à comprendre une question de suite
app/api/ask/route.ts  Point d'entrée serveur appelé par l'interface
lib/prompt.ts         Règles données à Claude
lib/sources.ts        Lecture et découpage des sources
lib/search.ts         Choix des passages envoyés à Claude
lib/answer.ts         Appel à Claude
lib/verify.ts         Vérification des citations (le garde-fou)
sources/              Les ressources fournies (aujourd'hui : Al Qawlou l-Jaliyy, pages 3 à 183)
connaissance/         Carte de chaque livre : plan, index des termes, renvois écrits dans le livre
docs/                 Rapport de conversion, règles de conduite, questions pour Kaid
scripts/              Outils : contrôle des sources, carte du livre, vérification des citations
tests/                Tests automatiques
```

## Vérifier les documents

```
python3 scripts/carte.py                 # refait le plan et l'index des termes
python3 scripts/verifier-citations.py    # vérifie chaque citation des documents contre le livre
npm test                                 # refait le même contrôle avec le code de l'application
```

Règle du projet : aucun lien entre deux passages n'est ajouté par déduction. Quand un point du livre n'est pas
clair, il est noté dans `docs/questions-pour-kaid.md` et l'assistant répond « Je ne sais pas, demandez à un savant. »
