/* ============ DROITS LIMITÉS À UN SITE (0.201.0-alpha.1) ============
   Choix validé par l'exploitation (25/12/2026) : « au choix par personne » — chaque compte reçoit ses sites et, pour les autres sites,
   le réglage « lecture seule » ou « masqué ».
   - utilisateurs[].sites = { ids: [sites permis], ailleurs: 'lecture' | 'masque' } ; absent = tous les sites (comme avant) ;
     administrateurs : toujours tous les sites ; sans identifiants : aucune limite ; `siteId` (site habituel, 0.200) reste à part et doit
     faire partie des sites permis quand la limite existe.
   - un élément sans site connu est permis : rien n'est bloqué par manque d'information ; un mouvement entre deux sites exige les deux.
   - « lecture seule » et « masqué » : même refus d'écriture (gardeDroits) ; seul l'affichage diffère (interface : 40g-sites-droits.jsx).
   - comme les autres droits, cela organise le travail : cela ne protège pas d'une personne laissée seule devant le poste, et la
     synchronisation transporte toujours toute la base.
   Une version antérieure garde le champ et ne limite rien. */
const SITES_AILLEURS = [['lecture', 'Lecture seule'], ['masque', 'Masqué']];
const SITES_AILLEURS_AIDE = { lecture: 'Les autres sites restent visibles ; leurs boutons de saisie sont grisés.', masque: 'Les cuves, pesées, opérations, tâches d’hygiène et emplacements des autres sites ne sont pas montrés. La traçabilité, les registres et les rapports restent complets, en lecture.' };
const SITES_HONNETETE = 'Comme les autres droits, ce réglage organise le travail : il ne protège pas d’une personne laissée seule devant le poste, et la synchronisation transporte toujours toute la base sur chaque appareil.';
// réglage d'un compte tel qu'il est gardé : null = tous les sites
function sitesLimiteNorm(s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.ids)) return null;
  const ids = uniq(s.ids.filter((id) => id && typeof id === 'string')); if (!ids.length) return null;
  return { ids, ailleurs: s.ailleurs === 'masque' ? 'masque' : 'lecture' };
}
// limite en vigueur pour une personne : null = aucune (sans identifiants, administrateur, compte sans réglage)
function sitesLimite(db, uid) {
  if (!securiteActive(db)) return null; const u = utilisateurDe(db, uid); if (!u || estAdmin(db, uid)) return null;
  const n = sitesLimiteNorm(u.sites); if (!n) return null; const S = quaiSites(db);
  return { ids: n.ids.filter((id) => S.some((s) => s.id === id)), ailleurs: n.ailleurs, permis: new Set(n.ids), connus: new Set(S.map((s) => s.id)), masque: n.ailleurs === 'masque' };
}
const sitesLimiteDe = (db, x) => (x && typeof x === 'object' ? x : x === null ? null : sitesLimite(db, x)); // uid ou limite déjà calculée
// site permis en écriture / visible à l'écran ; site vide ou inconnu : permis
const sitePermisL = (L, siteId) => !L || !siteId || !L.connus.has(siteId) || L.permis.has(siteId);
const siteVisibleL = (L, siteId) => sitePermisL(L, siteId) || !L.masque;
const sitePermis = (db, uid, siteId) => sitePermisL(sitesLimiteDe(db, uid), siteId);
const siteVisible = (db, uid, siteId) => siteVisibleL(sitesLimiteDe(db, uid), siteId);
const sitesPermisNoms = (db, uid) => { const L = sitesLimiteDe(db, uid); return L ? L.ids.map((id) => quaiSiteNom(db, id)).filter(Boolean) : []; };
// résumé d'un compte (liste des comptes, journal des accès) : '' = tous les sites
function sitesResume(db, u) {
  const n = sitesLimiteNorm(u && u.sites); if (!n) return '';
  const noms = n.ids.map((id) => quaiSiteNom(db, id)).filter(Boolean);
  return `${noms.length ? noms.join(', ') : 'aucun site connu'} — ailleurs : ${n.ailleurs === 'masque' ? 'masqué' : 'lecture seule'}`;
}

