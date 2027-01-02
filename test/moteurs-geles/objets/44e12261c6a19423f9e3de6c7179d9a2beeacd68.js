/* ============ ACCÈS RETIRÉS : APPLIQUÉS TOUT DE SUITE À LA RÉCEPTION (0.205.0-alpha.1, audit L3a-01 et L1-03) ============
   Choix validé par l'exploitation (26/12/2026) : « le retrait d'un accès s'applique tout de suite partout ; ce qui donne un accès attend
   toujours l'accord d'un administrateur ». Avant : tout changement de compte ou de profil reçu par la synchronisation attendait un
   administrateur connecté sur l'appareil même — un compte désactivé restait utilisable sans limite sur le téléphone d'une personne partie.
   - accesRetraits(L, nd, o) : compare les comptes et les profils de l'appareil (L) à ceux reçus (nd, déjà réunis) et rend les comptes et
     profils de l'appareil avec CE QUI RETIRE seulement : compte désactivé ou supprimé (gardé, désactivé), clé d'accès révoquée ou retirée,
     droit d'enregistrer ses appareils retiré, profil réduit (module par module, droit par droit), sites en moins, autre profil. Un
     changement de profil qui retire d'un côté et donne de l'autre : la personne n'a plus, en attendant l'accord, que ce que les DEUX
     profils permettent (utilisateurs[].profilPlafond, lu par profilDe ; jamais envoyé). Le reste (droits ajoutés, compte nouveau, mot de
     passe, réactivation) reste en attente comme avant (32b).
   - 1.0.0-beta.2 : au-delà de deux comptes, ou pour un administrateur, le retrait attend l'accord (ACCES_TOUT_DE_SUITE, ACCES_ADMIN_ATTEND) ;
   - garde-fous contre un fichier fabriqué : au moins un administrateur d'ici reste actif (et s'est déjà servi de l'application) ; le retrait
     d'un administrateur, ou d'au moins ACCES_MASSE comptes et de plus de la moitié d'un coup, doit être écrit au journal des accès reçu par
     un administrateur connu — sinon il attend l'accord comme avant. Le profil Administrateur d'origine n'est jamais réduit.
   - meta.syncRetraits = [{ id, le, source, cle: 'utilisateurs' | 'profils', cibleId, nom, quoi: [phrases], avant: { champs d'avant } }],
     propre à l'appareil (jamais envoyé ni repris d'un fichier) : un administrateur connecté dit « C'est voulu » ou « Rétablir ».
   - utilisateurs[].retireLe (date et heure ISO) : posé à la désactivation, retiré à la réactivation. Une version antérieure le garde.
   - saisiesComptesRetires(db) : saisies d'un compte retiré faites après son retrait (appareil resté hors ligne) — gardées, jamais effacées,
     signalées à l'administrateur ; vues : meta.saisiesRetireesVues = { [uid]: date ISO } (propre à l'appareil). */
