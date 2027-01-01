# Deux sites : test et validé

| | Test | Validé |
|---|---|---|
| Adresse | `https://oenotrack.pages.dev`, et `https://test.oenotrack.fr` une fois l’étape du § 2 faite | `https://oenotrack.fr` (`www` y renvoie) |
| Projet Cloudflare | `oenotrack` | `oenotrack-valide` |
| Branche GitHub | `main` | `validee` |
| Mise à jour | à chaque fusion, comme aujourd’hui | seulement quand le vigneron le décide |
| À quoi il sert | essayer les nouveautés | travailler, et faire venir les autres utilisateurs |
| Identifiant Google (`config.json`) | `79395359772-…` | `739627394360-…` |
| Données | un jeu d’exemple ou une copie | les vraies données de la cave |

Réglé par le vigneron le 31/12/2026 : le projet `oenotrack-valide`, sa branche et l’adresse `oenotrack.fr`.

## 1. Les données ne se mélangent jamais

Un navigateur range les données par adresse. Ce qui est saisi sur le site de test n’apparaît donc pas sur le site validé, et l’inverse non plus. Trois règles pour que cela reste vrai :

1. **Ne jamais relier le site de test au vrai dossier** (Google Drive, OneDrive, Dropbox, dossier de l’ordinateur ou du réseau). Pour essayer la synchronisation : un dossier à part, « Œnotrack test ».
2. **Une copie va du validé vers le test, jamais l’inverse.** Site validé › Paramètres › Sauvegarde & Drive : enregistrer une sauvegarde. Site de test : l’importer. Ce qui est saisi en test ne revient pas dans la vraie base.
3. **Les étiquettes QR** à coller dans la cave se font sur le site validé.

**Vos données d’avant le 31/12/2026 sont à l’ancienne adresse** (`oenotrack.pages.dev`), devenue le site de test. Elles n’apparaissent pas toutes seules à `oenotrack.fr`. Avant d’y travailler : importer une sauvegarde complète, ou « Emmener mes données » à partir de la 0.221. **Google Drive : le dossier relié à l’ancienne adresse n’apparaît pas à oenotrack.fr** (un identifiant Google par site ; en accès réduit, Google ne montre à chacun que les dossiers qu’il a créés) : y créer un nouveau dossier une fois les données arrivées, puis choisir ce nouveau dossier sur les autres appareils. OneDrive, Dropbox et le dossier de l’ordinateur ou du réseau : le même dossier se relie. Ensuite, ne plus saisir à l’ancienne adresse, et y couper la synchronisation avec le vrai dossier.

## 2. Ce qui reste à régler

1. **Adresse de test** — Cloudflare › **Workers & Pages** › projet `oenotrack` (pas `oenotrack-valide`) › **Custom domains** › **Set up a custom domain** › `test.oenotrack.fr`. Commencer ici, pas par la page DNS. L’adresse `oenotrack.pages.dev` continue de marcher.
2. **Connexions** — `https://oenotrack.fr/` et `https://oenotrack.fr/index.html` doivent figurer parmi les adresses de retour : chez Google sur l’identifiant propre à oenotrack.fr, chez Microsoft et Dropbox sur l’application existante (sans retirer les anciennes). Pour essayer sur `test.oenotrack.fr`, ses deux adresses vont sur l’identifiant Google du site de test, chez Microsoft et chez Dropbox.
3. **Secrets** — chacun des deux projets a les siens. `GOOGLE_CLIENT_SECRET` est dans les deux. Celui de l’envoi des signalements ira dans `oenotrack-valide`.
4. **GitHub** — protéger `main` et `validee` (Settings › Branches) : demande de fusion et contrôles verts obligatoires. Le contrôle « Publication » suit les deux branches, et la veille du lundi compare chaque site à sa branche (1.0.0-beta.2).

## 3. Publier une version sur le site validé

Le vigneron le demande : « publie la 0.221 sur le site validé ». Sans cette demande, rien ne part. Claude fait alors :

1. Vérifier que cette version est dans `main`, que tous ses contrôles sont verts, et qu’elle a été essayée sur le site de test.
2. Lancer la suite d’interface complète sur cette version (`Actions` › Tests › « Suite d’interface complète »).
3. Créer une branche `validation/X.Y.Z` **sur le commit de fusion de cette version** — pas forcément la dernière de `main` — et ouvrir une demande de fusion vers `validee`, avec le résumé de tout ce qui a changé depuis la version validée d’avant.
4. Vérifier que `config.json` de `validee` garde **son** identifiant Google (`739627394360-…`) : il diffère volontairement de celui de `main`, la fusion ne doit jamais l’aligner.
5. Contrôles verts : fusionner par un commit de fusion, puis contrôler `https://oenotrack.fr` avec `node tools/verifier-site-en-ligne.cjs https://oenotrack.fr` (depuis une copie de `validee`).
6. Dire au vigneron : ancienne version validée → nouvelle.

## 4. Un défaut urgent sur le site validé

1. S’il empêche de travailler : revenir d’abord à la version d’avant (`docs/revenir-en-arriere/REVENIR.md`, sur le projet validé).
2. Corriger sur une branche créée **depuis `validee`**, demande de fusion vers `validee`, publiée avec l’accord du vigneron.
3. Reporter aussitôt la même correction dans `main`, sinon la version suivante la perdrait.

## 5. Ce qui ne se fait jamais

- Pousser directement sur `validee`, ou y fusionner sans demande du vigneron.
- Développer une nouveauté sur `validee`.
- Ramener `validee` à une version plus ancienne en réécrivant l’historique : on revient en arrière par une nouvelle demande de fusion.
