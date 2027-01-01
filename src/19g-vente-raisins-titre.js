/* ============ TITRE DE MOUVEMENT D'UNE VENTE DE RAISINS (0.226) ============
   MVV de raisins (M001) au départ de la propriété, préparé depuis une ou plusieurs ventes de raisins (19c) du même acheteur : mêmes produits
   que pour une pesée achetée (tmArticlesRaisins, 16yea : un par appellation, cépage et année). Document expérimental, seulement s'il est
   activé. Rien n'est inventé : poids brut, récipients, n° de l'acheteur, heure de départ, véhicule… restent vides s'ils ne sont pas connus,
   et les points à compléter les citent. */
const tmVenteRaisins = (op) => estVenteRaisins(op) && venteRaisinsKg(op) > 0;
// la vente lue comme une pesée par les fonctions du titre (jamais enregistrée)
const tmVenteCommePesee = (db, o) => ({ ...o, kg: venteRaisinsKg(o), pesee: { appellationId: venteAppellation(db, o) || '' } });
function tmDepuisVentesRaisins(db, R, ops) {
  const o0 = ops[0]; if (ops.some((o) => (o.venteRaisins || {}).acheteurId !== (o0.venteRaisins || {}).acheteurId)) return fail('Un titre ne porte que les raisins vendus à un seul acheteur.');
  if (ops.some((o) => o.date !== o0.date)) return fail('Un titre ne porte que les raisins partis le même jour.');
  const A = venteAcheteur(db, o0); const P = A ? tmPartenaire(db, A.id) : null; const S = tmReglage(db); const refs = uniq(ops.map((o) => String(o.ref || '').trim()).filter(Boolean));
  return okr({ titre: { type: 'mvv', action: 'creation', circulation: 'france', date: o0.date, heure: '',
    destinataire: P ? { partenaireId: P.partenaireId, ident: P.ident, tva: P.tva, nom: P.nom, rue: P.rue, numero: P.numero, cp: P.cp, ville: P.ville } : { nom: venteAcheteurNom(db, o0) },
    livraison: P && P.entrepot ? { ident: P.entrepot } : {}, expedition: {}, facture: { numero: tmTxt(refs.join(', '), 35), date: '' }, transport: { mode: '3', duree: 4, uniteDuree: 'H', organisateur: '1', transporteur: {}, unites: [{ code: '2', immat: '', scelle: '' }] },
    destinationType: '1', garantie: S.garantie, articles: tmArticlesRaisins(db, R, ops.map((o) => tmVenteCommePesee(db, o))), opIds: ops.map((o) => o.id), notes: '' } });
}
// ventes sans titre, la plus récente d'abord
const tmVentesSansTitre = (db, depuis) => ventesRaisins(db).filter((o) => tmVenteRaisins(o) && (!depuis || o.date >= depuis) && !tmDeOp(db, o.id)).reverse();
// ventes à porter sur le même titre : même bon, même jour, même acheteur, pas encore de titre
const tmVentesDuBon = (db, o) => { const k = bonCle(o.ref); const a = (o.venteRaisins || {}).acheteurId; return !k ? [o] : ventesRaisins(db).filter((x) => x.id === o.id || (tmVenteRaisins(x) && bonCle(x.ref) === k && x.date === o.date && (x.venteRaisins || {}).acheteurId === a && !tmDeOp(db, x.id))); };
