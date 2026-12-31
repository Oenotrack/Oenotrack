/* ============ NUISIBLES, EAU ET FORMATION DU PERSONNEL (0.220.0-alpha.1, constat L5-33) ============
   Choix validé (31/12/2026) : « Dans Œnotrack » — passages de l'entreprise de dératisation, analyses d'eau, formations avec leurs
   attestations, et leurs rappels ; ils entrent dans le dossier de contrôle. Rien d'obligatoire : sans saisie, ni rappel ni alerte.
   - settings.hygieneSuivis = { mode: '' | contrat | interne, entreprise, contrat (n°), fin, prochaine (première visite), mois (un passage
     tous les n mois), notes, par, le } ; contrat joint = document de cible { type: 'nuisibles', id: 'contrat' }.
   - nuisiblesPostes [{ id, numero, type (HSV_POSTES), lieu (clé de elemLieu), lieuNom, siteId, poseLe, retireLe, notes }]
   - nuisiblesPassages [{ id, date, siteId ('' = tous), entreprise, intervenant, constats [{ posteId, etat (HSV_ETATS), notes }], produit,
     numLot, action, actionLe, prochaine, notes }] ; bon d'intervention = document { type: 'nuisiblePassage' }
   - eauPoints [{ id, nom, origine (HSV_ORIGINES), lieu, lieuNom, siteId, usage, mois, retireLe, notes }]
   - eauAnalyses [{ id, date, pointId, laboratoire, reference, conforme: oui | non | '', parametres [{ nom, valeur }], action, actionLe,
     prochaine, notes }] ; bulletin = document { type: 'eauAnalyse' }. Aucune limite réglementaire : le résultat est celui du bulletin.
   - formations [{ id, operateurId, type (liste hygFormations), date, organisme, fin, notes }] ; attestation = document { type: 'formation' }
   Formations = données personnelles : droit à part « formations » (niveauModule : qui écrit dans l'Hygiène ou gère les comptes) ; jamais
   dans la recherche de documents des autres, ni proposées à un auditeur ; dossier de contrôle sans les noms, sauf case cochée.
   Tous les rappels sont recalculés, rien n'est gardé. Ce fichier déclare aussi ses collections dans les tables communes (30, 30b, 32, 32e,
   34, 27c, 16jj, 16oq…) : tout est en fin de fichier. Une version antérieure garde les collections et le réglage sans s'en servir. */
const HSV_COLLS = ['nuisiblesPostes', 'nuisiblesPassages', 'eauPoints', 'eauAnalyses', 'formations'];
const HSV_BIENTOT_JOURS = 30; const HSV_VISITE_JOURS = 7; const HSV_MAX = 5000;
const HSV_SUJETS = [['nuisibles', 'Nuisibles'], ['eau', 'Eau'], ['formation', 'Formation du personnel']];
const HSV_MODES = [['', 'Pas encore réglé'], ['contrat', 'Contrat avec une entreprise'], ['interne', 'Suivi par nous-mêmes']];
const HSV_POSTES = [['appat', 'Appât'], ['piege', 'Piège'], ['lampe', 'Lampe à insectes'], ['autre', 'Autre poste']];
const HSV_ETATS = [['rien', 'Rien à signaler'], ['consomme', 'Appât consommé'], ['capture', 'Capture ou traces'], ['abime', 'Abîmé ou manquant'], ['nonvu', 'Non vérifié']];
const HSV_ORIGINES = [['reseau', 'Réseau public'], ['forage', 'Forage ou puits'], ['pluie', 'Eau de pluie'], ['autre', 'Autre origine']];
const HSV_CONFORMES = [['', 'Résultat attendu'], ['oui', 'Conforme'], ['non', 'Non conforme']];
const HSV_FORMATIONS = [['hygiene', 'Hygiène des aliments'], ['espaces', 'Espaces confinés et CO₂'], ['certiphyto', 'Certiphyto'], ['engins', 'Conduite d’engins'], ['secours', 'Premiers secours'], ['electrique', 'Habilitation électrique'], ['incendie', 'Incendie et évacuation'], ['autre', 'Autre formation']];
hygListeDeclarer({ key: 'hygFormations', titre: 'Formations du personnel', aide: 'Intitulés proposés dans Hygiène › Nuisibles, eau, formation.', groupe: 'hygiene', L: HSV_FORMATIONS });
const HSV_DOCS = { nuisiblesPassages: 'nuisiblePassage', eauAnalyses: 'eauAnalyse', formations: 'formation' };