/* ---------- site(s) d'un élément : une seule fonction ---------- */
const SITES_SANS_PLACE = '-';
function siteElementListe(db, kind, x, R) {
  const S = new Set(); if (!x) return [];
  const ok = (id) => { if (id && quaiSiteOk(db, id)) S.add(id); };
  const C = (cid) => { const c = cid && (db.contenants || []).find((y) => y && y.id === cid); if (c) ok(c.siteId); };
  const E = (pid) => { const e = pid && pid !== SITES_SANS_PLACE && (db.emplacements || []).find((y) => y && y.id === pid); if (e) ok(e.siteId); };
  const Q = (eid) => { const e = eid && ((db.lists && db.lists.equipements) || []).find((y) => y && y.id === eid); if (e) ok(e.siteId); };
  const P = (pid) => { const pi = pid && R && R.pinfo && R.pinfo[pid]; if (pi) C(pi.contenantId); };
  if (kind === 'site') ok(typeof x === 'string' ? x : x.id);
  else if (kind === 'contenant') { if (typeof x === 'string') C(x); else ok(x.siteId); }
  else if (kind === 'emplacement') { if (typeof x === 'string') E(x); else ok(x.siteId); }
  else if (kind === 'equipement') { if (typeof x === 'string') Q(x); else ok(x.siteId); }
  // 0.205.0-alpha.1 (audit L6c-17) : sans cuve choisie, une analyse ou un échantillon vise le lot, là où il se trouve
  else if (kind === 'analyse' || kind === 'echantillon') { C(x.contenantId); if (!S.size && x.lotId) siteElementListe(db, 'lot', x.lotId, R).forEach(ok); }
  else if (kind === 'degEch') { C(x.contenantId); P(x.portionId); if (!S.size && x.lotId) siteElementListe(db, 'lot', x.lotId, R).forEach(ok); } // échantillon d'une séance de dégustation
  else if (kind === 'hygiene') hygCiblesDe(x).forEach((c) => { if (c.type === 'contenant') C(c.id); else if (c.type === 'equipement') Q(c.id); else if (c.type === 'local') { const l = ((db.lists && db.lists.locaux) || []).find((y) => y && y.id === c.id); if (l) ok(l.siteId); } });
  else if (kind === 'plan') { ok(x.siteId); const c = x.cible || {}; const ids = Array.isArray(c.ids) ? c.ids : []; if (c.type === 'contenants') ids.forEach(C); else if (c.type === 'equipements') ids.forEach(Q); }
  else if (kind === 'maintenance') { Q(x.equipementId); (Array.isArray(x.equipementIds) ? x.equipementIds : []).forEach(Q); }
  else if (kind === 'tache') { const c = x.cible || {}; if (c.type === 'contenant') C(c.id); else if (c.type === 'equipement') Q(c.id); else if (c.type === 'local') { const l = ((db.lists && db.lists.locaux) || []).find((y) => y && y.id === c.id); if (l) ok(l.siteId); } Q(x.equipementId); C(x.contenantId); }
  else if (kind === 'prevision') { const f = x.f || {}; [f.portionId, f.sourcePortionId, x.portionId].forEach(P); (Array.isArray(f.sources) ? f.sources : []).forEach((s) => s && P(s.portionId)); [f.destId, f.contenantId, x.contenantId].forEach(C); if (!S.size && f.lotId) siteElementListe(db, 'lot', f.lotId, R).forEach(ok); }
  else if (kind === 'lot') { const id = typeof x === 'string' ? x : x.id; Object.values((R && R.portions) || {}).forEach((p) => { if (p && p.lotId === id) C(p.contenantId); }); const t = R && R.tir && R.tir[id]; ((t && t.tas) || []).forEach((a) => a && num(a.nb) > 0 && E(a.place));
    // lot qui n'est plus en cave : sites de son histoire (ses opérations)
    if (!S.size && R && R.opsByLot) (R.opsByLot[id] || []).forEach((oid) => { const o = (db.ops || []).find((y) => y && y.id === oid); if (o) siteElementListe(db, 'op', o, R).forEach(ok); }); }
  // 0.211.0-alpha.1 — lot fini : le lot dont il vient et l'opération qui l'a créé ; habillage ou mise en carton : ce qu'on y a pris
  else if (kind === 'fini') { const f = typeof x === 'string' ? (db.lotsFinis || []).find((y) => y && y.id === x) : x; if (f) { const o = f.opId && (db.ops || []).find((y) => y && y.id === f.opId); if (o) siteElementListe(db, 'op', o, R).forEach(ok); if (!S.size && f.sourceLotId) siteElementListe(db, 'lot', f.sourceLotId, R).forEach(ok); } }
  else if (kind === 'habillage') { const vus = new Set(); let h = typeof x === 'string' ? (db.habillages || []).find((y) => y && y.id === x) : x; while (h && h.source && h.source.type === 'habillage' && !vus.has(h.source.id)) { vus.add(h.source.id); const id = h.source.id; h = (db.habillages || []).find((y) => y && y.id === id); } if (h && h.source && h.source.type === 'fini') siteElementListe(db, 'fini', h.source.id, R).forEach(ok); }
  else if (kind === 'local') { const l = typeof x === 'string' ? ((db.lists && db.lists.locaux) || []).find((y) => y && y.id === x) : x; if (l) ok(l.siteId); }
  else if (kind === 'hsv') hsvSites(db, x).forEach(ok); // 0.220.0-alpha.1 : nuisibles, eau
  // tâche clôturée, ligne écartée de « Ma journée » : la cuve, l'équipement ou le local cité dans sa clé
  else if (kind === 'cle') { const M = String(typeof x === 'string' ? x : x.id || '').split(/[:|]/).filter(Boolean); M.forEach((id) => { C(id); Q(id); const l = ((db.lists && db.lists.locaux) || []).find((y) => y && y.id === id); if (l) ok(l.siteId); }); }
  else if (kind === 'op' || kind === 'pesee') {
    const o = x;
    if (o.type === 'apport') ok(o.pesee && o.pesee.siteId);
    if (o.type === 'pressurage') ok(marcSiteDe(db, o));
    if (R && R.pinfo) { try { opConts(o, R).forEach(C); } catch (e) { /* opération de forme inattendue : contenants directs seulement */ } }
    [o.destId, o.contenantId, o.versContenantId, o.envoi && o.envoi.destId].forEach(C);
    (Array.isArray(o.fractions) ? o.fractions : []).forEach((f) => f && C(f.contenantId)); (Array.isArray(o.lots) ? o.lots : []).forEach((l) => l && C(l.contenantId));
    (Array.isArray(o.repartition) ? o.repartition : []).forEach((r) => r && C(r.destId)); (Array.isArray(o.pertes) ? o.pertes : []).forEach((p) => p && C(p.recupId));
    (Array.isArray(o.contenantsSel) ? o.contenantsSel : []).forEach(C);
    [o.placeId, o.dePlace, o.versPlace, o.inventaire && o.inventaire.place].forEach(E); (Array.isArray(o.flacons) ? o.flacons : []).forEach((f) => f && E(f.place));
    // changement de stade sans cuve choisie : il vaut pour le lot partout où il se trouve
    if (o.type === 'etape' && !S.size && o.lotId && R && R.portions) Object.values(R.portions).forEach((p) => { if (p && p.lotId === o.lotId) C(p.contenantId); });
    // 0.205.0-alpha.1 (audit L6c-17) : un déclassement vaut lui aussi pour le lot partout où il se trouve
    if (o.type === 'declassement' && !S.size) [o.lotId, ...(Array.isArray(o.lotIds) ? o.lotIds : [])].filter(Boolean).forEach((id) => siteElementListe(db, 'lot', id, R).forEach(ok));
  }
  return [...S];
}
// premier site d'un élément (le plus souvent le seul) ; '' = inconnu
const siteElement = (db, kind, x, R) => siteElementListe(db, kind, x, R)[0] || '';
// premier site de l'élément hors des sites de la personne ('' = aucun : écriture permise)
// 0.205.0-alpha.1 : analyse, échantillon ou dégustation d'un lot sans cuve choisie — un seul de ses sites permis suffit
const SITES_SOUPLES = ['analyse', 'echantillon', 'degEch', 'fini', 'habillage'];
function sitesHorsDe(L, kind, x, S) { const h = S.find((id) => !sitePermisL(L, id)) || ''; return h && SITES_SOUPLES.includes(kind) && x && !x.contenantId && S.some((id) => sitePermisL(L, id)) ? '' : h; }
function siteElementHors(db, uid, kind, x, R) { const L = sitesLimiteDe(db, uid); if (!L) return ''; return sitesHorsDe(L, kind, x, siteElementListe(db, kind, x, R)); }
const siteElementPermis = (db, uid, kind, x, R) => !siteElementHors(db, uid, kind, x, R);
// visible à l'écran : sans site connu, ou au moins un site visible (un lot réparti sur plusieurs sites reste visible)
function siteElementVisible(db, uid, kind, x, R) { const L = sitesLimiteDe(db, uid); if (!L || !L.masque) return true; const S = siteElementListe(db, kind, x, R); return !S.length || S.some((id) => sitePermisL(L, id)); }
// l'élément est aussi sur des sites que la personne ne voit pas (mention « aussi sur d'autres sites »)
function siteElementAilleurs(db, uid, kind, x, R) { const L = sitesLimiteDe(db, uid); if (!L) return false; return siteElementListe(db, kind, x, R).some((id) => !sitePermisL(L, id)); }

