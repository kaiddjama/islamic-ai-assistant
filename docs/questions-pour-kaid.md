# Questions pour Kaid — « Al Qawlou l-Jaliyy »

Règle suivie : quand quelque chose n'est pas clair, je pose la question, je ne déduis rien.
Les citations sont vérifiées par programme (mot pour mot, à la page indiquée).

Pour répondre vite : tu peux écrire le numéro et ta réponse, par exemple « A3 : renvoyer vers un savant ».

## A. Décisions à prendre avant toute mise en ligne

**A1. Transmission auprès d'un savant. RÉGLÉ le 10 décembre 2026.** Le livre demande d'apprendre « par transmission » :

> en le prenant par transmission et en l’étudiant et en en révisant les diverses questions jusqu’à les mémoriser — p. 5

> et par transmission orale (auprès d’un savant scrupuleux et pieux) — p. 141

Décision de Kaid, dans ses mots : « no teaching then just question, you are just the gateway to a scholar you
won't teach ». Ce qui a été fait : le mode « Apprendre un sujet » est retiré ; l'assistant répond seulement à une
question précise ; à une demande de cours il répond par une phrase fixe qui renvoie vers un savant ; l'écran présente
l'assistant comme une passerelle vers un savant. Kaid a aussi choisi, le 10 décembre 2026, de ne nommer aucun savant
précis : l'écran dit seulement « un savant » (choix « No name, just 'un savant' »). Reste à confirmer : le texte exact
des phrases affichées.

**A2. Autorisation de l'éditeur. RÉGLÉ le 10 décembre 2026.** Le livre est publié par DARUL-MASHARI^ (Beyrouth, 2012). L'application affiche
des extraits du livre et envoie son texte au service Claude à chaque question. As-tu l'autorisation de l'éditeur ou
de l'association pour cet usage ? Je n'ai pas trouvé de passage du livre qui parle de ce cas précis, je ne peux donc
pas dire ce que le livre en dit : c'est une étape à vérifier de ton côté.
Réponse de Kaid : « Oui, j'ai l'accord ». Il garde la trace écrite de cet accord.

**A3. Sujets sensibles. RÉGLÉ le 10 décembre 2026.** Le livre contient des jugements que l'assistant, tel qu'il est réglé aujourd'hui,
répéterait au public si on lui pose la question :

- les jugements de l'apostat (p. 42–44) et la longue liste des paroles et actes de mécréance (p. 25–41) ;
- des personnes ou groupes nommés comme ayant contredit la vérité : Ibn Taymiyah (p. 11 et 30), les mou^tazilah
  (p. 13), Sayyid Sabiq (p. 28), Sayyid Qoutb et Al-Hallaj (p. 151).

Que doit faire l'assistant sur ces sujets ? Trois choix possibles :
(a) répondre comme pour le reste, avec les citations du livre ;
(b) répondre avec les citations, et ajouter toujours « demandez à un savant pour votre cas » ;
(c) répondre « Je ne sais pas, demandez à un savant. »
Décision de Kaid : choix (b), « Répondre + voyez un savant ». Quand une réponse cite une de ces pages, l'écran ajoute
en rouge : « Sujet sensible : ce qui précède rapporte seulement le texte du livre. Pour votre cas ou celui d'une
personne, demandez à un savant. » (`lib/validations.ts`)

**A4. Auteur à afficher. RÉGLÉ le 10 décembre 2026.** Les pages du livre ne nomment pas l'auteur du commentaire. La page de titre nomme la
« Section des Recherches et des Etudes Islamiques de l’Association des Projets de Bienfaisance Islamiques », et le
texte d'origine est attribué ainsi :

> (Nous l’avons intitulé : L’Abrégé de ^Abdou l-Lahi l-Harariyy rassemblant la Connaissance Indispenable de la Religion) — p. 5

Sous chaque citation, l'application affiche aujourd'hui le titre, la Section comme auteur, l'édition 2012 et la
page. Décision de Kaid : « Version courte ». Sous chaque citation : « Al Qawlou l-Jaliyy, éd. 2012 — Chapitre … — p. N »,
sans le nom de la Section.

**A5. Texte arabe. RÉGLÉ le 10 décembre 2026.** Les passages en écriture arabe (versets, hadiths, noms) n'ont pas pu être lus de façon sûre
dans le PDF (les polices arabes du fichier ne donnent pas les vraies lettres). Je les ai remplacés par la marque
`[arabe]` et j'ai gardé la transcription en lettres latines et la traduction française du livre. Trois choix :
(a) rester ainsi ; (b) tu me fournis le texte du livre dans un fichier où l'arabe est lisible (Word par exemple) ;
(c) on laisse l'arabe de côté définitivement. Je ne recopie pas l'arabe « de mémoire » : ce serait inventer.
Décision de Kaid : (a), garder la marque `[arabe]`, la transcription latine et le français du livre.

**A6. Images, sons, questions des utilisateurs. RÉGLÉ le 10 décembre 2026.** Par précaution, l'application n'a aucune image d'être vivant,
aucun son, et ne garde pas les questions des utilisateurs (détail et passages dans `regles-de-conduite.md`,
partie 2). Décision de Kaid : « Oui, les trois ».

