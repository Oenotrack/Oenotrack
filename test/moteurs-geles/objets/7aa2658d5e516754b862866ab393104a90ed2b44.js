/* ============ MA JOURNÉE : CONTRÔLE DES RAISINS AU SÉCHAGE (0.224) ============
   Une ligne par séchage dont des raisins restent à presser et dont le dernier contrôle (à défaut, la mise à sécher) date d'au moins
   « sechageJours » jours (seuils du suivi, 16ji : 7 par défaut, réglable). Jamais pour un séchage tout pressé, ni pour une mise à sécher à
   venir. La ligne disparaît au contrôle suivant ; « Vu » et « Écarter » la cachent le même nombre de jours, comme un relevé de fermentation.
   Rubrique et seuil montrés seulement là où l'on fait sécher des raisins (profilVeutSechage, 16wda) : rien de plus pour les autres caves. */
const JOURNEE_SECHAGE_CLES = { seuil: 'sechageJours', rappel: 'sechages' };
const suiviSeuilsCles = (db) => { const non = !profilVeutSechage(db); return Object.keys(SUIVI_SEUILS_DEFAUT).filter((k) => !(non && k === JOURNEE_SECHAGE_CLES.seuil)); };
const journeeRappelsCles = (db) => { const non = !profilVeutSechage(db); return JOURNEE_RAPPELS.filter((k) => !(non && k === JOURNEE_SECHAGE_CLES.rappel)); };
function journeeSechages(db, jour, S) {
  const E = journeeMarques(db); const out = [];
  sechages(db).forEach((s) => {
    if (!isoOK(s.date) || s.date > jour || !sechCharges(s).length || sechEtat(db, s, jour).etat === 'presse') return;
    const der = sechControles(s).filter((c) => c.date <= jour).pop() || null; const jours = joursEntre(der ? der.date : s.date, jour); if (jours < S.sechageJours) return;
    const l = { cle: `se:${s.id}`, sorte: 'sechage', sechId: s.id, siteId: s.siteId || '', depuis: s.date, dernier: der ? der.date : '', jours, tone: jours > S.sechageJours ? 'warn' : 'info', tri: String(99999 - jours).padStart(5, '0') };
    if (!journeeMarquee(E, l, jour, S.sechageJours)) out.push(l);
  });
  return out.sort(journeeTri);
}
