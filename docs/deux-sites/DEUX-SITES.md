# Deux sites : test et validé

| | Test | Validé |
|---|---|---|
| Adresse | `https://test.oenotrack.fr` | `https://oenotrack.fr` (et l’ancienne, `https://oenotrack.pages.dev`) |
| Branche GitHub | `main` | `validee` |
| Mise à jour | à chaque fusion, comme aujourd’hui | seulement quand le vigneron le décide |
| À quoi il sert | essayer les nouveautés | travailler, et faire venir les autres utilisateurs |
| Données | un jeu d’exemple ou une copie | les vraies données de la cave |

Les deux branches existent. Tant que les réglages du § 2 ne sont pas faits chez Cloudflare, rien ne change : `oenotrack.pages.dev` suit toujours `main`.

## 1. Les données ne se mélangent jamais

Un navigateur range les données par adresse. Ce qui est saisi sur le site de test n’apparaît donc pas sur le site validé, et l’inverse non plus. Trois règles pour que cela reste vrai :

1. **Ne jamais relier le site de test au vrai dossier** (Google Drive, OneDrive, Dropbox, dossier de l’ordinateur ou du réseau). Pour essayer la synchronisation : un dossier à part, « Œnotrack test ».
2. **Une copie va du validé vers le test, jamais l’inverse.** Site validé › Paramètres › Sauvegarde & Drive : enregistrer une sauvegarde. Site de test : l’importer. Ce qui est saisi en test ne revient pas dans la vraie base.
3. **Les étiquettes QR** à coller dans la cave se font sur le site validé.

## 2. À régler une fois chez Cloudflare

Dans cet ordre. À chaque étape, l’ancienne adresse continue de marcher.

### Étape 1 — Créer le site de test

1. Cloudflare › **Workers & Pages** › **Create** › **Pages** › **Connect to Git**, dépôt `Oenotrack`.
2. Nom du projet : par exemple `oenotrack-test`. Branche de production : **main**. Pour la construction, reprendre les mêmes réglages que le projet actuel.
3. Quand la publication est finie : **Custom domains** › **Set up a custom domain** › `test.oenotrack.fr`. Commencer ici, pas par la page DNS.
4. Ouvrir `https://test.oenotrack.fr` : Œnotrack s’affiche.
5. Facultatif, pour essayer la connexion permanente à Google : recopier le secret `GOOGLE_CLIENT_SECRET` dans ce projet, et ajouter `https://test.oenotrack.fr/` et `https://test.oenotrack.fr/index.html` aux adresses de retour chez Google. Sans cela, Google se reconnecte toutes les heures, sur le site de test seulement.

### Étape 2 — Faire suivre la version validée au site officiel

Seulement quand le site de test répond, **et quand `validee` est au moins à la version en ligne** (le demander à Claude : « publie la version X sur le site validé »).

1. Le projet actuel › **Settings** › **Builds** (branche de production) : remplacer `main` par `validee`.
2. Relancer une publication, ou attendre la prochaine version validée.
3. **Custom domains** : ajouter `oenotrack.fr` à **ce** projet, pas à celui de test.

L’adresse `oenotrack.pages.dev` reste ainsi du côté validé : les appareils, les favoris et les étiquettes déjà en service ne reçoivent plus que des versions validées.

### Étape 3 — GitHub

Protéger `main` et `validee` (Settings › Branches) : demande de fusion et contrôles verts obligatoires.

## 3. Publier une version sur le site validé

Le vigneron le demande : « publie la 0.221 sur le site validé ». Sans cette demande, rien ne part. Claude fait alors :

1. Vérifier que cette version est dans `main`, que tous ses contrôles sont verts, et qu’elle a été essayée sur `test.oenotrack.fr`.
2. Lancer la suite d’interface complète sur cette version (`Actions` › Tests › « Suite d’interface complète »).
3. Créer une branche `validation/X.Y.Z` **sur le commit de fusion de cette version** — pas forcément la dernière de `main` — et ouvrir une demande de fusion vers `validee`, avec le résumé de tout ce qui a changé depuis la version validée d’avant.
4. Contrôles verts : fusionner par un commit de fusion, puis contrôler `https://oenotrack.fr` et `https://oenotrack.pages.dev` avec `tools/verifier-site-en-ligne.cjs`.
5. Dire au vigneron : ancienne version validée → nouvelle.

## 4. Un défaut urgent sur le site validé

1. S’il empêche de travailler : revenir d’abord à la version d’avant (`docs/revenir-en-arriere/REVENIR.md`, sur le projet validé).
2. Corriger sur une branche créée **depuis `validee`**, demande de fusion vers `validee`, publiée avec l’accord du vigneron.
3. Reporter aussitôt la même correction dans `main`, sinon la version suivante la perdrait.

## 5. Ce qui ne se fait jamais

- Pousser directement sur `validee`, ou y fusionner sans demande du vigneron.
- Développer une nouveauté sur `validee`.
- Ramener `validee` à une version plus ancienne en réécrivant l’historique : on revient en arrière par une nouvelle demande de fusion.