/* ---------- messages ---------- */
const SITES_MSG = {
  site: (s) => `Le site « ${s} » est hors de vos sites.`,
  contenant: (s) => `Ce contenant est sur le site « ${s} », hors de vos sites.`,
  emplacement: (s) => `Cet emplacement de cave est sur le site « ${s} », hors de vos sites.`,
  equipement: (s) => `Cet équipement est sur le site « ${s} », hors de vos sites.`,
  analyseLot: (s) => `Cette analyse vise un lot du site « ${s} », hors de vos sites.`, // 0.205.0-alpha.1
  echantillonLot: (s) => `Cet échantillon vise un lot du site « ${s} », hors de vos sites.`,
  degEch: (s) => `Cette dégustation porte sur un vin du site « ${s} », hors de vos sites.`,
  alerte: (s) => `Ce déclassement vise un lot du site « ${s} », hors de vos sites.`,
  analyse: (s) => `Cette analyse vise une cuve du site « ${s} », hors de vos sites.`,
  echantillon: (s) => `Cet échantillon vise une cuve du site « ${s} », hors de vos sites.`,
  hygiene: (s) => `Cette entrée d’hygiène vise le site « ${s} », hors de vos sites.`,
  plan: (s) => `Cette ligne du plan de nettoyage vise le site « ${s} », hors de vos sites.`,
  maintenance: (s) => `Cette intervention vise un équipement du site « ${s} », hors de vos sites.`,
  tache: (s) => `Cette tâche vise le site « ${s} », hors de vos sites.`,
  prevision: (s) => `Cette opération à réaliser touche le site « ${s} », hors de vos sites.`,
  pesee: (s) => `Cette pesée est rattachée au site « ${s} », hors de vos sites.`,
  lot: (s) => `Ce lot est aussi sur le site « ${s} », hors de vos sites.`,
  fini: (s) => `Ce lot fini est sur le site « ${s} », hors de vos sites.`, // 0.211.0-alpha.1
  habillage: (s) => `Cet habillage vise un lot fini du site « ${s} », hors de vos sites.`,
  lotSeul: (s) => `Ce lot est sur le site « ${s} », hors de vos sites.`,
  local: (s) => `Ce local est sur le site « ${s} », hors de vos sites.`,
  cle: (s) => `Cette tâche vise le site « ${s} », hors de vos sites.`,
  op: (s) => `Cette opération touche le site « ${s} », hors de vos sites.`,
};
const sitesMsgCle = (kind, x) => (kind === 'op' && x && x.type === 'apport' ? 'pesee' : ['analyse', 'echantillon'].includes(kind) && x && !x.contenantId ? `${kind}Lot` : kind);
const SITES_MSG_NOUVEAU = 'Vos droits sont limités à certains sites : un nouveau site se crée par un administrateur.';
// raison du refus d'écrire sur un élément ('' = permis) : la même phrase pour gardeDroits, les boutons grisés et les fiches
function siteRaison(db, uid, kind, x, R) {
  const s = siteElementHors(db, uid, kind, x, R); if (!s) return '';
  const k = sitesMsgCle(kind, x); return (SITES_MSG[k] || SITES_MSG.op)(quaiSiteNom(db, s));
}

