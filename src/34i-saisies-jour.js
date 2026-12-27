/* ============ SES PROPRES SAISIES DU JOUR, « ANNULER » DIX SECONDES, DÉJÀ FAIT AUJOURD'HUI (0.206.0-alpha.1, audit L6a-01 et L6a-03) ============
   Choix de l'exploitation (26/12/2026, décision I) : « 10 s + saisies du jour ».
   1. Ses saisies du jour (seulement avec les identifiants ; un profil qui a le droit de corriger ou de supprimer n'est pas concerné) : une
      opération, une pesée ou un marc peut être corrigé ou annulé par la personne qui l'a saisi (saisiPar), le jour même (saisiLe, jour de
      l'appareil), avec un motif, tant que : personne d'autre ne l'a corrigé ni repris dans une opération suivante, la campagne n'est pas
      figée, le mois n'est pas validé et aucun document déposé ne le cite. Contrôlé par gardeDroits (sjGarde), jamais seulement à l'écran ;
      la trace (avant, après, qui, quand, motif) est celle de toute correction : journal des corrections (34e), journal du pressoir (19) et
      journal des accès. saisiPar et saisiLe ne se réécrivent pas (sjMarquesRefus, filet de second rang 34g).
   2. « Annuler » pendant dix secondes après une saisie (avec ou sans identifiants) : sjAnnulable dit si la modification est une saisie,
      sjAnnuler défait exactement ce qu'elle a changé sur la base EN COURS, élément par élément — ce qui est arrivé entre-temps par la
      synchronisation reste. Un élément changé ou repris depuis : refus, rien n'est touché. Une pesée ou un marc numéroté laisse son
      annulation au journal du pressoir, son numéro n'est pas redonné. Le droit demandé est le même que ci-dessus ; pour une saisie sans
      marque de son auteur (analyse, hygiène, réception…), la preuve est gardée en mémoire par gardeAppliquer (SJ_RECENTES), jamais écrite.
   3. sjDejaFait : même opération ou même produit, même cuve, même jour — par qui et à quelle heure ; jamais un refus.
   Aucun champ nouveau dans la base. Une version antérieure voit des corrections ordinaires. */
const SJ_ANNULER_MS = 10000;
const SJ_PREUVE_MS = 30000;
const SJ_MOTIF_ANNULER = 'Annulée aussitôt après la saisie';
// saisies que « Annuler » défait, et collections en ajout seul qu'il ne touche jamais
const SJ_SAISIES = ['ops', 'analyses', 'echantillons', 'hygiene', 'maintenance', 'arrivages', 'regulStocks', 'mouvementsHygiene', 'mouvementsMaintenance', 'habillages', 'compteursReleves', 'caissesMouvements', 'comptesMouvements', 'previsions'];
const SJ_AJOUT_SEUL = ['audit', 'auditArchives', 'fiches', 'ecritures', 'ecrituresChaine', 'ecrituresAvant', 'ticketsImprimes', 'journalPressoir', 'gardeJournal'];
const sjHeure = (iso) => { const t = new Date(String(iso || '')); return !iso || Number.isNaN(t.getTime()) ? '' : `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`; };
const sjCollection = (L) => Array.isArray(L) && L.every((x) => !x || (typeof x === 'object' && x.id != null));

