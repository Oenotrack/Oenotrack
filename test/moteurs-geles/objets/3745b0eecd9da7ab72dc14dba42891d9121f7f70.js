/* ============ PARTENAIRES : LES SUITES (0.222) ============
   Réponses de l'exploitation du 31/12/2026, à la suite de 31g (acheteurs), 31h (CAF individuelle), 31i (archives) et 31j (centres).
   1. « CAF individuelle » écrit sur le ticket de pesée, le bon de pressoir et le relevé d'apports du partenaire concerné ;
   2. avertissement, jamais un refus, quand du vin en CAF individuelle rejoint celui d'un autre propriétaire : une même cuve, un assemblage, un
      tirage, un marc. À qui est le vin se lit dans sa composition, livraison par livraison (cafiLivraison) : rien n'est gardé ;
   3. compte de vins confiés écrit depuis les pressurages (16yfa) : ops[].compte = { actif } sur un pressurage, mouvements
      comptesMouvements[].lie.rang = 'frac:<fraction>'. Part de chacun d'après les kilos chargés ; cuvée et taille seulement (rebêches, lies et
      bourbes n'y entrent pas) ; un marc chargé d'abord et complété ensuite est relié quand ses volumes arrivent ;
   4. pressage chez un tiers : ops[].pressages[].marcs[].kgTaille (kilos de la taille, compris dans kg), docs[].marcId (bon d'un marc) ;
   5. destRef = { id, nom } sur une sortie, une mise en carton ou une expédition : fiche du destinataire, reconnue à l'enregistrement d'après le
      texte écrit ; elle ne vaut que tant que ce texte est le même (une version antérieure peut changer l'un sans l'autre).
   Une version antérieure garde tous ces champs sans les lire. */

/* ---------- 1. mentions imprimées ---------- */
const CAFI_TICKET = 'CAF individuelle : ces raisins, leurs moûts et leurs vins restent à l’apporteur.';
// une pesée enregistrée est-elle une livraison en CAF individuelle ? (refusée : rien n'est resté)
const cafiPesee = (db, o) => !!(o && o.type === 'apport' && o.apporteurId && !peseeRefusee(o) && cafiLivraison(db, o.apporteurId, o));
// relevé d'apports : livraisons en CAF individuelle et leurs quantités
function cafiReleve(db, rel) {
  const O = new Map((db.ops || []).map((o) => [o && o.id, o])); const ids = new Set(); let kg = 0; let volL = 0;
  ((rel && rel.apports) || []).forEach((r) => { if (r.kind === 'vin' || !cafiLivraison(db, rel.partenaireId, O.get(r.opId))) return; ids.add(r.opId); kg += num(r.kg); volL += r.kind === 'pesee' ? 0 : num(r.volL); });
  return { ids, kg, volL };
}