/* ---------- contrôle de toute modification (appelé par gardeDroits) : '' = permis ---------- */
const SITES_GARDE = [['contenants', 'contenant'], ['emplacements', 'emplacement'], ['analyses', 'analyse'], ['echantillons', 'echantillon'], ['hygiene', 'hygiene'], ['planNettoyage', 'plan'], ['maintenance', 'maintenance'], ['previsions', 'prevision']];
function sitesGardeRefus(avant, apres, uid) {
  const L = sitesLimite(avant, uid); if (!L) return '';
  const change = (k) => JSON.stringify(avant[k]) !== JSON.stringify(apres[k]);
  let Ra = null; const R = () => { if (Ra === null) { try { Ra = getR(avant); } catch (e) { Ra = {}; } } return Ra; };
  // un site créé pendant la modification n'est pas dans la liste de la personne
  const L2 = { ...L, connus: new Set([...L.connus, ...quaiSites(apres).map((s) => s.id)]) };
  const hors = (base, kind, x) => { const s = sitesHorsDe(L2, kind, x, siteElementListe(base, kind, x, kind === 'op' || kind === 'prevision' || kind === 'lot' || kind === 'fini' || kind === 'habillage' || (SITES_SOUPLES.includes(kind) && !x.contenantId) ? R() : null)); return s ? { s, nom: quaiSiteNom(base, s) || quaiSiteNom(apres, s) || quaiSiteNom(avant, s) } : null; };
  if (change('sites')) {
    const d = diffParId(avant.sites, apres.sites); if (d.cree.length) return SITES_MSG_NOUVEAU;
    for (const x of [...d.modif.map((m) => m.avant), ...d.suppr]) if (!sitePermisL(L, x.id)) return SITES_MSG.site(x.nom || x.id);
  }
  if (change('ops')) {
    const d = diffParId(avant.ops, apres.ops, OP_MARQUES);
    const voir = (base, o) => { const h = hors(base, 'op', o); if (!h) return ''; return o.type === 'apport' ? SITES_MSG.pesee(h.nom) : `« ${opNom(o)} du ${fmtDate(o.date)} » touche le site « ${h.nom} », hors de vos sites.`; };
    for (const o of d.cree) { const m = voir(apres, o); if (m) return m; }
    for (const x of d.modif) { const m = voir(avant, x.avant) || voir(apres, x.apres); if (m) return m; }
    for (const o of d.suppr) { const m = voir(avant, o); if (m) return m; }
  }
  for (const [k, kind] of SITES_GARDE) {
    if (!change(k)) continue; const d = diffParId(avant[k], apres[k]);
    const voir = (base, x) => { const h = hors(base, kind, x); return h ? SITES_MSG[sitesMsgCle(kind, x)](h.nom) : ''; };
    for (const x of d.cree) { const m = voir(apres, x); if (m) return m; }
    for (const x of d.modif) { const m = voir(avant, x.avant) || voir(apres, x.apres); if (m) return m; }
    for (const x of d.suppr) { const m = voir(avant, x); if (m) return m; }
  }
  // 0.205.0-alpha.1 (audit L6c-17) : séance de dégustation — les vins ajoutés ou retirés doivent être de ses sites ; y déguster, quand on y est
  // invité, reste permis (une séance réunit souvent les vins de plusieurs sites)
  if (change('degustations')) {
    const d = diffParId(avant.degustations, apres.degustations); const E = (x) => (Array.isArray(x && x.echantillons) ? x.echantillons.filter(Boolean) : []); const cible = (e) => JSON.stringify([e.lotId || '', e.portionId || '', e.contenantId || '']);
    const voir = (base, L0) => { for (const e of L0) { const h = hors(base, 'degEch', e); if (h) return SITES_MSG.degEch(h.nom); } return ''; };
    for (const x of d.cree) { const m = voir(apres, E(x)); if (m) return m; }
    for (const x of d.modif) { const a = E(x.avant), b = E(x.apres); const m = voir(apres, b.filter((e) => !a.some((y) => y.id === e.id && cible(y) === cible(e)))) || voir(avant, a.filter((e) => !b.some((y) => y.id === e.id))); if (m) return m; }
    for (const x of d.suppr) { const m = voir(avant, E(x)); if (m) return m; }
  }
  const m211 = sitesGardeSuite(avant, apres, L, hors); if (m211) return m211; // 0.211.0-alpha.1
  const m228 = sitesCitesRefus(avant, apres, L2, R); if (m228) return m228; // 1.0.0-beta.2 : ce qui cite une cuve, un lot, un équipement (34fb)
  // alerte de déclassement validée ou refusée : comme le déclassement lui-même
  if (change('alertes')) for (const x of diffParId(avant.alertes, apres.alertes).modif) { if (x.avant.statut === x.apres.statut || !x.apres.lotId) continue; const h = hors(avant, 'lot', x.apres.lotId); if (h) return SITES_MSG.alerte(h.nom); }
  return '';
}
/* 0.211.0-alpha.1 — le reste de ce qui porte un site : lots et lots finis corrigés hors d'une opération (nom, notes, revendication visée),
   habillages et mises en carton, matériel prêté, équipements et locaux de la liste, tâches clôturées, lignes écartées de « Ma journée ».
   Un lot, un lot fini ou un habillage présent sur plusieurs sites : un seul de ses sites permis suffit. Avec une opération enregistrée dans le
   même geste, les lots et les lots finis suivent l'opération, déjà contrôlée. */
