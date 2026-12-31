/* ============ VISITE : ACHETEURS, CAF INDIVIDUELLE (0.216.0-alpha.1) ============ */
{
  const visite = (id, e) => { const c = VISITE_CHAPITRES.find((x) => x.id === id); if (c) c.etapes.push(e); };
  visite('trace', { cible: '[data-trace-filtre="acheteur"]', titre: 'Lots reçus par un acheteur', texte: 'Moûts, vins clairs, flacons et cartons reçus par chaque acheteur, avec leurs dates. Depuis la fiche d’un lot, « 🔔 Acheteurs à prévenir » donne la liste des personnes à appeler.', sub: 'acheteur' });
  visite('params', { cible: '[data-partenaire-nouveau]', titre: 'Partenaires et archives', texte: 'Un partenaire ou un fournisseur avec qui vous ne travaillez plus s’archive par « ⋯ » : il n’est plus proposé, son historique reste. « Voir les archivés » permet de le remettre.', sub: 'apporteurs' });
}