/* ---------- 2. à qui est un vin : { [partenaire en CAF individuelle]: part, '': part des autres } ---------- */
const cafiPossible = (db) => (db.apporteurs || []).some((a) => cafiDe(a)) || (db.ops || []).some((o) => ctPressages(o).some((p) => p.cas === 'cafi'));
function cafiPondere(L) { const t = sum(L, (x) => num(x.w)); const m = {}; if (!(t > 0)) return { '': 1 }; L.forEach((x) => Object.keys(x.p).forEach((k) => { m[k] = (m[k] || 0) + x.p[k] * num(x.w) / t; })); return m; }
const CAFI_MEMO = new WeakMap();
function cafiPartsLot(db, R, lotId) {
  let M = CAFI_MEMO.get(R); if (!M) { M = {}; CAFI_MEMO.set(R, M); } if (M[lotId]) return M[lotId];
  const l = (R.lots || {})[lotId]; if (!l) return { '': 1 }; M[lotId] = { '': 1 }; // garde anti-cycle
  const S = compSources(R, l).filter((s) => s.lotId !== lotId); let p = { '': 1 };
  if (S.length) p = cafiPondere(S.map((s) => ({ p: cafiPartsLot(db, R, s.lotId), w: s.volL })));
  else if (l.type === 'fraction' && (l.parentIds || []).length && l.apports == null) p = cafiPartsLot(db, R, l.parentIds[0]);
  else if (Array.isArray(l.apports) && l.apports.length) p = cafiPondere(l.apports.map((a) => ({ p: { [a.apporteurId && cafiLivraison(db, a.apporteurId, opDe(db, a.apportId)) ? a.apporteurId : '']: 1 }, w: a.kg })));
  else if (l.origine && sum(Object.values(l.origine.apporteurs || {})) > 0) { const o = opDe(db, l.opId); p = cafiPondere(Object.keys(l.origine.apporteurs).map((id) => ({ p: { [id !== '?' && o && o.type === 'entree_mout' && cafiLivraison(db, id, o) ? id : '']: 1 }, w: l.origine.apporteurs[id] }))); }
  ((R.ouillages || {})[lotId] || []).forEach((o) => { if (o.lotId !== lotId && o.volL > 0) p = cafiPondere([{ p, w: Math.max(0, num(o.avantL)) }, { p: cafiPartsLot(db, R, o.lotId), w: o.volL }]); });
  M[lotId] = p; return p;
}
const CAFI_SEUIL = 0.001;
const cafiProprios = (L) => uniq(L.flatMap((c) => Object.keys(c.p).filter((k) => c.p[k] > CAFI_SEUIL)));
// vins réunis par une saisie, avant qu'elle soit enregistrée. specs : une ou plusieurs opérations de la même saisie ; R : état à leur date, sans elles
//   → [{ quoi: 'cuve' | 'saisie' | 'marc', cid, L: [{ code, p }] }]
function cafiReunions(db, R, specs) {
  const cuves = new Map(); const out = []; const S = (specs || []).filter(Boolean); const videes = new Set();
  const lot = (id) => ({ cle: `l:${id}`, code: ((R.lots || {})[id] || {}).code || '', p: cafiPartsLot(db, R, id) }); const de = (pid) => { const p = pid && (R.portions || {})[pid]; return p ? lot(p.lotId) : null; };
  const verser = (cid, L) => { if (!cid) return; const g = cuves.get(cid) || []; L.filter(Boolean).forEach((c) => { if (!g.some((x) => x.cle === c.cle)) g.push(c); }); cuves.set(cid, g); };
  // une cuve entièrement vidée par la saisie n'est plus une cuve occupée
  S.forEach((s) => { const p = s.portionId && (R.portions || {})[s.portionId]; if (p && ['transfert', 'soutirage', 'debourbage'].includes(s.type) && num(s.volL) >= p.vol - 0.5) videes.add(s.portionId); (s.type === 'assemblage' ? s.sources || [] : []).forEach((x) => { const q = x && (R.portions || {})[x.portionId]; if (q && num(x.volL) >= q.vol - 0.5) videes.add(x.portionId); }); });
  S.forEach((s, i) => {
    if (['transfert', 'soutirage', 'debourbage'].includes(s.type)) verser(s.destId, [de(s.portionId)]);
    else if (s.envoi && s.envoi.destId) verser(s.envoi.destId, [de(s.portionId)]);
    else if (s.type === 'assemblage') { const L = (s.sources || []).map((x) => x && de(x.portionId)).filter(Boolean); const D = uniq([s.destId, ...(s.repartition || []).map((x) => x && x.destId)].filter(Boolean)); if (D.length) D.forEach((c) => verser(c, L)); else out.push({ quoi: 'saisie', cid: '', L }); }
    else if (s.type === 'tirage') out.push({ quoi: 'saisie', cid: '', L: (s.sources || []).map((x) => x && de(x.portionId)).filter(Boolean) });
    else if (s.type === 'pressurage') {
      const A = (s.charges || []).map((c) => ({ c, a: opDe(db, c && c.apportId) })).filter((x) => x.a && num(x.c.kg) > 0).map(({ c, a }) => ({ cle: `a:${a.id}`, code: `pesée n° ${regNum(a) || '?'}`, w: num(c.kg), p: { [cafiPesee(db, a) ? a.apporteurId : '']: 1 } }));
      const enc = s.sousType === 'encuvage'; out.push({ quoi: enc ? 'vendange' : 'marc', cid: '', L: A }); if (A.length) { const m = { cle: `m:${i}`, code: enc ? 'cette vendange' : 'ce marc', p: cafiPondere(A) }; (s.fractions || []).forEach((f) => { if (f && num(f.volL) > 0) verser(f.contenantId, [m]); }); }
    } else if (s.type === 'entree_mout') (s.entrees || []).forEach((e, k) => { if (!e) return; const p = cafiPondere(ligneApporteurs(e, s).map((a) => ({ p: { [a.id && cafiLivraison(db, a.id, s) ? a.id : '']: 1 }, w: a.part }))); (e.dests || []).forEach((d) => { if (d && num(d.volL) > 0) verser(d.contenantId, [{ cle: `e:${i}:${k}`, code: e.numLot || `moût n° ${k + 1}`, p }]); }); });
    else if (s.type === 'reprise' && num(s.volL) > 0) verser(s.contenantId, [{ cle: `r:${i}`, code: (s.lotSpec || {}).code || 'ce vin', p: { '': 1 } }]);
  });
  cuves.forEach((L, cid) => { verser(cid, contParts(R, cid).filter((x) => x.vol > 0.5 && !videes.has(x.portionId)).map((x) => lot(x.lotId))); out.push({ quoi: 'cuve', cid, L: cuves.get(cid) }); });
  return out;
}
// → [{ quoi, cid, clients: [{ pid, nom, siens: [n° de lot] }], autres: [n° de lot] }] : seulement les réunions où un vin en CAF individuelle en rejoint un autre
function cafiMelanges(db, R, specs) {
  if (!R || !cafiPossible(db)) return []; const vus = new Set();
  return cafiReunions(db, R, specs).map((g) => {
    const P = cafiProprios(g.L); const C = P.filter(Boolean); if (g.L.length < 2 || P.length < 2 || !C.length) return null;
    const cle = `${g.quoi}|${g.cid}|${g.L.map((x) => x.cle).sort().join()}`; if (vus.has(cle)) return null; vus.add(cle);
    const codes = (L) => uniq(L.map((x) => x.code).filter(Boolean)); const a = (c, k) => c.p[k] > CAFI_SEUIL;
    return { quoi: g.quoi, cid: g.cid, clients: C.map((pid) => ({ pid, nom: apporteurName(db, pid), siens: codes(g.L.filter((c) => a(c, pid))) })), autres: codes(g.L.filter((c) => a(c, '') || C.filter((k) => a(c, k)).length > 1 || C.length > 1)) };
  }).filter(Boolean);
}