function sitesGardeSuite(avant, apres, L, hors) {
  const change = (a, b) => JSON.stringify(a) !== JSON.stringify(b); const ops = change(avant.ops, apres.ops);
  const passe = (a, b, voir) => { const d = diffParId(a, b); for (const x of d.cree) { const m = voir(apres, x); if (m) return m; } for (const x of d.modif) { const m = voir(avant, x.avant) || voir(apres, x.apres); if (m) return m; } for (const x of d.suppr) { const m = voir(avant, x); if (m) return m; } return ''; };
  const msg = (kind) => (base, x) => { const h = hors(base, kind, x); return h ? SITES_MSG[sitesMsgCle(kind, x)](h.nom) : ''; };
  const R0 = [];
  if (!ops) R0.push([avant.lots, apres.lots, (base, x) => { let Rb; try { Rb = getR(base); } catch (e) { return ''; } const S = siteElementListe(base, 'lot', x, Rb); return S.length && !S.some((id) => sitePermisL(L, id)) ? SITES_MSG.lotSeul(quaiSiteNom(base, S[0])) : ''; }], [avant.lotsFinis, apres.lotsFinis, msg('fini')]);
  R0.push([avant.habillages, apres.habillages, msg('habillage')], [avant.materielPrete, apres.materielPrete, (base, x) => (x.contenantId ? msg('contenant')(base, x.contenantId) : '')],
    [(avant.lists || {}).equipements, (apres.lists || {}).equipements, msg('equipement')], [(avant.lists || {}).locaux, (apres.lists || {}).locaux, msg('local')],
    [avant.hygieneAcquits, apres.hygieneAcquits, msg('cle')], [avant.journeeEcartes, apres.journeeEcartes, msg('cle')]);
  HSV_COLLS.forEach((k) => R0.push([avant[k], apres[k], msg('hsv')])); // 0.220.0-alpha.1
  for (const [a, b, voir] of R0) if (change(a, b)) { const m = passe(a || [], b || [], voir); if (m) return m; }
  return '';
}
// journal des accès : ce qui a changé dans les sites d'un compte ('' = rien)
function sitesAuditTexte(db, a, b) { const x = sitesResume(db, a); const y = sitesResume(db, b); return x === y ? '' : ` — sites : ${y || 'tous'}`; }

