/* ============ CONSULTATION : NE PAS PROPOSER CE QUI SERA REFUSÉ (0.206.0-alpha.1, audit L6a-02, L6a-04, L6a-05, L6a-09, L6a-18) ============
   Règles communes, sans interface (rendu : 40h-consultation.jsx) :
   - droitEcrit(db, uid, 'ops cave') : un au moins de ces droits est en saisie (sans identifiants : toujours) ;
   - CONSULT_MODULES : modules dont les boutons de création et les fiches suivent la règle commune quand le profil les a en lecture ;
     les autres pages (dégustation, traçabilité, registres, plan, paramètres) ont déjà leur propre règle ;
   - consultAvis : ce que l'avis « Consultation » d'un module dit vraiment — ce qui reste permis est nommé ;
   - ouvertureProfil : première page d'un profil qui ne saisit pas dans la Cuverie ni dans les opérations (le quai arrive sur les pesées) ;
     un onglet d'ouverture choisi par l'exploitation passe toujours avant ;
   - journeeDuProfil : « Ma journée » limitée aux lignes que la personne peut traiter, avec le nombre des autres.
   Rien n'est écrit dans la base. Le contrôle à l'enregistrement (gardeDroits) reste la règle qui fait foi. */
const CONSULT_MODULES = ['cuverie', 'ops', 'previsions', 'analyses', 'tirage', 'cave', 'degorgement', 'mise', 'intrants', 'hygiene', 'equipements'];
const droitEcrit = (db, uid, droits) => !securiteActive(db) || String(droits || '').split(' ').filter(Boolean).some((m) => niveauModule(db, uid, m) === 'ecriture');
// saisies d'un module qui dépendent d'un autre droit : [droits, ce qu'ils permettent là]
const OPS_SAISIE_MODULES = 'ops tirage cave degorgement mise';
const CONSULT_SAUF = {
  cuverie: [['ops', 'les opérations et les relevés']], pressoir: [['ops', 'les pesées et les pressurages'], ['contrats', 'les contrats d’achat']],
  previsions: [['ops', 'les opérations']], ops: [['tirage cave degorgement mise', 'les opérations des modules où vous saisissez']],
  tirage: [['ops', 'les opérations'], ['intrants', 'les fournitures']], cave: [['ops', 'les opérations']], degorgement: [['ops', 'les opérations']], mise: [['ops', 'les opérations'], ['intrants', 'les fournitures']],
  analyses: [['technique', 'les paramètres et les modèles d’analyses']], intrants: [['conformite', 'les seuils de conformité']],
  hygiene: [['equipements', 'la maintenance'], ['technique', 'les listes de l’hygiène']], equipements: [['hygiene', 'la maintenance'], ['technique', 'la liste des équipements']],
};
// avis d'un module en lecture → null (en saisie ou sans identifiants) | { module, sauf: [ce qui reste permis] }
function consultAvis(db, uid, mod) {
  if (!securiteActive(db) || !uid || niveauModule(db, uid, mod) !== 'lecture') return null;
  return { module: mod, sauf: (CONSULT_SAUF[mod] || []).filter(([d]) => droitEcrit(db, uid, d)).map((x) => x[1]) };
}
// règle commune appliquée ici ? Tirages, Cave, Dégorgement et Mise se saisissent aussi avec le droit des opérations
const consultActive = (db, uid, mod) => securiteActive(db) && CONSULT_MODULES.includes(mod) && !droitEcrit(db, uid, ['tirage', 'cave', 'degorgement', 'mise'].includes(mod) ? `${mod} ops` : mod);
// une opération au moins peut être saisie depuis « ＋ Opération » ; pesée sans autre opération : « ＋ Pesée » à la place
const opSaisiePermise = (db, uid) => droitEcrit(db, uid, OPS_SAISIE_MODULES);
const peseeSeulePermise = (db, uid) => !opSaisiePermise(db, uid) && droitEcrit(db, uid, 'pressoir');
// droits d'une liste (mêmes règles que gardeDroits, 34) : un seul suffit
const listeDroits = (cle) => (/^hyg[A-Z]/.test(cle) || cle === 'locaux' ? 'hygiene technique' : /^maint[A-Z]/.test(cle) ? 'hygiene equipements technique' : cle === 'equipements' || /^equip[A-Z]/.test(cle) ? 'equipements technique' : cle === 'conditionnements' ? 'mise technique' : cle === 'fdTypes' ? 'intrants hygiene equipements technique' : 'technique');

