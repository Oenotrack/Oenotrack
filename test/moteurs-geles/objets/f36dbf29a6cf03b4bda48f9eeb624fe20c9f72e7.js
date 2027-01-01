/* ============ ÉTAPE DU PLAN DE VINIFICATION NOTÉE FAITE À LA MAIN (0.226, chantier a) ============
   Une étape faite sans opération enregistrée (travail d'un prestataire, étape sans saisie, vin reçu déjà traité) se note faite sur la fiche du
   lot ou de la cuve, avec sa date et la personne. Aucune opération n'est créée : ni volume, ni stock, ni registre ne changent. Se décoche.
   - gardé avec le lot : lots[].planFaits = [{ id: '<plan>|<ligne>', planId, ligneId, date, opr? (opérateur), par (compte), le }] ;
   - vaut aussi pour les lots qui en descendent, comme les opérations (16sd : jusqu'au moment où le lot suivant est né) ;
   - une étape prévue une seule fois et retrouvée dans les opérations affiche l'opération ; la note à la main reste gardée, sans effet. */
const planCocheId = (planId, ligneId) => `${planId}|${ligneId}`;
const planFaitsDe = (l) => (l && Array.isArray(l.planFaits) ? l.planFaits.filter((x) => x && x.ligneId && isoOK(x.date)) : []);
// étapes notées à la main pour un lot et ses lots d'origine (M : lot → rang limite) → Map ligne → fait
function planCoches(R, plan, M) {
  const out = new Map(); [...M.entries()].forEach(([id, lim]) => planFaitsDe(R.lots[id]).forEach((x) => { const rang = `${x.date}|`; if (x.planId !== plan.id || rang > lim) return; const c = out.get(x.ligneId); if (c && c.rang <= rang) return;
    out.set(x.ligneId, { main: true, opId: '', date: x.date, rang, lotId: id, opr: x.opr || '', par: x.par || '', le: x.le || '', autreOp: '', lignes: [] }); })); return out;
}
// s : { date, opr } ; refus sous date
function planEtapeCocher(db, lotId, ligneId, s, uid, maintenant) {
  const l = (db.lots || []).find((x) => x && x.id === lotId); if (!l) return fail('Lot introuvable.'); const x = planRepLot(db, lotId, getR({ ...db })); /* copie : l'état gardé pour cette base serait celui d'avant la note */ const e = x && x.col ? x.etapes.find((y) => y.cle === ligneId) : null; if (!e) return fail('Cette étape n’est plus dans le plan du lot.');
  if (e.fait && !e.fait.main) return fail('Cette étape est déjà relevée par une opération.'); const o = s || {}; const date = String(o.date || ''); const jour = maintenant ? String(maintenant).slice(0, 10) : todayISO();
  if (!isoValide(date)) return fail('Indiquez la date où l’étape a été faite.', { champ: 'date' }); if (date > jour) return fail('Cette date n’est pas encore passée : une étape se note une fois faite.', { champ: 'date' });
  const id = planCocheId(x.plan.id, ligneId); const avant = Array.isArray(l.planFaits) ? l.planFaits : []; const a = avant.find((y) => y && y.id === id) || {}; const n = { ...a, id, planId: x.plan.id, ligneId, date, par: uid || '', le: maintenant || new Date().toISOString() };
  if (o.opr && (db.operateurs || []).some((y) => y && y.id === o.opr)) n.opr = o.opr; else delete n.opr; l.planFaits = [...avant.filter((y) => !y || y.id !== id), n]; return okr({ etape: e.etape });
}
function planEtapeDecocher(db, lotId, ligneId) {
  const l = (db.lots || []).find((x) => x && x.id === lotId); const L = l && Array.isArray(l.planFaits) ? l.planFaits : []; const x = l ? planRepColonne(db, getR({ ...db }), lotId) : null; const id = x && x.plan ? planCocheId(x.plan.id, ligneId) : ''; if (!id || !L.some((y) => y && y.id === id)) return fail('Cette étape n’est pas notée faite à la main pour ce lot.');
  const r = L.filter((y) => !y || y.id !== id); if (r.length) l.planFaits = r; else delete l.planFaits; return okr();
}
// personne dite avec l'étape : opérateur choisi, sinon compte qui l'a notée
function planCochePersonne(db, c) { const o = c && c.opr ? (db.operateurs || []).find((x) => x && x.id === c.opr) : null; if (o) return operateurPlein(o); const u = c && c.par ? (db.utilisateurs || []).find((x) => x && x.id === c.par) : null; return u ? u.nom || u.identifiant || '' : ''; }
