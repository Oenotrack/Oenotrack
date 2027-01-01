/* ============ COMPTES ET PROFILS REÇUS, COMPTES DÉJÀ PRÉSENTS, REGISTRES RÉUNIS (1.0.0-beta.2) ============
   - syncComptesDetail(db, q) : ce que l'acceptation d'un changement en attente (32b) ferait vraiment, compte par compte et profil par
     profil → [{ id, nom, quoi: [phrases], grave }] ; grave : droits d'administrateur, mot de passe, clé d'accès, réactivation. Lu par le
     bandeau et sa confirmation (68gb) ; la même phrase va au journal des accès quand un administrateur décide.
   - comptesPresents(db, sauf) : comptes actifs déjà dans la base quand on active les identifiants — montrés avec leur rôle (48h) ; ceux qui
     ne sont pas gardés sont désactivés, jamais effacés (securiteActiver, securiteReactiver, 34-acces.js).
   - registresReunir(out, L, R, ctx) : à la réunion de deux bases, une ligne du journal du pressoir ou une fiche imprimée présente d'un côté
     n'est ni retirée ni réécrite ; même n° et contenu différent : les deux lignes sont gardées (la seconde sous « <n°>-r<empreinte> »,
     la même sur tous les appareils). Journal des importations : de même avec des identifiants, sauf s'il a été vidé (écrit au journal).
   - registreSansTrace(out, L, R, ctx) : pesée ou marc validé changé ou retiré ailleurs sans ligne au journal du pressoir → noté au journal
     des conflits avec la version d'ici, qui peut être reprise. */