const ACCES_MASSE = 3; const ACCES_RETRAITS_MAX = 60;
// 1.0.0-beta.2, choix validé par l'exploitation (01/01/2027) : un ou deux comptes fermés ailleurs le sont tout de suite ici ; au-delà (en une fois ou
// dans la même journée), ou pour un administrateur, le retrait attend l'accord d'un administrateur de cet appareil. Infinity et false : tout de suite
const ACCES_TOUT_DE_SUITE = 2; const ACCES_ADMIN_ATTEND = true;
const ACCES_META_LOCALES = ['syncRetraits', 'saisiesRetireesVues'];
const accesNiv = (v) => (v === 'ecriture' ? 2 : v === 'lecture' ? 1 : 0); const ACCES_NIV = ['aucun', 'lecture', 'ecriture'];
const accesTout = (p) => !!(p && p.speciaux && p.speciaux.utilisateurs);
const accesNiveauProfil = (p, m) => (!p ? 'aucun' : accesTout(p) ? 'ecriture' : profilNiveau(p, m));
const accesDroitProfil = (p, k) => !!(p && p.speciaux && (p.speciaux[k] || p.speciaux.utilisateurs));
const accesDg = (p) => (typeof profilDgDroits === 'function' ? profilDgDroits(p) : null);
const accesModules = (...P) => uniq([...MODULES_DEFAUT, ...P.flatMap((p) => Object.keys((p && p.modules) || {}))]);
const accesSpeciaux = (...P) => uniq([...DROITS_SPECIAUX.map((d) => d[0]), ...P.flatMap((p) => Object.keys((p && p.speciaux) || {}))]);
// ce que le profil b retire au profil a → phrases ([] : il ne retire rien) ; a et b : profils entiers
function accesPertes(a, b) {
  const out = []; if (!a) return out; const nomM = (m) => (typeof moduleNom === 'function' ? moduleNom(m) : m);
  accesModules(a, b).forEach((m) => { const x = accesNiv(accesNiveauProfil(a, m)); const y = accesNiv(accesNiveauProfil(b, m)); if (y < x) out.push(y ? `« ${nomM(m)} » en lecture seulement` : `« ${nomM(m)} » : plus d’accès`); });
  accesSpeciaux(a, b).forEach((k) => { if (accesDroitProfil(a, k) && !accesDroitProfil(b, k)) out.push(`droit retiré : ${(DROITS_SPECIAUX.find((d) => d[0] === k) || [k, k])[1]}`); });
  // droits à part (34h) : contrats d'achat, réglages techniques, seuils de conformité
  const fa = profilDroitsFins(a); const fb = profilDroitsFins(b); DFIN_IDS.forEach((k) => { const x = accesNiv(fa[k]); const y = accesNiv(fb[k]); if (y < x) out.push(y ? `« ${DFIN_NOMS[k]} » en lecture seulement` : `« ${DFIN_NOMS[k]} » : plus d’accès`); });
  const ga = accesDg(a) || {}; const gb = accesDg(b) || {}; if (Object.keys(ga).some((k) => ga[k] && !gb[k])) out.push('droits de dégustation réduits');
  return out;
}
// profil qui ne permet que ce que a ET b permettent (nom, description et champs de a gardés)
function accesProfilMin(a, b) {
  const p = clone(a); const M = accesModules(a, b).map((m) => [m, ACCES_NIV[Math.min(accesNiv(accesNiveauProfil(a, m)), accesNiv(accesNiveauProfil(b, m)))]]);
  const sp = {}; accesSpeciaux(a, b).forEach((k) => { if (accesDroitProfil(a, k) && accesDroitProfil(b, k)) sp[k] = (a.speciaux || {})[k] || true; });
  const ga = accesDg(a); const gb = accesDg(b);
  p.speciaux = sp; p.modules = { ...(a.modules || {}) }; M.forEach(([m, v]) => { if (v !== accesNiveauProfil(a, m)) p.modules[m] = v; }); M.forEach(([m, v]) => { if (accesNiveauProfil(p, m) !== v) p.modules[m] = v; });
  if (ga && gb) { const g = {}; Object.keys(ga).forEach((k) => { g[k] = !!(ga[k] && gb[k]); }); const gp = accesDg(p); if (Object.keys(g).some((k) => !!gp[k] !== g[k])) p.degustation = g; }
  // droits à part (34h) : un profil prêt dont un module change n'est plus d'origine et retrouverait les droits d'avant → la limite est écrite avec lui
  const fa = profilDroitsFins(a); const fb = profilDroitsFins(b); const fp = profilDroitsFins(p); const mn = (k) => Math.min(accesNiv(fa[k]), accesNiv(fb[k]));
  if (DFIN_IDS.some((k) => accesNiv(fp[k]) > mn(k))) p.droitsFins = { ...(p.droitsFins || {}), contrats: ACCES_NIV[mn('contrats')], technique: mn('technique') === 2 && mn('conformite') === 2 };
  return p;
}
const _accesMin = new WeakMap(); // profil réduit par un plafond : gardé par couple de profils (lu à chaque contrôle de droit)
function accesProfilPlafonne(p, q) {
  if (!p || !q) return p; let m = _accesMin.get(p); if (!m) { m = new WeakMap(); _accesMin.set(p, m); }
  const j = `${JSON.stringify(p)}|${JSON.stringify(q)}`; let x = m.get(q); if (!x || x.j !== j) { x = { j, p: accesProfilMin(p, q) }; m.set(q, x); } return x.p;
}
const accesActif = (u) => !!(u && u.actif !== false);
const accesCles = (u) => (Array.isArray(u && u.cles) ? u.cles.filter((k) => k && k.id) : []);