**A7. Relecture par un savant.** Avant d'ouvrir au public, il faudrait une liste de questions test (30 à 50) dont
les réponses de l'assistant sont relues par toi ou par un savant. Qui fera cette relecture ?

## B. Points du texte qui ne sont pas clairs (je n'ai rien deviné)

**B1. Dix ans (p. 112). RÉGLÉ le 10 décembre 2026.** Le livre renvoie au « chapitre de la prière », mais je n'y trouve que sept ans :

> et de les corriger s’ils l’abandonnent à partir de dix ans lunaires comme on l’a vu dans le chapitre de la prière. — p. 112

> quand ils atteignent (l’âge de sept ans lunaires) — p. 52

Les mots « dix ans » n'apparaissent qu'à la page 112. Décision de Kaid (il a étudié auprès d'un savant) : « 7 ans
ordonner, 10 ans corriger ». Les deux pages sont justes ; l'assistant cite les deux côte à côte (`lib/validations.ts`).

**B2. Phrase inachevée (p. 143–144). RÉGLÉ le 10 décembre 2026.** Cette phrase n'a pas de fin : elle ne dit pas ce qui se passe dans ce cas.

> Mais si la femme apostasie et reste apostate jusqu’à la — p. 143

> fin de la période d’attente post maritale. — p. 144

Décision de Kaid : « je ne sais pas ». Sur ce cas (la compensation de séparation quand l'épouse apostasie et le
reste jusqu'à la fin de la période d'attente), l'assistant répond « Je ne sais pas, demandez à un savant. »

**B3. Note de bas de page (p. 132). RÉGLÉ le 10 décembre 2026.** Il y a un petit « 1 » après une parole, mais je n'ai
trouvé aucun texte de note dans le fichier :

> « Apprenez et enseignez à vos familles le bien »1. — p. 132

Décision de Kaid : la note reste absente. L'assistant n'en dit rien.

**B4. Symbole mal placé ? (p. 128). RÉGLÉ le 10 décembre 2026.** Le symbole ﷺ apparaît après le nom de Allah. Je l'ai
gardé tel qu'imprimé :

> avant de savoir ce que Allah ta^ala ﷺ a rendu licite et illicite — p. 128

Décision de Kaid : le symbole reste tel qu'imprimé.

**B5. Fautes de frappe probables, gardées telles quelles. RÉGLÉ le 10 décembre 2026.**

> comme le ˆasr ou la prière du douha — p. 80

> ([,] à ceux qui sont en rituel-comme pour ceux qui n’y sont pas engagés) — p. 126

> (et-toute marche pour faire un péché) — p. 172

> (ou arrêter un hajj-ou une ^oumrah surérogatoires) — p. 174

Dans le fichier du livre, certains mots sont aussi collés ou coupés, par exemple :

> (d’entrer dans la religion del’Islam) — p. 6

> le Seigneur des mon des — p. 3

Décision de Kaid : aucune correction, ni des espaces ni des traits d'union. Les citations affichées reprennent donc
ces défauts, exactement comme dans le fichier du livre.

**B6. Mesures anciennes. RÉGLÉ le 10 décembre 2026.** Le livre définit le moudd, le sa^, le wasq, le mithqal avec ses
propres mots, sans donner de kilos ni de grammes. Décision de Kaid : l'assistant ne convertit pas en kilos ni en
grammes (ce serait ajouter au livre).

**B7. Détails renvoyés à d'autres livres. RÉGLÉ le 10 décembre 2026.** Le livre dit que certains détails sont ailleurs :

> le détail figurant dans des livres plus détaillés que ce résumé (moukhtasar). — p. 103

> On en prend connaissance dans des livres plus détaillés. — p. 107

Décision de Kaid : sur ces détails, l'assistant répond « Je ne sais pas, demandez à un savant. »

**B8. Liste des renvois.** Le fichier `connaissance/al-qawlou-l-jaliyy/renvois.md` contient 17 endroits où le livre
dit « comme on l'a vu précédemment ». Pour 13 d'entre eux, le livre ne dit pas la page : j'ai retrouvé le passage
par les mêmes mots. Peux-tu valider cette liste ? L'assistant ne s'en sert pas tant que tu ne l'as pas validée.

**B9. Pages non reprises. RÉGLÉ le 10 décembre 2026.** Les pages 1–2 (titre, éditeur) et 184–185 (tableaux de translittération) ne sont pas
dans les sources de l'assistant. Décision de Kaid : elles restent en dehors.

## C. Ce qu'il me faut toujours de ta part pour avancer

- **C1.** Créer le dépôt GitHub privé vide `islamic-ai-assistant` (sur github.com/new), puis me dire « c'est fait ».
  Je ne peux pas le créer moi-même depuis ici.
- **C2.** Une clé API Anthropic (à mettre toi-même dans Vercel, jamais dans la conversation). Sans clé, je n'ai pas
  pu tester une seule vraie réponse de l'assistant : tout le reste est testé, pas cela.
- **C3.** Une limite d'usage (nombre de questions par jour) pour éviter une facture surprise.
- **C4.** Les autres ressources que tu veux ajouter, s'il y en a.
