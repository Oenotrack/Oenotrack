/* ============ GUIDES : VALEUR REFUSÉE, LOT BLOQUÉ, RÉGLAGE INTROUVABLE (0.209.0-alpha.1, audit L6b-16) ============
   Trois sujets sans guide propre depuis la 0.187, et l'étape « titre depuis le bon d'envoi ». Traductions : table 17…-trad-209b.js. */
{
  GUIDES.push(
    { id: 'valeur-refusee', theme: 'vinif', modules: ['ops'], titre: 'Une valeur est refusée', resume: 'Densité, pH ou volume impossible : comprendre le message et corriger.', mots: 'valeur refusée impossible erreur rouge densité 1045 virgule pH volume enregistrer bloqué message',
      etapes: [
        { titre: 'Lire le message', texte: 'Le message rouge s’affiche sous le champ à corriger. Rien n’est enregistré tant qu’il reste : votre saisie n’est pas perdue.' },
        { titre: 'Vérifier la virgule', texte: 'Le plus souvent, une virgule manque : un pH de 32 au lieu de 3,2. La densité se tape comme vous la lisez : « 1045 » ou « 1,045 » donnent la même valeur ; hors de 0,900 à 1,300, elle est refusée.', module: 'ops', sub: 'journal', cible: '[data-nouvelle-op]' },
        { titre: 'Un volume trop grand', texte: 'Œnotrack compte ce que la cuve contenait ce jour-là. Si le volume est refusé, regardez la date de l’opération, puis les opérations d’avant dans la fiche de la cuve : l’une d’elles manque ou porte un mauvais volume.', module: 'cuverie', sub: 'plan', cible: '[data-plan-menu] || [data-carte-menu] || .sitebar' },
      ] },
    { id: 'lot-bloque', theme: 'registres', modules: ['trace'], titre: 'Bloquer un lot douteux', resume: 'Avertir l’équipe avant tout emploi ou toute expédition d’un lot, puis lever le blocage.', mots: 'bloquer lot bloqué blocage douteux quarantaine lever interdire expédier attente analyse',
      etapes: [
        { titre: 'Bloquer', texte: 'Dans la fiche d’un lot, « 🔒 Bloquer… » : donnez le motif. Le lot porte alors « 🔒 bloqué » partout, pour toute l’équipe. Traçabilité › Rappel d’un lot bloque aussi ce qui reste d’un lot retrouvé chez plusieurs clients.', module: 'trace', sub: 'rappel', cible: '[data-rappel] || [data-controles] || @onglets' },
        { titre: 'Une saisie sur un lot bloqué', texte: 'Œnotrack demande une confirmation et un motif avant de l’employer ou de l’expédier. Rien n’est interdit : la réponse est gardée avec le blocage.' },
        { titre: 'Lever le blocage', texte: 'Touchez la pastille « 🔒 bloqué » du lot : le motif de la levée, sa date et son auteur restent dans l’historique.' },
      ] },
  );
  const etape = (id, e) => { const g = GUIDES.find((x) => x.id === id); if (g) g.etapes.push(e); };
  etape('naviguer', { titre: 'Trouver un réglage ou un écran caché', texte: 'Tapez ce que vous cherchez dans la recherche de l’en-tête : « changer la couleur », « ajouter un utilisateur », « cacher le dégorgement ». Un réglage s’ouvre au bon endroit ; un écran caché chez vous est trouvé aussi, avec l’endroit où le réafficher.', cible: '[data-recherche-globale]' });
  etape('mouvements-lies', { titre: 'Le titre de mouvement depuis le bon', texte: 'Quand les titres de mouvement sont activés, le bon d’envoi en distillerie porte « Titre de mouvement » : le titre s’ouvre déjà rempli avec les lots et les volumes du bon.', si: (db) => docExpActif(db, 'titresMouvement') });
}
