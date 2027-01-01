/* ============ GUIDES : ÉTAPE DU PLAN NOTÉE À LA MAIN, VENDANGE TARDIVE, SOUS-LOT À LA CORRECTION (0.226) ============
   Étapes ajoutées à la fin des guides existants : les images des autres étapes, rangées par rang (GUIDES_IMAGES), ne bougent pas. */
{
  const etape = (id, e) => { const g = GUIDES.find((x) => x.id === id); if (g) g.etapes.push(e); };
  const texte = (id, titre, t) => { const g = GUIDES.find((x) => x.id === id); const e = g && g.etapes.find((x) => x.titre === titre); if (e) e.texte = t; };
  etape('plan-vinif', { titre: 'Noter une étape faite à la main', texte: 'Une étape faite sans opération enregistrée, par un prestataire par exemple ? Fiche du lot › « Plan de vinification » › « ✓ Fait… » : la date et la personne. Aucune opération n’est créée, et « Décocher » revient en arrière.', module: 'cuverie', sub: 'lots' });
  etape('pesee-marc', { titre: 'Vendanger de janvier à juillet', texte: 'Vendange très tardive, vin de glace, raisins passerillés : la pesée et le marc entrent dans les vendanges de leur campagne. Une pesée de janvier 2027 suit celles de l’automne 2026, avec le numéro suivant.', module: 'pressoir', sub: 'pesees', cible: '[data-pressoir-campagne]' });
  texte('doux', 'Muter une partie d’un lot', 'Le lot est dans plusieurs cuves et vous n’en mutez qu’une partie ? Le formulaire propose de donner au vin muté son propre n° de lot, à la saisie ou plus tard, en corrigeant l’opération. Il le propose aussi pour une gazéification, une désalcoolisation ou une édulcoration.');
}