/* ---------- 1. ses saisies du jour ---------- */
// opérations d'autres personnes, saisies ensuite, qui partent de celle-ci : dépendances (cuve, préparation, pesée, lot), ou même lot
function sjReprises(db, op, uid, R0) {
  const R = R0 || getR(db); const out = new Map(); const autre = (o) => !!o && o.id !== op.id && o.saisiPar !== uid;
  const ensuite = (o) => (o.saisiLe && op.saisiLe && o.saisiLe !== op.saisiLe ? String(o.saisiLe) > String(op.saisiLe) : o.date > op.date || (o.date === op.date && num(o.seq) > num(op.seq)));
  dependentsOf(db, op, R).filter(autre).forEach((o) => out.set(o.id, o));
  const lots = uniq([...opLots(op, R), ...opCreates(op).lots]); const parId0 = new Map(); (db.ops || []).forEach((o) => { if (o) parId0.set(o.id, o); });
  lots.forEach((l) => ((R.opsByLot || {})[l] || []).forEach((id) => { const o = parId0.get(id); if (autre(o) && o.type !== 'suivi' && ensuite(o)) out.set(o.id, o); }));
  return [...out.values()].sort(byDate);
}
// document déposé qui compte cette opération ('' = aucun)
function sjDepose(db, op) {
  const l = opSupprimerLiens(db, op).find((x) => x.type === 'titre' || x.type === 'declaration'); if (l) return `${OP_LIEN_NOMS[l.type]}${l.nom ? ` ${l.nom}` : ''}`;
  const drm = drmDeposeeAu(db, op.date); if (drm) return 'DRM déposée';
  const an = caCampagneDe(op.date); if (['apport', 'pressurage', 'entree_mout'].includes(op.type)) { if (drDecls(db).some((d) => d.statut === 'deposee' && num(d.campagne) === an)) return 'Déclaration de récolte'; if ((Array.isArray(db.declarationsProduction) ? db.declarationsProduction : []).some((d) => d && d.statut === 'deposee' && num(d.campagne) === an)) return 'Déclaration de production'; }
  if (daDecls(db).some((d) => d.statut === 'deposee' && (!d.debut || op.date >= d.debut) && d.fin && op.date <= d.fin)) return 'Déclaration annuelle';
  return '';
}
/** une personne sans droit de correction peut-elle changer cette opération ? { ok } ou { cle, msg } — cle : autre | jour | corrigee | figee | mois | depose | reprise
    o = { maintenant, R } */
function sjRefus(db, op, uid, o) {
  if (!op || !uid || op.saisiPar !== uid || !op.saisiLe) return { cle: 'autre', msg: 'Vous ne pouvez corriger que vos propres saisies.' };
  const jour = ecrJour(op.saisiLe); if (!jour || jour !== ecrJour((o && o.maintenant) || new Date().toISOString())) return { cle: 'jour', msg: 'Vous ne pouvez corriger que vos saisies du jour.' };
  if (op.modifiePar && op.modifiePar !== uid) return { cle: 'corrigee', msg: `Cette saisie a été corrigée ensuite par ${utilisateurNom(db, op.modifiePar)} : vous ne pouvez plus la changer.` };
  if (isLocked(db, op.date) || campFigeeApres(db, op.date)) return { cle: 'figee', msg: 'La campagne est figée : cette saisie ne se change plus.' };
  if (ecrMoisValide(db, op.date)) return { cle: 'mois', msg: 'Ce mois est validé : cette saisie ne se change plus.' };
  const dep = sjDepose(db, op); if (dep) return { cle: 'depose', msg: `Un document déposé la compte déjà (${dep}) : vous ne pouvez plus changer cette saisie.` };
  const r = sjReprises(db, op, uid, o && o.R)[0]; if (r) return { cle: 'reprise', msg: `« ${opNom(r)} » du ${fmtDate(r.date)}${r.saisiPar ? `, par ${utilisateurNom(db, r.saisiPar)},` : ''} part déjà de cette saisie : vous ne pouvez plus la changer.` };
  return { ok: true };
}
// correction (ou annulation) permise à cette personne pour cette opération : par son profil, ou parce que c'est sa saisie du jour
// → { ok, profil: true } | { ok, jour: true } | { ok: false, cle, msg } ; droit : 'modifier' | 'supprimer'
function sjPermis(db, op, uid, droit, o) {
  if (!securiteActive(db) || peut(db, uid, droit)) return { ok: true, profil: true };
  const r = sjRefus(db, op, uid, o); return r.ok ? { ok: true, jour: true } : { ok: false, cle: r.cle, msg: r.msg };
}
// motif donné avec la modification : champ du formulaire ou fenêtre (34e), ou motif gardé au journal du pressoir par cette modification
function sjMotif(avant, apres, ids) {
  const S = new Set(ids); const m = ecrMotifLire(ids.map((id) => ({ kind: 'op', id }))); if (String(m || '').trim()) return String(m).trim();
  const n = (avant.journalPressoir || []).length; const j = (apres.journalPressoir || []).slice(n).find((x) => x && S.has(x.opId) && x.action !== 'validation' && String(x.motif || '').trim()); return j ? j.motif : '';
}
/** appelé par gardeDroits : corrections et suppressions que le profil ne permet pas → { ok, ids } si toutes sont des saisies du jour de la
    personne, motif donné ; sinon { ok: false, cle, msg, motif? } (cle 'autre' : le message habituel des droits) */