/* ---------- lecture ---------- */
const hsvTous = (db, coll) => (Array.isArray(db && db[coll]) ? db[coll] : []).filter((x) => x && x.id);
const hsvDe = (db, coll, id) => hsvTous(db, coll).find((x) => x.id === id) || null;
const hsvReglage = (db) => { const r = (((db && db.settings) || {}).hygieneSuivis) || {}; return { mode: HSV_MODES.some((x) => x[0] === r.mode) ? r.mode : '', entreprise: r.entreprise || '', contrat: r.contrat || '', fin: r.fin || '', prochaine: r.prochaine || '', mois: r.mois || '', notes: r.notes || '' }; };
const hsvLieuNom = (db, x) => { const l = x && x.lieu ? elemLieu(db, x.lieu) : null; return l ? elemLieuNom(db, l) : (x && x.lieuNom) || ''; };
const hsvEnPlace = (db, coll, jour) => hsvTous(db, coll).filter((x) => !x.retireLe || x.retireLe > (jour || todayISO()));
const hsvPostes = (db, tous) => (tous ? hsvTous(db, 'nuisiblesPostes') : hsvEnPlace(db, 'nuisiblesPostes')).slice().sort((a, b) => frCompareNum(String(a.numero), String(b.numero)));
const hsvPosteNumero = (db) => String(Math.max(0, ...hsvTous(db, 'nuisiblesPostes').map((x) => (/^\d{1,6}$/.test(String(x.numero)) ? Number(x.numero) : 0))) + 1);
const hsvPosteNom = (db, x) => (x ? [`n° ${x.numero}`, hygLib(HSV_POSTES, x.type), hsvLieuNom(db, x)].filter(Boolean).join(' · ') : 'poste retiré');
const hsvParDate = (L) => L.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.le || '').localeCompare(String(a.le || '')));
const hsvFormationNom = (type) => hygLib(HSV_FORMATIONS, type);
const hsvDocs = (db, coll, id) => docsOf(db, HSV_DOCS[coll], id).filter((d) => !d.archive);
// plans des lieux où le lieu d'un poste ou d'un point d'eau est dessiné
const hsvPlans = (db, x) => (x && x.lieu ? (db.plansLieux || []).filter((p) => p && (p.formes || []).some((f) => f && f.cle === x.lieu)) : []);
// un sujet n'a rien du tout : ni ligne, ni réglage
const hsvRien = (db, sujet) => (sujet === 'nuisibles' ? !hsvTous(db, 'nuisiblesPostes').length && !hsvTous(db, 'nuisiblesPassages').length && !hsvReglage(db).mode : sujet === 'eau' ? !hsvTous(db, 'eauPoints').length && !hsvTous(db, 'eauAnalyses').length : !hsvTous(db, 'formations').length);
const hsvVide = (db) => HSV_SUJETS.every(([k]) => hsvRien(db, k));
// sites d'une ligne (droits limités à un site) : le sien, sinon celui de son point d'eau ; '' = tous
const hsvSites = (db, x) => { if (!x) return []; if (x.siteId) return [x.siteId]; const p = x.pointId ? hsvDe(db, 'eauPoints', x.pointId) : null; return p && p.siteId ? [p.siteId] : []; };
// prochaine date proposée : n mois après
const hsvProchaine = (date, mois) => { const n = num(mois); return isoOK(date) && n >= 1 ? ajouterMois(date, n) : ''; };

