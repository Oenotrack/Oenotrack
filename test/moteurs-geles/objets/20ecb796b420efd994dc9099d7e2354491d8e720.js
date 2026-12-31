/* ============ CONFORT DE SAISIE (0.212.0-alpha.1) ============
   Suite de 34i-saisies-jour.js (« Annuler » dix secondes, ses saisies du jour, « déjà fait aujourd'hui »).
   1. « Annuler » après une correction : csCorrection dit si la modification est la correction d'une saisie (SJ_SAISIES), ou la saisie d'une
      fiche (partenaire, parcelle, contenant, produit…) ou d'un réglage ; csAnnuler remet la valeur d'avant sur la base EN COURS, élément par
      élément. Ce qui a été saisi ou reçu entre-temps reste. L'élément changé depuis, ou dont quelque chose de nouveau se sert désormais :
      refus en clair, rien n'est touché. Le second geste passe par les mêmes droits et s'ajoute aux mêmes journaux que le premier (aucune
      entrée n'est retirée). Jamais proposé pour ce qui engage : comptes et droits, campagnes, déclarations et dépôts, audits, documents,
      chiffrement, validation d'une pesée ou d'un marc.
   2. Ses saisies du jour hors des opérations (SJ_ELEMENTS) : analyses, échantillons, hygiène, réceptions et régularisations d'intrants,
      mouvements de stock de l'hygiène et de la maintenance, interventions, relevés de compteur, dégustations. Qui et quand sont notés à
      l'enregistrement (saisiPar, saisiLe ; modifiePar, modifieLe à la correction), seulement avec les identifiants. Corriger ces saisies ne
      demandait déjà que le droit d'écrire dans le module ; les supprimer demandait « Supprimer » : la personne qui les a saisies le peut
      désormais le jour même, avec un motif (sjElGarde, appelé par gardeDroits). Sans auteur noté (ancienne base) : règle d'avant.
   3. csDejaFait : « déjà fait aujourd'hui » des formulaires propres (mutage, encuvage, écoulage, pressurage des marcs, cuve close, mise).
   Champs ajoutés : saisiPar, saisiLe, modifiePar, modifieLe sur les collections de SJ_ELEMENTS. Une version antérieure les garde. */