const COMPTES_QUOI_MAX = 14;
// valeur d'une clé sensible si le changement en attente était accepté (même calcul que la décision, 32b)
function syncQuarantaineApres(db, q) {
  const cur = syncSensibleLire(db, q.cle); const recu = q.absent ? undefined : q.recu;
  if (canon(cur) === canon(q.avant === null ? undefined : q.avant) || canon(cur) === canon(q.avant)) return recu === undefined ? undefined : clone(recu);
  return syncReunirCle(q.cle, q.avant, cur, recu);
}
const comptesNom = (u) => { const i = (u && u.identifiant) || ''; const n = (u && u.nom) || ''; return n && i && n !== i ? `${n} (${i})` : i || n || '?'; };
// ce qui change d'un compte (a absent : compte nouveau ; b absent : compte retiré) ; profil(id) → profil en vigueur ou reçu
function compteChange(db, a, b, profil) {
  const pn = (id) => { const p = profil(id); return p ? profilNomAffiche(p) : '?'; }; const tout = (u) => !!u && accesTout(profil(u.profilId)); const grave = []; const quoi = [];
  if (!b) return { quoi: ['compte retiré'], grave: false };
  if (!a) { if (tout(b)) grave.push('nouvel administrateur'); quoi.push(`nouveau compte, profil « ${pn(b.profilId)} »`); if (b.actif === false) quoi.push('compte désactivé'); if (sitesResume(db, b)) quoi.push(`sites : ${sitesResume(db, b)}`); accesCles(b).forEach((k) => quoi.push(`clé d’accès ajoutée : ${k.nom || '?'}`)); return { quoi: [...grave, ...quoi], grave: grave.length > 0 }; }
  if (tout(b) && !tout(a)) grave.push('devient administrateur'); if (canon(a.mdp) !== canon(b.mdp)) grave.push('mot de passe remplacé');
  if (a.actif === false && b.actif !== false) grave.push('compte réactivé');
  if (a.profilId !== b.profilId) quoi.push(`profil « ${pn(a.profilId)} » → « ${pn(b.profilId)} »`); if (tout(a) && !tout(b)) quoi.push('n’est plus administrateur');
  if (a.actif !== false && b.actif === false) quoi.push('compte désactivé');
  const ka = new Map(accesCles(a).map((k) => [k.id, k])); const kb = new Map(accesCles(b).map((k) => [k.id, k])); const sansDates = (k) => canon(sansCles(k, ['acceptee', 'acceptePar', 'accepteLe', 'revoquePar', 'revoqueLe', 'nom', 'dernier']));
  kb.forEach((k, id) => { const x = ka.get(id); const nom = k.nom || '?'; if (!x) grave.push(`clé d’accès ajoutée : ${nom}`); else if (x.acceptee === false && k.acceptee !== false) grave.push(`appareil accepté : ${nom}`); else if (x.acceptee !== false && k.acceptee === false) quoi.push(`accès de l’appareil retiré : ${nom}`); else if (sansDates(x) !== sansDates(k)) grave.push(`clé d’accès changée : ${nom}`); });
  ka.forEach((k, id) => { if (!kb.has(id)) quoi.push(`clé d’accès retirée : ${k.nom || '?'}`); });
  if ((a.identifiant || '') !== (b.identifiant || '')) quoi.push(`identifiant changé : « ${a.identifiant || '—'} » → « ${b.identifiant || '—'} »`);
  if ((a.nom || '') !== (b.nom || '')) quoi.push(`nom changé : « ${a.nom || '—'} » → « ${b.nom || '—'} »`);
  { const x = sitesResume(db, a); const y = sitesResume(db, b); if (x !== y) quoi.push(y ? `sites : ${y}` : 'tous les sites permis'); }
  if (a.clesEnregistrer !== b.clesEnregistrer) quoi.push(b.clesEnregistrer === false ? 'ne peut plus enregistrer ses appareils' : 'peut enregistrer ses appareils');
  const vus = ['mdp', 'doitChanger', 'actif', 'retireLe', 'profilId', 'profilPlafond', 'cles', 'identifiant', 'nom', 'sites', 'clesEnregistrer']; if (canon(sansCles(a, vus)) !== canon(sansCles(b, vus))) quoi.push('autres informations changées');
  return { quoi: [...grave, ...quoi], grave: grave.length > 0 };
}
function profilChange(a, b) {
  if (!b) return { quoi: ['profil retiré'], grave: false }; const grave = accesTout(b) && !accesTout(a);
  const quoi = [...(a ? [] : ['nouveau profil']), ...auditProfilTexte(a, b)]; if (a && !grave) { const x = dfinAuditTexte(a, b); if (x) quoi.push(x); } if (a && !quoi.length) quoi.push('autres informations changées'); return { quoi, grave };
}
function syncComptesDetail(db, q) {
  if (!db || !q) return []; const out = []; const court = (L) => (L.length > COMPTES_QUOI_MAX ? [...L.slice(0, COMPTES_QUOI_MAX), `et ${L.length - COMPTES_QUOI_MAX} autre(s) changement(s)`] : L);
  if (q.cle === 'settings.securite') { if (!(q.avant || {}).actif && (q.recu || {}).actif) { const A = adminsActifs(db); out.push({ id: '', nom: 'activation des identifiants', quoi: [A.length ? `administrateurs : ${A.map(comptesNom).join(', ')}` : 'aucun administrateur connu'], grave: true }); } return out; }
  if (q.cle !== 'utilisateurs' && q.cle !== 'profils') return out;
  const L = (x) => (Array.isArray(x) ? x.filter((y) => y && y.id) : []); let apres; try { apres = syncQuarantaineApres(db, q); } catch (e) { apres = q.recu; } const A = L(db[q.cle]); const B = L(apres);
  // le profil d'un compte : celui d'ici, sinon celui reçu, lui aussi en attente
  const qp = syncQuarantaineDe(db).find((x) => x.cle === 'profils'); const recus = qp ? L(qp.recu) : []; const profil = (id) => L(db.profils).find((p) => p.id === id) || recus.find((p) => p.id === id) || null;
  const mb = new Map(B.map((x) => [x.id, x])); const ma = new Map(A.map((x) => [x.id, x]));
  [...A, ...B.filter((x) => !ma.has(x.id))].forEach((x) => { const a = ma.get(x.id); const b = mb.get(x.id); if (a && b && canon(a) === canon(b)) return; const c = q.cle === 'profils' ? profilChange(a, b) : compteChange(db, a, b, profil); out.push({ id: x.id, nom: q.cle === 'profils' ? `profil « ${profilNomAffiche(a || b)} »` : comptesNom(a || b), quoi: court(c.quoi), grave: c.grave }); });
  return out.sort((x, y) => (y.grave ? 1 : 0) - (x.grave ? 1 : 0));
}
// journal des accès : une ligne par compte ou par profil décidé
const syncComptesJournal = (D, accepter, o) => D.slice(0, 40).map((x) => ({ uid: o.uid || '', action: 'securite', type: 'synchronisation', cibleId: o.cle, resume: [`${accepter ? 'Accepté' : 'Refusé'} : ${x.nom}`, ...x.quoi].join(AUDIT_SEP) }));