/* ---------- saisie ---------- */
const hsvT = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
const hsvJour = (maintenant) => (maintenant ? String(maintenant).slice(0, 10) : todayISO());
function hsvMois(v) { if (v === '' || v == null) return { ok: true, v: '' }; const n = num(v); return Number.isInteger(n) && n >= 1 && n <= 60 ? { ok: true, v: n } : fail('Un nombre de mois entier, de 1 à 60.', { champ: 'mois' }); }
// date facultative, jamais avant une autre
function hsvDate(v, champ, apres, msg) { const d = hsvT(v, 10); if (!d) return { ok: true, v: '' }; if (!isoValide(d)) return fail('Date invalide.', { champ }); if (apres && d < apres) return fail(msg, { champ }); return { ok: true, v: d }; }
function hsvDateFaite(v, jour, msg) { if (!isoValide(hsvT(v, 10))) return fail('Date invalide.', { champ: 'date' }); return v > jour ? fail(msg, { champ: 'date' }) : { ok: true, v }; }
// lieu et site : le site du lieu l'emporte
function hsvLieu(db, s, old) {
  const cle = s.lieu || ''; const l = cle ? elemLieu(db, cle) : null; if (cle && !l && !(old && old.lieu === cle)) return fail('Lieu introuvable.', { champ: 'lieu' });
  const siteId = (l && l.siteId) || s.siteId || ''; if (siteId && !(db.sites || []).some((x) => x && x.id === siteId) && !(old && old.siteId === siteId)) return fail('Site introuvable.', { champ: 'siteId' });
  return { ok: true, v: { lieu: cle, lieuNom: l ? elemLieuNom(db, l) : (old && old.lieuNom) || '', siteId } };
}
function hsvRanger(db, coll, champs, id, uid, maintenant, prefixe) {
  const le = maintenant || new Date().toISOString(); const old = id ? hsvDe(db, coll, id) : null;
  if (old) { Object.assign(old, champs, { maj: le }, uid ? { majPar: uid } : {}); return okr({ id }); }
  if (!Array.isArray(db[coll])) db[coll] = []; if (db[coll].length >= HSV_MAX) return fail(`Au plus ${HSV_MAX} lignes.`);
  const x = { id: nid(db, prefixe), ...champs, par: uid || '', le }; db[coll].push(x); return okr({ id: x.id });
}
function hsvReglageSet(db, s, uid, maintenant) {
  s = s || {}; const mode = HSV_MODES.some((x) => x[0] === s.mode) ? s.mode : ''; const entreprise = mode === 'interne' ? '' : hsvT(s.entreprise, 120);
  if (mode === 'contrat' && !entreprise) return fail('Indiquez l’entreprise.', { champ: 'entreprise' });
  const m = hsvMois(s.mois); if (!m.ok) return m; const f = hsvDate(mode === 'contrat' ? s.fin : '', 'fin'); if (!f.ok) return f; const p = hsvDate(mode ? s.prochaine : '', 'prochaine'); if (!p.ok) return p;
  const av = (db.settings || {}).hygieneSuivis || {};
  db.settings = { ...(db.settings || {}), hygieneSuivis: { ...av, mode, entreprise, contrat: mode === 'contrat' ? hsvT(s.contrat, 60) : '', fin: f.v, prochaine: p.v, mois: m.v, notes: hsvT(s.notes, 1000), par: uid || '', le: maintenant || new Date().toISOString() } }; return okr();
}
function hsvPosteSave(db, s, id, uid, maintenant) {
  s = s || {}; const old = id ? hsvDe(db, 'nuisiblesPostes', id) : null; if (id && !old) return fail('Poste introuvable.');
  const numero = hsvT(s.numero, 20); if (!numero) return fail('Donnez un numéro au poste.', { champ: 'numero' }); if (!HSV_POSTES.some((x) => x[0] === s.type)) return fail('Choisissez le type de poste.', { champ: 'type' });
  const l = hsvLieu(db, s, old); if (!l.ok) return l; const pose = hsvDate(s.poseLe, 'poseLe'); if (!pose.ok) return pose; const ret = hsvDate(s.retireLe, 'retireLe', pose.v, 'Le retrait est avant la pose.'); if (!ret.ok) return ret;
  if (!ret.v && hsvEnPlace(db, 'nuisiblesPostes').some((x) => x.id !== id && plier(String(x.numero)) === plier(numero) && (x.siteId || '') === l.v.siteId)) return fail(`Le poste n° ${numero} existe déjà.`, { champ: 'numero' });
  if (old && l.v.siteId && l.v.siteId !== old.siteId) hspOter(db, id, l.v.siteId, uid, maintenant); // 0.222.0 : poste passé sur un autre site, son dessin quitte l'ancien plan
  return hsvRanger(db, 'nuisiblesPostes', { numero, type: s.type, ...l.v, poseLe: pose.v, retireLe: ret.v, notes: hsvT(s.notes, 500) }, id, uid, maintenant, 'npo');
}
function hsvPassageSave(db, s, id, uid, maintenant) {
  s = s || {}; const old = id ? hsvDe(db, 'nuisiblesPassages', id) : null; if (id && !old) return fail('Passage introuvable.');
  const d = hsvDateFaite(s.date, hsvJour(maintenant), 'Un passage se note une fois fait. Pour une visite à venir, utilisez « Prochaine visite ».'); if (!d.ok) return d;
  const siteId = s.siteId || ''; if (siteId && !(db.sites || []).some((x) => x && x.id === siteId) && !(old && old.siteId === siteId)) return fail('Site introuvable.', { champ: 'siteId' });
  const constats = []; for (const c of Array.isArray(s.constats) ? s.constats : []) { if (!c || !c.posteId || (!c.etat && !hsvT(c.notes, 200))) continue; if (!hsvDe(db, 'nuisiblesPostes', c.posteId)) continue; if (c.etat && !HSV_ETATS.some((x) => x[0] === c.etat)) return fail('Constat inconnu.', { champ: 'constats' }); if (!constats.some((x) => x.posteId === c.posteId)) constats.push({ posteId: c.posteId, etat: c.etat || 'nonvu', ...(hsvT(c.notes, 200) ? { notes: hsvT(c.notes, 200) } : {}) }); }
  const action = hsvT(s.action, 500); const al = hsvDate(action ? s.actionLe : '', 'actionLe', d.v, 'L’action est avant le passage.'); if (!al.ok) return al;
  const p = hsvDate(s.prochaine, 'prochaine', addDays(d.v, 1), 'La prochaine visite est après ce passage.'); if (!p.ok) return p;
  return hsvRanger(db, 'nuisiblesPassages', { date: d.v, siteId, entreprise: hsvT(s.entreprise, 120), intervenant: hsvT(s.intervenant, 120), constats, produit: hsvT(s.produit, 120), numLot: hsvT(s.numLot, 40), action, actionLe: al.v, prochaine: p.v, notes: hsvT(s.notes, 1000) }, id, uid, maintenant, 'npa');
}
function hsvPointSave(db, s, id, uid, maintenant) {
  s = s || {}; const old = id ? hsvDe(db, 'eauPoints', id) : null; if (id && !old) return fail('Point d’eau introuvable.');
  const nom = hsvT(s.nom, 80); if (!nom) return fail('Donnez un nom au point d’eau.', { champ: 'nom' }); if (!HSV_ORIGINES.some((x) => x[0] === s.origine)) return fail('Choisissez l’origine de l’eau.', { champ: 'origine' });
  const l = hsvLieu(db, s, old); if (!l.ok) return l; const m = hsvMois(s.mois); if (!m.ok) return m; const ret = hsvDate(s.retireLe, 'retireLe'); if (!ret.ok) return ret;
  if (!ret.v && hsvEnPlace(db, 'eauPoints').some((x) => x.id !== id && plier(x.nom) === plier(nom) && (x.siteId || '') === l.v.siteId)) return fail(`« ${nom} » existe déjà.`, { champ: 'nom' });
  return hsvRanger(db, 'eauPoints', { nom, origine: s.origine, ...l.v, usage: hsvT(s.usage, 120), mois: m.v, retireLe: ret.v, notes: hsvT(s.notes, 500) }, id, uid, maintenant, 'eap');
}
function hsvAnalyseSave(db, s, id, uid, maintenant) {
  s = s || {}; const old = id ? hsvDe(db, 'eauAnalyses', id) : null; if (id && !old) return fail('Analyse introuvable.');
  if (!hsvDe(db, 'eauPoints', s.pointId)) return fail('Choisissez le point d’eau.', { champ: 'pointId' });
  const d = hsvDateFaite(s.date, hsvJour(maintenant), 'Une analyse se note une fois l’eau prélevée. Pour une analyse à venir, utilisez « Prochaine analyse ».'); if (!d.ok) return d;
  const conforme = HSV_CONFORMES.some((x) => x[0] === s.conforme) ? s.conforme : '';
  const parametres = []; const P = Array.isArray(s.parametres) ? s.parametres : []; for (let i = 0; i < P.length; i += 1) { const nom = hsvT((P[i] || {}).nom, 60); const valeur = hsvT((P[i] || {}).valeur, 40); if (!nom && !valeur) continue; if (!nom) return fail('Indiquez ce qui a été mesuré.', { champ: `parametres.${i}` }); parametres.push({ nom, valeur }); }
  if (parametres.length > 30) return fail('Au plus 30 mesures : joignez le bulletin.', { champ: 'parametres' });
  const action = conforme === 'non' ? hsvT(s.action, 500) : ''; const al = hsvDate(action ? s.actionLe : '', 'actionLe', d.v, 'L’action est avant l’analyse.'); if (!al.ok) return al;
  const p = hsvDate(s.prochaine, 'prochaine', addDays(d.v, 1), 'La prochaine analyse est après celle-ci.'); if (!p.ok) return p;
  return hsvRanger(db, 'eauAnalyses', { date: d.v, pointId: s.pointId, laboratoire: hsvT(s.laboratoire, 120), reference: hsvT(s.reference, 60), conforme, parametres, action, actionLe: al.v, prochaine: p.v, notes: hsvT(s.notes, 1000), ...hslTrace(s) }, id, uid, maintenant, 'eaa');
}
// une formation suivie par une ou plusieurs personnes : une ligne par personne (nouvelle), une seule en correction
function hsvFormationSave(db, s, id, uid, maintenant) {
  s = s || {}; const old = id ? hsvDe(db, 'formations', id) : null; if (id && !old) return fail('Formation introuvable.');
  const L = uniq((Array.isArray(s.operateurs) ? s.operateurs : [s.operateurId]).filter(Boolean)); if (!L.length) return fail('Choisissez la personne.', { champ: 'operateurs' }); if (id && L.length > 1) return fail('Une seule personne par ligne.', { champ: 'operateurs' });
  if (L.some((x) => !operateurDe(db, x) && !(old && old.operateurId === x))) return fail('Personne introuvable.', { champ: 'operateurs' });
  if (!hygListeItems(db, 'hygFormations').some((x) => x.id === s.type) && !(old && old.type === s.type)) return fail('Choisissez la formation.', { champ: 'type' });
  const d = hsvDateFaite(s.date, hsvJour(maintenant), 'Une formation se note une fois suivie.'); if (!d.ok) return d; const f = hsvDate(s.fin, 'fin', d.v, 'La fin de validité est avant la formation.'); if (!f.ok) return f;
  const champs = { type: s.type, date: d.v, organisme: hsvT(s.organisme, 120), fin: f.v, notes: hsvT(s.notes, 500), ...hslTrace(s) }; const ids = [];
  for (const o of L) { const r = hsvRanger(db, 'formations', { operateurId: o, ...champs }, id, uid, maintenant, 'for'); if (!r.ok) return r; ids.push(r.id); }
  return okr({ id: ids[0], ids });
}
// suppression : un poste ou un point d'eau cité garde son histoire → le retirer à une date
function hsvDelete(db, coll, id) {
  if (!HSV_COLLS.includes(coll) || !hsvDe(db, coll, id)) return fail('Ligne introuvable.');
  if (coll === 'nuisiblesPostes' && hsvTous(db, 'nuisiblesPassages').some((x) => (x.constats || []).some((c) => c && c.posteId === id))) return fail('Ce poste figure dans des passages : notez plutôt sa date de retrait.');
  if (coll === 'eauPoints' && hsvTous(db, 'eauAnalyses').some((x) => x.pointId === id)) return fail('Ce point d’eau a des analyses : notez plutôt sa date de fin d’usage.');
  if (coll === 'nuisiblesPostes') hspOter(db, id); // 0.222.0 : son dessin aussi
  db[coll] = db[coll].filter((x) => !x || x.id !== id); const type = HSV_DOCS[coll]; if (type) db.docs = (db.docs || []).filter((d) => !(d && d.cible && d.cible.type === type && d.cible.id === id)); return okr();
}
// action corrective ou reprise faite (date) ; sans date : de nouveau à faire
function hsvActionFaite(db, coll, id, date, uid, maintenant) {
  const x = ['nuisiblesPassages', 'eauAnalyses'].includes(coll) ? hsvDe(db, coll, id) : null; if (!x) return fail('Ligne introuvable.'); if (!x.action) return fail('Notez d’abord l’action.', { champ: 'action' });
  const d = hsvDate(date, 'actionLe', x.date, 'L’action est avant le constat.'); if (!d.ok) return d; x.actionLe = d.v; x.maj = maintenant || new Date().toISOString(); if (uid) x.majPar = uid; return okr({ id });
}

