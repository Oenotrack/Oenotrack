/* ============ DROITS LIMITÉS À UN SITE : ce qui cite une cuve, un lot, un équipement ou une opération (1.0.0-beta.2) ============
   Complète 34f-sites-droits.js (sitesGardeRefus). Choix validé par l'exploitation : « une personne limitée à un site ne touche jamais un
   lot d'un autre site », projet d'assemblage et blocage compris.
   - cuve, équipement, site, opération cités : tous dans les sites de la personne ;
   - lot, lot fini, habillage cité : au moins un de ses sites (un lot réparti sur deux sites appartient aux deux) ;
   - sans site connu : permis, comme ailleurs ;
   - avec une opération enregistrée dans le même geste, seuls les lots et les lots finis que les opérations changées citent la suivent. */
// → { places: [sites], lots: [[sites du lot]…] } ; base d'avant pour les lots (ceux que le geste crée n'ont pas encore de site)
function sitesCites(db, kind, x, R) {
  const places = []; const lots = []; const tous = (v) => (Array.isArray(v) ? v : []).filter(Boolean);
  const pl = (k, v) => { if (v) places.push(...siteElementListe(db, k, v, R)); }; const lo = (k, v) => { if (v) lots.push(siteElementListe(db, k, v, R)); };
  const op = (id) => { const o = id && (db.ops || []).find((y) => y && y.id === id); if (o) pl('op', o); };
  if (!x) return { places, lots };
  if (kind === 'lieux') pl('site', x.siteId);
  else if (kind === 'sechage') { pl('site', x.siteId); if (!x.siteId) tous(x.charges).forEach((c) => op(c.apportId)); }
  else if (kind === 'equipements') [x.equipementId, ...tous(x.equipementIds)].filter(Boolean).forEach((id) => pl('equipement', id));
  else if (kind === 'contenants') [x.contenantId, ...tous(x.contenantIds)].filter(Boolean).forEach((id) => pl('contenant', id));
  else if (kind === 'blocage') { if (x.kind === 'lot' || x.kind === 'fini') lo(x.kind, x.cibleId); else if (x.kind === 'prep') { const p = R && R.preps && R.preps[x.cibleId]; if (p) pl('contenant', p.contenantId); } }
  else if (kind === 'projet') { tous(x.parts).forEach((p) => { lo('lot', p.lotId); pl('contenant', p.contenantId); }); pl('contenant', x.destId); }
  else if (kind === 'chantier') tous(x.cuvees).forEach((c) => tous(c.sources).forEach((s) => lo('lot', s.lotId)));
  else if (kind === 'lotCite') { lo('lot', x.lotId); const c = x.cible; if (c && (c.kind === 'lot' || c.kind === 'fini')) lo(c.kind, c.id); }
  else if (kind === 'titre') { tous(x.opIds).forEach(op); tous(x.articles).forEach((a) => { lo('lot', a.lotId); lo('fini', a.finiId); }); }
  else if (kind === 'doc') {
    const c = x.cible || {}; const id = c.id; const de = (coll) => (db[coll] || []).find((y) => y && y.id === id);
    if (c.type === 'op') op(id); else if (c.type === 'contenant' || c.type === 'equipement') pl(c.type, id);
    else if (c.type === 'prev') pl('prevision', de('previsions')); else if (c.type === 'maintenance') pl('maintenance', de('maintenance'));
    else if (c.type === HAB_DOC) lo('habillage', id); else if (c.type === 'planCuverie' || c.type === 'planLieux') { const y = de(c.type === 'planCuverie' ? 'plansCuverie' : 'plansLieux'); if (y) pl('site', y.siteId); }
    else if (c.type === 'bareme') { const y = de('baremes'); if (y) pl('contenant', y.contenantId); }
    else if (c.type === 'titre' || c.type === 'chantier') { const y = de(c.type === 'titre' ? 'titresMouvement' : 'chantiersTirage'); const r = sitesCites(db, c.type, y, R); places.push(...r.places); lots.push(...r.lots); }
    else { const k = Object.keys(HSV_DOCS).find((h) => HSV_DOCS[h] === c.type); if (k) pl('hsv', de(k)); }
  }
  return { places, lots };
}
// premier site cité hors de ceux de la personne ('' = permis)
function sitesCitesHors(L, c) {
  const p = c.places.find((id) => !sitePermisL(L, id)); if (p) return p;
  const l = c.lots.find((S) => S.length && !S.some((id) => sitePermisL(L, id))); return l ? l[0] : '';
}
const SITES_CITES_MSG = {
  lieux: (s) => `Ce plan est celui du site « ${s} », hors de vos sites.`,
  sechage: (s) => `Ce séchage est sur le site « ${s} », hors de vos sites.`,
  equipements: (s) => `Cet équipement est sur le site « ${s} », hors de vos sites.`,
  contenants: (s) => `Ce contenant est sur le site « ${s} », hors de vos sites.`,
  blocage: (s) => `Ce blocage vise un lot du site « ${s} », hors de vos sites.`,
  projet: (s) => `Ce projet d’assemblage utilise un lot du site « ${s} », hors de vos sites.`,
  chantier: (s) => `Cette cuvée utilise un lot du site « ${s} », hors de vos sites.`,
  lotCite: (s) => `Ce lot est sur le site « ${s} », hors de vos sites.`,
  titre: (s) => `Ce titre de mouvement vise le site « ${s} », hors de vos sites.`,
  doc: (s) => `Ce document est joint à un élément du site « ${s} », hors de vos sites.`,
};
// collection → nature ; les vérifications de la garde des importations (garde, taille) ne comptent pas comme un changement d'un document
const SITES_CITES = [['plansCuverie', 'lieux'], ['plansLieux', 'lieux'], ['sechages', 'sechage'], ['compteursReleves', 'equipements'], ['planMaintenance', 'equipements'], ['soleras', 'contenants'], ['baremes', 'contenants'],
  ['blocages', 'blocage'], ['assemblagesFictifs', 'projet'], ['chantiersTirage', 'chantier'], ['conformiteEcarts', 'lotCite'], ['comptesAttributions', 'lotCite'], ['titresMouvement', 'titre'], ['docs', 'doc', ['garde', 'taille']]];
