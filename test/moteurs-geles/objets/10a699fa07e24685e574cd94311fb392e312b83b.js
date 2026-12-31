/* ============ VISITE : VENTE DE RAISINS (0.200.0-alpha.1) ============
   Le guide « petit domaine » de ce fichier est réuni à « bien-commencer » depuis 0.220.0-alpha.1 (GUIDES_RENVOIS). */
{
  const c = VISITE_CHAPITRES.find((x) => x.id === 'pressoir'); if (c) c.etapes.push({ cible: '[data-vente-raisins-nouvelle] || [data-nouvelle-pesee]', titre: 'Vente de raisins', texte: 'Raisins vendus à la récolte : parcelle, poids et acheteur, avec un bon de livraison à imprimer. Ils n’entrent pas en cave et sont repris par le rendement et la déclaration de récolte.', sub: 'pesees' });
}
