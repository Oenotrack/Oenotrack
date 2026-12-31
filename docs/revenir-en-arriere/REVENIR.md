# Revenir à la version d’avant

À faire si une version tout juste publiée empêche de travailler. Les données ne risquent rien : elles sont sur les appareils et dans le dossier de chacun, jamais sur le site, et toute version d’Œnotrack ouvre une base écrite par une autre sans rien perdre.

## 1. Tout de suite : chez l’hébergeur (une minute)

1. Tableau de bord de Cloudflare › **Workers & Pages** › le projet du site › **Deployments**.
2. Dans la liste, sur la dernière publication qui allait bien : « ⋯ » › **Rollback to this deployment**, puis confirmer.

Seule une publication de la branche principale, réussie et encore dans la liste, peut être reprise (les plus vieilles de 30 jours sont effacées, sauf les 100 dernières). Une préversion de demande de fusion ne le peut pas.

## 2. Ensuite : dans le dépôt

Sans cette étape, la prochaine publication remettrait la version en cause.

1. GitHub › la demande de fusion de la version › **Revert** : une nouvelle demande de fusion est préparée, qui remet tous les fichiers d’avant.
2. Attendre que ses contrôles soient verts (« Publication » vérifie que le site et les sources vont ensemble), puis la fusionner.

Chaque version publiée porte une étiquette `vX.Y.Z-alpha.N` (depuis la 0.219, onglet **Tags** du dépôt) : `git diff vA vB` montre ce qui a changé entre deux versions, et `git checkout vA` redonne exactement les fichiers de l’une d’elles. Pour une version plus ancienne, chercher son numéro dans la liste des fusions.

## 3. Vérifier

- `node tools/verifier-site-en-ligne.cjs`, depuis une copie de la branche principale : fichiers servis, chemins fermés, relais.
- Ouvrir le site, puis Paramètres › Affichage & application : le numéro de version.
- Sur un appareil où Œnotrack est déjà installé, la version reprise arrive comme n’importe quelle autre : téléchargée derrière, appliquée au démarrage suivant. Il faut donc fermer et rouvrir une ou deux fois.

## Seulement le relais ou les chemins fermés

- La connexion Google permanente ne marche plus : regarder les journaux de la Function `api/google-jeton` chez l’hébergeur. Sans elle, l’application continue avec la connexion d’une heure.
- Une adresse utile répond 404 : la retirer de `tools/chemins-fermes.json`, refaire le paquet et publier. Dans l’urgence, vider `_redirects` à la racine rouvre tout.
