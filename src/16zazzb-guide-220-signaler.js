/* ============ VISITE : SIGNALER UN PROBLÈME (0.220.0-alpha.1) ============ */
{
  const visite = (id, e) => { const c = VISITE_CHAPITRES.find((x) => x.id === id); if (c) c.etapes.push(e); };
  visite('params', { cible: '[data-retours]', titre: 'Signaler un problème', texte: 'Un problème ou une idée : écrivez à l’éditeur d’ici, sans messagerie. Vous recevez un numéro et suivez la correction dans « Problèmes connus ».', sub: 'base' });
}