/* ---------- activation des identifiants : comptes déjà présents ---------- */
// choix validé par l'exploitation (01/01/2027) : les montrer, à cocher ; coche proposée à un compte qui s'est déjà connecté ici, jamais à un administrateur
const comptePresentCoche = (c) => c.servi && !c.admin;
function comptesPresents(db, sauf) {
  const P = (db && db.profils) || []; const J = (db && db.audit) || [];
  return ((db && db.utilisateurs) || []).filter((u) => u && u.id && u.actif !== false && u.id !== sauf).map((u) => { const p = P.find((x) => x && x.id === u.profilId) || null; const C = J.filter((a) => a && a.uid === u.id && a.action === 'connexion'); const c = { id: u.id, nom: comptesNom(u), profil: p ? profilNomAffiche(p) : '', admin: accesTout(p), servi: C.length > 0, dernier: C.length ? String(C[C.length - 1].date || '') : '' }; return { ...c, coche: comptePresentCoche(c) }; });
}
// comptes non gardés : désactivés (jamais effacés) → leurs noms ; garder : [ids], absent = coches proposées
function comptesPresentsFermer(db, uid, garder) {
  const G = new Set(Array.isArray(garder) ? garder : comptesPresents(db, uid).filter((c) => c.coche).map((c) => c.id)); const noms = [];
  (db.utilisateurs || []).forEach((u) => { if (!u || !u.id || u.id === uid || u.actif === false || G.has(u.id)) return; u.actif = false; utilisateurRetireNoter(u, true); noms.push(comptesNom(u)); });
  return noms;
}
// profils, hors « Administrateur », qui donnent tous les droits : à vérifier avant d'y mettre quelqu'un
const profilsTousDroits = (db) => ((db && db.profils) || []).filter((p) => p && p.id !== 'pf_admin' && accesTout(p)).map(profilNomAffiche);