/* ---------- état et rappels (recalculés) ---------- */
const hsvEtatFin = (fin, jour, avant) => (!isoOK(fin) ? 'sansDate' : fin < jour ? 'retard' : fin <= addDays(jour, avant) ? 'bientot' : 'ok');
// dernier passage par site : { siteId ('' = tous) : passage } ; un passage de tous les sites plus récent remplace ceux d'un site
function hsvDerniersPassages(db) {
  const M = {}; hsvParDate(hsvTous(db, 'nuisiblesPassages')).forEach((x) => { const k = x.siteId || ''; if (!M[k]) M[k] = x; });
  if (M['']) Object.keys(M).forEach((k) => { if (k && M[k].date <= M[''].date) delete M[k]; }); return M;
}
const hsvDerniereAnalyse = (db, pointId) => hsvParDate(hsvTous(db, 'eauAnalyses').filter((x) => x.pointId === pointId))[0] || null;
// dernière formation de chaque personne et de chaque intitulé
function hsvFormationsActuelles(db) {
  const M = new Map(); hsvParDate(hsvTous(db, 'formations')).forEach((x) => { const o = operateurDe(db, x.operateurId); if (!o || o.actif === false) return; const k = `${x.operateurId}|${x.type}`; if (!M.has(k)) M.set(k, x); }); return [...M.values()];
}
// → [{ cle, sorte: 'suivi', suivi: visite | contrat | action | analyse | nonconforme | formation, sujet, id, siteId, etat, date, tone, tri }]
function hsvEcheances(db, jour) {
  const j = jour || todayISO(); const out = []; const R = hsvReglage(db);
  const add = (suivi, sujet, ref, x) => out.push({ cle: `sv:${suivi}:${ref}`, sorte: 'suivi', suivi, sujet, tone: x.etat === 'nonconforme' ? 'bad' : x.etat === 'bientot' ? 'info' : 'warn', tri: x.date || '', ...x });
  const D = hsvDerniersPassages(db); const du = (e) => e === 'retard' || e === 'bientot';
  Object.keys(D).forEach((k) => { const e = hsvEtatFin(D[k].prochaine, j, HSV_VISITE_JOURS); if (du(e)) add('visite', 'nuisibles', k || 'tous', { id: D[k].id, siteId: k, etat: e, date: D[k].prochaine }); });
  if (R.mode && !Object.keys(D).length) { const e = hsvEtatFin(R.prochaine, j, HSV_VISITE_JOURS); if (du(e)) add('visite', 'nuisibles', 'tous', { id: '', siteId: '', etat: e, date: R.prochaine }); }
  if (R.mode === 'contrat') { const e = hsvEtatFin(R.fin, j, HSV_BIENTOT_JOURS); if (du(e)) add('contrat', 'nuisibles', 'contrat', { id: '', siteId: '', etat: e, date: R.fin }); }
  hsvTous(db, 'nuisiblesPassages').filter((x) => x.action && !x.actionLe).forEach((x) => add('action', 'nuisibles', x.id, { id: x.id, siteId: x.siteId || '', etat: 'afaire', date: x.date }));
  hsvEnPlace(db, 'eauPoints', j).forEach((p) => {
    const A = hsvParDate(hsvTous(db, 'eauAnalyses').filter((x) => x.pointId === p.id)); if (!A.length) return; const r = A.find((x) => x.conforme); const S = p.siteId || '';
    if (r && r.conforme === 'non' && !r.actionLe) add('nonconforme', 'eau', r.id, { id: r.id, pointId: p.id, siteId: S, etat: 'nonconforme', date: r.date });
    const e = hsvEtatFin(A[0].prochaine, j, HSV_BIENTOT_JOURS); if (du(e)) add('analyse', 'eau', p.id, { id: A[0].id, pointId: p.id, siteId: S, etat: e, date: A[0].prochaine });
  });
  hsvFormationsActuelles(db).forEach((x) => { const e = hsvEtatFin(x.fin, j, HSV_BIENTOT_JOURS); if (du(e)) add('formation', 'formation', x.id, { id: x.id, operateurId: x.operateurId, siteId: '', etat: e, date: x.fin }); });
  return out.sort(journeeTri);
}
const journeeSuivis = (db, jour) => hsvEcheances(db, jour);
// ce que désigne un rappel (donnée) ; formation : jamais le nom d'une personne dans une marque gardée
function hsvObjet(db, l, noms) {
  if (l.suivi === 'action') return (hsvDe(db, 'nuisiblesPassages', l.id) || {}).action || '';
  if (l.suivi === 'visite') return l.siteId ? siteName(db, l.siteId) : hsvReglage(db).entreprise || '';
  if (l.suivi === 'contrat') return hsvReglage(db).entreprise; if (l.sujet === 'eau') return (hsvDe(db, 'eauPoints', l.pointId || (hsvDe(db, 'eauAnalyses', l.id) || {}).pointId) || {}).nom || '';
  const x = hsvDe(db, 'formations', l.id); return x ? [noms ? operateurNom(db, x.operateurId) : '', hsvFormationNom(x.type)].filter(Boolean).join(' · ') : '';
}
// phrase d'un rappel
const HSV_PHRASES = { visite: ['Visite contre les nuisibles', 'attendue le'], contrat: ['Contrat contre les nuisibles', 'se termine le'], action: ['Action à faire contre les nuisibles', 'constat du'], analyse: ['Analyse d’eau', 'attendue le'], nonconforme: ['Eau non conforme : action à noter', 'analyse du'], formation: ['Formation à renouveler', 'valable jusqu’au'] };
const hsvPhrase = (l) => { const p = HSV_PHRASES[l.suivi] || HSV_PHRASES.visite; return { titre: p[0], detail: `${p[1]} ${fmtDate(l.date)}` }; };