/* ---------- 3. compte de vins confiés depuis un pressurage ---------- */
// 0.224 : l'encuvage compris — sa vendange en cuve entre au compte à son volume estimé
const cafiMarcOk = (o) => !!(o && o.type === 'pressurage');
const CAFI_FRACTIONS = ['cuvee', 'taille'];
// kilos chargés en CAF individuelle, par partenaire : { tot, par: { [partenaire]: kg } }
function cafiMarcKg(db, o) {
  const par = {}; let tot = 0; if (!cafiMarcOk(o)) return { tot, par };
  (o.charges || []).forEach((c) => { const kg = num(c && c.kg); if (!(kg > 0)) return; tot += kg; const a = opDe(db, c.apportId); if (cafiPesee(db, a)) par[a.apporteurId] = (par[a.apporteurId] || 0) + kg; }); return { tot, par };
}
const cafiMarcVolumes = (db, o) => (cafiMarcOk(o) ? (o.fractions || []).filter((f) => f && num(f.volL) > 0 && (o.sousType === 'encuvage' ? f.fractionId === 'vendange' : CAFI_FRACTIONS.includes(fracRole(db, f.fractionId)))) : []);
// livraison notée « vendue à la maison » malgré la CAF individuelle : jamais mise au compte
const cafiAchetee = (db, pid, opId) => { const a = opId && apporteurDe(db, pid); return !!(cafiDe(a) && Array.isArray(a.cafiAchetees) && a.cafiAchetees.includes(opId)); };
// lot où se trouve le moût d'une fraction après la réunion automatique en lot de cuve
function cafiLotSuivi(db, R, o, lotId) { let id = lotId; cuveAutoDe(db, o.id).forEach((x) => { if (x.lotId && ((R.prises || {})[x.id] || []).some((y) => y.lotId === id)) id = x.lotId; }); return id; }
function cafiMarcEffets(db, R, o, clients, mv, attrs) {
  const K = cafiMarcKg(db, o); const parLot = new Map(); if (!(K.tot > 0)) return;
  cafiMarcVolumes(db, o).forEach((f) => { const e = f.lotId && pcLotEtat(db, R, f.lotId); if (!e) return; const cible = cafiLotSuivi(db, R, o, f.lotId);
    clients.forEach((pid) => { const v = pcRond(num(f.volL) * num(K.par[pid]) / K.tot); if (!(v > 0.005)) return; const k = `${pid}|${cible}`; parLot.set(k, { pid, cible, volL: (parLot.get(k) || { volL: 0 }).volL + v });
      mv({ partenaireId: pid, type: 'confie', cat: o.sousType === 'encuvage' ? e.cat : { ...e.cat, nature: 'mout' }, volL: v, rang: `frac:${f.fractionId}`, lotIds: [f.lotId], motif: `${pcOpMotif(o)}${regNum(o) ? ` — marc n° ${regNum(o)}` : ''} — ${fracLabel(db, f.fractionId)}, ${fmt(Math.round(K.par[pid]))} kg` }); }); });
  parLot.forEach((x) => { const e = pcLotEtat(db, R, x.cible); attrs.push({ partenaireId: x.pid, kind: 'lot', id: x.cible, ...(e && x.volL < e.volL - PC_TOLERANCE_L ? { volL: pcRond(x.volL) } : {}) }); });
}
// moûts en CAF individuelle pressés chez un tiers : kilos et centre dits dans le mouvement ('' : rien de noté)
function cafiTiersMotif(db, o, pid, l) {
  if (ctCasPartenaire(o, pid) !== 'cafi') return ''; const V = ctVentilation(o, db); let kg = 0; const C = [];
  ((l && l.parts) || []).forEach((p) => { const x = V.find((y) => y.i === p.i); const a = ligneApporteurs(p.e, o).find((y) => y.id === pid); if (!x || !a) return; kg += x.kg * p.vol / x.vol * a.part; if (!C.includes(x.p.centreId)) C.push(x.p.centreId); });
  return C.length ? `${pcOpMotif(o)} — ${kg > 0 ? `${fmt(Math.round(kg))} kg pressés` : 'pressés'} chez ${C.map((c) => ctNom(db, c)).join(', ')}` : '';
}
// marc chargé sans volumes : ses moûts arrivent avec la correction qui le complète
const cafiMarcACompleter = (db, old) => cafiMarcOk(old) && pcOpCompteActif(old) && !cafiMarcVolumes(db, old).length;
// pressurages au compte d'un client qui ont chargé cette pesée : ils suivent sa correction
const cafiMarcsDe = (db, apportId) => (apportId ? (db.ops || []).filter((o) => cafiMarcOk(o) && (o.charges || []).some((c) => c && c.apportId === apportId) && (pcOpCompteActif(o) || pcMouvsLies(db, 'op', o.id).length || pcApresMouvs(db, 'op', o.id).length)) : []);
function cafiMarcsSuivre(db, L, uid) { if (!pcActif(db)) return okr(); for (const o of L) { const r = pcLieAppliquer(db, 'op', o, { nouveau: false, uid }); if (!r.ok) return r; } return okr(); }
// partenaires en CAF individuelle d'une saisie (f : état du formulaire ; onglets : ceux de la réception de moûts) : [{ pid, nom, client }]
function cafiPartenairesSaisie(db, type, f, onglets) {
  const x = f || {}; let ids = [];
  if (type === 'pressurage') ids = Object.keys(cafiMarcKg(db, { type, charges: x.charges }).par);
  else if (type === 'entree_mout') { const P = x.pressages || {}; ids = uniq((onglets || []).filter((p) => { const c = (P[p.id] || {}).centreId ? P[p.id].cas : ''; return p.apporteurId && (c ? c === 'cafi' : cafiEnCampagne(apporteurDe(db, p.apporteurId), caCampagneDe(isoOK(x.date) ? x.date : todayISO()))); }).map((p) => p.apporteurId)); }
  return ids.map((pid) => ({ pid, nom: apporteurName(db, pid), client: pcClient(pcPartenaire(db, pid)) }));
}

