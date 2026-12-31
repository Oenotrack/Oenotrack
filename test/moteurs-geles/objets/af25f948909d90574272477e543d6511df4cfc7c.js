/* ============ VISITE DES COMPLÉMENTS DE TRAÇABILITÉ (0.199.0-alpha.1) ============
   Étapes ajoutées aux chapitres existants. */
{
  const visite = (id, e) => { const c = VISITE_CHAPITRES.find((x) => x.id === id); if (c) c.etapes.push(e); };
  visite('cuverie', { cible: '[data-mp-ouvrir] || .sitebar', titre: 'Prêts et retours', texte: 'Fûts et caisses-palettes prêtés, consignés ou loués : à qui, depuis quand, retour prévu, et rappel dans « Ma journée ».', sub: 'plan' });
  visite('trace', { cible: '[data-rappel] || [data-controles] || @onglets', titre: 'Rappel d’un lot', texte: 'Clients livrés, liste à prévenir, clients prévenus un par un et conclusion complétée après coup.', sub: 'rappel' });
  visite('params', { si: (db) => vbSuivi(db), cible: '[data-partenaires-certificats]', titre: 'Certificats des partenaires', texte: 'Certificats bio et attestations des vendeurs de raisins, de moûts et de vins, avec leurs dates ; ceux à renouveler sont signalés.', sub: 'apporteurs' });
}