// compte de l'appareil (u) avec ce que la version reçue (n, undefined = compte supprimé) retire → { u, quoi, avant } ou null
function accesCompteReduit(u, n, o) {
  const x = clone(u); const quoi = []; const avant = {}; const note = (k) => { avant[k] = u[k] === undefined ? null : clone(u[k]); };
  if (accesActif(u) && (!n || !accesActif(n))) { note('actif'); note('retireLe'); x.actif = false; if (n && typeof n.retireLe === 'string') x.retireLe = n.retireLe; else if (!n) x.retireLe = o.le; quoi.push(n ? 'compte désactivé' : 'compte supprimé ailleurs : désactivé ici'); }
  if (n) {
    const kn = new Map(accesCles(n).map((k) => [k.id, k])); let ch = false; const L = [];
    (Array.isArray(u.cles) ? u.cles : []).forEach((k) => {
      if (!k || !k.id) { L.push(k); return; } const r = kn.get(k.id);
      if (!r) { ch = true; if (k.acceptee !== false) quoi.push(`clé d’accès retirée : ${k.nom || '?'}`); return; }
      if (k.acceptee !== false && r.acceptee === false) { ch = true; quoi.push(`accès de l’appareil retiré : ${k.nom || '?'}`); L.push({ ...k, acceptee: false, ...(r.revoquePar !== undefined ? { revoquePar: r.revoquePar } : {}), ...(r.revoqueLe !== undefined ? { revoqueLe: r.revoqueLe } : {}) }); return; }
      L.push(k);
    });
    if (ch) { note('cles'); x.cles = clone(L); }
    if (n.clesEnregistrer === false && u.clesEnregistrer !== false) { note('clesEnregistrer'); x.clesEnregistrer = false; quoi.push('ne peut plus enregistrer ses appareils'); }
    // sites permis : seulement ceux des deux réglages ; aucun en commun → aucun site ('-')
    const sa = sitesLimiteNorm(u.sites); const sb = sitesLimiteNorm(n.sites);
    if (sb) { const ids = sa ? sa.ids.filter((id) => sb.ids.includes(id)) : sb.ids; const ailleurs = (sa && sa.ailleurs === 'masque') || sb.ailleurs === 'masque' ? 'masque' : 'lecture';
      if (!sa || ids.length < sa.ids.length || ailleurs !== sa.ailleurs) { note('sites'); x.sites = ids.length === sb.ids.length && ailleurs === sb.ailleurs ? clone(n.sites) : { ...clone(n.sites), ids: ids.length ? ids : ['-'], ailleurs }; quoi.push('sites permis réduits'); } }
    // autre profil : pris s'il ne donne rien de plus, sinon plafond (les deux profils à la fois) jusqu'à l'accord d'un administrateur
    if (n.profilId !== u.profilId) {
      const p = o.profil(u.profilId); const q = o.recu(n.profilId); const actuel = u.profilPlafond ? profilDe(o.dbL, u) : p;
      if (p && q) { const pertes = accesPertes(actuel, q); if (pertes.length) { o.besoin(n.profilId); note('profilId'); note('profilPlafond'); if (!accesPertes(q, actuel).length) { x.profilId = n.profilId; delete x.profilPlafond; } else x.profilPlafond = n.profilId; quoi.push(`autre profil : « ${profilNomAffiche(q)} »`, ...pertes.slice(0, 8)); } }
    }
  }
  return Object.keys(avant).length ? { u: x, quoi, avant } : null;
}
// auteur d'un retrait connu ici comme administrateur (ou créé par un administrateur connu ici, d'après le journal)
function accesAuteurSur(L, nd, audit, uid, prof) {
  if (!uid) return false; if (estAdmin(L, uid)) return true; if ((prof || 0) > 3 || !estAdmin(nd, uid)) return false;
  return audit.some((a) => a && a.type === 'utilisateur' && a.cibleId === uid && a.uid !== uid && accesAuteurSur(L, nd, audit, a.uid, (prof || 0) + 1));
}
/**
 * L : base de l'appareil · nd : base reçue et réunie · o : { le, audit (journal réuni) }
 * → { utilisateurs, profils, retraits [{ cle, cibleId, nom, quoi, avant }] } ; retraits vide : rien à appliquer
 */