/* ---------- 1. « Annuler » après une correction ---------- */
const CS_MOTIF = 'Correction annulée aussitôt';
// fiches dont la création ou la correction s'annule ; collections que la correction d'une opération change avec elle
const CS_FICHES = ['apporteurs', 'centresPressurage', 'parcelles', 'crus', 'operateurs', 'contenants', 'sites', 'emplacements', 'produits', 'regles', 'plafonds', 'fournisseurs', 'produitsHygiene', 'produitsMaintenance', 'fournisseursHygiene', 'fournisseursMaintenance', 'caissesRefs', 'planNettoyage', 'planMaintenance', 'reglesFrequence', 'reglesMaintenance', 'plansVinif', 'codifRegles', 'codifTables', 'analysesParams', 'analysesModeles', 'baremes', 'drmProduits', 'chantiersTirage', 'chantiersMise', 'contratsAchat', 'assemblagesFictifs', 'degustations'];
const CS_SUITES = ['lots', 'lotsFinis', 'alertes', 'comptesAttributions'];
const CS_OBJETS = ['settings', 'lists', 'entreprise', 'apparence'];
// réglages qui engagent la sécurité, l'équipe ou une suite d'écritures : jamais annulés par ce bouton
const CS_REGLAGES_JAMAIS = ['securite', 'chiffrement', 'ia', 'dossierReseau', 'experimental', 'docsRechiffrement', 'ecritures', 'personnalisation', 'structure', 'profilViticole'];
// égalité sans rien construire (absent = undefined)
function csEgal(a, b) {
  if (a === b) return true; if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return a !== a && b !== b;
  if (Array.isArray(a)) { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i += 1) if (!csEgal(a[i], b[i])) return false; return true; }
  for (const k in a) if (!csEgal(a[k], b[k])) return false; for (const k in b) if (a[k] === undefined && b[k] !== undefined) return false; return true;
}
const csNet = (x) => canon(sansCles(x, OP_MARQUES));
const csValide = (o) => !!((o.pesee && o.pesee.valide) || (o.marc && o.marc.valide));
// ce qui a changé : [{ k, sous, d }] (éléments d'une liste) et [{ k, sous, a, b }] (valeur d'un réglage) ; null = pas un geste à annuler ainsi
function csChangements(avant, apres) {
  const out = [];
  for (const k of uniq([...Object.keys(avant), ...Object.keys(apres)])) {
    if (k === 'meta' || SJ_AJOUT_SEUL.includes(k)) continue; const a = avant[k]; const b = apres[k]; if (csEgal(a, b)) continue;
    if (CS_OBJETS.includes(k)) {
      const A = a || {}; const B = b || {}; const libres = GARDE_VUE[k] || [];
      for (const s of uniq([...Object.keys(A), ...Object.keys(B)])) {
        if (libres.includes(s) || csEgal(A[s], B[s])) continue; if (k === 'settings' && CS_REGLAGES_JAMAIS.includes(s)) return null; const cle = SYNC_CLES[`${k}.${s}`];
        if (Array.isArray(A[s]) && Array.isArray(B[s]) && !cle && [...A[s], ...B[s]].every((x) => x && typeof x === 'object' && x.id != null)) { const d = diffParId(A[s], B[s]); if (!d.n) return null; out.push({ k, sous: s, d }); } else out.push({ k, sous: s, a: A[s], b: B[s] });
      }
      continue;
    }
    if (!SJ_SAISIES.includes(k) && !CS_FICHES.includes(k) && !CS_SUITES.includes(k)) return null;
    if (!SYNC_CLES[k] && !(sjCollection(a || []) && sjCollection(b || []))) return null;
    const d = diffParId(a, b, k === 'ops' ? OP_MARQUES : null, SYNC_CLES[k]); if (!d.n) { if (k === 'ops') continue; return null; } out.push({ k, d });
  }
  return out;
}
/** la modification est-elle une correction (ou la saisie d'une fiche, d'un réglage) que l'on peut défaire ? → { genre: 'correction' | 'fiche', n } ou null */
function csCorrection(avant, apres) {
  if (!avant || !apres) return null; if (SJ_SAISIES.some((k) => sjCrees(avant, apres, k).length)) return null; const C = csChangements(avant, apres); if (!C || !C.length) return null;
  const E = (L) => C.filter((x) => L.includes(x.k)); const saisies = E(SJ_SAISIES).filter((x) => x.d.modif.length); const fiches = [...E(CS_FICHES).filter((x) => x.d.modif.length || x.d.cree.length), ...E(CS_OBJETS)];
  if (!saisies.length && !fiches.length) return null;
  // la validation d'une pesée ou d'un marc, la clôture ou la décision d'une dégustation ne se défont pas par ce bouton
  const ops = C.find((x) => x.k === 'ops'); if (ops && ops.d.modif.some((x) => csValide(x.apres) && !csValide(x.avant))) return null;
  const dg = C.find((x) => x.k === 'degustations'); if (dg && dg.d.modif.some((x) => x.avant.statut !== x.apres.statut || canon((x.avant.choix || {}).decision || null) !== canon((x.apres.choix || {}).decision || null))) return null;
  return { genre: saisies.length ? 'correction' : 'fiche', n: C.reduce((s, x) => s + (x.d ? x.d.n : 1), 0), C };
}
// éléments qui citent l'un de ces identifiants : Map identifiant → Set('collection|élément') ; journaux et réglages d'écran à part
const CS_SANS_CITATION = [...SJ_AJOUT_SEUL, 'meta', 'settings', 'apparence', 'tableauxReglages', 'structureChoix', 'themesChoix', 'journeeEcartes', 'gardeJournal'];
function csCitations(db, ids) {
  const out = new Map(); if (!ids.size) return out; let cle = ''; let propre = '';
  const voir = (v) => { if (typeof v === 'string') { if (v !== propre && ids.has(v)) { if (!out.has(v)) out.set(v, new Set()); out.get(v).add(cle); } } else if (Array.isArray(v)) { for (let i = 0; i < v.length; i += 1) voir(v[i]); } else if (v && typeof v === 'object') for (const c in v) voir(v[c]); };
  Object.keys(db).forEach((k) => { if (CS_SANS_CITATION.includes(k)) return; const L = k === 'lists' ? Object.keys(db.lists || {}).flatMap((s) => (Array.isArray(db.lists[s]) ? db.lists[s] : []).map((x) => [`lists.${s}`, x])) : (Array.isArray(db[k]) ? db[k] : [db[k]]).map((x) => [k, x]);
    L.forEach(([c, x]) => { if (!x || typeof x !== 'object') return; propre = x.id; cle = `${c}|${x.id != null ? x.id : ''}`; voir(x); }); });
  return out;
}
const csNom = (x) => String((x && (x.nom || x.label || x.code || x.libelle || x.titre || x.numero)) || '');
const CS_MSG_CHANGE = 'Impossible d’annuler : cette donnée a été modifiée depuis.';
const CS_MSG_SERT = 'Impossible d’annuler : une saisie plus récente se sert déjà de cette donnée.';
/** ce bouton sera-t-il accepté ? (jamais montré pour être refusé ensuite) */
function csAnnulerPermis(db, X, uid) {
  if (!X) return false; const ops = X.C.find((x) => x.k === 'ops');
  if (X.C.some((x) => x.d && SJ_SAISIES.includes(x.k) && [...x.d.modif.flatMap((y) => [y.avant, y.apres]), ...x.d.cree, ...x.d.suppr].some((y) => isoOK(y.date) && isLocked(db, y.date)))) return false; if (ops && ops.d.modif.some((x) => campFigeeApres(db, x.apres.date) || campFigeeApres(db, x.avant.date))) return false;
  if (!securiteActive(db)) return true;
  // défaire une création de règle d'intrant demande « Supprimer » (une règle n'a pas d'identifiant à elle)
  if (!peut(db, uid, 'supprimer') && X.C.some((x) => x.k === 'regles' && x.d && x.d.cree.length)) return false;
  if (!ops || peut(db, uid, 'modifier')) return true; const R = getR(db);
  return ops.d.modif.every((x) => !csValide(x.apres) && (x.apres.pesee || x.apres.marc) ? true : sjRefus(db, (db.ops || []).find((o) => o && o.id === x.apres.id), uid, { R }).ok);
}
/** remet sur db (base en cours) ce qui a changé entre avant et apres ; ctx = { par, maintenant } → okr({ n, genre }) | fail (rien n'est touché) */
function csAnnuler(db, avant, apres, ctx) {
  const X = csCorrection(avant, apres); if (!X) return fail('Cette modification ne s’annule pas.'); const q = { motif: CS_MOTIF, par: (ctx && ctx.par) || '', maintenant: (ctx && ctx.maintenant) || new Date().toISOString() };
  const boite = (x, creer) => { if (!x.sous) return [db, x.k]; if (!db[x.k] && creer) db[x.k] = {}; return [db[x.k] || {}, x.sous]; }; const cleDe = (x) => (x.sous ? null : SYNC_CLES[x.k]) || ((y) => y.id);
  // 1. rien n'a changé depuis
  for (const x of X.C) {
    const [B, c] = boite(x); if (!x.d) { if (!csEgal(B[c], x.b)) return fail(CS_MSG_CHANGE); continue; }
    const M = parId(B[c], cleDe(x)); if ([...x.d.cree, ...x.d.modif.map((y) => y.apres)].some((y) => { const z = M.get(cleDe(x)(y)); return !z || csNet(z) !== csNet(y); }) || x.d.suppr.some((y) => M.has(cleDe(x)(y)))) return fail(CS_MSG_CHANGE);
  }
  // 2. rien de nouveau ne s'en sert
  const touches = new Set(X.C.flatMap((x) => (x.d && !CS_SUITES.includes(x.k) ? [...x.d.cree, ...x.d.modif.map((y) => y.apres)].map((y) => y.id) : [])).filter((i) => i != null)); const C1 = csCitations(db, touches); const C0 = C1.size ? csCitations(apres, touches) : C1;
  for (const [id, S] of C1) { const d0 = C0.get(id) || new Set(); if ([...S].some((c) => !d0.has(c))) return fail(CS_MSG_SERT); }
  const ops = (X.C.find((x) => x.k === 'ops') || { d: { cree: [], modif: [], suppr: [] } }).d; const connues = new Set((apres.ops || []).map((o) => o && o.id)); const suivies = ops.cree.length + ops.modif.length + ops.suppr.length > 0; const Rav = suivies ? replay(db) : null;
  for (const x of ops.modif) {
    for (const d of [x.avant.date, x.apres.date]) { if (isLocked(db, d)) return fail('Opération verrouillée : la campagne est figée.'); if (campFigeeApres(db, d)) return fail('La campagne est figée : cette saisie ne se change plus.'); }
    const s = dependentsOf(db, x.apres, Rav).find((o) => !connues.has(o.id)); if (s) return fail(`Impossible d’annuler : « ${opNom(s)} » du ${fmtDate(s.date)} part déjà de cette saisie.`);
  }
  // 3. la valeur d'avant revient ; une correction inscrite au registre du pressoir y reste, l'annulation s'y ajoute
  ops.modif.forEach((x) => { const objet = estPesee(x.apres) ? 'pesee' : estMarc(x.apres) ? 'marc' : ''; if (objet && (x.apres[objet] || {}).valide) journalAjouter(db, { quand: q.maintenant, objet, opId: x.apres.id, num: x.apres[objet].num, numero: regNum(x.apres), annee: yearOf(x.apres.date), action: 'correction', motif: q.motif, par: q.par, avant: resumeRegistre(x.apres), apres: resumeRegistre(x.avant) }); });
  X.C.forEach((x) => {
    const [B, c] = boite(x, true); if (!x.d) { if (x.a === undefined) delete B[c]; else B[c] = clone(x.a); return; } const id = cleDe(x); const cr = new Set(x.d.cree.map(id)); const M = new Map(x.d.modif.map((y) => [id(y.apres), y.avant]));
    const remis = (y) => { const z = clone(M.get(id(y))); if (typeof y.maj === 'string') z.maj = q.maintenant; return z; };
    B[c] = [...(B[c] || []).filter((y) => !(y && cr.has(id(y)))).map((y) => (y && M.has(id(y)) ? remis(y) : y)), ...x.d.suppr.map(clone)];
  });
  if (Rav) { const Rap = replay(db); const n = (R, i) => (((R && R.warn) || {})[i] || []).length; if (opDependantsCasses(db, Rav, Rap, '').some((o) => !connues.has(o.id)) || (db.ops || []).some((o) => o && !connues.has(o.id) && n(Rap, o.id) > n(Rav, o.id))) return fail(CS_MSG_SERT); }
  ecrMotifPoser('*', CS_MOTIF); return okr({ n: X.n, genre: X.genre });
}

