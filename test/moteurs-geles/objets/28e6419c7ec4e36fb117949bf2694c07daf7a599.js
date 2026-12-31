/* ============ VISITE DES PARAMÈTRES D'ANALYSE DE CHAQUE STADE (0.217.0-alpha.1) ============ */
{
  const c = VISITE_CHAPITRES.find((x) => x.id === 'analyses');
  if (c) c.etapes.push({ cible: '[data-ana-stades]', titre: 'Paramètres de chaque stade', texte: 'Pour chaque stade du vin et pour la réception des moûts, choisissez les paramètres proposés à la saisie. Un paramètre « attendu » est rappelé sur la fiche du lot et de la cuve tant qu’il manque.', sub: 'modeles' });
}