function accesRetraits(L, nd, o) {
  const rien = { utilisateurs: L.utilisateurs, profils: L.profils, retraits: [] }; if (!securiteActive(L) || !Array.isArray(nd && nd.utilisateurs) || !Array.isArray(nd && nd.profils)) return rien;
  const le = (o && o.le) || new Date().toISOString(); const audit = (o && o.audit) || (Array.isArray(L.audit) ? L.audit : []); const horsU = new Set(); const horsP = new Set();
  const recuP = (id) => nd.profils.find((p) => p && p.id === id) || null; const adminsL = adminsActifs(L).map((u) => u.id);
  const calculer = () => {
    const retraits = []; const profils = (L.profils || []).map((p) => { const q = p && !p.fixe && !horsP.has(p.id) ? recuP(p.id) : null; const quoi = q ? accesPertes(p, q) : []; if (!quoi.length) return p; retraits.push({ cle: 'profils', cibleId: p.id, nom: profilNomAffiche(p), quoi, avant: { modules: clone(p.modules || {}), speciaux: clone(p.speciaux || {}), degustation: p.degustation ? clone(p.degustation) : null } }); return accesPertes(q, p).length ? accesProfilMin(p, q) : { ...clone(q), ...(p.fixe ? { fixe: true } : {}) }; });
    const ajout = new Set(); const dbL = { ...L, profils }; const ctx = { le, dbL, profil: (id) => profils.find((p) => p && p.id === id) || null, recu: (id) => { const r = recuP(id); const l = profils.find((p) => p && p.id === id); return l && r ? accesProfilMin(l, r) : l || r; }, besoin: (id) => { if (!profils.some((p) => p && p.id === id)) ajout.add(id); } };
    const utilisateurs = (L.utilisateurs || []).map((u) => { if (!u || !u.id || horsU.has(u.id)) return u; const r = accesCompteReduit(u, nd.utilisateurs.find((x) => x && x.id === u.id), ctx); if (!r) return u; retraits.push({ cle: 'utilisateurs', cibleId: u.id, nom: u.nom || u.identifiant || '?', quoi: r.quoi, avant: r.avant }); return r.u; });
    ajout.forEach((id) => { const q = recuP(id); if (q) profils.push(clone(q)); });
    return { utilisateurs, profils, retraits };
  };
  const trace = (u) => audit.some((a) => a && ((a.type === 'utilisateur' && a.cibleId === u.id && (a.action === 'suppression' || (a.action === 'modification' && /— (désactivé|profil «)/.test(a.resume || '')))) || (a.type === 'profil' && a.cibleId === u.profilId && a.action !== 'creation')) && accesAuteurSur(L, nd, audit, a.uid));
  const sansRien = (d, id) => { const u = utilisateurDe(d, id); return !accesActif(u) || MODULES_DEFAUT.every((m) => niveauModule(d, id, m) === 'aucun'); };
  const saisit = (d, id) => { const u = utilisateurDe(d, id); return accesActif(u) && MODULES_DEFAUT.some((m) => niveauModule(d, id, m) === 'ecriture'); };
  const dejaFermes = () => new Set(syncRetraitsDe(L).filter((r) => r.cle === 'utilisateurs' && 'actif' in r.avant && Math.abs(Date.parse(le) - Date.parse(r.le)) < 86400000 && !accesActif(utilisateurDe(L, r.cibleId))).map((r) => r.cibleId)).size;
  const servi = (id) => (L.audit || []).some((a) => a && a.uid === id && a.action !== 'echec'); const exigerServi = adminsL.some(servi);
  let res = calculer();
  for (let tour = 0; tour < 8 && res.retraits.length; tour += 1) {
    const d = { ...L, utilisateurs: res.utilisateurs, profils: res.profils }; const ecarter = (u) => { horsU.add(u.id); if (u.profilId) horsP.add(u.profilId); };
    const adm = adminsActifs(d).map((u) => u.id); const perdus = adminsL.filter((id) => !adm.includes(id)); const reste = adminsL.filter((id) => adm.includes(id) && (!exigerServi || servi(id)));
    let refus = perdus.filter((id) => ACCES_ADMIN_ATTEND || !trace(utilisateurDe(L, id))); if (!refus.length && perdus.length && !reste.length) refus = perdus;
    if (!refus.length) { const actifs = (L.utilisateurs || []).filter((u) => u && !sansRien(L, u.id)); const fermes = actifs.filter((u) => sansRien(d, u.id)); if (fermes.length >= ACCES_MASSE && fermes.length * 2 > actifs.length) refus = fermes.filter((u) => !trace(u)).map((u) => u.id); }
    // comptes fermés, ou qui ne pourraient plus rien saisir
    if (!refus.length) { const fermes = (L.utilisateurs || []).filter((u) => u && !horsU.has(u.id) && ((!sansRien(L, u.id) && sansRien(d, u.id)) || (saisit(L, u.id) && !saisit(d, u.id)))); if (fermes.length && fermes.length + dejaFermes() > ACCES_TOUT_DE_SUITE) refus = fermes.map((u) => u.id); }
    if (!refus.length) return res; refus.forEach((id) => ecarter(utilisateurDe(L, id))); res = calculer();
  }
  return res.retraits.length ? rien : res;
}
// journal des accès : phrases séparées par AUDIT_SEP (34g), chacune traduite à part
const accesRetraitJournal = (titre, r) => [`${titre} : ${r.cle === 'profils' ? `profil « ${r.nom} »` : r.nom}`, ...(r.quoi || [])].join(AUDIT_SEP).slice(0, 300);
const accesRetraitTexte = (r) => `${r.cle === 'profils' ? `profil « ${r.nom} »` : r.nom} : ${(r.quoi || []).join(', ')}`;
/** Applique à nd (base réunie, en attente déjà remise à la version de l'appareil) les retraits calculés ; les note et les écrit au journal. */
function accesRetraitsPoser(nd, res, o) {
  if (!res || !res.retraits.length) return 0; const le = (o && o.le) || new Date().toISOString(); const source = String((o && o.source) || '').slice(0, 120);
  nd.utilisateurs = clone(res.utilisateurs); nd.profils = clone(res.profils); if (!Array.isArray(nd.audit)) nd.audit = [];
  const vus = syncRetraitsDe(nd); const N = res.retraits.map((r) => ({ id: `sr${hash36(`${r.cle}|${r.cibleId}|${canon(r.avant)}|${r.quoi.join('|')}|${le}`)}`, le, source, ...clone(r) })).filter((r) => !vus.some((x) => x.id === r.id));
  N.forEach((r) => { const id = `aur${hash36(`${r.id}|${source}`)}`; if (!nd.audit.some((a) => a && a.id === id)) nd.audit.push({ id, date: le, uid: '', action: 'securite', type: r.cle === 'profils' ? 'profil' : 'utilisateur', cibleId: r.cibleId, resume: accesRetraitJournal('Accès retiré à la synchronisation', r), ...(o && o.appareil ? { appareil: o.appareil } : {}) }); });
  nd.meta = { ...(nd.meta || {}), syncRetraits: [...vus, ...N].slice(-ACCES_RETRAITS_MAX) }; return N.length;
}
const syncRetraitsDe = (db) => (db && db.meta && Array.isArray(db.meta.syncRetraits) ? db.meta.syncRetraits.filter((r) => r && typeof r === 'object' && r.id && r.cibleId && r.avant) : []);
// attente d'avant la 0.205 (ou d'une version antérieure sur cet appareil) : les retraits qu'elle contient s'appliquent à l'ouverture
function accesAttenteAppliquer(db) {
  const Q = db && db.meta && Array.isArray(db.meta.syncQuarantaine) ? syncQuarantaineDe(db) : []; const qu = Q.find((q) => q.cle === 'utilisateurs'); const qp = Q.find((q) => q.cle === 'profils'); if ((!qu && !qp) || !securiteActive(db)) return db;
  const q0 = qu || qp; const le = q0.le || (db.meta && db.meta.modifLe) || '2026-12-26T00:00:00.000Z'; const nd = { utilisateurs: qu && Array.isArray(qu.recu) ? qu.recu : db.utilisateurs, profils: qp && Array.isArray(qp.recu) ? qp.recu : db.profils };
  const res = accesRetraits(db, nd, { le, audit: db.audit }); if (!res.retraits.length) return db;
  accesRetraitsPoser(db, res, { le, source: q0.source || '' });
  db.meta.syncQuarantaine = Q.map((q) => (q.cle === 'utilisateurs' ? { ...q, avant: clone(db.utilisateurs) } : q.cle === 'profils' ? { ...q, avant: clone(db.profils) } : q)); return db;
}
// décision d'un administrateur sur un retrait déjà appliqué : « C'est voulu » (la ligne disparaît) ou « Rétablir » (accès rendu, puis transmis)
function syncRetraitDecider(db, id, uid, retablir) {
  if (securiteActive(db) && !estAdmin(db, uid)) return fail('Seul un administrateur connecté peut rétablir un accès retiré par la synchronisation.');
  const R = syncRetraitsDe(db); const r = R.find((x) => x.id === id); if (!r) return fail('Accès retiré introuvable (déjà traité sur cet appareil ?).');
  if (retablir) {
    const x = (db[r.cle] || []).find((y) => y && y.id === r.cibleId); if (!x) return fail(r.cle === 'profils' ? 'Profil introuvable.' : 'Utilisateur introuvable.');
    Object.keys(r.avant).forEach((k) => { const v = r.avant[k]; if (v === null || v === undefined) delete x[k]; else x[k] = clone(v); });
    // changement encore en attente pour la même donnée : la version reçue rend aussi cet accès (sinon il serait retiré de nouveau)
    const q = db.meta.syncQuarantaine && db.meta.syncQuarantaine.find((y) => y && y.cle === r.cle);
    if (q && Array.isArray(q.recu)) {
      const z = q.recu.find((y) => y && y.id === r.cibleId); if (z) Object.keys(r.avant).forEach((k) => { const v = r.avant[k]; if (v === null || v === undefined) delete z[k]; else z[k] = clone(v); }); else q.recu.push(clone(x));
      q.avant = clone(db[r.cle]); if (canon(q.recu) === canon(q.avant)) { db.meta.syncQuarantaine = db.meta.syncQuarantaine.filter((y) => y !== q); if (!db.meta.syncQuarantaine.length) delete db.meta.syncQuarantaine; }
    }
    auditAjouter(db, { uid: uid || '', action: 'securite', type: r.cle === 'profils' ? 'profil' : 'utilisateur', cibleId: r.cibleId, resume: accesRetraitJournal('Accès rétabli ici', r) });
  }
  const reste = R.filter((x) => x.id !== id); if (reste.length) db.meta.syncRetraits = reste; else delete db.meta.syncRetraits; return okr({ cle: r.cle });
}
const syncRetraitVu = (db, id, uid) => syncRetraitDecider(db, id, uid, false);
const syncRetraitRetablir = (db, id, uid) => syncRetraitDecider(db, id, uid, true);

