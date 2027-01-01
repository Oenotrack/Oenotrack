# Audit d’ergonomie et d’interface — 1.0.0-beta.1

Demande de l’exploitation du 01/01/2027, après une capture de téléphone : dans l’en-tête, le champ de recherche passait sous le bouton « Signaler ».

**Méthode** : tous les écrans du jeu d’exemple mesurés à seize largeurs, de 320 à 1 920 px (`tools/audit-ecrans.mjs`, `test/mesures-ecran.mjs`), puis regardés un par un au téléphone, à la tablette et au bureau, en clair et en sombre, en allemand, sur une base vide, formulaires et fiches ouverts.

**Cause du défaut signalé** : les essais portaient sur 360, 390 et 820 px ; le téléphone fait 483 px de large, entre deux seuils. L’en-tête est maintenant mesuré tous les 11 px.

## Pressoir, cuverie, opérations, plan de vinification

| N° | Écran | Constat (ce que voit l'utilisateur, à quelle largeur) | Gravité | Corrigé ? comment |
|---|---|---|---|---|
| 1 | Plan de cave | Au téléphone (plan à 42 %), la zone du « ⋯ » couvrait tout le dessin : toucher une cuve ouvrait le menu au lieu de sa fiche | gênant | Oui : le « ⋯ » n'occupe que le coin en haut à droite (40 px, quart de cercle) |
| 2 | Plan, cartes, liste | À 820 px, deux à trois rangées d'outils et une légende avant la première cuve | gênant | Oui : « Filtres et outils » replié aussi à la tablette (sous 1 100 px), Scanner et Sélection restent à portée |
| 3 | Plan de cave | Légende : tous les cépages de la liste, même absents de la cave | moyen | Oui : seulement les cépages des vins en cuve |
| 4 | Plan de cave | Aide parlant de clic droit et de touche Menu au téléphone ; au-dessus du plan | moyen | Oui : phrase pour le doigt, sous le plan |
| 5 | Lots | Téléphone : longue phrase, pastilles de stade sur quatre rangées avant la liste | moyen | Oui : une rangée qui défile, phrase courte |
| 6 | Lots, pressurages | Bureau : codes coupés en deux (« P25-/04-C », « BEL26-/01 ») | moyen | Oui dans ces tableaux ; ailleurs : partagé |
| 7 | Fiche d'une cuve | Téléphone : statut, apparence, zone, plan, prêt avant les lots présents | gênant | Oui : contenu, stade, revendication d'abord ; le reste replié |
| 8 | Fiche d'une cuve | Le bouton mis en avant était « Modifier », pas « Opérations » | moyen | Oui : « Opérations » est le bouton principal |
| 9 | Fiche d'une cuve | 820 px : boutons « Agir » hors de l'écran ; 1 280 px : empilés et décalés | moyen | Oui : colonnes déjà dites en tête retirées quand il n'y a qu'un lot, boutons sur une rangée au bureau |
| 10 | Fiche d'une cuve | Le jaugeage passait avant les lots présents | léger | Oui : lots d'abord (ordre d'origine ; un ordre choisi est gardé) |
| 11 | Fiche d'un lot | Téléphone : « Bloquer… » et « Acheteurs à prévenir » avant les pastilles du lot ; bouton IA grisé | léger | Oui : pastilles d'abord ; bouton caché au téléphone tant que l'assistant n'est pas réglé |
| 12 | Fiche d'un lot, fermentations | Liens de cuves l'un sous l'autre : toucher l'un ouvrait le voisin (zones superposées de 21 px) | gênant | Oui : zones séparées |
| 13 | Fiche d'un lot | Nature et fraction écrites deux fois | léger | Oui |
| 14 | Courbes (fermentation, barème) | Téléphone : textes des axes trop petits pour être lus | moyen | Oui : dessin à la largeur du téléphone |
| 15 | Composition | La part (« 63 % ») passait sur deux lignes | léger | Oui |
| 16 | Formulaires d'opération | Téléphone : « Afficher tous les champs », « Personnaliser » et l'heure proposée occupaient le premier écran | gênant | Oui : liens après les champs, heure sur une ligne |
| 17 | Transfert, ajout, froid… | Téléphone : « Autres mouvements » et « Autres contenants » dépliés et vides au milieu du formulaire | moyen | Oui : repliés tant qu'ils sont vides |
| 18 | Assemblage, filtration | 360 px : champ du volume de 40 px, chiffre illisible | gênant | Oui : la cuve sur sa ligne, le volume dessous |
| 19 | Formulaires propres | Liens « Afficher » et « Personnaliser » qui se recouvraient | léger | Oui |
| 20 | Équipements, apporteurs | Texte collé au bord gauche de la pastille | léger | Oui |
| 21 | Réception de moûts | Téléphone : deux grandes zones de dépôt avant le premier champ | moyen | Oui : « Fichier de l'expéditeur » et « Bulletin d'analyses » repliés |
| 22 | Nouvelle pesée | Deux boutons principaux côte à côte ; boutons IA grisés en tête au téléphone | moyen | Oui : un seul bouton principal ; IA cachée tant qu'elle n'est pas réglée |
| 23 | Pesée, marc | « 10.2 » affiché avec un point | moyen | Oui : virgule en français |
| 24 | Marc | Téléphone : cuvée, taille, rebêche sur une rangée de quatre champs écrasés | gênant | Oui : deux par deux |
| 25 | Marc | « Enregistrer » et « Enregistrer et valider » tous deux principaux, pied sur deux rangées | moyen | Oui |
| 26 | Registre des pesées | Filtres et boutons mêlés sur trois à quatre rangées | moyen | Oui : boutons avec le titre, filtres alignés |
| 27 | Registre des pesées | Bureau : « Autre cru » coupé sur deux lignes, lignes très hautes | léger | Oui |
| 28 | Pressoir | 360 px : année des vendanges réduite à « 20… » | gênant | Oui : liste sur sa ligne |
| 29 | Encuvage | Aide à interligne irrégulier | léger | Oui |
| 30 | Choix d'une opération | Téléphone : champ de l'assistant IA (grisé) et filtres sur quatre rangées avant les opérations | moyen | Oui : IA repliée, filtres sur une rangée qui défile, boutons pleine largeur |
| 31 | Choix d'une opération | Nombres de 10 px ; lien « onglet Pressoir » superposé | léger | Oui |
| 32 | À réaliser | Étapes d'un plan sans date : « toute la journée » ne voulait rien dire, rang absent | moyen | Oui : « Étape 1 / 4 », « ＋ toutes ses étapes » |
| 33 | À réaliser | Explication en bandeau d'alerte permanent ; téléphone : boutons grisés et filtres sur cinq rangées | moyen | Oui : aide repliable ; boutons sans effet cachés au téléphone |
| 34 | À réaliser, pesées, marcs | Case à cocher seule sur sa ligne (téléphone) ; boutons d'une ligne empilés (bureau) | léger | Oui |
| 35 | Plan de vinification | Téléphone : onze boutons avant le tableau ; « Vérifié » en bouton principal | moyen | Oui : outils repliés ; « Vérifié » ordinaire |
| 36 | Barèmes | Long texte toujours ouvert | léger | Oui : aide repliable |
| 37 | Ordre d'affichage | « 10 » et « contenants » sur deux lignes | léger | Oui |
| 38 | Inventaire | 360 px : pied sur deux rangées | léger | Non : trois actions utiles, tout se lit |
| 39 | Ticket de pesée, bon de pressoir | Téléphone : l'aperçu défile à l'horizontale | léger | Non : papier à sa vraie taille (à décider) |
| 40 | Registre des pesées | Téléphone : cartes longues, quatre relevés « — » sur chaque carte | moyen | Non : composant partagé (proposition dans le rapport) |
| 41 | Aides repliables | Téléphone : titre et résumé côte à côte, sur colonne étroite | léger | Non : partagé |
| 42 | Encuvage et autres | La case à cocher rétrécit quand son texte passe à la ligne | léger | Non : partagé |
| 43 | Formulaires | « Choisissez la cuve concernée. — vous pouvez… » : point suivi d'un tiret | léger | Non : phrases du moteur communes à tous les messages |

## Analyses, dégustation, tirages, cave, dégorgement, mise en flacons

| N° | Écran | Constat (ce que voit l'utilisateur, à quelle largeur) | Gravité | Corrigé ? comment |
|---|---|---|---|---|
| 1 | Cave › Inventaire des flacons | 360–483 : explication, date et opérateurs avant la liste ; le premier nombre à saisir est hors du premier écran, un tas = une carte de 215 px | gênant | Oui : liste d'abord, explication repliée, opérateurs à la fin, un tas en trois lignes |
| 2 | Cave › Inventaire | 16 lignes à parcourir sans moyen de retrouver un lot ou un emplacement | moyen | Oui : « Chercher dans la liste » (plus de 8 lignes) |
| 3 | Cave › Inventaire | 393 : pied de fiche sur deux rangées, libellé vide quand le format manque | léger | Oui : « Feuille d’inventaire » en haut au téléphone, « — » |
| 4 | Cave › Emplacements | 360–767 : tableau à faire défiler de côté, lignes hautes et vides, nombres coupés « 3 49 8 » | gênant | Oui : une ligne par emplacement (nom et flacons ensemble), nombres jamais coupés |
| 5 | Cave › Emplacements | 393 : cinq boutons sur trois rangées avant la liste | léger | Oui : Scanner et ＋ Emplacement visibles, le reste replié |
| 6 | Cave › Plan | 393 : six rangées de réglages avant le plan | moyen | Oui : repliées sous « Dessiner, imprimer, autre date » |
| 7 | Cave › Flacons | 1280 : « Autres opérations » empile 12 boutons dans une colonne (660 px de haut, trois colonnes vides à côté) ; le stock est repoussé hors de l'écran | gênant | Oui : le groupe prend toute la largeur (150 px de haut) |
| 8 | Cave › Flacons | 1280 : boutons Remuage et Dégorger hors de vue à droite du tableau ; pastilles d'emplacement sur quatre lignes | gênant | Oui : boutons toujours en vue, « En stock » juste après le lot, deux derniers niveaux du chemin (chemin entier au survol) |
| 9 | Cave › Mouvements | 393 : détail dans une demi-colonne ; 1280 : « Modifier » et « ⋯ » l'un sous l'autre doublent la hauteur des lignes | moyen | Oui |
| 10 | Dégorgement (formulaire) | « Mention visée » et « Dosage » demandés après la liqueur par flacon, qui en dépend | gênant | Oui : placés avant |
| 11 | Dégorgement (formulaire) | 393 : quatre champs facultatifs de liqueur toujours ouverts | moyen | Oui : repliés au téléphone, ouverts dès qu'une valeur existe ; mention, plafond de SO₂ et alertes toujours visibles |
| 12 | Dégorgement, transvasage, mise, tirage | 393 : format ou motif sur une ligne, nombre sur la suivante ; l'unité disparaît dès la saisie | moyen | Oui : sur une seule ligne, unité (L, cols) écrite à côté pour la mise et les formats |
| 13 | Dégorgement › Lots finis, Habillage | 1280 : n° de lot coupé sur deux lignes | léger | Oui |
| 14 | Habillage, mise, échantillons, projets, transvasage, dégustations, analyses, remises, déclarations, cuves closes | 393 : la carte commence par une case seule, une date ou « — » au lieu du nom | moyen | Oui : case et nom sur la première ligne |
| 15 | Mise en carton | 393 : lot et destinataire coupés dans une demi-colonne | moyen | Oui : toute la largeur |
| 16 | Mise en flacons › Réglages | Contenances fausses à l'écran : « 2 L » pour 1,5 L, « 38 cL » pour 37,5 cL | gênant | Oui (affichage seulement) |
| 17 | Chantiers de tirage et de mise | 393 : cases de la ligne espacées de 60 px ; pied du chantier de tirage sur trois rangées | moyen | Oui : espacement réduit, « Ordre de tirage » et « ⋯ » |
| 18 | Tirages › Préparer | 393 : aide de sept lignes dans une demi-colonne ; « Cols » seul sur sa ligne | moyen | Oui |
| 19 | Tirages › Fournitures | 393 : « Modifier » seul sur une ligne ; article collé au tableau ; trombone sans contour | léger | Oui |
| 20 | Tirages › Déclarations | 393 : titre collé à l'encadré ; « Vins appartena… » et adresse coupés | léger | Oui |
| 21 | Tous les champs de nombre | En français, une valeur gardée « 11.1 » s'affiche avec un point | moyen | Oui dans `10c-nombres.js` (commun à l'application, voir le rapport) |
| 22 | Analyses | 1280 : filtres sur quatre rangées, une pastille de résultat par ligne, actions empilées | moyen | Oui |
| 23 | Analyses › revue d'un bulletin | 393 : cases de 13 px et champs de 30 px serrés | moyen | Oui : cases de 22 px, lignes de 44 px |
| 24 | Analyses › Réglages | 393 : 21 cartes hautes ; les trois choix d'un paramètre changent de place d'une ligne à l'autre ; « · attendu » coupé | moyen | Oui |
| 25 | Échantillons (liste) | 393 : après avoir coché, les boutons sont hors de l'écran | gênant | Oui : barre collée en bas ; sans choix, une phrase dit quoi cocher |
| 26 | Échantillons (formulaire) | La cuve à prélever vient après le laboratoire | moyen | Oui : juste après la date |
| 27 | Dégustations (liste) | 393 : texte de la recherche coupé | léger | Oui |
| 28 | Séance | 393 : trois rangées d'outils avant la grille ; noms des échantillons sur sept lignes ; colonnes coupées | gênant | Oui : outils repliés, colonne des noms plus large |
| 29 | Séance | 393 : textes des graphiques d'environ 7 px | gênant | Oui : dessinés à la largeur de l'écran |
| 30 | Fiche de dégustation | 393 : « Enregistrer et passer au suivant » caché derrière « ⋯ » | gênant | Oui : bouton principal |
| 31 | Fiche de dégustation | 393 : les deux niveaux et leurs explications occupent le haut de l'écran | léger | Oui : côte à côte, explication du niveau choisi |
| 32 | Nouvelle dégustation | 393 : fiche, notation et questions toujours ouvertes ; cases écrasées par leur libellé | moyen | Oui : repliées ; cases à taille fixe |
| 33 | Projet d'assemblage | 393 : plan des mouvements et recette à faire défiler de côté, codes « P26-/03-/C » sur trois lignes, pourcentages coupés | gênant | Oui : une carte par étape et par lot |
| 34 | Projets (liste) | Pastilles d'état collées | léger | Oui |
| 35 | Calculateur d'essais | Explication technique ouverte avant les champs | léger | Oui : repliée |
| 36 | Dégustation › Réglages | 393 : fiche proposée coupée alors que la place existe | léger | Oui |
| 37 | Remise en cercle | 393 : « Flacons concernés » sans rien dessous ; « Contenu 0,00 » sans unité | léger | Oui |
| 38 | Cave, dégorgement, remise | Nombres de 10 px dans les pastilles (mesurés) | moyen | Oui sur ces écrans ; règle commune à corriger (voir le rapport) |
| 39 | Dégorgement › Lots finis | 1280 : colonne des opérateurs en partie hors de vue (défilement annoncé) | léger | Non |
| 40 | Projet d'assemblage, séance | 393 : tableaux d'analyses et de statistiques encore à faire défiler (annoncé) | léger | Non : lecture au bureau |
| 41 | Étapes, tirage | 393 : « Volume prélevé » nommé seulement dans le champ vide | léger | Non : champ commun aux formulaires d'opération |

## Intrants, hygiène, équipements, traçabilité, registres

| N° | Écran | Constat (ce que voit l'utilisateur, à quelle largeur) | Gravité | Corrigé ? comment |
|---|---|---|---|---|
| 1 | Stocks, Produits, Fiches, Fournisseurs, Produits d'hygiène, Parc, Produits de maintenance | 360–483 : 5 à 9 rangées de filtres et de boutons avant la liste, le bouton principal en dernier | gênant | Oui : bouton principal, recherche, puis « Filtres et outils (n) » repliés ; au bureau, filtres à gauche et actions à droite |
| 2 | Maintenance, Plan de nettoyage | 393 : réglages du plan, impression et alertes avant « Signaler une panne » ou « Ajouter une ligne » | gênant | Oui : gestes du jour d'abord, réglages repliés |
| 3 | Fiches FT & FDS | 393 et 1280 : « Choisir un dossier » dans une colonne vide haute comme l'écran | gênant | Oui : zone de dépôt en pleine largeur, le reste dessous |
| 4 | Nouveau produit d'hygiène, produit de maintenance | 393 : aide écrite un mot par ligne, qui sortait du cadre | gênant | Oui : paragraphe sous la zone |
| 5 | Traçabilité › Contrôles | 393 : pastille de la page ouverte hors de l'écran (Conformité, Audits, Documents) : rien ne semble choisi | gênant | Oui : pastille en service toujours ramenée à l'écran, bord estompé où il en reste |
| 6 | Chercher › Où est-il parti ? | 393 : nom du destinataire écrit par-dessus la quantité | gênant | Oui |
| 7 | DRM | 393 : environ 1 900 px d'avertissements avant le premier chiffre ; la même phrase répétée pour huit produits | gênant | Oui : explication repliable, remarque commune écrite une fois avec ses produits |
| 8 | Documents annuels (inventaire) | 820 : champ « Stock réel » large de 31 px ; bouton « = » incompréhensible | gênant | Oui : champ à sa largeur, « = théorique » |
| 9 | Intrants › Produits, base vide | 393 : rien sous les filtres, aucune indication (le bureau le disait) | gênant | Oui : même message et même bouton |
| 10 | Entrée d'hygiène | 393 : trois nombres côte à côte sans nom (concentration, quantité, volume) | moyen | Oui : nom et unité au-dessus de chaque champ |
| 11 | Plan de nettoyage, ligne | 393 : 45 pastilles de cuves, puis 43 noms en toutes lettres | moyen | Oui : « Choisir une par une (n) » replié, « Retenu : n cibles » |
| 12 | Plan de nettoyage, ligne | « ^pressoir » affiché dans le mot-clé | moyen | Oui : signe caché à l'écran, gardé dans la donnée |
| 13 | Fiche d'un produit d'hygiène | identifiant brut « (materiel_transfert) » dans les emplois | moyen | Oui : nom du local |
| 14 | Journal d'hygiène | le bandeau ne comptait pas comme la pastille « À faire » | moyen | Oui : même compte |
| 15 | Journal d'hygiène | filtres sur quatre rangées au téléphone | moyen | Oui : « Filtres (n) » |
| 16 | Entrée d'hygiène | bouton « + » seul, sans dire ce qu'il ajoute | moyen | Oui : « ＋ Moyen de contrôle » |
| 17 | Fiche d'un fournisseur | commence par « Archiver… », le contact vient après | moyen | Oui : contact et modification d'abord, archivage à la fin |
| 18 | Fiches FT & FDS, plan de nettoyage | deux boutons ou deux avis IA qui disent la même chose | moyen | Oui : un seul |
| 19 | Nouvel arrivage | « Photo de l'étiquette » grisé sans dire pourquoi | moyen | Oui : raison écrite dessous |
| 20 | Catalogues, Plafonds | « Lire le fichier (script) » | moyen | Oui : « Lire le fichier sur cet appareil » |
| 21 | Textes de référence | 393 : tableau de cinq colonnes illisible | moyen | Oui : cartes |
| 22 | Référentiels des revendications | 393 : labels dans une demi-colonne, cases écrasées | moyen | Oui : deux colonnes en pleine largeur |
| 23 | Produits et règles | 393 : étiquette « référentiel : max… » coupée, autorisation et dose éclatées | moyen | Oui |
| 24 | Règle de fréquence | groupes collés les uns aux autres | moyen | Oui : espacés |
| 25 | Hygiène et équipements, réglages | longue explication jaune à chaque ouverture ; vide sous chaque élément | moyen | Oui : explication repliable, flèches sur la ligne du nom |
| 26 | Conformité, Mode audit, Vérifications, Produits et règles, Produits de maintenance | 8 à 12 lignes d'explication avant la liste, à chaque visite | moyen | Oui : « Comment ça marche », ouvert la première fois |
| 27 | Mode audit | réponses « Conforme, Observation… » sans contour, la quatrième seule à la ligne | moyen | Oui : quatre boutons encadrés égaux |
| 28 | Type d'audit | 20 pastilles de pièces sous chacun des neuf points | moyen | Oui : « Pièces reliées (n) », liste à la demande |
| 29 | DRM, bouteilles finies | 393 : saisie dans un tableau qui défile de côté | moyen | Oui : cartes, nom au-dessus de chaque champ |
| 30 | Titres de mouvement | immatriculation et scellé nommés seulement dans le champ vide | moyen | Oui : noms au-dessus |
| 31 | Déclarations | la page ouverte ne dit pas son nom en tête | moyen | Oui |
| 32 | Comptes par produit | deux choix « Site » différents sous le même nom | moyen | Oui : « Comptes du site » |
| 33 | Registres | « 22 » et « 3,50 » dans la même colonne en hL | moyen | Oui : toujours deux décimales (écran et impression) |
| 34 | Fiche d'un matériel | 393 : en-tête serré contre le logo, un mot par ligne | moyen | Oui : logo au-dessus |
| 35 | Fiche d'un matériel | 393 : tableaux du rapport à faire défiler | léger | Non : c'est la fiche imprimée (voir « À décider ») |
| 36 | Contrôles | 1280 : compteur collé au mot (« lots1 ») | léger | Oui |
| 37 | Déclaration de récolte | lettres des lignes à 10 px | léger | Oui |
| 38 | Registres | lignes « à compléter » centrées | léger | Oui : à gauche |
| 39 | Inventaire annuel | champs d'une même rangée décalés | léger | Oui |
| 40 | Catalogues, règles, listes | liens et champs de 17 à 32 px de haut | léger | Oui : au toucher |
| 41 | Cartes des tableaux | trait vertical sans raison au bord de la première cellule | léger | Oui |
| 42 | À faire | « Voir la ligne » seul sur une rangée | léger | Oui |
| 43 | Comptes des clients | « 18,00 » et « hL » sur deux lignes | léger | Oui |
| 44 | Mode audit, Documents | exemples coupés dans le champ | léger | Oui : raccourcis |
| 45 | Stocks | 1280 au toucher : actions de chaque ligne sur deux rangées | léger | Non : tient à la largeur des boutons au toucher (règle commune) |
| 46 | Registres | 393 : trois boutons d'export sur deux rangées | léger | Non |
| 47 | Labels | 393 : cinq choix sur trois rangées | léger | Non |
| 48 | Comptes par produit | 393 : cases vides gardées dans les cartes | léger | Non |

## Paramètres, présentation, configuration, aide, « Ma journée »

| N° | Écran | Constat (ce que voit l’utilisateur) | Gravité | Corrigé ? comment |
|---|---|---|---|---|
| d01 | Documents expérimentaux | Téléphone : le nom écrasé sur treize lignes, la pastille par-dessus le texte | gênant | oui : le nom prend la largeur, pastille et case dessous |
| d02 | Assistant IA › Usages | Téléphone : tableau de 10 000 px, l’interrupteur hors de l’écran à droite | gênant | oui : nom et interrupteur sur la même ligne, « Ce qui part » replié (page de 7 900 px) |
| d03 | Assistant IA › Veille automatique | Phrase en trois colonnes, champ « jours » de 32 px | gênant | oui : une phrase, champ lisible |
| d04 | Visite guidée, étape Recherche | Téléphone : la bulle montre un point vide en haut à droite | gênant | oui : elle montre « Recherche » de la barre du bas, texte du téléphone sans Ctrl+K (guides compris) |
| d05 | Visite guidée | « Suivant » change de place d’une étape à l’autre | moyen | oui : toujours au bord droit |
| d06 | Visite guidée, sommaire | « Tout voir · 39 min » en bouton principal ; « L’essentiel » discret | moyen | oui : inversé |
| d07 | Vignoble › Cahier des charges | Colonne des libellés trop large, valeurs sur deux ou trois mots | moyen | oui : libellés 38 % au plus |
| d08 | Vignoble › Appellations | Téléphone : la recherche du référentiel à trois écrans du haut | moyen | oui : juste après « Vos appellations », une région repliée à la fois, seule la région qui répond reste |
| d09 | Vignoble | Explication et profil actuel répétés en tête des six étapes | moyen | oui : au téléphone, à la première étape seulement |
| d10 | Vignoble › Adaptations | La liste tantôt à droite, tantôt dessous | moyen | oui : toujours à droite |
| d11 | Vignoble › Hiérarchies | Nom, liste, pastille et bouton mêlés sur trois rangées | léger | oui : nom, liste, puis les actions |
| d12 | Vignoble › Parcelles | Carte du cadastre à 4 800 px plus bas, rien ne l’annonce | léger | oui : bouton « Carte du cadastre » près de « Nouvelle parcelle » |
| d13 | Listes | Téléphone : 16 000 px ouverts d’office | moyen | oui : repliées la première fois (1 700 px) |
| d14 | Listes › Tester un mélange | Pastille « En fermentation alcoolique » hors du cadre | moyen | oui : passe à la ligne |
| d15 | Listes › Stades | Rôle automatique coupé alors que la place existe | léger | oui : toute la largeur |
| d16 | Société | Les opérateurs après la certification bio (1 900 px) | moyen | oui : juste après l’identité |
| d17 | Société | « Télécharger le logo » veut dire le contraire (traduit « Download ») | moyen | oui : « Choisir un logo… » |
| d18 | Société | Téléphone : « Contact » vide et « actif » répétés sur chaque opérateur ; « glissez-déposez » | léger | oui : colonnes montrées si utiles ; « Aucun logo » |
| d19 | Partenaires | Deux réglages et la numérotation avant la liste | moyen | oui : « Réglages des partenaires » après la liste |
| d20 | Partenaires (1 280 px) | Nom du partenaire sur cinq lignes | moyen | oui : 170 px au moins |
| d21 | Partenaires, crus | « GC », « AUT » coupés en deux lignes | léger | oui |
| d22 | Lieux | Quatre boutons sur trois rangées, le principal en dernier | moyen | oui : « Ajouter un lieu » d’abord, à gauche |
| d23 | Lieux | « Par défaut : C… » coupé | léger | oui : toute la largeur de la fiche |
| d24 | Contenants › Motifs | Noms coupés (« Vendan… », « Vin de g… ») | moyen | oui : passent à la ligne |
| d25 | Contenants | « Supprimer… » recouvre la liste « Forme » sous le doigt | léger | oui |
| d26 | Codification | Exporter et importer avant les règles ; second « Comment ça marche » ouvert | moyen | oui : à la fin ; replié |
| d27 | Calculs | Dix-sept rendements d’encuvage en pleine largeur | léger | oui : deux par ligne |
| d28 | Réglages des tirages | « 0.6329 », « 0.66 », « 2.7 » avec un point en français | moyen | oui : virgule (affichage seulement) |
| d29 | Sauvegarde & Drive | L’état technique avant « Dernière sauvegarde : jamais » ; bouton quatre écrans plus bas | moyen | oui : la dernière sauvegarde d’abord, avec « Sauvegarder maintenant » |
| d30 | Affichage & application | Version et installation avant ; clair / sombre sous 2 700 px de thèmes | moyen | oui : langue, mode, thèmes (fiches compactes), installation, version |
| d31 | Utilisateurs & droits | Long paragraphe technique (PBKDF2…) | moyen | oui : deux phrases, le reste à la demande |
| d32 | Modules | Long texte d’explication ; interrupteurs de 26 px, poignées de 30 px | moyen | oui : texte raccourci, le reste à la demande ; 44 et 40 px sous le doigt |
| d33 | Modules | « 17 036 bouteilles sur lattes » | léger | oui : « flacons » |
| d34 | Campagnes | « Figer la campagne » en bouton principal de la liste | moyen | oui : bouton ordinaire (la confirmation reste) |
| d35 | Présentation | Téléphone : 5 800 px, douze cartes ouvertes | moyen | oui : une ligne par fonction, détail au toucher (4 000 px) |
| d36 | Présentation | Icône 📲 seule sur sa ligne ; liens légaux de 17 px | léger | oui |
| d37 | Configurer › Appellations | Liste qui défile dans une petite fenêtre, demi-écran vide dessous | moyen | oui : elle défile avec la page |
| d38 | « Comment faire ? » | Téléphone : trois boutons fixes sur deux rangées en bas | moyen | oui : « Signaler » et « Problèmes connus » en bas du texte |
| d39 | « Comment faire ? », un guide | « Me montrer tout le guide » avant le titre | léger | oui : titre, résumé, puis boutons |
| d40 | « Ma journée » | Lieu, Imprimer et Seuils sur deux rangées | léger | oui : une rangée |
| d41 | Bienvenue (consultation) | « Visite guidée, en haut de l’écran » faux au téléphone | léger | oui : « Menu », en bas |
| d42 | Textes légaux | Puces hors du cadre | léger | oui |
| d43 | Connexion | « (PBKDF2) » | léger | oui : retiré |
| d44 | Utilisateurs, allemand | « Passwortan und sieht » : mot collé | léger | oui : traduction corrigée |
| d45 | Société, Vignoble | « Cliquez » au téléphone | léger | oui : « Touchez » |
| d46 | Toutes les fiches (partagé) | Le message rouge ou « c’est enregistré » couvre le titre de la fiche suivante, et reste d’une page à l’autre | moyen | non : partagé (proposition au rapport) |
| d47 | Tableaux en fiches (partagé) | Étiquettes sans valeur (« À nettoyer », « Plan », « Bio ») ; case seule au-dessus du titre | léger | non : partagé |
| d48 | Aides repliées (partagé) | Résumé écrasé dans une colonne étroite au téléphone | moyen | oui dans Paramètres ; ailleurs : partagé |
| d49 | Bandeau d’exemple, consultation (partagé) | « Testez librement, puis repartez de zéro : » suivi de rien | léger | non : partagé |
| d50 | Choix d’une opération (autre agent) | « onglet Tirages / Cave / Dégorgement » se touchent ; « Vendange & moûts » × « onglet Pressoir » | moyen | non : signalé |