function sjGarde(avant, apres, uid, modif, suppr) {
  const R = getR(avant); const o = { R };
  for (const x of [...modif.map((y) => y.avant), ...suppr]) { const r = sjRefus(avant, x, uid, o); if (!r.ok) return r; }
  for (const y of modif) { const x = y.apres; if (x.date !== y.avant.date) { if (isLocked(avant, x.date) || campFigeeApres(avant, x.date)) return { cle: 'figee', msg: 'La campagne est figée : cette saisie ne se change plus.' }; if (ecrMoisValide(avant, x.date)) return { cle: 'mois', msg: 'Ce mois est validé : cette saisie ne se change plus.' }; const dep = sjDepose(avant, x); if (dep) return { cle: 'depose', msg: `Un document déposé la compte déjà (${dep}) : vous ne pouvez plus changer cette saisie.` }; } }
  const j = gardeAjoutSeul(avant.journalPressoir, apres.journalPressoir); if (j.retirees.length || j.modifiees.length) return { cle: 'journal', msg: 'Une ligne du journal du pressoir ne se retire ni ne se modifie.' };
  const ids = [...modif.map((y) => y.avant.id), ...suppr.map((x) => x.id)];
  if (!sjMotif(avant, apres, ids)) return { cle: 'motif', motif: true, msg: 'Indiquez le motif : il est gardé avec votre correction.' };
  return { ok: true, ids };
}
// filet de second rang (34g) : qui a saisi, et quand, ne se réécrit pas sur une opération enregistrée
function sjMarquesRefus(avant, apres) {
  const A = avant.ops || []; const B = apres.ops || []; if (A === B) return ''; let m = null;
  for (let i = 0; i < A.length; i += 1) { const x = A[i]; if (!x || x.id == null) continue; let y = B[i]; if (!y || y.id !== x.id) { if (!m) m = parId(B); y = m.get(x.id); } if (y && ((x.saisiPar || '') !== (y.saisiPar || '') || (x.saisiLe || '') !== (y.saisiLe || ''))) return 'la personne et l’heure d’une saisie ne se changent pas'; }
  return '';
}

