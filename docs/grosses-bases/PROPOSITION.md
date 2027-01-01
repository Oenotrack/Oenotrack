# Grosses bases : ranger une vieille campagne à part, n'envoyer que ce qui a changé

Étude du 31/12/2026, faite avec la 0.223. La 0.223 a seulement accéléré les calculs, sans changer le format enregistré.

**Décision de l'exploitation (31/12/2026) : compresser**, une étape à la fois, avec le message « Mettez cet appareil à jour » sur les appareils en retard.

| Étape | État |
|---|---|
| 0. Garde-fou « version minimale » | **fait en 0.224** : lu partout ; écrit depuis la 0.225 en tête des fichiers compressés |
| 1. Compression, première version (savoir lire) | **fait en 0.224** : ce qui est écrit reste celui de la 0.223 |
| 1. Compression, seconde version (écrire) | **fait en 0.225** pour le dossier relié, voir « Ce qui est fait (0.225) » |
| 2. Changements seuls, 3. Campagne rangée | non décidées |

## Où on en est

Mesures sur des bases fictives : le jeu d'exemple recopié huit fois par campagne, soit environ 2 000 opérations et 2 000 entrées d'hygiène par an, 704 cuves. C'est une grosse maison ; une cave ordinaire en est loin.

| | 5 campagnes | 10 campagnes | 20 campagnes |
|---|---|---|---|
| Opérations | 9 616 | 19 496 | 39 256 |
| Taille de la base (compressée) | 11,2 Mo (0,55) | 21,6 Mo (1,0) | 42,5 Mo (1,9) |
| Ouverture de l'application, avant → après | 1,7 → 1,5 s | 2,4 → 1,7 s | 4,4 → 2,8 s |
| Saisie d'une opération depuis le plan de cave, jusqu'à l'écran à jour | 0,9 → 0,6 s | 1,6 → 1,1 s | 5,2 → 1,7 s |
| La même, processeur quatre fois plus lent (téléphone) | 3,6 → 1,5 s | 7,9 → 3,9 s | non mesuré |
| Rejeu complet | 0,17 → 0,10 s | 0,60 → 0,15 s | 1,9 → 0,34 s |
| Réunion de deux appareils | 0,9 → 0,2 s | 1,8 → 0,4 s | 4,1 → 0,8 s |
| Préparation d'un envoi (empreinte) | 0,21 → 0,14 s | 0,41 → 0,25 s | 0,89 → 0,53 s |

Machine partagée : ces temps varient d'un essai à l'autre, surtout à l'ouverture. L'envoi lui-même dépend de la connexion et n'a pas été mesuré.

Ce qui reste lent tient à une seule cause : **toute la base est écrite, chiffrée et envoyée à chaque enregistrement ou à chaque envoi**, même pour une ligne. Avec le chiffrement de l'équipe, un envoi sous l'ancienne forme pèse un tiers de plus que la base (29 Mo pour dix campagnes) ; compressé, cinq à huit fois moins.

Dans la base de dix campagnes, l'hygiène et les opérations font les deux tiers du poids.

## Trois étapes, de la plus sûre à la plus profonde

### Étape 1 — Compresser avant de chiffrer (décidée ; détail dans « Ce qui est fait »)

**Principe.** Le texte de la base est compressé par le navigateur (`CompressionStream`, déjà utilisé pour lire les documents Word), puis chiffré. Rien d'autre ne change : un seul fichier, la même réunion, les mêmes sauvegardes.

**Gain.** Un envoi chiffré est 5 à 8 fois plus léger (mesuré, voir plus bas) : 31 Mo deviennent 5 Mo.

**Versions antérieures.** Elles ne savent pas lire un fichier compressé. Il faut donc deux versions : la première sait lire les deux formes et continue d'écrire l'ancienne ; la seconde écrit la nouvelle quand tous les appareils de l'équipe sont à jour (Œnotrack note déjà la version de chaque appareil vu dans le dossier). Un appareil resté en arrière doit afficher « mettez cet appareil à jour », jamais « base vide ». Pour un fichier chiffré, c'est déjà le cas depuis la 0.29 : un numéro de format plus récent arrête la lecture avec ce message. Pour un dossier en clair, ce garde-fou existe depuis la 0.224.