/* ---------- 2. ses saisies du jour, hors des opérations ---------- */
const SJ_ELEMENTS = ['analyses', 'echantillons', 'hygiene', 'arrivages', 'regulStocks', 'mouvementsHygiene', 'mouvementsMaintenance', 'maintenance', 'compteursReleves', 'degustations'];
// après un enregistrement permis (gardeAppliquer) : qui a saisi, qui a corrigé ; une séance de dégustation se remplit à plusieurs : pas de « corrigé par »
function sjElMarquer(avant, db, uid, now) {
  SJ_ELEMENTS.forEach((k) => {
    const A = avant[k]; if (A === db[k] || !Array.isArray(db[k])) return; const M = parId(A);
    db[k].forEach((x) => {
      if (!x || x.id == null) return; const a = M.get(x.id);
      if (!a) { if (!x.saisiPar) x.saisiPar = uid; if (!x.saisiLe) x.saisiLe = now; return; }
      if (a.saisiPar && !x.saisiPar) { x.saisiPar = a.saisiPar; x.saisiLe = a.saisiLe; }
      if (k !== 'degustations' && !csEgal(a, x) && !csEgal(sansCles(a, OP_MARQUES), sansCles(x, OP_MARQUES))) { x.modifiePar = uid; x.modifieLe = now; }
    });
  });
}
// ce qui part avec l'élément supprimé : ses documents, ses sorties de stock
const sjElSuit = (k, id, coll, x) => (coll === 'docs' && !!x.cible && x.cible.id === id && ['arrivage', 'maintenance'].includes(x.cible.type)) || (k === 'maintenance' && coll === 'mouvementsMaintenance' && x.interventionId === id) || (k === 'analyses' && coll === 'echantillons');
const _sjElCites = new WeakMap();
// éléments saisis aujourd'hui par cette personne et déjà cités ailleurs (une seule lecture de la base par état et par personne)
function sjElCite(db, k, x) {
  let m = _sjElCites.get(db); if (!m) { m = new Map(); _sjElCites.set(db, m); } const cle = x.saisiPar || '';
  if (!m.has(cle)) { const ids = new Set(); SJ_ELEMENTS.forEach((c) => (Array.isArray(db[c]) ? db[c] : []).forEach((y) => { if (y && y.saisiPar === cle && ecrJour(y.saisiLe) === ecrJour(x.saisiLe)) ids.add(y.id); })); m.set(cle, { jour: ecrJour(x.saisiLe), C: csCitations(db, ids) }); }
  const v = m.get(cle); const S = (v.jour === ecrJour(x.saisiLe) ? v.C : csCitations(db, new Set([x.id]))).get(x.id); if (!S) return '';
  return [...S].find((c) => { const i = c.indexOf('|'); const coll = c.slice(0, i); const y = (Array.isArray(db[coll]) ? db[coll] : []).find((z) => z && String(z.id) === c.slice(i + 1)); return !(y && sjElSuit(k, x.id, coll, y)); }) || '';
}
/** cette personne peut-elle supprimer cette saisie sans le droit « Supprimer » ? { ok } ou { cle, msg } — cle : autre | jour | corrigee | figee | mois | depose | reprise */
function sjElRefus(db, k, x, uid, o) {
  if (!x || !uid || !SJ_ELEMENTS.includes(k) || x.saisiPar !== uid || !x.saisiLe) return { cle: 'autre', msg: 'Vous ne pouvez corriger que vos propres saisies.' };
  const jour = ecrJour(x.saisiLe); if (!jour || jour !== ecrJour((o && o.maintenant) || new Date().toISOString())) return { cle: 'jour', msg: 'Vous ne pouvez corriger que vos saisies du jour.' };
  if (x.modifiePar && x.modifiePar !== uid) return { cle: 'corrigee', msg: `Cette saisie a été corrigée ensuite par ${utilisateurNom(db, x.modifiePar)} : vous ne pouvez plus la changer.` };
  if (isoOK(x.date) && (isLocked(db, x.date) || campFigeeApres(db, x.date))) return { cle: 'figee', msg: 'La campagne est figée : cette saisie ne se change plus.' };
  if (ecrMoisValide(db, x.date)) return { cle: 'mois', msg: 'Ce mois est validé : cette saisie ne se change plus.' };
  if (['arrivages', 'regulStocks'].includes(k) && daDecls(db).some((d) => d.statut === 'deposee' && (!d.debut || x.date >= d.debut) && d.fin && x.date <= d.fin)) return { cle: 'depose', msg: 'Un document déposé la compte déjà (Déclaration annuelle) : vous ne pouvez plus changer cette saisie.' };
  const reprise = { cle: 'reprise', msg: 'Une autre saisie s’en sert déjà : vous ne pouvez plus la supprimer.' };
  if (k === 'degustations' && (x.statut === 'cloturee' || x.tourSuivantId || (x.choix && x.choix.decision) || (x.evaluations || []).some((e) => e && e.par && e.par !== uid))) return { cle: 'reprise', msg: 'D’autres personnes ont déjà rempli cette séance, ou elle est close : vous ne pouvez plus la supprimer.' };
  // corrigée par une autre personne sur un appareil d'une version antérieure : seul le journal des corrections le dit
  if ((Array.isArray(db.ecritures) ? db.ecritures : []).some((e) => e && e.cid === x.id && e.par && e.par !== uid)) return reprise;
  if (k === 'regulStocks' && (db.regulStocks || []).some((y) => y && y.id !== x.id && y.arrivageId === x.arrivageId && String(y.saisiLe || y.le || '') > String(x.saisiLe))) return reprise;
  return sjElCite(db, k, x) ? reprise : { ok: true };
}
// « Supprimer » proposé pour cette saisie : par le profil, ou parce que c'est sa saisie du jour → { ok, profil | jour } | { ok: false, cle, msg }
function sjElPermis(db, k, x, uid, o) {
  if (!securiteActive(db) || peut(db, uid, 'supprimer')) return { ok: true, profil: true }; const r = sjElRefus(db, k, x, uid, o); return r.ok ? { ok: true, jour: true } : { ok: false, cle: r.cle, msg: r.msg };
}
/** pour gardeDroits : suppressions que le profil ne permet pas → { n, admis(k, x), refus(k) (raison à dire, '' = message habituel), sansMotif(), audit() } */
function sjElGarde(avant, apres, uid) {
  const J = new Map(); const raisons = {};
  SJ_ELEMENTS.forEach((k) => { if (avant[k] === apres[k] || !Array.isArray(avant[k])) return; const M = parId(apres[k]); avant[k].forEach((x) => { if (!x || x.id == null || M.has(x.id) || sjRecente(k, x, uid)) return; const r = sjElRefus(avant, k, x, uid); if (r.ok) J.set(`${k}|${x.id}`, { k, x }); else if (r.cle !== 'autre' && !raisons[k]) raisons[k] = r.msg; }); });
  const maint = (id) => !!id && J.has(`maintenance|${id}`); const genre = (k) => Object.keys(ECR_SUIVIS_COLL).find((g) => ECR_SUIVIS_COLL[g] === k) || (k === 'arrivages' ? 'arrivage' : k);
  const suit = (k, x) => (k === 'mouvementsMaintenance' && maint(x.interventionId)) || (k === 'docs' && !!x.cible && ((x.cible.type === 'maintenance' && maint(x.cible.id)) || (x.cible.type === 'arrivage' && J.has(`arrivages|${x.cible.id}`)) || (x.cible.type === 'receptionHygiene' && [...J.values()].some((y) => y.k === 'mouvementsHygiene' && y.x.reception === x.cible.id))));
  const motif = () => String(ecrMotifLire([...J.values()].map((y) => ({ kind: genre(y.k), id: y.x.id }))) || '').trim();
  return { n: J.size, admis: (k, x) => !!x && (J.has(`${k}|${x.id}`) || suit(k, x)), refus: (k) => raisons[k] || '', sansMotif: () => J.size > 0 && !motif(),
    audit: () => [...J.values()].map((y) => ({ uid, action: 'suppression', type: y.k, cibleId: y.x.id, resume: [`${GARDE_NOMS[y.k]} : ${[csNom(y.x), isoOK(y.x.date) ? fmtDate(y.x.date) : ''].filter(Boolean).join(', ')}`, 'sa saisie du jour', `motif : ${motif()}`].join(AUDIT_SEP) })) };
}
// filet de second rang (34g) : l'auteur et l'heure d'une saisie ne s'inventent pas et ne se réécrivent pas
function sjElMarquesRefus(avant, apres) {
  for (const k of SJ_ELEMENTS) { const A = avant[k]; const B = apres[k]; if (A === B || !Array.isArray(A) || !Array.isArray(B)) continue; const M = parId(B); for (const x of A) { const y = x && M.get(x.id); if (y && ((y.saisiPar && y.saisiPar !== x.saisiPar) || (y.saisiLe && y.saisiLe !== x.saisiLe))) return 'la personne et l’heure d’une saisie ne se changent pas'; } }
  return '';
}

