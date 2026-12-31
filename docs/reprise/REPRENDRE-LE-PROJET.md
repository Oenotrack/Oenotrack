# Reprendre le projet

Ce qu’il faut pour qu’une autre personne continue Œnotrack. Cette page est publique : elle ne donne ni nom, ni adresse, ni identifiant, ni mot de passe. La liste de qui possède quoi, et la façon d’y accéder, se garde ailleurs, sur papier ou dans un gestionnaire de mots de passe, avec une seconde personne au courant.

Le droit d’auteur est réservé (`LICENCE.txt`) : reprendre le projet demande l’accord écrit du titulaire des droits ou de ses ayants droit.

## 1. Comptes à posséder

| Compte | À quoi il sert | Ce qui s’arrête sans lui |
|---|---|---|
| **GitHub**, propriétaire du dépôt | sources, contrôles, publication | plus aucune nouvelle version |
| **Cloudflare**, projet Pages du site | héberge le site et ses deux relais (`functions/api/`) ; garde la variable chiffrée `GOOGLE_CLIENT_SECRET` | le site |
| **Google Cloud**, projet de l’application | identifiant de connexion, secret du relais, écran de consentement, API Drive | connexion à Google Drive |
| **Microsoft Entra** | inscription de l’application (page unique, comptes professionnels et personnels) | connexion à OneDrive |
| **Dropbox**, console des développeurs | application de type « App folder » | connexion à Dropbox |
| Adresse e-mail de ces comptes | récupération des accès, alertes de GitHub | tout le reste à terme |

Les identifiants publics des trois services sont dans `config.json` ; ils ne valent que pour l’adresse du site déclarée chez eux. Changer d’adresse demande de la déclarer partout (origines et adresses de retour), dans `config.json` et dans `src/18-mentions.js`. Agence Bio, cadastre, IGN et TRACES s’utilisent sans compte. Aucune clé d’IA n’appartient au projet : chaque exploitation a la sienne.

Sans aucun de ces comptes, Œnotrack continue de marcher sur les appareils où il est installé, avec leurs données.

## 2. Remettre le projet en marche

1. Copier le dépôt, installer Node 22 et Python 3, puis suivre « Développement » du `README.md` (`npm ci --ignore-scripts`, `node tools/lier-outils.cjs`). Si les outils sont ailleurs que dans `/opt/npm-tools/node_modules` : variable `OENOTRACK_OUTILS`.
2. `node build.mjs && python3 tools/paquet-web.py`, puis `node tools/verifier-publication.cjs` : le site construit doit être, octet pour octet, celui de la racine. C’est la preuve que rien ne manque.
3. `node tools/tests-moteur.cjs` (moteur) et `node tools/suite-interface.cjs` (écrans).
4. Lire `CLAUDE.md` : règles du projet, vocabulaire, décisions prises et leurs raisons. `docs/reste-a-faire/ETAT-DES-LIEUX.md` dit ce qui reste.

## 3. Faire une version

1. Une branche par version, depuis la branche principale à jour.
2. Changer `src/` (moteur : fichiers 1 à 3 ; écrans : 4 à 9). Ajouter les essais, et les traductions dans une nouvelle table.
3. Geler le moteur de la version d’avant (`node tools/moteurs-geles.cjs geler <version>`), faire une base d’essai de la nouvelle (`tools/fixture-<version>.cjs`) : chaque version prouve qu’elle s’entend avec les précédentes.
4. `APP_VERSION` et `CHANGELOG` dans `src/10-core.js`, puis `node tools/changelog.mjs`.
5. Contrôles : `verifier-moteur`, `textes-a-traduire` (0 attendu), `glossaire --verifier`, `textes-legaux --verifier` (dans `tools/`).
6. Construire le paquet et recopier son contenu à la racine : pages, `app/`, `vendor/`, `absent/`, `_headers`, `_redirects`, `sw.js`. `verifier-publication` dit si quelque chose manque.
7. Demande de fusion ; contrôles verts ; vérifier l’adresse de préversion donnée par l’hébergeur avec `node tools/verifier-site-en-ligne.cjs <adresse>` ; fusionner. La fusion publie le site.
8. Relancer `verifier-site-en-ligne` sur le site officiel. En cas d’ennui : `docs/revenir-en-arriere/REVENIR.md`.

Contrôles automatiques : à chaque demande de fusion (moteur, traductions, page publiée = sources), chaque nuit si la branche principale a changé (tous les essais d’écran), chaque lundi (site en ligne = dépôt, failles publiées). Un échec part par e-mail à la dernière personne qui a modifié l’horaire dans le fichier : après une reprise, y faire un changement pour recevoir ces messages.

## 4. Données de référence et relevés

Ces fichiers de `src/` sont fabriqués ; on ne les corrige pas à la main. Les relevés de départ ne sont **pas** dans le dépôt (documents d’autrui, volume) : à garder avec les accès. Sans eux, l’application marche ; c’est la mise à jour qui demande de les refaire depuis la source citée.

| Fichier produit | Outil | Relevé de départ et source |
|---|---|---|
| `16oa-appellations-donnees.js` | `appellations-donnees.py` | `fr.json`, `ue.json`, `hors_ue.json` — INAO, eAmbrosia, OFAG, TTB, Wine Australia |
| `16oda-appellations-complements-donnees.js` | `appellations-complements.py` | `verif.json` — cahiers des charges au Bulletin officiel |
| `16of-cahiers-donnees.js` | `cahiers-donnees.py` | `g*.json` et `maj/*.json` — cahiers des charges homologués |
| `16oh-aires-donnees.js` | `aires-communes.py` | `aires.json` — aires géographiques des cahiers des charges |
| `16yd-titres-donnees.js` | `titres-donnees.py` | tableur des tables de référence MVV / DSA de la douane |
| `16ka-catalogues-web.js` | collecte à la main | sites des fournisseurs, liste d’Ecocert |
| `16ci-pictos-officiels-donnees.js` | `pictos-officiels.py` | dessins SGH et ISO 7010 de Wikimedia Commons |
| `16cj-icones-donnees.js`, icônes du site | `icones-interface.py`, `generer-icones.mjs` | `branding/` (dans le dépôt) |
| `35c-exemple-donnees.js` | `exemple-donnees.cjs` | `35b-exemple.js` (dans le dépôt, données fictives) |

Hors du dépôt aussi : le schéma XML de la DRM (douane), le journal privé de travail et l’essai qui lit des documents privés de l’exploitation. Ils ne doivent jamais y entrer.

Chaque année : valeurs de la campagne (rendements, réserve, dates de dépôt) et cahiers des charges modifiés. Les valeurs non relues sur un texte officiel restent marquées « à vérifier ».
