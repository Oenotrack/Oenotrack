# Grosses bases : ranger une vieille campagne à part, n'envoyer que ce qui a changé

Étude du 31/12/2026, faite avec la 0.223. La 0.223 a seulement accéléré les calculs, sans changer le format enregistré.

**Décision de l'exploitation (31/12/2026) : compresser**, une étape à la fois, avec le message « Mettez cet appareil à jour » sur les appareils en retard.

| Étape | État |
|---|---|
| 0. Garde-fou « version minimale » | **fait en 0.224** : lu partout, écrit nulle part |
| 1. Compression, première version (savoir lire) | **fait en 0.224** : ce qui est écrit reste celui de la 0.223 |
| 1. Compression, seconde version (écrire) | à faire en 0.225 : règle et fonctions prêtes, voir plus bas |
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

Ce qui reste lent tient à une seule cause : **toute la base est écrite, chiffrée et envoyée à chaque enregistrement ou à chaque envoi**, même pour une ligne. Avec le chiffrement de l'équipe, un envoi pèse un tiers de plus que la base (29 Mo pour dix campagnes). Au bureau cela passe ; au chai, sur un téléphone, non.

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
- En clair : `{ format: 'oenotrack-compresse', formatVersion: 1, appVersion, alg: 'gzip', octets, sha256, donnees }`.
- Chiffrée : l'enveloppe habituelle, `formatVersion: 2`. Le contenu chiffré porte la taille, l'empreinte puis le gzip : rien de cela ne se lit sans la clé. Le numéro de forme est authentifié avec le reste.

**Lecture branchée partout où une base entre** : dossier relié, copies de `historique/`, fichier de synchronisation, sauvegarde importée, points de restauration. Rien n'est rendu tant que la taille, la somme du gzip, l'empreinte et l'encodage ne sont pas justes. Taille bornée à 500 Mo et, au-delà de 16 Mo, à 200 fois celle du fichier. Un navigateur sans `DecompressionStream` lit quand même : la décompression est aussi écrite dans Œnotrack.

**Écriture prête, branchée nulle part.** Chaque texte compressé est relu et comparé à l'original ; au moindre doute, c'est l'ancienne forme. Les fichiers écrits par la 0.224 ont été comparés à ceux du moteur de la 0.223, caractère par caractère : identiques.

**Fichier trop récent.** `versionMin`, dans l'en-tête ou dans `meta` de la base, ou un numéro de forme inconnu : « Mettez cet appareil à jour ». Le fichier n'est ni ouvert, ni réuni, ni remplacé, même par « Remplacer le contenu du dossier… ». La base de l'appareil est protégée de la même façon.

**Ce que font les versions d'avant** (essayé avec les 0.150, 0.221, 0.222 et 0.223 réelles) :

| Fichier reçu | Versions jusqu'à la 0.223 |
|---|---|
| Compressé et chiffré | refusé, « mettez à jour cet appareil » ; dossier et appareil intacts |
| Compressé en clair | refusé, « ne ressemble pas à une sauvegarde Œnotrack » ; dossier et appareil intacts, mais rien ne dit de mettre à jour |
| Compressé en clair, chiffrement actif sur l'appareil | « Fichier en clair refusé », et le bouton « Remplacer par la version chiffrée » est proposé |
| En clair avec `versionMin` et une base ordinaire | **ouvert et réécrit** : elles ne connaissent pas ce champ |

**Appareils de l'équipe.** Sauvegarde & Drive liste ceux dont un envoi est arrivé ici depuis 90 jours, avec leur version : prêt, à mettre à jour, absent depuis plus de 30 jours. Un appareil qui n'a jamais rien envoyé n'est pas connu.

### Règle de bascule de la 0.225 (`comprBascule`, écrite et essayée)

À chaque envoi vers le dossier relié, écrire compressé seulement si :
1. ce navigateur sait compresser ;
2. cet appareil suit le dossier depuis 14 jours ;
3. aucun appareil d'avant la 0.224 n'y a écrit depuis 30 jours.

**Appareil longtemps absent** : au-delà de 30 jours, il ne bloque plus l'équipe. À son retour il refuse le fichier, n'écrit rien, garde ses saisies et les envoie une fois à jour. Pour un dossier chiffré, il le dit clairement ; en clair, une version d'avant la 0.224 dit seulement qu'elle ne reconnaît pas le fichier. S'il écrit quand même, l'ancienne forme revient d'elle-même.

### Ce que la 0.225 doit faire

- Appeler `compresserTexte` et `chiffrerTexteCompresse` pour l'envoi au dossier relié et ses copies de `historique/`, seulement quand `comprBascule` le permet.
- Garder l'ancienne forme pour la synchronisation par fichier et les sauvegardes : la version de l'appareil qui les lira n'est pas connue.
- Faire porter au fichier la liste des appareils vus (`recues` dans la règle), pour qu'un appareil sache aussi ce que les autres ont vu.
- Écrire `versionMin` juste après `formatVersion`, y compris dans l'enveloppe chiffrée.
- Retirer du bloc 306 l'essai « aucune partie de l'application n'écrit la nouvelle forme » (il s'arrête de lui-même après la 0.224).

### Mesures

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

Préparer un envoi prend donc deux fois plus de temps, le lire un peu moins. Le gain est sur la connexion : à 5 Mbit/s en envoi, 31 Mo prennent environ 52 s et 5,2 Mo environ 9 s (calculé, pas mesuré). Le ralentissement simulé peut ne pas toucher la compression, que le navigateur fait à part.

## Ordre conseillé

| Étape | Ce qu'elle apporte | Taille | Quand |
|---|---|---|---|
| 0. Garde-fou « version minimale » pour un dossier ou une sauvegarde en clair (déjà là pour un fichier chiffré) | rend les étapes suivantes sûres | petite | fait en 0.224 |
| 1. Compression | envois chiffrés 5 à 8 fois plus légers | petite, en deux versions | lecture faite en 0.224, écriture en 0.225 |
| 2. Changements seuls | envois presque immédiats, saisie plus rapide | grande | si une cave dépasse environ cinq campagnes de cette taille |
| 3. Campagne rangée | base qui ne grossit plus | grande, la plus risquée | seulement si les étapes 1 et 2 ne suffisent pas |

Avec les calculs de la 0.223 et la compression, une grosse maison devrait travailler à l'aise pendant une dizaine de campagnes. L'étape 3 peut donc attendre une vraie base qui en a besoin.

## Questions

1. Garde-fou « version minimale » : **posé en 0.224**.
2. Compression décidée par un administrateur ou quand tous les appareils sont à jour ? **Quand tous sont à jour** (règle ci-dessus). Pas de forçage par un administrateur pour l'instant.
3. Campagne rangée, à trancher : combien d'années garder toujours dans la base (proposition : les cinq dernières, plus toute campagne dont un vin est encore en cave) ?