**Risque.** Faible. Un navigateur ancien sans compression garde l'écriture d'aujourd'hui.

### Étape 2 — N'envoyer que ce qui a changé

**Principe.** À côté du fichier complet, le dossier reçoit de petits fichiers de changements : `changements/<n°>-<appareil>.json`, avec les éléments ajoutés, modifiés ou supprimés depuis la version précédente et leur empreinte. Chaque appareil lit le fichier complet, puis applique les changements qui suivent, dans l'ordre. Le fichier complet est réécrit de temps en temps : chaque jour, au-delà de cinquante changements, ou quand un appareil ancien écrit.

**Ce qui aide déjà.** La réunion travaille élément par élément, les suppressions sont marquées et chaque version porte sa liste d'ancêtres. Un changement est ce que la réunion sait déjà calculer entre deux versions.

**Règle de sûreté.** Après application, l'empreinte de la base obtenue est comparée à celle notée par l'appareil qui a écrit. Si elle diffère, on relit le fichier complet : jamais de base réparée au jugé.

**Risques.**
- Deux appareils écrivent en même temps : les services en ligne ne posent pas de verrou sur un dossier. Chaque appareil écrit donc sous son propre nom, et la réunion d'aujourd'hui tranche.
- Un fichier de changements manque ou arrive en retard (Drive met parfois quelques secondes) : on attend, puis on relit le fichier complet.
- Beaucoup de petits fichiers : les services limitent le nombre d'appels ; les changements appliqués partout sont mis à la corbeille.

**Versions antérieures.** Elles ne lisent que le fichier complet : elles auraient jusqu'à un jour de retard. Tant qu'un appareil ancien est vu dans le dossier, on réécrit donc le fichier complet à chaque envoi, comme aujourd'hui.

**À faire aussi sur l'appareil.** L'enregistrement local peut suivre la même idée : la base complète plus un petit journal des changements, réunis à l'ouverture. C'est ce qui rendrait la saisie vraiment immédiate sur une très grosse base.

### Étape 3 — Ranger une vieille campagne à part

**Principe.** Une campagne figée, dont toutes les précédentes sont figées, peut être « rangée ». Ses opérations, analyses, entrées d'hygiène, corrections et accès partent dans un fichier à part (`campagnes/2019-2020.json`), chiffré, avec son empreinte. La base garde un **report** : l'état exact de la cave au dernier jour, d'où le calcul repart.

**Le report est le point délicat.** La photo d'une campagne figée, aujourd'hui, garde les volumes, les flacons et les stocks. Le calcul a besoin de bien plus pour repartir : composition de chaque lot (cépages, crus, fractions, parcelles), doses cumulées et SO₂ par cuve, liens entre les lots, liqueurs et leur titre, flacons par format et par rangement, déclassements, avertissements. S'il manque une seule de ces données, un cumul de SO₂ ou une revendication devient faux sans que personne ne le voie.

**Preuve exigée avant de ranger.** Œnotrack calcule la cave deux fois, depuis le début et depuis le report, et compare tout. Au moindre écart, la campagne n'est pas rangée. Le fichier est relu dans le dossier avant que quoi que ce soit ne quitte la base.

**Traçabilité.** Un vin de réserve ou une cuvée sur lattes de 2019 se vend encore dix ans plus tard. La traçabilité d'un flacon, un rappel de lot, un contrôle ou un registre ancien doivent ouvrir le fichier rangé tout seuls, ou dire clairement qu'il manque. Le fichier rangé est aussi compris dans la sauvegarde complète.

**Risques.**
- Fichier rangé perdu : perte de traçabilité. Il faut une copie sur chaque appareil d'administrateur, en plus du dossier.
- Correction d'une vieille opération : il faut d'abord « ressortir » la campagne.
- Une version future change une règle de calcul : le report garde l'ancien résultat. C'est voulu pour une campagne figée, mais cela doit être écrit.