/* ---------- tableaux : dossiers de contrôle, registres, impression ---------- */
// constats d'un passage en une phrase : les postes sans rien sont comptés, les autres nommés
function hsvConstatsTexte(db, x) {
  const C = (x.constats || []).filter(Boolean); const n = C.filter((c) => c.etat === 'rien' && !c.notes).length;
  return [n ? `rien à signaler sur ${n} poste(s)` : '', ...C.filter((c) => c.etat !== 'rien' || c.notes).map((c) => { const p = hsvDe(db, 'nuisiblesPostes', c.posteId); return `n° ${p ? p.numero : '?'} : ${hygLib(HSV_ETATS, c.etat).toLowerCase()}${c.notes ? ` (${c.notes})` : ''}`; })].filter(Boolean).join(' ; ');
}
const hsvJoint = (db, coll, id) => (hsvDocs(db, coll, id).length ? 'oui' : 'non');
const HSV_ENTETES = {
  nuisibles: ['Date', 'Site', 'Entreprise', 'Intervenant', 'Constats', 'Produit employé', 'N° de lot', 'Action corrective', 'Faite le', 'Prochaine visite', 'Bon joint'],
  eau: ['Date', 'Point d’eau', 'Origine', 'Site', 'Laboratoire', 'Référence', 'Résultat', 'Mesures', 'Action corrective', 'Faite le', 'Prochaine analyse', 'Bulletin joint'],
  formation: ['Personne', 'Formation', 'Date', 'Organisme', 'Valable jusqu’au', 'État', 'Attestation jointe'],
};
const HSV_FORMATION_ETATS = { sansDate: 'sans date de fin', ok: 'à jour', bientot: 'à renouveler bientôt', retard: 'expirée' };
const hsvLigne = {
  nuisibles: (db, x) => [x.date, x.siteId ? siteName(db, x.siteId) : '', x.entreprise || '', x.intervenant || '', hsvConstatsTexte(db, x), x.produit || '', x.numLot || '', x.action || '', x.actionLe || '', x.prochaine || '', hsvJoint(db, 'nuisiblesPassages', x.id)],
  eau: (db, x) => { const p = hsvDe(db, 'eauPoints', x.pointId) || {}; return [x.date, p.nom || '', p.origine ? hygLib(HSV_ORIGINES, p.origine) : '', p.siteId ? siteName(db, p.siteId) : '', x.laboratoire || '', x.reference || '', hygLib(HSV_CONFORMES, x.conforme || ''), (x.parametres || []).map((y) => `${y.nom} ${y.valeur}`.trim()).join(' ; '), x.action || '', x.actionLe || '', x.prochaine || '', hsvJoint(db, 'eauAnalyses', x.id)]; },
  formation: (db, x, jour) => [operateurNom(db, x.operateurId), hsvFormationNom(x.type), x.date, x.organisme || '', x.fin || '', HSV_FORMATION_ETATS[hsvEtatFin(x.fin, jour || todayISO(), HSV_BIENTOT_JOURS)], hsvJoint(db, 'formations', x.id)],
};
const HSV_COLL_DE = { nuisibles: 'nuisiblesPassages', eau: 'eauAnalyses', formation: 'formations' };
const hsvLignes = (db, sujet, ok, jour) => hsvTous(db, HSV_COLL_DE[sujet]).filter((x) => !ok || ok(x.date)).sort((a, b) => String(a.date).localeCompare(String(b.date))).map((x) => hsvLigne[sujet](db, x, jour));
const HSV_SANS_NOMS = 'Nombre de personnes seulement : les noms et les attestations sont à demander à l’exploitation.';
// pièces d'un dossier de contrôle ; o = { debut, fin, jour, noms }
function hsvTables(db, sujet, o) {
  const j = o.jour || todayISO(); const fin = o.fin && o.fin < j ? o.fin : j; const dans = (d) => isoOK(d) && (!o.debut || d >= o.debut) && (!o.fin || d <= o.fin);
  if (sujet === 'nuisibles') {
    const r = hsvReglage(db); const P = hsvPostes(db, true).filter((x) => (!x.poseLe || x.poseLe <= fin) && (!x.retireLe || !o.debut || x.retireLe >= o.debut));
    return [...(r.mode ? [{ cle: 'fiche', titre: 'Organisation', titres: ['Rubrique', 'Valeur'], lignes: [['Suivi', hygLib(HSV_MODES, r.mode)], ['Entreprise', r.entreprise], ['N° de contrat', r.contrat], ['Fin du contrat', r.fin], ['Un passage tous les (mois)', r.mois], ['Contrat joint', r.mode === 'contrat' ? (docsOf(db, 'nuisibles', 'contrat').some((d) => !d.archive) ? 'oui' : 'non') : '']].filter((x) => x[1] !== '') }] : []),
      ...(P.length ? [{ titre: 'Postes', titres: ['N°', 'Type', 'Lieu', 'Posé le', 'Retiré le'], lignes: P.map((x) => [x.numero, hygLib(HSV_POSTES, x.type), hsvLieuNom(db, x) || (x.siteId ? siteName(db, x.siteId) : ''), x.poseLe || '', x.retireLe || '']) }] : []),
      { titre: 'Passages', titres: HSV_ENTETES.nuisibles, lignes: hsvLignes(db, 'nuisibles', dans, j), vide: 'Aucun passage noté sur la période.' }];
  }
  if (sujet === 'eau') {
    const P = hsvTous(db, 'eauPoints').filter((x) => !x.retireLe || !o.debut || x.retireLe >= o.debut);
    return [...(P.length ? [{ titre: 'Points d’eau', titres: ['Point d’eau', 'Origine', 'Lieu', 'Usage', 'Dernière analyse', 'Résultat', 'Prochaine analyse'], lignes: P.map((x) => { const a = hsvParDate(hsvTous(db, 'eauAnalyses').filter((y) => y.pointId === x.id && y.date <= fin))[0]; return [x.nom, hygLib(HSV_ORIGINES, x.origine), hsvLieuNom(db, x) || (x.siteId ? siteName(db, x.siteId) : ''), x.usage || '', a ? a.date : '', a ? hygLib(HSV_CONFORMES, a.conforme || '') : '', a ? a.prochaine || '' : '']; }) }] : []),
      { titre: 'Analyses', titres: HSV_ENTETES.eau, lignes: hsvLignes(db, 'eau', dans, j), vide: 'Aucune analyse d’eau notée sur la période.' }];
  }
  const F = hsvFormationsActuelles(db).filter((x) => x.date <= fin);
  if (o.noms) return [{ titres: HSV_ENTETES.formation, lignes: F.map((x) => hsvLigne.formation(db, x, j)).sort((a, b) => a[0].localeCompare(b[0], 'fr') || a[1].localeCompare(b[1], 'fr')), vide: 'Aucune formation notée.' }];
  const T = uniq(F.map((x) => x.type)); const n = (t, E) => F.filter((x) => x.type === t && E.includes(hsvEtatFin(x.fin, j, HSV_BIENTOT_JOURS))).length;
  return [{ titres: ['Formation', 'Personnes formées', 'À jour', 'À renouveler bientôt', 'Expirées', 'Dernière formation'], lignes: T.map((t) => [hsvFormationNom(t), F.filter((x) => x.type === t).length, n(t, ['ok', 'sansDate']), n(t, ['bientot']), n(t, ['retard']), F.filter((x) => x.type === t).map((x) => x.date).sort().pop()]).sort((a, b) => a[0].localeCompare(b[0], 'fr')), vide: 'Aucune formation notée.' },
    ...(F.length ? [{ titres: ['Limite de ce tableau'], lignes: [[HSV_SANS_NOMS]] }] : [])];
}
const HSV_PIECES = { c_nuisibles: 'nuisibles', c_eau: 'eau', c_formation: 'formation' };
const HSV_HORS = { nuisibles: 'Nuisibles : rien n’est saisi dans Œnotrack, présentez vos documents à part.', eau: 'Eau : rien n’est saisi dans Œnotrack, présentez vos documents à part.', formation: 'Formation du personnel : rien n’est saisi dans Œnotrack, présentez vos documents à part.' };
const HSV_HORS_TOUT = 'Nuisibles, eau, formation du personnel : rien n’est saisi dans Œnotrack, présentez vos documents à part.';
// ce qui manque au dossier : [[id, texte, dans Œnotrack ?]]
function hsvManques(db, jour) {
  if (hsvVide(db)) return [['horsapp', HSV_HORS_TOUT]]; const L = HSV_SUJETS.filter(([k]) => hsvRien(db, k)).map(([k]) => [`hors:${k}`, HSV_HORS[k]]);
  const E = hsvEcheances(db, jour).filter((x) => x.etat !== 'bientot'); const n = (s) => E.filter((x) => x.sujet === s).length;
  if (n('nuisibles')) L.push(['nuisibles', `${n('nuisibles')} visite(s), action(s) ou contrat en retard contre les nuisibles.`, true]); if (n('eau')) L.push(['eau', `${n('eau')} analyse(s) d’eau en retard ou non conforme(s) sans action notée.`, true]); if (n('formation')) L.push(['formation', `${n('formation')} formation(s) du personnel expirée(s).`, true]);
  return L;
}
// registres : [{ id, title, desc, headers, rows }] ; formation seulement pour qui y a droit (o.formation)
function hsvRegistres(db, ok, voulu, o) {
  const L = [['nuisibles', 'Passages contre les nuisibles', 'Passages, constats par poste, produits employés, actions correctives et prochaine visite.'], ['eau', 'Analyses d’eau', 'Analyses de chaque point d’eau, résultat du laboratoire, actions et prochaine analyse.'], ...(o && o.formation ? [['formation', 'Formations du personnel', 'Formations suivies par chaque personne, avec leur validité. Données personnelles : à ne remettre que si on vous le demande.']] : [])];
  return L.filter(([k]) => hsvTous(db, HSV_COLL_DE[k]).length).map(([k, title, desc]) => ({ id: HSV_REG[k], title, desc, groupe: 'qualite', headers: HSV_ENTETES[k], rows: voulu(HSV_REG[k]) ? hsvLignes(db, k, ok) : [] }));
}
const HSV_REG = { nuisibles: 'nuisibles', eau: 'eau', formation: 'formations' };
// document d'une formation : donnée personnelle, jamais proposée à un auditeur
const docPersonnel = (d) => !!(d && d.cible && d.cible.type === 'formation');