/* ---------- 2. « Annuler » ---------- */
// créations acceptées pendant cette session, en mémoire seulement : 'collection|id' → { uid, t }
const SJ_RECENTES = new Map();
function sjNoter(avant, apres, uid, t) {
  const T = t || Date.now(); SJ_RECENTES.forEach((x, k) => { if (T - x.t > SJ_PREUVE_MS) SJ_RECENTES.delete(k); });
  [...SJ_SAISIES, ...CS_FICHES /* 0.212.0-alpha.1 */].forEach((k) => sjCrees(avant, apres, k).forEach((x) => SJ_RECENTES.set(`${k}|${x.id}`, { uid, t: T })));
}
const sjRecente = (k, x, uid, t) => { const r = x && SJ_RECENTES.get(`${k}|${x.id}`); return !!r && r.uid === uid && (t || Date.now()) - r.t <= SJ_PREUVE_MS; };
// éléments créés dans une collection (identifiants seulement : aucune comparaison de contenu)
function sjCrees(avant, apres, k) {
  const A = (avant || {})[k]; const B = (apres || {})[k]; if (A === B || !Array.isArray(B)) return []; const X = Array.isArray(A) ? A : [];
  let i = 0; while (i < X.length && i < B.length && X[i] && B[i] && X[i].id === B[i].id) i += 1; if (i >= B.length) return [];
  const S = new Set(); for (let j = i; j < X.length; j += 1) if (X[j]) S.add(X[j].id); return B.slice(i).filter((x) => x && x.id != null && !S.has(x.id));
}
// la modification est-elle une saisie que l'on peut défaire ? → { n, ops: [ids] } ou null (réglage, liste, fiche… changés avec elle : non)
function sjAnnulable(avant, apres) {
  if (!avant || !apres) return null; let n = 0; let ops = []; SJ_SAISIES.forEach((k) => { const C = sjCrees(avant, apres, k); n += C.length; if (k === 'ops') ops = C.map((x) => x.id); }); if (!n) return null;
  for (const k of uniq([...Object.keys(avant), ...Object.keys(apres)])) {
    if (k === 'meta' || SJ_AJOUT_SEUL.includes(k) || avant[k] === apres[k]) continue; if (sjCollection(avant[k] || []) && sjCollection(apres[k] || [])) continue;
    if (JSON.stringify(avant[k]) !== JSON.stringify(apres[k])) return null;
  }
  return { n, ops };
}
// ce bouton sera-t-il accepté ? (jamais montré pour être refusé ensuite)
function sjAnnulerPermis(db, A, uid) {
  if (!A) return false; if (A.ops.some((id) => { const o = (db.ops || []).find((x) => x && x.id === id); return !o || isLocked(db, o.date) || !!campFigeeApres(db, o.date); })) return false;
  if (!securiteActive(db) || peut(db, uid, 'supprimer')) return true; const R = A.ops.length ? getR(db) : null;
  return A.ops.every((id) => sjRefus(db, (db.ops || []).find((x) => x && x.id === id), uid, { R }).ok);
}
const SJ_MSG_DEPUIS = 'Impossible d’annuler : cette saisie a été modifiée ou reprise depuis.';
/** défait sur db (base en cours) ce qui a changé entre avant et apres ; ctx = { par, maintenant } → okr({ n }) | fail ; rien d'autre n'est touché */
function sjAnnuler(db, avant, apres, ctx) {
  const c = ctx || {}; const A = sjAnnulable(avant, apres); if (!A) return fail('Cette modification ne s’annule pas.'); const net = (x) => canon(sansCles(x, OP_MARQUES)); const D = [];
  for (const k of uniq([...Object.keys(avant), ...Object.keys(apres)])) {
    if (k === 'meta' || SJ_AJOUT_SEUL.includes(k) || avant[k] === apres[k]) continue; const d = diffParId(avant[k], apres[k]); if (!d.n) continue; const M = parId(db[k]);
    if ([...d.cree, ...d.modif.map((x) => x.apres)].some((x) => { const y = M.get(x.id); return !y || net(y) !== net(x); }) || d.suppr.some((x) => M.has(x.id))) return fail(SJ_MSG_DEPUIS);
    D.push([k, d]);
  }
  const crees = new Set(D.flatMap(([, d]) => d.cree.map((x) => x.id))); const ops = (D.find(([k]) => k === 'ops') || [null, { cree: [], modif: [] }])[1];
  for (const x of ops.cree) {
    if (isLocked(db, x.date)) return fail('Opération verrouillée : la campagne est figée.'); const fg = campFigeeApres(db, x.date); if (fg) return fail(`La campagne ${fg.nom}, postérieure, est figée : ses stocks dépendent de cette opération. Rouvrez-la d’abord (Paramètres › Campagnes).`);
    const suite = dependentsOf(db, x, getR(db)).find((o) => !crees.has(o.id)); if (suite || opSupprimerLiens(db, x).some((l) => !crees.has(l.id))) return fail(SJ_MSG_DEPUIS);
    if (estReserveOp(x)) { const m = reserveRefus(db, x.id); if (m) return fail(m); }
  }
  const Rav = ops.cree.length || ops.modif.length ? replay(db) : null; const q = { motif: SJ_MOTIF_ANNULER, par: c.par || '', maintenant: c.maintenant || new Date().toISOString() };
  // registre du pressoir : l'annulation y est inscrite, avec la copie de la saisie ; le numéro n'est jamais redonné
  for (const x of ops.cree) { const r = registreAvantSupprimer(db, x, q); if (!r.ok) return r; }
  ops.modif.forEach((x) => { const objet = estPesee(x.apres) ? 'pesee' : estMarc(x.apres) ? 'marc' : ''; if (objet && (x.apres[objet] || {}).valide) journalAjouter(db, { quand: q.maintenant, objet, opId: x.apres.id, num: x.apres[objet].num, numero: regNum(x.apres), annee: yearOf(x.apres.date), action: 'correction', motif: q.motif, par: q.par, avant: resumeRegistre(x.apres), apres: resumeRegistre(x.avant) }); });
  D.forEach(([k, d]) => { const C = new Set(d.cree.map((x) => x.id)); const M = new Map(d.modif.map((x) => [x.apres.id, x.avant])); db[k] = [...(db[k] || []).filter((x) => !(x && C.has(x.id))).map((x) => (x && M.has(x.id) ? clone(M.get(x.id)) : x)), ...d.suppr.map(clone)]; });
  if (Rav && opDependantsCasses(db, Rav, replay(db), '').length) return fail(SJ_MSG_DEPUIS);
  ecrMotifPoser('*', SJ_MOTIF_ANNULER); return okr({ n: A.n });
}

