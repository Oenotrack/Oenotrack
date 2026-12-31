# Grosses bases : ranger une vieille campagne à part, n'envoyer que ce qui a changé

Étude du 31/12/2026, faite avec la 0.223. **Rien de ce qui suit n'est en place** : c'est une proposition à décider. La 0.223 a seulement accéléré les calculs, sans changer le format enregistré.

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

### Étape 1 — Compresser avant de chiffrer (conseillée en premier)

**Principe.** Le texte de la base est compressé par le navigateur (`CompressionStream`, déjà utilisé pour lire les documents Word), puis chiffré. Rien d'autre ne change : un seul fichier, la même réunion, les mêmes sauvegardes.

**Gain.** Le jeu d'exemple seul est réduit par 5. Nos bases fictives le sont par 20, mais elles se répètent : compter entre 5 et 10 pour une vraie base. Un envoi de 29 Mo descendrait à 3 à 6 Mo.

**Versions antérieures.** Elles ne savent pas lire un fichier compressé. Il faut donc deux versions : la première sait lire les deux formes et continue d'écrire l'ancienne ; la seconde écrit la nouvelle quand tous les appareils de l'équipe sont à jour (Œnotrack note déjà la version de chaque appareil vu dans le dossier). Un appareil resté en arrière doit afficher « mettez cet appareil à jour », jamais « base vide ». Pour un fichier chiffré, c'est déjà le cas depuis la 0.29 : un numéro de format plus récent arrête la lecture avec ce message. Pour un dossier en clair, ce garde-fou manque.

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

**Versions antérieures.** Une version qui ne connaît pas le report verrait une cave presque vide, et pourrait la renvoyer dans le dossier. Il faut donc **bloquer** : le fichier porte une version minimale, et un appareil plus ancien refuse d'ouvrir au lieu d'afficher une base fausse. Ce garde-fou existe pour un fichier chiffré (numéro de format), pas pour un dossier ou une sauvegarde en clair : il est à poser au moins une version avant.

## Ordre conseillé

| Étape | Ce qu'elle apporte | Taille | Quand |
|---|---|---|---|
| 0. Garde-fou « version minimale » pour un dossier ou une sauvegarde en clair (déjà là pour un fichier chiffré) | rend les étapes suivantes sûres | petite | dès que possible, avant toute autre |
| 1. Compression | envois 5 à 10 fois plus légers | petite, en deux versions | ensuite |
| 2. Changements seuls | envois presque immédiats, saisie plus rapide | grande | si une cave dépasse environ cinq campagnes de cette taille |
| 3. Campagne rangée | base qui ne grossit plus | grande, la plus risquée | seulement si les étapes 1 et 2 ne suffisent pas |

Avec les calculs de la 0.223 et la compression, une grosse maison devrait travailler à l'aise pendant une dizaine de campagnes. L'étape 3 peut donc attendre une vraie base qui en a besoin.

## Questions à trancher

1. Poser le garde-fou « version minimale » pour les fichiers en clair (étape 0) dans une prochaine version ?
2. Compression : attendre que tous les appareils de l'équipe soient à jour, ou laisser un administrateur la décider ?
3. Campagne rangée : combien d'années garder toujours dans la base (proposition : les cinq dernières, plus toute campagne dont un vin est encore en cave) ?