/* ---------- inscription dans les tables communes ---------- */
NORM_COLLECTIONS.push(...HSV_COLLS); BASE_DONNEES_METIER.push(...HSV_COLLS); BASE_REGLAGES_SETTINGS.push('hygieneSuivis'); SYNC_SOUS_OBJETS.push('settings.hygieneSuivis');
Object.assign(SYNC_NOMS, { nuisiblesPostes: ['poste contre les nuisibles', 'postes contre les nuisibles'], nuisiblesPassages: ['passage contre les nuisibles', 'passages contre les nuisibles'], eauPoints: ['point d’eau', 'points d’eau'], eauAnalyses: ['analyse d’eau', 'analyses d’eau'], formations: ['formation du personnel', 'formations du personnel'] });
Object.assign(GARDE_CLES, { nuisiblesPostes: 'hygiene', nuisiblesPassages: 'hygiene', eauPoints: 'hygiene', eauAnalyses: 'hygiene', formations: 'formations' });
Object.assign(GARDE_NOMS, { nuisiblesPostes: 'postes contre les nuisibles', nuisiblesPassages: 'passages contre les nuisibles', eauPoints: 'points d’eau', eauAnalyses: 'analyses d’eau', formations: 'formations du personnel' });
DFIN_NOMS.formations = 'Formations du personnel';
HSV_COLLS.forEach((k) => { SYNC_CONFLIT_MODULES[k] = ['hygiene', 'suivis']; });
['nuisiblesPassages', 'eauAnalyses', 'formations'].forEach((k) => { SITUATION_DATEES[k] = (x) => x.date; }); SJ_SAISIES.push('nuisiblesPassages', 'eauAnalyses', 'formations'); CS_FICHES.push('nuisiblesPostes', 'eauPoints');
SITES_MSG.hsv = (s) => `Cette ligne vise le site « ${s} », hors de vos sites.`;
JOURNEE_SECTIONS.push({ id: 'suivis', label: 'Nuisibles, eau et formation', icone: '🛡' }); JOURNEE_RAPPELS.push('suivis'); JOURNEE_RAPPELS_LIBELLES.suivis = 'Nuisibles, eau et formation'; JOURNEE_SORTES_ETAT.push('suivi');
CTRL_PIECES.push(['c_nuisibles', 'Lutte contre les nuisibles'], ['c_eau', 'Qualité de l’eau'], ['c_formation', 'Formation du personnel']); CTRL_SANS_PERIODE.push('c_formation');
Object.assign(CTRL_SOURCES, { c_nuisibles: ['nuisiblesPassages', 'nuisiblesPostes'], c_eau: ['eauAnalyses', 'eauPoints'], c_formation: ['formations'] });
{ const p = CTRL_PUBLICS.find((x) => x.id === 'hygiene'); p.pieces.splice(p.pieces.indexOf('operateurs'), 0, ...Object.keys(HSV_PIECES)); p.aide = 'Plan de nettoyage, enregistrements, produits, matériel, nuisibles, eau, formation, retrait et rappel d’un lot.'; }
{ const m = AUDIT_MODELES.find((x) => x.id === 'haccp'); if (m) { m.pieces.splice(m.pieces.indexOf('operateurs'), 0, ...Object.keys(HSV_PIECES)); const q = m.points.find((x) => /^Personnel formé/.test(x.texte)); if (q) q.pieces.push('c_formation'); } }
STRUCTURE_ELEMENTS_DEF.push(['sub:hygiene:suivis', 'Nuisibles, eau, formation', true, { donnees: (db) => !hsvVide(db) }]);
REG_GROUPE_DEFAUT.qualite.push('nuisibles', 'eau', 'formations'); Object.assign(REG_COURTS, { nuisibles: 'Nuisibles', eau: 'Analyses d’eau', formations: 'Formations du personnel' });
['nuisibles', 'eau', 'formations'].forEach((k) => { STRUCTURE_REG_MODULES[k] = 'hygiene'; REG_OU_SAISIR[k] = ['hygiene', 'suivis', 'Ces lignes se saisissent dans Hygiène › Nuisibles, eau, formation.']; });