/* ---------- 4. pressage chez un tiers : fiches imprimées, bon d'un marc ---------- */
// marcs d'un onglet du formulaire, en une phrase pour la fiche imprimée → { pid, texte } | null
function ctFichePresse(db, f, tab, pid) {
  const p = ((f && f.pressages) || {})[tab]; if (!p || !p.centreId) return null;
  return { pid: pid || '', texte: [`Pressé chez ${ctNom(db, p.centreId)}`, ...(p.marcs || []).map((m) => [m.num ? `marc ${m.num}` : '', isoOK(m.date) ? fmtDate(m.date) : '', num(m.kg) > 0 ? ctMarcKgTexte(m) : ''].filter(Boolean).join(', ')).filter(Boolean)].join(' · ') };
}
const ctMarcKgTexte = (m) => `${fmt(num(m.kg))} kg${num(m.kgTaille) > 0 ? ` (dont ${fmt(num(m.kgTaille))} kg de taille)` : ''}`;
const ctMarcDocs = (L, partId, marcId) => (L || []).filter((d) => d && !d.archive && d.marcId === marcId && (d.partId || '') === (partId || ''));

/* ---------- 5. archiver plusieurs fiches ---------- */
const ARCHIVE_PLUSIEURS_MAX = 300;
// dernière saisie qui cite chaque fiche : aide à choisir celles qui ne servent plus ; {} pour l'hygiène et la maintenance
function archiveDernieres(db, d) {
  const m = {}; const add = (id, date) => { if (id && isoOK(date) && (!m[id] || date > m[id])) m[id] = date; };
  if (d === 'partenaires') { const idx = partenaireIndex(db); const dest = (x, date) => { const p = destFiche(db, x, idx); if (p) add(p.id, date); };
    (db.ops || []).forEach((o) => { if (!o) return; add(o.apporteurId, o.date); if (o.type === 'entree_mout') (o.entrees || []).forEach((e) => { if (e) ligneApporteurs(e, o).forEach((a) => add(a.id, o.date)); }); if (o.sortie) add(o.sortie.destinataireId, o.date); if (o.type === 'sortie') dest(o, o.date); });
    (db.habillages || []).forEach((h) => { if (h && h.type === 'carton') habExpeditions(h).forEach((e) => dest(e, e.date || h.date)); }); }
  else if (d === 'intrants') (db.arrivages || []).forEach((a) => { if (a) add(a.fournisseurId || (prodOf(db, a.produitId) || {}).fournisseurId, a.date); });
  else if (d === 'centres') (db.ops || []).forEach((o) => ctPressages(o).forEach((p) => add(p.centreId, o.date)));
  return m;
}
function archiverPlusieurs(db, d, ids, o) {
  const L = uniq(ids || []); if (!L.length) return fail('Cochez au moins une fiche.', { champ: 'fiches' }); if (L.length > ARCHIVE_PLUSIEURS_MAX) return fail(`Au plus ${ARCHIVE_PLUSIEURS_MAX} fiches à la fois.`, { champ: 'fiches' });
  if (L.some((id) => !archiveFiche(db, d, id))) return archiveIntrouvable(d); const x = { ...(o || {}), maintenant: (o && o.maintenant) || new Date().toISOString() }; let n = 0;
  for (const id of L) { if (estArchive(archiveFiche(db, d, id))) continue; const r = archiver(db, d, id, x); if (!r.ok) return r; n += 1; } // marque commune : déjà archivée avec sa jumelle
  return n ? okr({ n }) : fail('Ces fiches sont déjà archivées.', { champ: 'fiches' });
}