/* ---------- réglage d'un compte (appelé par utilisateurSave) ---------- */
// s.sites : undefined = inchangé ; null = tous les sites ; { ids, ailleurs } = limite. Rend un refus (fail) ou null ; `item` reçoit le champ.
function utilisateurSitesRegler(db, item, s, u) {
  const S = quaiSites(db); let lim = u ? sitesLimiteNorm(u.sites) : null;
  if (s.sites !== undefined) {
    if (s.sites === null) { item.sites = null; lim = null; }
    else {
      if (!s.sites || typeof s.sites !== 'object' || !Array.isArray(s.sites.ids)) return fail('Sites de cette personne : réglage illisible.', { champ: 'sites' });
      const deja = lim ? lim.ids : []; const ids = uniq(s.sites.ids.filter(Boolean)).filter((id) => S.some((x) => x.id === id) || !deja.includes(id)); // un site supprimé depuis est retiré sans bruit
      const inconnu = ids.find((id) => !S.some((x) => x.id === id));
      if (inconnu) return fail('Site introuvable.', { champ: 'sites' });
      if (!ids.length) return fail('Cochez au moins un site, ou choisissez « Tous les sites ».', { champ: 'sites' });
      if (s.sites.ailleurs !== undefined && !SITES_AILLEURS.some((a) => a[0] === s.sites.ailleurs)) return fail('Choisissez « lecture seule » ou « masqué » pour les autres sites.', { champ: 'sites.ailleurs' });
      lim = { ids: S.filter((x) => ids.includes(x.id)).map((x) => x.id), ailleurs: s.sites.ailleurs === 'masque' ? 'masque' : 'lecture' };
      item.sites = { ...((u && u.sites && typeof u.sites === 'object') ? u.sites : {}), ...lim }; // champs inconnus d'une version plus récente gardés
    }
  }
  const hab = item.siteId !== undefined ? item.siteId : (u && u.siteId) || '';
  if (lim && hab && quaiSiteOk(db, hab) && !lim.ids.includes(hab)) return fail('Le site habituel doit faire partie des sites de cette personne.', { champ: s.sites !== undefined ? 'sites' : 'siteId' });
  return null;
}