/* ---------- 3. déjà fait aujourd'hui sur cette cuve ---------- */
const SJ_MOUVEMENTS = ['transfert', 'soutirage', 'debourbage'];
const SJ_DEJA_TYPES = ['intrant', 'suivi', 'froid', 'filtration', 'jaugeage', 'sortie', ...SJ_MOUVEMENTS];
/** s = { type, catId, date, conts: [cuves visées], destId (mouvement), produits: [ids], sauf: [ids d'opérations] }
    → [{ op, nom, cuve, produits: [{ nom, qty, unite }], memeProduit, densite, tempC, volL, qui, heure }], du plus récent au plus ancien */
function sjDejaFait(db, R, s) {
  if (!s || !isoOK(s.date) || !SJ_DEJA_TYPES.includes(s.type)) return []; const conts = new Set((s.conts || []).filter(Boolean)); if (!conts.size) return [];
  const sauf = new Set(s.sauf || []); const prods = new Set((s.produits || []).filter(Boolean)); const mouv = SJ_MOUVEMENTS.includes(s.type); const out = [];
  (db.ops || []).forEach((o) => {
    if (!o || o.date !== s.date || sauf.has(o.id) || o.lie || o.cuveAuto || !SJ_DEJA_TYPES.includes(o.type)) return;
    const src = [o.portionId, o.sourcePortionId].map((p) => p && R && R.pinfo && R.pinfo[p] && R.pinfo[p].contenantId).filter(Boolean); const C = [...src, ...(SJ_MOUVEMENTS.includes(o.type) ? [] : [o.contenantId])].filter((x) => x && conts.has(x)); if (!C.length) return;
    const meme = (o.sousType || o.type) === (s.catId || s.type) && (!mouv || (!!s.destId && o.destId === s.destId)); const P = (Array.isArray(o.lignes) ? o.lignes : []).filter((l) => l && l.produitId); const commun = P.some((l) => prods.has(l.produitId)); if (!meme && !commun) return;
    const j = o.saisiLe || (o.pesee && o.pesee.saisiLe) || ''; const ops = operateursValides(db, o.operateurs);
    out.push({ op: o, nom: opNom(o), cuve: contName(db, C[0]), contenantId: C[0], memeProduit: commun, produits: P.slice(0, 3).map((l) => { const p = (db.produits || []).find((x) => x && x.id === l.produitId); return { nom: p ? p.nom : l.produitId, qty: num(l.qty), unite: (p && p.unite) || '' }; }),
      densite: hasNum(o.densite) ? num(o.densite) : null, tempC: hasNum(o.tempC) ? num(o.tempC) : null, volL: num(o.volL) || 0, qui: o.saisiPar ? utilisateurNom(db, o.saisiPar) : ops.length ? operateurNom(db, ops[0]) : '', heure: o.heure || (ecrJour(j) === o.date ? sjHeure(j) : '') });
  });
  return out.sort((a, b) => (a.heure < b.heure ? 1 : a.heure > b.heure ? -1 : num(b.op.seq) - num(a.op.seq)));
}