/* ---------- 3. déjà fait aujourd'hui : formulaires propres ---------- */
const CS_DEJA_FORMES = { mutage: ['mutage'], encuvage: ['encuvage'], ecoulage: ['ecoulage'], presse: ['pressurage_marcs'], cuve_close: ['prise_mousse_cuve', 'suivi_cuve_close', 'arret_cuve_close'], mise: ['mise_bouteille'] };
/** s = { forme, sousType (une étape précise), date, conts: [cuves visées], sauf: [ids] } → même forme que sjDejaFait, du plus récent au plus ancien ; jamais un refus */
function csDejaFait(db, R, s) {
  const T = s && CS_DEJA_FORMES[s.forme]; if (!T || !isoOK(s.date)) return []; const conts = new Set((s.conts || []).filter(Boolean)); if (!conts.size) return []; const sauf = new Set(s.sauf || []); const out = [];
  const cuve = (p) => (p && R && R.pinfo && R.pinfo[p] ? R.pinfo[p].contenantId : ''); const vus = s.sousType ? [s.sousType] : T;
  (db.ops || []).forEach((o) => {
    if (!o || o.date !== s.date || sauf.has(o.id) || !vus.includes(o.sousType)) return;
    const C = uniq([cuve(o.portionId), cuve(o.sourcePortionId), ...(Array.isArray(o.sources) ? o.sources : []).map((x) => cuve(x && x.portionId)), ...(o.sousType === 'encuvage' ? [o.contenantId, ...(Array.isArray(o.fractions) ? o.fractions : []).map((x) => x && x.contenantId)] : [])]).filter((x) => conts.has(x)); if (!C.length) return;
    const ops = operateursValides(db, o.operateurs); const j = o.saisiLe || ''; const P = (Array.isArray(o.lignes) ? o.lignes : []).filter((l) => l && l.produitId && !l.fourniture);
    out.push({ op: o, nom: opNom(o), cuve: contName(db, C[0]), contenantId: C[0], memeProduit: false, produits: P.slice(0, 3).map((l) => { const p = (db.produits || []).find((x) => x && x.id === l.produitId); return { nom: p ? p.nom : l.produitId, qty: num(l.qty), unite: (p && p.unite) || '' }; }), densite: hasNum(o.densite) ? num(o.densite) : null, tempC: hasNum(o.tempC) ? num(o.tempC) : null, volL: num(o.volL) || 0,
      qui: o.saisiPar ? utilisateurNom(db, o.saisiPar) : ops.length ? operateurNom(db, ops[0]) : '', heure: o.heure || (ecrJour(j) === o.date ? sjHeure(j) : '') });
  });
  return out.sort((a, b) => (a.heure < b.heure ? 1 : a.heure > b.heure ? -1 : num(b.op.seq) - num(a.op.seq)));
}