/* ---------- « Ma journée » et recherche : sans les éléments des sites masqués ---------- */
function journeeSites(db, R, J, uid) {
  const L = sitesLimiteDe(db, uid); if (!J || !L || !L.masque) return J;
  const vu = (l) => {
    const S = new Set(); const add = (k, x) => siteElementListe(db, k, x, R).forEach((s) => S.add(s));
    if (l.contId) add('contenant', l.contId); if (l.sorte === 'suivi') add('hsv', l); if (l.tache) add('tache', l.tache);
    [l.prevId, ...(Array.isArray(l.prevIds) ? l.prevIds : [])].filter(Boolean).forEach((id) => { const p = (db.previsions || []).find((x) => x && x.id === id); if (p) add('prevision', p); });
    return !S.size || [...S].some((s) => sitePermisL(L, s));
  };
  const sections = J.sections.map((s) => { const lignes = s.lignes.filter(vu); return { ...s, lignes, n: lignes.length }; });
  const tons = { bad: 0, warn: 0, info: 0 }; sections.forEach((s) => s.lignes.forEach((l) => { if (l.tone in tons) tons[l.tone] += 1; }));
  const n = sections.reduce((a, s) => a + s.n, 0);
  return { ...J, sections, n, tons, tone: tons.bad ? 'bad' : tons.warn ? 'warn' : n ? 'info' : '' };
}
// résultat de la recherche globale ({ type: cont | lot | op | …, id }) : montré ou non
function siteRechercheVisible(db, uid, x, R) {
  const L = sitesLimiteDe(db, uid); if (!L || !L.masque || !x) return true;
  if (x.type === 'cont') return siteElementVisible(db, L, 'contenant', x.id, R);
  if (x.type === 'lot') return siteElementVisible(db, L, 'lot', x.id, R);
  if (x.type === 'op') { const o = (db.ops || []).find((y) => y && y.id === x.id); return !o || siteElementVisible(db, L, 'op', o, R); }
  if (x.type === 'fini' || x.type === 'hab') return siteElementVisible(db, L, x.type === 'fini' ? 'fini' : 'habillage', x.id, R); // 0.211.0-alpha.1
  if (x.type === 'ech') { const e = (db.echantillons || []).find((y) => y && y.id === x.id); return !e || siteElementVisible(db, L, 'echantillon', e, R); }
  if (x.type === 'doc') { const d = (db.docs || []).find((y) => y && y.id === x.id); const c = d && d.cible; return !c || (c.type === 'contenant' ? siteElementVisible(db, L, 'contenant', c.id, R) : c.type === 'op' ? siteRechercheVisible(db, L, { type: 'op', id: c.id }, R) : c.type === HAB_DOC ? siteElementVisible(db, L, 'habillage', c.id, R) /* 0.224 */ : true); }
  return true;
}
// fiche d'un contenant ou d'un emplacement d'un site masqué : elle ne s'ouvre pas (recherche, lien d'une étiquette QR « #cuve= », lien
// depuis une autre fiche) ; '' = elle s'ouvre. « Lecture seule » : toujours ouverte.
const SITES_MSG_MASQUE = { contenant: 'Ce contenant est sur un site masqué pour votre compte : sa fiche ne s’ouvre pas.', emplacement: 'Cet emplacement est sur un site masqué pour votre compte : sa fiche ne s’ouvre pas.' };
function siteFicheRefus(db, uid, kind, x) {
  const L = sitesLimiteDe(db, uid); if (!L || !L.masque || !SITES_MSG_MASQUE[kind]) return '';
  return siteElementVisible(db, L, kind, x, null) ? '' : SITES_MSG_MASQUE[kind];
}
// tableau des fermentations ({ lignes, n, aSurveiller, comptes }) sans les cuves des sites masqués
function fermTableauSites(db, F, uid) {
  const L = sitesLimiteDe(db, uid); if (!F || !L || !L.masque) return F;
  const lignes = F.lignes.filter((l) => siteElementVisible(db, L, 'contenant', l.contId)); const comptes = {}; lignes.forEach((l) => { comptes[l.etat] = (comptes[l.etat] || 0) + 1; });
  return { ...F, lignes, n: lignes.length, aSurveiller: lignes.filter((l) => l.surveiller).length, comptes };
}
