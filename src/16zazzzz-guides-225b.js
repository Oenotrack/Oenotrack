/* ============ GUIDES ET VISITE : DRM, SOUS-LOT, VCI, COMPTE D'UN ENCUVAGE (0.225) ============
   Étapes ajoutées à la fin des guides existants : les images des autres étapes, rangées par rang (GUIDES_IMAGES), ne bougent pas. */
{
  const etape = (id, e) => { const g = GUIDES.find((x) => x.id === id); if (g) g.etapes.push(e); };
  const texte = (id, titre, t) => { const g = GUIDES.find((x) => x.id === id); const e = g && g.etapes.find((x) => x.titre === titre); if (e) e.texte = t; };
  const drm = (db) => docExpActif(db, 'drm');

  // DRM : seulement si le document est activé (sinon, une seule étape : comment l'activer)
  texte('drm', 'Choisir le régime des expéditions', 'Chaque expédition de cartons est proposée. Avec un titre de mouvement, son régime l’est aussi : un DAE en droits suspendus, un DSA en droits acquittés. « Prendre », ou choisissez vous-même : elle entre alors dans la DRM.');
  etape('drm', { titre: 'Saisir les autres sorties', texte: '« Bouteilles finies sorties du chai » : ce qui n’est pas dans un carton expédié, comme les ventes au caveau ou les dégustations, en équivalent 75 cl. Ne ressaisissez pas les cartons dont le régime est choisi.', module: 'registres', sub: 'drm', cible: '[data-drm-saisies] || [data-drm]', si: drm });
  etape('drm', { titre: 'Rattacher un lot particulier', texte: 'Un lot est rangé dans le mauvais produit ? « ⚙ Réglages de la DRM », puis « Rattachement des lots en stock » : choisissez son produit, la règle ne le déplace plus.', module: 'registres', sub: 'drm', cible: '[data-drm-reglages] || [data-drm]', si: drm });
  etape('drm', { titre: 'Déclarer une fois par an', texte: '« DRA annuelle (petits producteurs) » calcule la campagne entière au lieu du mois. Demandez à votre service des douanes si elle vous est ouverte.', module: 'registres', sub: 'drm', cible: '[data-drm]', si: drm });
  etape('drm', { titre: 'Corriger une DRM déposée', texte: '« Rouvrir la déclaration… » demande un motif et garde les chiffres déposés. Une opération modifiée après le dépôt est signalée en haut de la page.', module: 'registres', sub: 'drm', cible: '[data-drm-actions] || [data-drm]', si: drm });

  etape('declaration-recolte', { si: (db) => !profilChampagneSeul(profilRegions(db)), titre: 'Suivre le VCI', texte: 'Le volume complémentaire individuel vient de la ligne T. « ＋ Noter un mouvement » dit ce qu’il devient : employé, remplacé ou détruit. Le reste se calcule, et le registre « VCI » garde chaque mouvement.', module: 'registres', sub: 'recolte', cible: '[data-vci] || [data-recolte]' });
  etape('comptes-partenaires', { si: (db) => profilVeutRouge(db), titre: 'Vendange en cuve d’un client', texte: 'Son compte part du volume estimé à l’encuvage. Après l’écoulage et le pressurage des marcs, l’écart avec le volume mesuré est proposé dans « À valider ».', module: 'registres', sub: 'comptes', cible: '[data-pc-propositions] || [data-comptes]' });
  etape('doux', { titre: 'Muter une partie d’un lot', texte: 'Le lot est dans plusieurs cuves et vous n’en mutez qu’une ? Le formulaire propose de donner à cette cuve son propre n° de lot. Il le propose aussi pour une gazéification, une désalcoolisation ou une édulcoration.', module: 'ops', sub: 'journal' });
  etape('cave-degorgement', { titre: 'Vérifier l’étiquette', texte: 'À l’habillage d’un vin muté, pétillant, gazéifié ou désalcoolisé, les termes d’étiquetage de sa catégorie sont rappelés, avec le règlement d’où ils viennent. Rien n’est écrit à votre place.', module: 'degorgement', sub: 'habillage', cible: '[data-habillages]' });

  const c = VISITE_CHAPITRES.find((x) => x.id === 'registres'); const i = c ? c.etapes.findIndex((e) => e.titre === 'DRM') : -1;
  if (i >= 0) c.etapes[i].texte = 'Déclaration récapitulative mensuelle : régime de chaque expédition de cartons, proposé d’après son titre de mouvement, contrôle avant envoi (mois manquant, stocks, sorties à classer), XML pour CIEL et pour le CIVC.';
}