**Versions antérieures.** Une version qui ne connaît pas le report verrait une cave presque vide, et pourrait la renvoyer dans le dossier. Il faut donc **bloquer** : le fichier porte une version minimale, et un appareil plus ancien refuse d'ouvrir au lieu d'afficher une base fausse. Ce garde-fou est posé depuis la 0.224 (`versionMin`). Les versions d'avant ne le connaissent pas : ne s'en servir qu'une fois tous les appareils en 0.224 ou plus.

## Ce qui est fait (0.224) : `src/33l-envois-legers.js`

**Deux formes, toutes deux des textes JSON.**
- En clair : `{ format: 'oenotrack-compresse', formatVersion: 1, versionMin, appVersion, alg: 'gzip', octets, sha256, donnees }`.
- Chiffrée : l'enveloppe habituelle, `formatVersion: 2`. Le contenu chiffré porte la taille, l'empreinte puis le gzip : rien de cela ne se lit sans la clé. Le numéro de forme est authentifié avec le reste.

**Lecture branchée partout où une base entre** : dossier relié, copies de `historique/`, fichier de synchronisation, sauvegarde importée, points de restauration. Rien n'est rendu tant que la taille, la somme du gzip, l'empreinte et l'encodage ne sont pas justes. Taille bornée à 500 Mo et, au-delà de 16 Mo, à 200 fois celle du fichier. Un navigateur sans `DecompressionStream` lit quand même : la décompression est aussi écrite dans Œnotrack.

**Écriture prête, branchée nulle part en 0.224.** Chaque texte compressé est relu et comparé à l'original ; au moindre doute, c'est l'ancienne forme. Les fichiers écrits par la 0.224 ont été comparés à ceux du moteur de la 0.223, caractère par caractère : identiques.

**Fichier trop récent.** `versionMin`, dans l'en-tête ou dans `meta` de la base, ou un numéro de forme inconnu : « Mettez cet appareil à jour ». Le fichier n'est ni ouvert, ni réuni, ni remplacé, même par « Remplacer le contenu du dossier… ». La base de l'appareil est protégée de la même façon.

**Ce que font les versions d'avant** (essayé avec les 0.150, 0.221, 0.222 et 0.223 réelles) :

| Fichier reçu | Versions jusqu'à la 0.223 |
|---|---|
| Compressé et chiffré | refusé, « mettez à jour cet appareil » ; dossier et appareil intacts |
| Compressé en clair | refusé, « ne ressemble pas à une sauvegarde Œnotrack » ; dossier et appareil intacts, mais rien ne dit de mettre à jour |
| Compressé en clair, chiffrement actif sur l'appareil | « Fichier en clair refusé », et le bouton « Remplacer par la version chiffrée » est proposé |
| En clair avec `versionMin` et une base ordinaire | **ouvert et réécrit** : elles ne connaissent pas ce champ |

**Appareils de l'équipe.** Sauvegarde & Drive liste ceux dont un envoi est arrivé ici depuis 90 jours, avec leur version : prêt, à mettre à jour, absent depuis plus de 30 jours. Un appareil qui n'a jamais rien envoyé n'est pas connu (il se fait connaître depuis la 0.225).

### Règle de bascule (`comprBascule`)

Délais décidés par l'exploitation : 14 et 30 jours ; personne ne peut forcer. À chaque envoi vers le dossier relié, écrire compressé seulement si :
1. ce navigateur sait compresser ;
2. cet appareil suit le dossier depuis 14 jours, ou vient d'y lire un fichier déjà compressé (un autre a attendu) ;
3. aucun appareil d'avant la 0.224 n'y a écrit depuis 30 jours.

**Appareil longtemps absent** : au-delà de 30 jours, il ne bloque plus l'équipe. À son retour il refuse le fichier, n'écrit rien, garde ses saisies et les envoie une fois à jour. Pour un dossier chiffré, il le dit clairement ; en clair, une version d'avant la 0.224 dit seulement qu'elle ne reconnaît pas le fichier. S'il écrit quand même, l'ancienne forme revient d'elle-même.