/* ---------- corriger, supprimer une opération : ce que la ligne propose ---------- */
// POINT D'ACCROCHE (saisies du jour) : la règle exacte est sjPermis (34i-saisies-jour.js, même version) quand elle est là ; sinon une opération
// que la personne a saisie aujourd'hui garde « Modifier » même sans le droit de correction, et la fiche dit jusqu'où elle peut se reprendre
const consultJour = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const saisieDuJourDe = (op, uid, jour) => !!(op && uid && op.saisiPar === uid && op.saisiLe && consultJour(op.saisiLe) === (jour || todayISO()));
const repriseDuJour = (db, uid, op, droit, jour) => (typeof sjPermis === 'function' ? !!sjPermis(db, op, uid, droit).ok : droit === 'modifier' && saisieDuJourDe(op, uid, jour));
function opModifierPermis(db, uid, op, jour) {
  if (!securiteActive(db)) return true; if (!op || !(droitEcrit(db, uid, moduleDeType(op.type, op)) || droitEcrit(db, uid, 'ops'))) return false;
  const enCours = (op.type === 'apport' && op.pesee && !op.pesee.valide) || (op.type === 'pressurage' && op.marc && !op.marc.valide);
  return peut(db, uid, 'modifier') || !!enCours || repriseDuJour(db, uid, op, 'modifier', jour);
}
// formulaire d'une opération en consultation : { type, id (opération corrigée), preset }
function opLectureSeule(db, uid, x) {
  if (!securiteActive(db)) return false; const o = x && x.id ? (db.ops || []).find((y) => y && y.id === x.id) : null; if (o) return !opModifierPermis(db, uid, o);
  const def = opDef(db, (x || {}).type); const base = def ? def.base : (x || {}).type; const pre = { ...((x || {}).preset || {}) }; if (def && def.id !== base) pre.sousType = def.id;
  return !droitEcrit(db, uid, `${moduleDeType(base, pre)} ops${base === 'etape' ? ' cave' : ''}${pre.sousType === 'degustation' ? ' degustation' : ''}`);
}
const opSupprimerPermis = (db, uid, op) => !securiteActive(db) || (!!op && (droitEcrit(db, uid, moduleDeType(op.type, op)) || droitEcrit(db, uid, 'ops')) && (peut(db, uid, 'supprimer') || repriseDuJour(db, uid, op, 'supprimer')) && (op.type !== 'declassement' || peut(db, uid, 'declasser')));

/* ---------- page d'ouverture d'un profil ---------- */
const OUVERTURE_PROFILS = { pf_quai: 'pressoir', pf_qualite: 'hygiene', pf_administratif: 'registres', pf_labo: 'analyses' };
// → module, ou '' : comme pour toute l'équipe. mods = modules affichés à cette personne, dans l'ordre de la barre
function ouvertureProfil(db, uid, mods) {
  if (!securiteActive(db) || !uid) return ''; const L = (mods || []).filter((m) => m !== 'params'); const ecrit = (m) => L.includes(m) && niveauModule(db, uid, m) === 'ecriture';
  if (!L.length || ecrit(L[0]) || ecrit('ops') || ecrit('cuverie')) return '';
  const u = utilisateurDe(db, uid); const p = u && profilDe(db, u); const v = p && OUVERTURE_PROFILS[p.id]; if (v && ecrit(v)) return v;
  return L.find(ecrit) || '';
}

/* ---------- « Ma journée » d'un profil ---------- */
// lignes que la personne peut traiter (écrire dans un module de la ligne) ; autres = lignes laissées aux autres personnes de l'équipe
function journeeDuProfil(db, uid, J) {
  if (!J || !securiteActive(db) || !uid) return J; const ok = (l) => journeeCleModules(l.cle).some((m) => niveauModule(db, uid, m) === 'ecriture'); let autres = 0;
  const sections = J.sections.map((s) => { const L = s.lignes.filter(ok); autres += s.lignes.length - L.length; return L.length === s.lignes.length ? s : { ...s, lignes: L, n: L.length }; });
  if (!autres) return J; const tons = { bad: 0, warn: 0, info: 0 }; sections.forEach((s) => s.lignes.forEach((l) => { if (l.tone in tons) tons[l.tone] += 1; }));
  const n = sections.reduce((a, s) => a + s.n, 0); return { ...J, sections, tons, tone: tons.bad ? 'bad' : tons.warn ? 'warn' : n ? 'info' : '', n, autres };
}
// ce que signalent les autres modules : seulement ceux où la personne peut agir
const journeeAutresDuProfil = (db, uid, L) => (!securiteActive(db) || !uid ? L : (L || []).filter((x) => niveauModule(db, uid, x.id) === 'ecriture' || (x.id === 'ops' && peut(db, uid, 'declasser'))));

/* ---------- droits par site dits dans la fiche (audit L6a-18) ---------- */
// L : formulaires de la saisie (le premier et ses autres contenants, lots ou mouvements) ; R : état à la date de l'opération
// → null (rien à dire) | { site, siteId, sites: [sites de la personne] }, dès que la cuve est choisie et avant « Valider »
function siteSaisieHors(db, uid, L, R) {
  const lim = sitesLimite(db, uid); if (!lim) return null; const Rp = R || {};
  for (const f of L || []) {
    if (!f) continue; const x = { f: { ...f, lotId: '' } };
    const S = [...siteElementListe(db, 'prevision', x, Rp), ...siteElementListe(db, 'op', { envoi: f.envoi, repartition: f.repartition, versContenantId: f.versContenantId, placeId: f.placeId, versPlace: f.versPlace, lots: f.lots, pertes: f.pertes }, null)];
    const h = S.find((id) => !sitePermisL(lim, id)); if (h) return { siteId: h, site: quaiSiteNom(db, h), sites: sitesPermisNoms(db, lim) };
  }
  return null;
}
const siteSaisieTexte = (h) => (!h ? '' : h.sites.length ? `Cuve ou emplacement du site « ${h.site} », hors de vos sites : cette saisie ne pourra pas être enregistrée. Choisissez une cuve de vos sites (${h.sites.join(', ')}) ou demandez à un administrateur.` : `Cuve ou emplacement du site « ${h.site} », hors de vos sites : cette saisie ne pourra pas être enregistrée. Demandez à un administrateur.`);