/* ---------- saisies d'un compte retiré, faites après son retrait ---------- */
// date du retrait d'un compte : celle de la désactivation, sinon la dernière désactivation écrite au journal (version antérieure)
function accesRetireLe(db, u) {
  if (!u || u.actif !== false) return ''; if (typeof u.retireLe === 'string' && Date.parse(u.retireLe)) return u.retireLe;
  let d = ''; (db.audit || []).forEach((a) => { if (a && a.cibleId === u.id && a.type === 'utilisateur' && /— désactivé/.test(a.resume || '') && String(a.date) > d) d = String(a.date); }); return d;
}
function saisiesComptesRetires(db) {
  if (!db || !securiteActive(db)) return []; const vues = (db.meta && db.meta.saisiesRetireesVues) || {}; const out = [];
  (db.utilisateurs || []).forEach((u) => {
    const le = accesRetireLe(db, u); if (!le) return; const lim = vues[u.id] && vues[u.id] > le ? vues[u.id] : le; const L = []; const ops = new Set();
    (db.audit || []).forEach((a) => { if (a && a.uid === u.id && ['creation', 'modification', 'suppression'].includes(a.action) && String(a.date) > lim) { L.push({ le: a.date, action: a.action, texte: a.resume || '', ...(a.type === 'op' ? { opId: a.cibleId } : {}) }); if (a.type === 'op') ops.add(`${a.action}|${a.cibleId}`); } });
    (db.ops || []).forEach((x) => { if (!x) return; if (x.saisiPar === u.id && String(x.saisiLe || '') > lim && !ops.has(`creation|${x.id}`)) L.push({ le: x.saisiLe, action: 'creation', texte: `${opNom(x)} du ${fmtDate(x.date)}`, opId: x.id }); if (x.modifiePar === u.id && String(x.modifieLe || '') > lim && !ops.has(`modification|${x.id}`)) L.push({ le: x.modifieLe, action: 'modification', texte: `${opNom(x)} du ${fmtDate(x.date)}`, opId: x.id }); });
    if (L.length) out.push({ uid: u.id, nom: u.nom || u.identifiant, retireLe: le, n: L.length, lignes: L.sort((a, b) => (String(a.le) < String(b.le) ? 1 : -1)) });
  });
  return out;
}
function saisiesRetireesVoir(db, cible, uid, maintenant) {
  if (securiteActive(db) && !estAdmin(db, uid)) return fail('Réservé à un administrateur connecté.'); const x = saisiesComptesRetires(db).find((y) => y.uid === cible); if (!x) return fail('Plus rien à signaler pour ce compte.');
  const der = x.lignes[0].le; db.meta = { ...(db.meta || {}), saisiesRetireesVues: { ...((db.meta || {}).saisiesRetireesVues || {}), [cible]: String(der) } }; return okr({ n: x.n });
}
const accesRetiresNb = (db, uid, secu) => (!secu || !estAdmin(db, uid) ? 0 : syncRetraitsDe(db).length + saisiesComptesRetires(db).length);