## Ce qui est fait (0.225) : `src/33m-envois-legers-ecriture.js`

**Où l'on écrit compressé.** Le fichier du dossier relié et sa copie du jour dans `historique/`, en clair ou chiffrés, pour tous les services. La synchronisation par fichier, les sauvegardes et les exports gardent l'ancienne forme : on ne sait pas quelle version les lira.

**Relu avant de partir.** Le fichier fini, chiffrement compris, est rouvert et comparé au texte d'origine. Au moindre écart, l'ancienne forme part à la place. L'envoi reste conditionné par la révision lue, comme avant.

**Liste des appareils.** Chaque fichier porte `sync.appareils` : nom, version et dernier envoi de chaque appareil vu depuis 90 jours (vingt au plus). Tous les appareils à jour prennent ainsi la même décision. Une date à venir, due à une horloge fausse, est ramenée à maintenant.

**Appareil qui ne fait que lire.** Il réécrit une fois le fichier, sans rien y changer, pour que l'équipe connaisse sa version : au plus une fois par version, après dix minutes sans saisie, un essai par jour si le service refuse. Jamais depuis un appareil au jeu d'exemple.

**`versionMin`** (0.224.0-beta.1) est écrit juste après `formatVersion` dans les deux formes compressées, jamais dans l'ancienne.

**Appareil d'avant la 0.224 revu après la bascule** (essayé avec les moteurs 0.223 et 0.224) :

| Ce qu'il fait | Ce qui se passe |
|---|---|
| Il lit le dossier | refus ; il n'écrit rien, garde ses saisies et les envoie une fois à jour ; les autres ne le voient pas |
| Il écrit quand même (envoi parti au même moment, contenu remplacé exprès, fichier recréé) | son envoi est réuni, l'ancienne forme revient dès l'envoi suivant de chacun, pour 30 jours ou jusqu'à sa mise à jour |

Le retour à l'ancienne forme a été préféré : l'appareil continue de recevoir et d'envoyer, personne ne travaille à part.

**Limites.**
- Une 0.224 lit les deux formes mais n'écrit que l'ancienne : tant qu'il en reste une, la forme alterne d'un envoi à l'autre, sans danger. De même pour un navigateur qui ne sait pas compresser.
- Un appareil d'avant la 0.224 qui n'a rien envoyé depuis 30 jours, ou qui ne fait que lire, est inconnu : il sera refusé après la bascule. Dossier chiffré, il dit de mettre à jour ; dossier en clair, il dit seulement ne pas reconnaître le fichier. Rien n'est perdu.

**Essais.** Dossier commun simulé, huit scénarios, neuf tirages de chacun : saisies en même temps, envois coupés, réponses perdues, avec ou sans révision conditionnelle, appareil 0.223 ou 0.224 mêlé. À la fin, chaque saisie est présente partout. Blocs 306 et 309, `t353`, `t354`.

### Mesures de la 0.225

Mêmes conditions que ci-dessous. Bases fictives : le jeu d'exemple, puis ce jeu recopié avec identifiants, dates, volumes et notes changés. « Avant » : ce qu'écrit la 0.224. « Après » : compresser, relire, chiffrer, déchiffrer, comparer.

| | Jeu d'exemple | 19 000 opérations | 38 000 opérations |
|---|---|---|---|
| Envoi en clair, avant → après | 0,39 → 0,10 Mo | 13,3 → 2,9 Mo | 26,5 → 5,8 Mo |
| Envoi chiffré, avant → après | 0,52 → 0,10 Mo | 17,7 → 2,9 Mo | 35,3 → 5,8 Mo |
| Préparer un envoi chiffré | 4 → 11 ms | 0,13 → 0,33 s | 0,27 → 0,65 s |
| Le même, processeur ralenti quatre fois | 14 → 45 ms | 0,63 → 1,4 s | 1,3 → 2,8 s |
| Lire un envoi chiffré | 2 → 2 ms | 0,09 → 0,07 s | 0,19 → 0,13 s |
| Le même, processeur ralenti quatre fois | 9 → 9 ms | 0,42 → 0,31 s | 0,85 → 0,59 s |