// raison de ne pas écrire, pour l'écran : la même phrase que le refus ('' = permis)
function siteCitesRaison(db, uid, kind, x, R) {
  const L = sitesLimiteDe(db, uid); if (!L || !x) return ''; let Rx = R; if (!Rx) { try { Rx = getR(db); } catch (e) { Rx = {}; } }
  const s = sitesCitesHors(L, sitesCites(db, kind, x, Rx)); return s ? SITES_CITES_MSG[kind](quaiSiteNom(db, s)) : '';
}
function sitesCitesRefus(avant, apres, L, R) {
  const pareil = (a, b) => JSON.stringify(a) === JSON.stringify(b); const nom = (s) => quaiSiteNom(avant, s) || quaiSiteNom(apres, s);
  for (const [coll, kind, ignore] of SITES_CITES) {
    if (pareil(avant[coll], apres[coll])) continue; const d = diffParId(avant[coll], apres[coll], ignore);
    const voir = (base, x) => { const s = sitesCitesHors(L, sitesCites(base, kind, x, R())); return s ? SITES_CITES_MSG[kind](nom(s)) : ''; };
    for (const x of d.cree) { const m = voir(apres, x); if (m) return m; }
    for (const x of d.modif) {
      if (kind === 'chantier' && pareil((x.avant.cuvees || []).map((c) => c.sources), (x.apres.cuvees || []).map((c) => c.sources))) continue; // chantier commun : dates, prestataire, notes
      const m = voir(avant, x.avant) || voir(apres, x.apres); if (m) return m;
    }
    for (const x of d.suppr) { const m = voir(avant, x); if (m) return m; }
  }
  return pareil(avant.ops, apres.ops) ? '' : sitesLotsSuivent(avant, apres, L, R, nom);
}
// lots et lots finis changés en même temps qu'une opération : ceux qu'elle cite (directement, par une cuve ou par l'opération qui les a
// créés) ; un lot seulement parent ou issu d'un lot cité peut être recalculé, pas renommé ni retiré
function sitesLotsSuivent(avant, apres, L, R, nom) {
  const dl = diffParId(avant.lots, apres.lots); const df = diffParId(avant.lotsFinis, apres.lotsFinis); if (!dl.modif.length && !dl.suppr.length && !df.modif.length && !df.suppr.length) return '';
  const dop = diffParId(avant.ops, apres.ops, OP_MARQUES); const ops = [...dop.cree, ...dop.suppr, ...dop.modif.flatMap((m) => [m.avant, m.apres])]; const idsOps = new Set(ops.map((o) => o.id)); const texte = JSON.stringify(ops);
  const dit = (id) => !!id && texte.includes(JSON.stringify(String(id))); const Rx = R() || {}; const cites = new Set(); const P = (Rx.portions && Object.entries(Rx.portions)) || [];
  P.forEach(([pid, p]) => { if (p && p.lotId && dit(pid)) cites.add(p.lotId); }); Object.entries(Rx.pinfo || {}).forEach(([pid, p]) => { if (p && p.lotId && dit(pid)) cites.add(p.lotId); });
  const LA = (avant.lots || []).filter(Boolean); LA.forEach((l) => { if (dit(l.id) || idsOps.has(l.opId)) cites.add(l.id); });
  const proches = new Set(cites); let n = -1; while (proches.size !== n) { n = proches.size; LA.forEach((l) => { const par = [...(l.parentIds || []), ...(l.sources || []).map((s) => (s && typeof s === 'object' ? s.lotId : s))].filter(Boolean); if (proches.has(l.id)) par.forEach((id) => proches.add(id)); else if (par.some((id) => proches.has(id))) proches.add(l.id); }); }
  const hors = (kind, x) => sitesCitesHors(L, { places: [], lots: [siteElementListe(avant, kind, x, Rx)] }); const meme = (a, b) => ['code', 'designation', 'notes'].every((k) => (a[k] || '') === (b[k] || ''));
  for (const x of [...dl.modif.filter((m) => !(proches.has(m.avant.id) && meme(m.avant, m.apres))).map((m) => m.avant), ...dl.suppr]) { if (cites.has(x.id)) continue; const s = hors('lot', x); if (s) return SITES_MSG.lotSeul(nom(s)); }
  for (const x of [...df.modif.map((m) => m.avant), ...df.suppr]) { if (dit(x.id) || idsOps.has(x.opId) || cites.has(x.sourceLotId)) continue; const s = hors('fini', x); if (s) return SITES_MSG.fini(nom(s)); }
  return '';
}