/* ---------- documents déjà imprimés d'une saisie changée ensuite ---------- */
// pesées corrigées ou annulées après l'impression de leur ticket → Map opId → { imprime (dernier ticket), le (dernier changement), action }
function sjTicketsPerimes(db) {
  const T = ticketsImprimesDe(db); const m = new Map(); if (!T.size) return m;
  (db.journalPressoir || []).forEach((j) => { if (!j || j.objet !== 'pesee' || !['correction', 'annulation'].includes(j.action) || !T.has(j.opId) || String(T.get(j.opId)) >= String(j.quand)) return; const x = m.get(j.opId); if (!x || String(x.le) < String(j.quand)) m.set(j.opId, { imprime: T.get(j.opId), le: j.quand, action: j.action }); });
  return m;
}
// ligne du journal du pressoir : un ticket de cette pesée était déjà imprimé
const sjTicketAvant = (db, j) => !!j && j.objet === 'pesee' && ['correction', 'annulation'].includes(j.action) && (db.ticketsImprimes || []).some((x) => x && Array.isArray(x.pesees) && x.pesees.includes(j.opId) && String(x.le) < String(j.quand));
// correction gardée (34e) d'une opération : une fiche d'enregistrement ou un ticket la citait déjà
const sjImprimeAvant = (db, e) => !!e && e.kind === 'op' && ((db.fiches || []).some((x) => x && x.creeLe && x.creeLe <= ecrJour(e.le) && Array.isArray(x.sources) && x.sources.some((s) => s && s.kind === 'op' && s.id === e.cid)) || (db.ticketsImprimes || []).some((x) => x && Array.isArray(x.pesees) && x.pesees.includes(e.cid) && String(x.le) < String(e.le)));

/* ---------- valeurs avalées sans rien dire (audit L6a-10) ---------- */
// texte sans nombre dans un champ de nombre facultatif : refusé sous le champ, au lieu d'être perdu
const nombrePerdu = (v) => v !== undefined && v !== null && String(v).trim() !== '' && !hasNum(v);
const NOMBRE_PERDU = { tempC: 'Température : indiquez un nombre, ou laissez vide.', jours: 'Durée en jours : indiquez un nombre, ou laissez vide.', dosageGL: 'Dosage : indiquez un nombre, ou laissez vide.', pointGL: 'Point de tirage : indiquez un nombre, ou laissez vide.' };
const NOMBRE_PERDU_TYPES = { suivi: ['tempC'], froid: ['tempC', 'jours'], degorgement: ['dosageGL'], tirage: ['pointGL'], assemblage: ['pointGL'] };
function nombrePerduRefus(type, f) { const k = (NOMBRE_PERDU_TYPES[type] || []).find((c) => nombrePerdu(f && f[c])); return k ? { msg: NOMBRE_PERDU[k], champ: k } : null; }
