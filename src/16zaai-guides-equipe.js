/* ============ GUIDES « COMMENT FAIRE ? » : ÉQUIPE ET SÉCURITÉ (0.220.0-alpha.1) ============
   Bibliothèque relue en entier : une étape = une chose à faire, deux ou trois phrases courtes. Forme et contrôle : 16za-guides.js. */
GUIDES.push(
  { id: 'equipe-personne', theme: 'equipe', modules: [], titre: 'Ajouter une personne à l’équipe', resume: 'Salarié, saisonnier, stagiaire : son compte, ses droits, et son départ.',
    mots: 'ajouter personne salarié saisonnier stagiaire employé opérateur compte utilisateur profil quai droits départ quitter désactiver équipe', etapes: [
    { titre: 'Seulement son nom', texte: 'Sans identifiants, son nom suffit : Paramètres › Société & opérateurs. Il se choisit ensuite dans chaque saisie.', module: 'params', sub: 'entreprise', cible: guideParam('entreprise') },
    { titre: 'Créer son compte', texte: 'Paramètres › Utilisateurs & droits › « ＋ Nouvel utilisateur » : identifiant, nom et profil. Donnez-lui le mot de passe provisoire ; elle le changera à la première connexion.', module: 'params', sub: 'utilisateurs', cible: guideParam('utilisateurs', '[data-utilisateurs] || [data-activation]') },
    { titre: 'Choisir ce qu’elle peut faire', texte: 'Le profil règle ses droits. Des profils sont prêts, dont « Quai / pesées ». Ce qu’elle peut seulement lire s’ouvre sans bouton de saisie.', module: 'params', sub: 'utilisateurs', cible: guideParam('utilisateurs', '[data-utilisateurs] || [data-activation]') },
    { titre: 'Quand elle quitte l’équipe', texte: 'Désactivez son compte au lieu de le supprimer : elle ne peut plus se connecter, et son nom reste sur ses saisies.', module: 'params', sub: 'utilisateurs', cible: guideParam('utilisateurs', '[data-utilisateurs] || [data-activation]') },
    ] },
  { id: 'cles-acces', theme: 'equipe', modules: [], titre: 'Régler les comptes, les droits et l’empreinte', resume: 'Qui entre, ce que chacun peut faire, et l’accès retiré à un appareil.',
    mots: 'utilisateur compte droit profil mot de passe clé d’accès empreinte visage code PIN webauthn verrouillage révoquer journal archive', etapes: [
    { titre: 'Activer les identifiants', texte: 'Paramètres › Utilisateurs & droits : activez les comptes. Un code de secours s’affiche une seule fois : notez-le et gardez-le hors de l’appareil.', module: 'params', sub: 'utilisateurs', cible: guideParam('utilisateurs', '[data-activation] || [data-utilisateurs]') },
    { titre: 'Droits par module', texte: 'Un profil donne « aucun », « lecture » ou « écriture » pour chaque module. Contrats, réglages techniques et seuils ont leur propre droit.', module: 'params', sub: 'utilisateurs', cible: guideParam('utilisateurs', '[data-utilisateurs] || [data-activation]') },
    { titre: 'Empreinte, visage ou code PIN', texte: '« ＋ Activer sur cet appareil » : la connexion se fait ensuite par l’empreinte, le visage ou le code PIN.', module: 'params', sub: 'utilisateurs', cible: '[data-mes-cles] || [data-utilisateurs] || [data-activation] || [data-params-rubrique="utilisateurs"] .params-retour' },
    { titre: 'Accepter ou retirer l’accès', texte: 'Appareils acceptés, personne par personne : acceptez ou retirez. Un accès retiré l’est partout à la synchronisation suivante, même session ouverte.', module: 'params', sub: 'utilisateurs', cible: '[data-appareils-utilisateurs] || [data-utilisateurs] || [data-activation] || [data-params-rubrique="utilisateurs"] .params-retour' },
    { titre: 'Archiver le journal des accès', texte: 'Au-delà de 24 mois, « 📦 Archiver le journal » range les entrées dans un fichier chiffré. « Ouvrir une archive… » le relit.', module: 'params', sub: 'utilisateurs', cible: '[data-journal-acces] || [data-utilisateurs] || [data-activation] || [data-params-rubrique="utilisateurs"] .params-retour' },
    ] },
  { id: 'sites-droits', theme: 'equipe', modules: [], si: (db) => ((db && db.sites) || []).filter((s) => s && s.id).length > 1, titre: 'Limiter une personne à ses sites', resume: 'Chaque compte reçoit ses sites ; les autres sites sont en lecture seule ou masqués.',
    mots: 'site chai cuverie droit limiter restreindre compte utilisateur lecture seule masquer masqué autres sites équipe', etapes: [
    { titre: 'Choisir les sites d’une personne', texte: 'Paramètres › Utilisateurs & droits : « Modifier » un compte › « Sites de cette personne » › « Certains sites ». Un administrateur garde toujours tous les sites.', module: 'params', sub: 'utilisateurs', cible: guideParam('utilisateurs', '[data-utilisateurs] || [data-activation]') },
    { titre: 'Ailleurs : lecture seule ou masqué', texte: '« Lecture seule » : les autres sites restent visibles, sans saisie. « Masqué » : leurs cuves, flacons, pesées et tâches ne s’affichent plus.', module: 'params', sub: 'utilisateurs', cible: guideParam('utilisateurs', '[data-utilisateurs] || [data-activation]') },
    { titre: 'Ce que voit la personne', texte: 'Un bandeau rappelle ses sites. Une cuve d’un autre site est refusée dès qu’elle est choisie. Traçabilité et registres restent complets, en lecture.' },
    { titre: 'Ce que ce réglage ne fait pas', texte: 'Il organise le travail. Il ne protège pas d’une personne laissée seule devant le poste, et chaque appareil garde toute la base.' },
    ] },
  { id: 'mot-de-passe-oublie', theme: 'equipe', modules: [], titre: 'Mot de passe oublié', resume: 'Un administrateur en donne un nouveau ; le code de secours sert si plus aucun administrateur ne peut entrer.',
    mots: 'mot de passe oublié perdu connexion impossible bloqué code de secours réinitialiser administrateur entrer', etapes: [
    { titre: 'Demander à un administrateur', texte: 'Paramètres › Utilisateurs & droits : sur la ligne de la personne, il réinitialise le mot de passe et donne le provisoire.', module: 'params', sub: 'utilisateurs', cible: guideParam('utilisateurs', '[data-utilisateurs] || [data-activation]') },
    { titre: 'Entrer autrement', texte: 'Si l’empreinte, le visage ou le code PIN est enregistré sur l’appareil, la connexion se fait sans mot de passe.' },
    { titre: 'L’administrateur a oublié le sien', texte: 'Sur l’écran de connexion, « Mot de passe oublié ? » demande le code de secours. Un nouveau code est alors créé : notez-le.' },
    { titre: 'Refaire le code de secours', texte: 'Avant d’en avoir besoin : Paramètres › Utilisateurs & droits › « Créer un nouveau code de secours… ».', module: 'params', sub: 'utilisateurs', cible: guideParam('utilisateurs', '[data-utilisateurs] || [data-activation]') },
    { titre: 'Mot de passe d’un fichier ou de l’équipe', texte: 'Celui qui protège les sauvegardes et le dossier partagé n’est gardé nulle part : personne ne peut le retrouver pour vous.' },
    ] },
  { id: 'vrai-site', theme: 'equipe', modules: [], titre: 'Reconnaître le vrai Œnotrack', resume: 'L’adresse à lire, les demandes qui ne viennent jamais d’Œnotrack, que faire en cas de doute.',
    mots: 'faux site adresse officielle hameçonnage phishing arnaque e-mail SMS appel imposture escroquerie mot de passe lien', etapes: [
    { titre: 'Lire l’adresse', texte: 'L’adresse officielle est oenotrack.fr, exactement, en haut du navigateur, ou celle que votre exploitation a choisie. Le plus sûr : installez l’application et ouvrez-la par son icône.', module: 'params', sub: 'base', cible: guideParam('base', '[data-install-officiel] || [data-installer]') },
    { titre: 'Ne pas suivre un lien reçu', texte: 'Un e-mail ou un SMS annonce un compte bloqué ou une mise à jour urgente ? N’ouvrez pas le lien. Les mises à jour arrivent toutes seules.' },
    { titre: 'Ne jamais donner un mot de passe', texte: 'L’éditeur ne demande jamais un mot de passe, un code de secours ni la main sur votre ordinateur. Une voix s’imite : raccrochez, et rappelez au numéro habituel.' },
    { titre: 'Le mot de passe de l’équipe', texte: 'Il se saisit une fois par appareil, dans Paramètres › Sauvegarde & Drive ou à l’ouverture d’un fichier chiffré. Nulle part ailleurs.', module: 'params', sub: 'sauvegarde', cible: guideParam('sauvegarde', '[data-chiffrement]') },
    { titre: 'Mot de passe donné au mauvais endroit', texte: 'Changez-le tout de suite depuis votre appareil habituel, déconnectez le Drive dans les réglages de votre compte Google, Microsoft ou Dropbox, et prévenez l’équipe.', module: 'params', sub: 'sauvegarde', cible: guideParam('sauvegarde', '[data-chiffrement]') },
    ] },
);