/* ---------- 6. fiche du destinataire gardée avec la saisie ---------- */
const destTexte = (x) => String((x && x.destinataire) || '').replace(/\s+/g, ' ').trim();
// à l'enregistrement : fiche que ce texte désigne ; texte inchangé et plus reconnu (nom relié retiré) : la fiche d'avant est gardée
function destRefPoser(db, x, avant) {
  if (!x) return x; const t = destTexte(x); const p = t ? partenaireDeNom(db, t) : null; const av = avant && avant.destRef; const garde = !p && t && av && av.nom === t && apporteurDe(db, av.id) ? av : null;
  if (p) x.destRef = { id: p.id, nom: t }; else if (garde) x.destRef = garde; else delete x.destRef; return x;
}
// fiche du destinataire : celle gardée si le texte est encore le même, sinon celle que le texte désigne ; idx : partenaireIndex déjà construit
function destRefFiche(db, ref, texte) { const t = String(texte || '').replace(/\s+/g, ' ').trim(); return ref && ref.id && t && ref.nom === t ? apporteurDe(db, ref.id) : null; }
const destFiche = (db, x, idx) => destRefFiche(db, x && x.destRef, x && x.destinataire) || (idx || partenaireIndex(db))(destTexte(x));
// saisies qui gardent la fiche d'un partenaire comme destinataire, sans que son nom suffise à le dire
const destRefUsage = (db, id) => (db.ops || []).filter((o) => o && o.type === 'sortie' && o.destRef && o.destRef.id === id && o.destRef.nom === destTexte(o)).length + (db.habillages || []).reduce((n, h) => n + (h && h.type === 'carton' ? habExpeditions(h).filter((e) => { const r = e.auto ? h.destRef : e.destRef; return r && r.id === id && r.nom === destTexte(e); }).length : 0), 0);
// de quoi reconnaître la fiche à l'écran : n° interne, identifiant, SIRET
const destIdentite = (a) => (a ? [a.numInterne ? `n° ${a.numInterne}` : '', a.ident || '', partenaireSiret(a) ? `SIRET ${partenaireSiret(a)}` : ''].filter(Boolean).join(' · ') : '');
