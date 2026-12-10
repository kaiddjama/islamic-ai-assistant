# Règles de conduite du livre qui touchent notre projet

Kaid a demandé que la conduite enseignée dans « Al Qawlou l-Jaliyy » s'applique à tout le projet, et que je lui
signale tout ce qui irait contre un passage du livre.

Comment lire ce document :

- Chaque citation est copiée du livre et **vérifiée par programme** (mot pour mot, à la page indiquée).
- Je ne tire aucune règle nouvelle. Quand je dis « ce que je fais par précaution », c'est **mon choix de prudence**,
  pas un jugement religieux. C'est à Kaid, ou à un savant, de dire si le passage s'applique vraiment à notre cas.

## Bilan à ce jour

Je n'ai relevé **aucun acte de Kaid** qui contredise clairement un passage du livre.
Deux points demandent une décision **avant la mise en ligne** (partie 1).

## 1. Deux points à trancher avant la mise en ligne

### 1.1 Apprendre la religion par transmission, auprès d'un savant

> (Il convient donc) à quelqu’un de responsable (de lui consacrer) à savoir à ce Moukhtasar (une attention particulière) en le prenant par transmission et en l’étudiant — p. 5

> (qu’il apprenne) des connaissances de la religion ce dont il a besoin, afin qu’il sache (ce qui est licite et illicite) parmi les transactions, avant de s’y engager, et par transmission orale (auprès d’un savant scrupuleux et pieux) — p. 141

Lien avec le projet : notre application fait apprendre ce livre au grand public par écrit, à travers une machine.
Le livre, lui, demande de le prendre par transmission auprès d'un savant. Je ne sais pas si une application comme la
nôtre est compatible avec ces passages. **Je ne tranche pas : c'est la question n° 1 pour Kaid.**

### 1.2 Répondre sur la religion sans connaissance

> (donner un avis (fatwa)) dans les questions de religion (sans connaissance) à ce sujet — p. 161

> (mentir au sujet de Allah ou) mentir au sujet (de Son Messager,) ﷺ cela peut-être de la mécréance, que Allah nous en garde, comme d’attribuer à Allah ou à Son Messager ﷺ d’interdire ce dont la personne connaît le caractère licite — p. 159

Lien avec le projet : un assistant automatique peut se tromper. Ce qui est déjà en place pour limiter ce risque :
l'assistant ne répond qu'avec des phrases du livre, un programme rejette toute réponse dont une citation n'est pas
mot pour mot dans le livre, et sinon il répond « Je ne sais pas, demandez à un savant. »
Ce qui manque encore : faire relire par un savant (ou par Kaid) les réponses à une liste de questions test avant
d'ouvrir au public. Sans cette relecture, je ne peux pas garantir que le risque est écarté.

## 2. Passages que j'applique déjà par précaution (à confirmer)

### 2.1 Images d'êtres vivants

> (; figurer un être doté d’une âme) que ce soit en trois dimensions ou pas — p. 167

Ce que je fais par précaution : aucune image, icône ou dessin de personne ou d'animal dans l'application.

### 2.2 Musique

> et écouter (le son des flûtes et du tambûr) parce qu’ils font partie des instruments de musique interdits — p. 165

> (; jouer avec des instruments de divertissement interdits) parmi les instruments de musique — p. 167

Ce que je fais par précaution : aucun son ni musique dans l'application.

### 2.3 Les conversations et les défauts des gens

> (Parmi les péchés de l’oreille, il y a écouter la conversation de gens qui) discutent et ne veulent pas qu’on les entende — p. 165

> épier les défauts des gens) en se renseignant et en surveillant les défauts des gens qu’ils ne veulent pas qu’on découvre — p. 174

