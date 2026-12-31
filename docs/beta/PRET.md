# Bêta ouverte : ce qui est prêt, ce qui reste à régler

État au 31/12/2026. Aucun secret ne figure ici : les mots de passe et les clés restent chez Cloudflare et OVHcloud.

## 1. Fait dans l’application

- **Deux adresses.** oenotrack.fr (la nouvelle) et oenotrack.pages.dev (l’ancienne) servent la même application. L’ancienne reste en service : étiquettes QR collées, favoris, applications déjà installées.
- **Les données suivent.** Un navigateur range les données par adresse : une cave saisie sur l’ancienne n’apparaît pas toute seule à la nouvelle. L’ancienne adresse le dit et propose « Emmener mes données » : passage direct entre les deux pages, avec l’accord de la personne des deux côtés, puis tout est recompté. Sinon : par le dossier relié ou par un fichier. L’ancienne copie est gardée, en consultation seulement.
- **Un interrupteur**, éteint au départ : `config.json` › `adresse.active`. Tant qu’il vaut `false`, l’application ne parle pas de la nouvelle adresse, même si le nom n’est pas encore branché.
- **Pastille « Bêta ouverte »** près du logo, avec une courte explication. Elle suit l’étiquette de la version (`beta`) et disparaît d’elle-même à la version finale.
- **Mentions légales** : éditeur Romain Gréfils, contact@oenotrack.fr. Conditions d’utilisation et confidentialité mises à jour.

## 2. À régler, dans cet ordre

Rien n’est urgent : l’ancienne adresse marche pendant tout ce temps.

### Avant tout — Deux sites

`oenotrack.fr` sert la version **validée** (branche `validee`), `test.oenotrack.fr` les nouveautés (branche `main`). Faire d’abord les réglages de `docs/deux-sites/DEUX-SITES.md` : le site de test, puis la branche du projet actuel. Les étapes ci-dessous concernent le projet **validé**, celui qui sert déjà `oenotrack.pages.dev`.

### Étape 1 — Relier oenotrack.fr (Cloudflare)

1. Tableau de bord Cloudflare › **Workers & Pages** › le projet d’Œnotrack › **Custom domains** › **Set up a custom domain**.
2. Écrire `oenotrack.fr`, puis valider. **Commencer ici, pas par la page DNS** : un enregistrement ajouté à la main avant cette étape donne une erreur 522.
3. La zone est déjà chez Cloudflare : l’enregistrement est créé tout seul. S’il refuse parce que `oenotrack.fr` a déjà des enregistrements **A** ou **AAAA**, supprimer ceux-là seulement (ils mènent aujourd’hui à une erreur 521).
4. Attendre l’état **Active**, puis ouvrir `https://oenotrack.fr` : la présentation d’Œnotrack s’affiche.

**Ne jamais toucher** aux enregistrements **MX** (`mx0` à `mx3.mail.ovh.net`) ni au **TXT** qui commence par `v=spf1` : ce sont eux qui font arriver le courrier.

### Étape 2 — www.oenotrack.fr renvoie vers oenotrack.fr

1. DNS › l’enregistrement `www` : type **A**, valeur `192.0.2.1`, **Proxied** (nuage orange). Retirer les autres A et AAAA de `www`.
2. **Bulk Redirects** (au niveau du compte) : créer une liste avec `www.oenotrack.fr` → `https://oenotrack.fr`, code **301**, options « Preserve query string », « Subpath matching » et « Preserve path suffix » ; puis une règle qui utilise cette liste.
3. Ouvrir `https://www.oenotrack.fr/cgu` : on arrive à `https://oenotrack.fr/cgu`.

### Étape 3 — Les deux boîtes aux lettres (OVHcloud)

1. Espace client › **Web Cloud** › **E-mails** › oenotrack.fr : créer `contact@oenotrack.fr` et `feedback@oenotrack.fr`. S’il n’y a qu’une boîte dans l’offre : créer contact@, et faire de feedback@ une redirection vers elle.
2. Envoyer un message à chacune depuis une autre adresse et vérifier qu’il arrive. Répondre, et vérifier que la réponse arrive.
3. Le réglage de l’envoi des signalements (mot de passe de la boîte, chez Cloudflare) est décrit dans `SUIVI.md`.

### Étape 4 — Signer le courrier : DKIM, puis DMARC

Sans eux, une partie des réponses risque d’aller dans les indésirables.

1. **DKIM** — OVHcloud › E-mails › oenotrack.fr › Informations générales : activer DKIM. OVHcloud affiche **deux enregistrements CNAME** (`ovhmo-selector-1._domainkey` et `ovhmo-selector-2._domainkey`).
2. Les recopier tels quels dans Cloudflare › DNS, en **DNS only** (nuage gris). Attendre qu’OVHcloud les reconnaisse (jusqu’à 24 heures).
3. **DMARC** — Cloudflare › DNS : ajouter un **TXT** nommé `_dmarc`, valeur `v=DMARC1; p=none; rua=mailto:contact@oenotrack.fr`. Il observe sans rien bloquer.
4. Après quelques semaines sans anomalie, remplacer `p=none` par `p=quarantine`.