/* ---------- registres réunis en ajout seul ---------- */
const REGISTRES_AJOUT = { journalPressoir: 'quand', fiches: 'creeLe' };
function registreReunir(l, r, champ) {
  const de = (L) => (Array.isArray(L) ? L.filter((x) => x && typeof x === 'object' && x.id) : []); const G = new Map(); const contenu = (x) => canon(sansCles(x, ['id']));
  [...de(l), ...de(r)].forEach((x) => { const k = String(x.id); const c = contenu(x); if (!G.has(k)) G.set(k, new Map()); if (!G.get(k).has(c)) G.get(k).set(c, x); });
  const out = new Map(); const doubles = [];
  G.forEach((m, id) => { const V = [...m.entries()].sort((a, b) => { const x = `${a[1][champ] || ''}|${a[0]}`; const y = `${b[1][champ] || ''}|${b[0]}`; return x < y ? -1 : x > y ? 1 : 0; }); V.forEach(([c, x], i) => { const cleId = i ? `${id}-r${hash36(c)}` : id; if (!out.has(cleId)) out.set(cleId, i ? { ...x, id: cleId } : x); }); if (V.length > 1) doubles.push(id); });
  return { liste: [...out.values()], doubles };
}
function registresReunir(out, L, R, ctx) {
  const faire = (k, champ, max) => {
    const l = Array.isArray(L[k]) ? L[k] : []; const r = Array.isArray(R[k]) ? R[k] : []; if (!l.length) return 0; const u = registreReunir(l, r, champ); const ici = Array.isArray(out[k]) ? out[k] : [];
    const M = new Map(ici.filter((x) => x && x.id).map((x) => [x.id, x])); if (u.liste.length === ici.length && u.liste.every((x) => M.has(x.id) && canonEgal(M.get(x.id), x))) return 0;
    const T = u.liste.sort((a, b) => { const x = `${a[champ] || ''}|${a.id}`; const y = `${b[champ] || ''}|${b.id}`; return x < y ? -1 : x > y ? 1 : 0; }); out[k] = max && T.length > max ? T.slice(-max) : T;
    u.doubles.forEach((id) => { if (!l.some((x) => x && String(x.id).startsWith(`${id}-r`))) ctx.conflit(k, id, l.find((x) => x && x.id === id) || null, null, 'appareil', 'registre'); });
    const remises = l.filter((x) => x && x.id && !M.has(x.id)); if (k !== 'gardeJournal') remises.slice(0, 5).forEach((x) => ctx.conflit(k, x.id, x, null, 'appareil', 'registre'));
    return remises.length;
  };
  let n = 0; Object.keys(REGISTRES_AJOUT).forEach((k) => { n += faire(k, REGISTRES_AJOUT[k]); });
  // journal des importations : avec des identifiants, il ne se vide que par un administrateur, et c'est écrit au journal des accès
  if (securiteActive(L) && Array.isArray(L.gardeJournal)) { const A = new Set((L.audit || []).map((a) => a && a.id)); const vide = (R.audit || []).some((a) => a && !A.has(a.id) && a.type === 'gardeJournal' && a.action === 'suppression'); if (!vide && !(L.audit || []).some((a) => a && a.type === 'gardeJournal' && a.action === 'suppression' && !(R.audit || []).some((b) => b && b.id === a.id))) n += faire('gardeJournal', 'date', 300); }
  return n;
}
// pesée ou marc validé ici, différent ou absent après la réunion, sans ligne correspondante au journal du pressoir
function registreSansTrace(out, L, R, ctx) {
  const V = (L.ops || []).filter((o) => o && ((o.type === 'apport' && o.pesee && o.pesee.valide) || (o.type === 'pressurage' && o.marc && o.marc.valide))); if (!V.length) return;
  const O = new Map((out.ops || []).filter((o) => o && o.id).map((o) => [o.id, o])); let lignes = null;
  V.forEach((o) => { const n = O.get(o.id); if (n === o || (n && canonEgal(resumeRegistre(n), resumeRegistre(o)))) return; if (!lignes) { const ici = new Set((L.journalPressoir || []).map((j) => j && j.id)); lignes = new Set((R.journalPressoir || []).filter((j) => j && !ici.has(j.id) && ['correction', 'annulation'].includes(j.action) && String(j.motif || '').trim()).map((j) => j.opId)); }
    if (!lignes.has(o.id)) ctx.conflit('ops', o.id, n || null, o, 'drive', 'registre'); });
}

/* ---------- retraits nombreux annoncés par un fichier reçu (sans version commune) ----------
   Au-delà de SYNC_PERTE_MIN éléments et du quart de la base de cet appareil, ou du quart d'une de ses listes, rien n'est retiré sans que la
   personne l'ait choisi. ici : { collection: nombre d'éléments de L retirés } → { n, quoi: { collection: nombre } } ou null */
function marquesMassives(L, ici) {
  const E = Object.entries(ici || {}).filter(([, n]) => n > 0); const n = E.reduce((a, [, x]) => a + x, 0); if (n <= SYNC_PERTE_MIN) return null;
  const grand = n * 4 > syncElementsPar(L).size || E.some(([k, x]) => x > SYNC_PERTE_MIN && x * 4 > (L[k] || []).length);
  return grand ? { n, quoi: Object.fromEntries(E) } : null;
}
// synchronisation par fichier : réunion demandée par la personne — des retraits trop nombreux ne sont pas faits (a.marquesMassives le dit)
function syncFusionGarder(B, L, R, opts) {
  const a = syncFusion(B, L, R, opts); return a.marquesMassives ? { ...syncFusion(B, L, R, { ...opts, marques: false }), marquesMassives: a.marquesMassives } : a;
}
