/* ============ GUIDE ET VISITE : RAISINS MIS À SÉCHER (0.224) ============ */
{
  GUIDES.push({ id: 'sechage', theme: 'vendange', modules: ['pressoir'], si: (db) => profilVeutSechage(db), titre: 'Faire sécher des raisins (vin de paille)', resume: 'De la pesée au pressurage : claies, contrôles, durée du cahier des charges, kilos pressés.',
    mots: 'vin de paille passerillage passerillé séchage sécher raisins secs claies cagettes grenier poids sucres tri perte de poids arbois jura', etapes: [
      { titre: 'Peser d’abord', texte: 'Enregistrez les pesées comme d’habitude : ces kilos frais restent ceux du registre et du rendement, le séchage ne les change pas.', module: 'pressoir', sub: 'pesees', cible: '[data-nouvelle-pesee]' },
      { titre: 'Mettre à sécher', texte: 'Vendanges › Séchage › « ＋ Mettre à sécher » : choisissez les pesées et leurs kilos (une partie suffit), le lieu, le support et le nombre de claies.', module: 'pressoir', sub: 'sechages', cible: '[data-sechage-nouveau] || [data-sechages]' },
      { titre: 'Noter un contrôle', texte: '« ＋ Contrôle » : poids total, sucres de quelques grappes pressées, raisins retirés au tri. Un seul de ces champs suffit. La perte de poids et la durée se calculent.', module: 'pressoir', sub: 'sechages', cible: '[data-sechage-controler] || [data-sechages]' },
      { titre: 'Être rappelé', texte: '« Ma journée » rappelle chaque séchage sans contrôle depuis 7 jours, jusqu’au pressurage. Le nombre de jours et la rubrique se règlent dans Paramètres › Calculs œnologiques.', module: 'params', sub: 'calculs', cible: guideParam('calculs', '[data-suivi-seuils]') },
      { titre: 'Lire la règle du cahier des charges', texte: 'Ouvrez la ligne du séchage : durée et sucres demandés par l’appellation, quand son cahier des charges les donne. C’est un rappel, jamais un refus.', module: 'pressoir', sub: 'sechages', cible: '[data-sechage] || [data-sechages]' },
      { titre: 'Presser', texte: '« Presser » ouvre le carnet de pressoir avec les pesées du séchage : indiquez les kilos mis dans le pressoir. Un pressurage de l’hiver garde le millésime de la vendange.', module: 'pressoir', sub: 'sechages', cible: '[data-sechage-presser] || [data-sechages]' },
    ] });
  const c = VISITE_CHAPITRES.find((x) => x.id === 'pressoir'); const i = c ? c.etapes.findIndex((e) => e.titre === 'Raisins mis à sécher') : -1;
  if (i >= 0) c.etapes.splice(i + 1, 0, { si: (db) => profilVeutSechage(db), cible: '[data-sechage-controler] || [data-sechages]', titre: 'Contrôler, puis presser', texte: '« ＋ Contrôle » note le poids, les sucres et le tri ; « Ma journée » rappelle le contrôle suivant. « Presser » ouvre le carnet de pressoir avec les pesées du séchage.', sub: 'sechages' });
}