### Étape 5 — Faire connaître la nouvelle adresse aux services de connexion

**Ajouter** la nouvelle adresse, **sans retirer l’ancienne**. Deux adresses de retour à chaque fois, avec leur barre finale telle quelle :
`https://oenotrack.fr/` et `https://oenotrack.fr/index.html`

| Service | Où | À ajouter |
|---|---|---|
| Google | console Google Cloud › Google Auth Platform › **Branding** | d’abord `oenotrack.fr` dans les domaines autorisés ; ensuite seulement les liens d’accueil et de confidentialité |
| Google | **Clients** › application Web | les deux adresses de retour ; `https://oenotrack.fr` dans les origines JavaScript |
| Microsoft | centre d’administration Entra › **App registrations** › Œnotrack › **Authentication** › **Add Redirect URI** › **Single-page application** | les deux adresses de retour |
| Dropbox | App Console › Œnotrack › **Settings** › Redirect URIs | les deux adresses de retour |

Puis, à `https://oenotrack.fr`, avec un compte d’essai : Paramètres › Sauvegarde & Drive › relier chacun des trois services.

Pour les liens d’accueil et de confidentialité, Google demande un domaine vérifié (Search Console, vérification par un TXT dans Cloudflare).

### Étape 6 — Contrôler, puis allumer

1. `https://oenotrack.fr/config.json` s’ouvre et montre `"adresse": { "active": false }`.
2. `https://oenotrack.fr/passage` affiche « Emmener ses données ».
3. Mettre `adresse.active` à `true` dans `config.json`, à la racine du dépôt, fusionner dans `main`, puis demander la publication sur le site validé : c’est elle qui allume l’interrupteur.
4. Lancer `node tools/verifier-site-en-ligne.cjs` : il contrôle alors les deux adresses.
5. Faire un passage complet avec le jeu d’exemple d’abord, puis avec ses propres données : ouvrir **l’ancienne** adresse, « Emmener mes données », comparer les nombres.

**Revenir en arrière** : remettre `false` et publier. Les données déjà emmenées restent à la nouvelle adresse, l’ancienne copie aussi ; elle se rouvre par « Ouvrir quand même l’ancienne copie ».

**Chaque personne le fait sur chaque appareil** : relier de nouveau son dossier, réactiver l’empreinte, réinstaller l’application depuis la nouvelle adresse et supprimer l’ancienne icône.

## 3. Limites des services (documentation relue le 31/12/2026)

| Service | Limite | Ce que cela change |
|---|---|---|
| Cloudflare Pages, offre gratuite | fichiers du site : sans limite de visites ; 500 constructions par mois ; 25 Mio par fichier ; 20 000 fichiers | aucun frein à l’ouverture |
| Relais du site (connexion Google, certificats bio, signalements) | 100 000 demandes par jour en tout, remises à zéro à minuit UTC | au-delà, l’application marche ; seuls la connexion permanente à Google, la recherche de certificats et l’envoi des signalements s’arrêtent jusqu’au lendemain |
| Google, accès réduit (celui proposé) | pas de validation obligatoire | aucun frein |
| Google, accès étendu (dossier partagé entre plusieurs comptes) | 100 nouveaux utilisateurs en tout tant que Google n’a pas validé l’application ; écran « Google n’a pas validé cette appli » | à demander si le partage entre comptes devient courant ; l’accès réduit suffit à la plupart |
| Dropbox | 500 utilisateurs au plus en mode développement ; au 50e, deux semaines pour demander le mode production | **demander le mode production dès qu’on approche de 50** |
| Microsoft | aucune limite de nombre relevée ; un compte d’entreprise peut demander l’accord de son administrateur | le dire à qui est bloqué |

## 4. Ce qui dépend d’autres personnes

- **Douane, ODG, Comité Champagne** : questions de classement et de déclaration listées dans `docs/reste-a-faire/ETAT-DES-LIEUX.md`, section 11. Les documents concernés restent « expérimentaux », désactivés au départ.
- **Un juriste** : licence, accord de cession, conditions d’utilisation et confidentialité ont été écrits sans avocat.

## 5. Choix à connaître

- Les mentions légales donnent un nom et un e-mail, **ni adresse postale ni téléphone**. La loi le permet à un éditeur non professionnel à condition que **l’hébergeur connaisse ses vraies coordonnées** : vérifier nom, adresse et téléphone dans le compte Cloudflare.
- La licence renvoie au dépôt du code pour les demandes ; ses conditions n’ont pas changé.
