/* ============ VISITE DE LA CERTIFICATION BIO (0.215.0-alpha.1) ============ */
{
  const visite = (id, e) => { const c = VISITE_CHAPITRES.find((x) => x.id === id); if (c) c.etapes.push(e); };
  visite('params', { cible: '[data-cb-exploitation]', titre: 'Certification bio', texte: 'La certification de votre exploitation, vérifiée à l’Agence Bio, et ses certificats lus dans la base européenne TRACES. Le même bouton existe sur la fiche des fournisseurs et des partenaires.', sub: 'entreprise' });
}