Ce que je fais par précaution : notre application ne garde pas les questions des utilisateurs. Pour être exact :
chaque question est envoyée au service Claude (Anthropic) pour produire la réponse, c'est inévitable. Si un jour
on veut garder les questions chez nous (pour améliorer l'assistant), je le demanderai d'abord à Kaid.

### 2.4 Mensonge, tromperie, écrit

> (; le mensonge qui consiste à énoncer) un fait (contraire à la réalité) tout en le sachant, que l’on soit sérieux ou en plaisantant — p. 157

> ( ; écrire ce qu’il est interdit de dire) comme la médisance et autre, avec n’importe quel moyen d’écriture — p. 168

> ( ; tromper qui est l’opposé de conseiller ; cela comprend) la tromperie (par les gestes,) — p. 168

Ce que je fais par précaution : je dis à Kaid ce qui est vrai, y compris les limites et les erreurs. L'application ne
doit jamais se présenter comme un savant, ni cacher qu'elle est une machine qui peut se tromper.

### 2.5 Respect du Qour’an et des livres de science

> (. Manquer de considération envers le livre du Qour’an (Al-Mous-haf)) et ne pas l’honorer comme il se doit — p. 178

> (envers toute science de la religion), comme envers les livres de fiqh — p. 178

Ce que je fais par précaution : le texte du livre n'est jamais modifié, ni mélangé à de la publicité ou à des
plaisanteries. Les mots arabes que je n'ai pas pu lire de façon sûre ne sont pas réécrits « à peu près ».

### 2.6 Dire la connaissance quand on la demande, ordonner le bien

> (garder pour soi une connaissance obligatoire) qu’il t’est un devoir d’ordre personnel d’enseigner (alors que quelqu’un [la] demande) cette connaissance — p. 163

> (s’abstenir d’intervenir pour ordonner le bien et interdire le mal, sans excuse valable,) — p. 163

Je cite ces passages parce qu'ils parlent d'enseigner. Je ne sais pas s'ils s'appliquent à une application :
à Kaid de le dire.

## 3. Si le projet touche à l'argent (abonnement, dons, publicité, prestataires)

Rien de tout cela n'existe aujourd'hui dans le projet. Ces passages sont à relire le jour où la question se pose.

> (il est du devoir de tout musulman responsable) c’est-à-dire pubère et sain d’esprit (de ne pas s’engager dans une affaire avant de savoir ce que Allah ta^ala ﷺ a rendu licite et illicite — p. 128

> (Le riba est interdit : le pratiquer,) c’est-à-dire passer un tel contrat, (le consommer,) c’est-à-dire en tirer profit, (le prendre, rédiger son contrat) — p. 133

> Il est interdit à chacun des deux contractants (de frauder) en cachant un défaut (ou de duper en mesurant le volume, le poids, la longueur, en comptant ou en mentant ;) — p. 140

> (; priver un salarié de son salaire) auquel il a droit — p. 168

> (tarder à rembourser une dette) et la reporter (bien qu’ayant les moyens c’est-à-dire la capacité,) de s’en acquitter — p. 159

> ( ; s’endetter pour celui qui pense ne pas pouvoir rembourser sa dette grâce à des ressources clairement envisagées) — p. 177

> (; dépenser de l’argent pour un péché) — p. 178

> ([ ; ] aider à commettre un péché) comme apporter de l’alcool à quelqu’un qui veut en boire — p. 175

## 4. Dans notre façon de travailler ensemble

> (Parmi les péchés du cœur, il y a l’insincérité dans les actes de bienfaisance c’est-à-dire les bonnes œuvres) — p. 148

> (c’est refuser la vérité énoncée par quelqu’un d’autre) du fait qu’il est jeune par exemple, tout en sachant qu’il a raison — p. 149

> (; avoir des préjugés contre les esclaves de Allah) sans indice valable. — p. 150

> (Se repentir immédiatement de) tous (ses péchés), que le péché soit grand ou petit (est un devoir pour chaque personne responsable.) — p. 183

Ce que je fais : si je vois une erreur, dans mon travail ou dans le projet, je la signale tout de suite au lieu de
la laisser, et je cite le passage exact si elle touche à l'un des points ci-dessus.

## Ce que ce document n'est pas

Ce n'est pas la liste complète des devoirs et des péchés cités par le livre (chapitres des pages 145 à 183) :
seulement les passages qui m'ont semblé toucher un projet d'application. Si Kaid veut que j'en surveille d'autres,
il suffit de me les indiquer.