Sur un téléphone, une grosse base demande donc une seconde et demie de calcul en plus par envoi, contre 30 Mo de moins à transmettre. Le temps d'envoi réel n'a pas été mesuré.

### Mesures de la 0.224

Bases fictives : le jeu d'exemple, puis dix campagnes de jeu d'exemple recopié. « Variées » : identifiants tirés au hasard, volumes et dates changés, une note propre à chaque ligne, pour ne pas compter sur les répétitions. Chromium, médiane de trois passages, machine partagée.

| Taille d'un envoi | Jeu d'exemple | 10 campagnes recopiées, 17 000 opérations | 10 campagnes variées, 17 000 opérations | 10 campagnes variées, 34 000 opérations |
|---|---|---|---|---|
| En clair, aujourd'hui | 0,37 Mo | 10,0 Mo | 11,8 Mo | 23,4 Mo |
| Chiffré, aujourd'hui | 0,49 Mo | 13,3 Mo | 15,8 Mo | 31,2 Mo |
| Compressé, en clair ou chiffré | 0,09 Mo | 1,6 Mo | 2,6 Mo | 5,2 Mo |
| Envoi chiffré allégé | 5 fois | 8 fois | 6 fois | 6 fois |

| Temps, processeur normal → ralenti quatre fois | Jeu d'exemple | 10 campagnes variées, 17 000 opérations | 34 000 opérations |
|---|---|---|---|
| Chiffrer, aujourd'hui | 4 → 20 ms | 0,11 → 0,66 s | 0,25 → 1,2 s |
| Compresser, relire, comparer, chiffrer | 9 → 45 ms | 0,27 → 1,3 s | 0,56 → 2,6 s |
| Déchiffrer, aujourd'hui | 2 → 10 ms | 0,07 → 0,41 s | 0,18 → 0,81 s |
| Déchiffrer et décompresser | 2 → 8 ms | 0,05 → 0,31 s | 0,12 → 0,59 s |
| Décompresser sans l'aide du navigateur (en clair) | 6 → 24 ms | 0,13 → 0,58 s | 0,26 → 1,2 s |

Préparer un envoi prenait donc deux fois plus de temps, le lire un peu moins. Le gain est sur la connexion : à 5 Mbit/s en envoi, 31 Mo prennent environ 52 s et 5,2 Mo environ 9 s (calculé, pas mesuré). Le ralentissement simulé peut ne pas toucher la compression, que le navigateur fait à part.

## Ordre conseillé

| Étape | Ce qu'elle apporte | Taille | Quand |
|---|---|---|---|
| 0. Garde-fou « version minimale » pour un dossier ou une sauvegarde en clair (déjà là pour un fichier chiffré) | rend les étapes suivantes sûres | petite | fait en 0.224 |
| 1. Compression | envois chiffrés 5 à 8 fois plus légers | petite, en deux versions | faite : lecture en 0.224, écriture en 0.225 |
| 2. Changements seuls | envois presque immédiats, saisie plus rapide | grande | si une cave dépasse environ cinq campagnes de cette taille |
| 3. Campagne rangée | base qui ne grossit plus | grande, la plus risquée | seulement si les étapes 1 et 2 ne suffisent pas |

Avec les calculs de la 0.223 et la compression, une grosse maison devrait travailler à l'aise pendant une dizaine de campagnes. L'étape 3 peut donc attendre une vraie base qui en a besoin.

## Questions

1. Garde-fou « version minimale » : **posé en 0.224**.
2. Compression décidée par un administrateur ou quand tous les appareils sont à jour ? **Quand tous sont à jour** (règle ci-dessus) : 14 jours de suivi, 30 jours d'absence, aucun forçage par un administrateur (décision du 31/12/2026).
3. Campagne rangée, à trancher : combien d'années garder toujours dans la base (proposition : les cinq dernières, plus toute campagne dont un vin est encore en cave) ?