/* ---------- étiquette d'une cuve lue par le scanner d'Œnotrack ----------
   La date d'impression n'est écrite nulle part dans la base : elle n'est connue que par l'étiquette elle-même. Une étiquette « fiche » lue ici est
   retenue en mémoire (jamais écrite) et la fiche de la cuve dit si les lots ont changé depuis. */
const CS_ETIQUETTES = new Map();
function csEtiquetteLue(f) { if (!f || f.type !== 'cuve' || !f.id) return; if (f.fiche && f.fiche.v && Array.isArray(f.fiche.v.l)) CS_ETIQUETTES.set(f.id, { date: f.fiche.date, l: f.fiche.v.l }); else CS_ETIQUETTES.delete(f.id); }
// → date de l'étiquette quand ses lots ne sont plus ceux de la cuve, '' sinon (étiquette non lue, sans contenu, ou toujours juste)
function csEtiquettePerimee(db, R, contId) {
  const e = CS_ETIQUETTES.get(contId); if (!e || !isoValide(String(e.date || ''))) return ''; const ici = qfFiche(db, R, { type: 'cuve', id: contId }, []); if (!ici || !ici.fiche.v.l) return '';
  const codes = (l) => l.map((x) => norm(String((x && x[0]) || ''))).sort().join('|'); return codes(e.l) === codes(ici.fiche.v.l) ? '' : e.date;
}
