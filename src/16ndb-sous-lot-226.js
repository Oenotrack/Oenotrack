/* ============ SOUS-LOT : CORRECTION ET PARTIE DES CUVES D'UN LOT (0.226) ============
   Suite de 16nda. Le sous-lot d'un mutage, d'une gazéification, d'une désalcoolisation ou d'une édulcoration est aussi proposé quand on corrige
   l'opération, et quand elle est saisie sur plusieurs cuves sans prendre tout le lot (un n° par cuve traitée). Case toujours décochée.
   Le sous-lot est le même mélange interne qu'en 0.225 (catSousLotCreer, 16lb), posé juste avant l'opération. Les opérations enregistrées
   ensuite sur la cuve y sont reliées (même vin, nouveau n°) : leurs volumes, leurs dates et leurs notes ne changent pas. Ce qui ne peut pas
   suivre est refusé en le disant, sans rien écrire : le stade ou la revendication de tout le lot changé ensuite, ou du vin du même lot
   versé ensuite dans cette cuve. Sans la case, rien de nouveau n'est refusé. */
const sousLotPid = (R, id) => (id && (R.portions || {})[id] ? id : (R.alias || {})[id] || id || ''); // vin réuni dans une cuve : identifiant d'origine ou de la cuve
// autres cuves du lot, hors celles de la même saisie (avec) ; null si tout le lot est traité
function sousLotAutres(R, portionId, avec) { const A = catSousLotAutres(R, sousLotPid(R, portionId)); if (!A) return null; const x = new Set((avec || []).map((id) => sousLotPid(R, id))); const B = A.filter((p) => !x.has(p.id)); return B.length ? B : null; }
const sousLotApres = (o, ref) => o.date > ref.date || (o.date === ref.date && num(o.seq) > num(ref.seq));
// même objet avec chaque texte égal à a remplacé par b (identifiants uniques) ; l'original n'est pas modifié
const sousLotRemplacer = (x, ids, b) => (typeof x === 'string' ? (ids.has(x) ? b : x) : Array.isArray(x) ? x.map((y) => sousLotRemplacer(y, ids, b)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, sousLotRemplacer(v, ids, b)])) : x);
const sousLotCite = (x, ids) => { const t = JSON.stringify(x) || ''; return [...ids].some((i) => t.includes(`"${i}"`)); };
// opérations enregistrées ensuite sur cette cuve (formulaire d'une correction ou d'une saisie antidatée)
function sousLotSuivantes(db, R, portionId, ref, sauf) { const ids = sousLotIds(R, sousLotPid(R, portionId)); const ex = new Set((sauf || []).filter(Boolean)); return (db.ops || []).filter((o) => o && !ex.has(o.id) && sousLotApres(o, ref) && opRefs(o).portions.some((p) => ids.has(p))).length; }
const sousLotIds = (R, pid) => new Set([pid, ...Object.keys(R.alias || {}).filter((a) => R.alias[a] === pid)]);
// formulaire : plusieurs cuves saisies ensemble, L0 : [cuve] ou [[cuve, opération corrigée]] → { lot, code, autres, portions (cuves qui
// reçoivent un n°), n, avec (toutes), suivantes, multi } ou null ; une opération qui a déjà son sous-lot n'en reçoit pas un second
function sousLotProposeMulti(db, R, sousType, L0, date) {
  if (!SOUS_LOT_OPS.includes(sousType)) return null; const M = (L0 || []).map((x) => (Array.isArray(x) ? x : [x, null])).map(([id, o]) => [sousLotPid(R, id), o || null]).filter(([id]) => (R.portions || {})[id]); const avec = uniq(M.map((x) => x[0]));
  const L = M.filter(([id, o]) => !(o && o.sousLotId) && sousLotAutres(R, id, avec)); if (!L.length) return null; const portions = L.map((x) => x[0]); const j = isoOK(date) ? date : R.upTo || todayISO();
  const lots = uniq(portions.map((x) => R.portions[x].lotId)); const autres = uniq(portions.flatMap((x) => sousLotAutres(R, x, avec).map((y) => contName(db, y.contenantId)))); const sauf = M.flatMap(([, o]) => (o ? [o.id, o.recalageId] : []));
  return { lot: lots.map((id) => (R.lots[id] || {}).code || '').filter(Boolean).join(', '), code: catSousLotCode(db, R, portions[0], j).code, autres, portions, avec, n: portions.length, multi: true, brut: Object.fromEntries((L0 || []).map((x) => (Array.isArray(x) ? x[0] : x)).filter(Boolean).map((id) => [id, sousLotPid(R, id)])),
    suivantes: sum(L, ([id, o]) => sousLotSuivantes(db, R, id, { date: j, seq: o && o.date === j ? o.seq : Infinity }, sauf)) };
}
// choix de sous-lot d'une ligne de la saisie (opsGroupeEnregistrer)
const sousLotLigne = (p, portionId, code) => { const i = p.portions.indexOf(p.brut[portionId] || portionId); return { actif: i >= 0, code: sousLotCodeRang(code, i), avec: p.avec }; };

/* pose le sous-lot juste avant l'opération et y relie les opérations suivantes de la cuve. R0 : état juste avant ; o : { seq (de l'opération),
   exclure: [ids écartés : l'opération, son jaugeage], code } → okr({ op, portionId, lotId, ctx }) ; à terminer par sousLotFinir une fois l'opération écrite */
function sousLotPoser(db, R0, s, pour, o) {
  const pid = sousLotPid(R0, s.portionId); const p = R0.portions[pid]; if (!p) return fail('Cuve introuvable à cette date.', { champ: 'portionId' });
  const code = String(o.code || '').trim(); if (sousLotMemeCode(R0, pid, code)) return fail(SOUS_LOT_MEME, { champ: 'sousLotCode' });
  if (code && codePrisEtape(db, 'cuve', code, [])) return fail(`Le n° de lot « ${code} » existe déjà.`, { champ: 'sousLotCode' });
  const ex = new Set((o.exclure || []).filter(Boolean)); const q = num(o.seq); const R1 = replay(db);
  // créé sur une copie arrêtée juste avant l'opération : les contrôles de volume y voient la cuve telle qu'elle était
  const avant = (db.ops || []).filter((x) => x && !ex.has(x.id) && (x.date < s.date || (x.date === s.date && num(x.seq) < q)));
  const d2 = { ...db, ops: avant, lots: (db.lots || []).slice(), lotsFinis: (db.lotsFinis || []).slice(), alertes: (db.alertes || []).slice(), meta: { ...db.meta } };
  const x = catSousLotCreer(d2, R0, { ...s, portionId: pid, sousLotCode: code }, pour); if (!x.ok) return x;
  const sl = { ...x.op, seq: opSeqAvant(db, s.date, q, [...ex]) }; db.meta.seq = d2.meta.seq; db.meta.opSeq = d2.meta.opSeq; const lo = lotById(d2, x.lotId); db.lots = [...(db.lots || []), lo];
  const ids = sousLotIds(R0, pid); const suite = (db.ops || []).filter((y) => y && !ex.has(y.id) && sousLotApres(y, sl)).map((y) => y.id);
  const S = new Set(suite); db.ops = [...db.ops.map((y) => (y && S.has(y.id) && sousLotCite(y, ids) ? sousLotRemplacer(y, ids, x.portionId) : y)), sl];
  return okr({ op: sl, portionId: x.portionId, lotId: x.lotId, ctx: { R1, sl, L: p.lotId, N: x.lotId, ids, portionId: x.portionId, suite: S, ex, cont: p.contenantId } });
}
const sousLotQui = (db, L) => { const O = uniq(L).map((id) => (db.ops || []).find((o) => o && o.id === id)).filter(Boolean).sort(byDate); return `${O.slice(0, 3).map((o) => `${opNom(o)} du ${fmtDate(o.date)}`).join(', ')}${O.length > 3 ? '…' : ''}`; };
/* fin : n° du vin dans les opérations suivantes et dans les lots qui en viennent, analyses de la cuve et opérations à réaliser (o.par : ses droits) ;
   contrôles → okr ou refus (champ sousLot) ; l'appelant remet la base d'avant sur un refus */
function sousLotFinir(db, c, o) {
  const op = o || {}; const non = (msg) => fail(msg, { champ: 'sousLot' }); let R2 = replay(db); const lotDe = (R, id) => ((R.pinfo || {})[id] || (R.pinfo || {})[(R.alias || {})[id]] || {}).lotId || '';
  // le stade ou la revendication du lot entier a changé ensuite : ce vin ne le suivrait plus
  const stades = ((c.R1.stadeHist || {})[c.L] || []).filter((h) => h && !h.init && c.suite.has(h.opId)).map((h) => h.opId); const decl = db.ops.filter((y) => y && c.suite.has(y.id) && y.lotId === c.L && ['declassement', 'etape'].includes(y.type)).map((y) => y.id);
  if (stades.length || decl.length) return non(`Ce vin ne peut pas recevoir son propre n° ici : le stade ou la revendication de tout le lot a changé ensuite (${sousLotQui(db, [...stades, ...decl])}). Décochez la case, ou donnez-lui un n° par un transfert, « Créer un sous-lot ».`);
  const reunis = [...c.suite].filter((id) => { const y = db.ops.find((z) => z && z.id === id); return y && y.sousType !== 'ouillage' && ((c.R1.fusions || {})[id] || []).length && !((R2.fusions || {})[id] || []).length; });
  if (reunis.length) return non(`Ce vin ne peut pas recevoir son propre n° ici : du vin du même lot y a été réuni ensuite (${sousLotQui(db, reunis)}). Décochez la case.`);
  const casses = opDependantsCasses(db, c.R1, R2, ''); const pris = casses.filter((x) => c.suite.has(x.id)); if (pris.length) return non(`Ce vin ne peut pas recevoir son propre n° ici : ${pris.length} opération(s) enregistrée(s) ensuite ne retrouveraient plus leur vin (${sousLotQui(db, pris.map((x) => x.id))}). Décochez la case.`);
  // n° du vin écrit dans les opérations suivantes
  const L1 = new Set([c.L]); const change = new Set();
  db.ops = db.ops.map((y) => { if (!y || !c.suite.has(y.id) || y.type === 'etape') return y;
    if (Array.isArray(y.sources) && y.sources.some((s) => s && s.lotId === c.L && lotDe(R2, s.portionId) === c.N)) { change.add(y.id); return { ...y, sources: y.sources.map((s) => (s && s.lotId === c.L && lotDe(R2, s.portionId) === c.N ? { ...s, lotId: c.N } : s)) }; }
    const pi = y.portionId || y.sourcePortionId; if (pi && lotDe(R2, pi) === c.N) { change.add(y.id); return sousLotCite(y, L1) ? sousLotRemplacer(y, L1, c.N) : y; } return y; });
  db.ops = db.ops.map((y) => (y && y.lie && change.has(y.lie.origineId) && !y.portionId && sousLotCite(y.lie, L1) ? { ...y, lie: sousLotRemplacer(y.lie, L1, c.N) } : y));
  // lots nés de ce vin : leur origine
  db.lots = db.lots.map((l) => { const y = l && change.has(l.opId) ? db.ops.find((z) => z.id === l.opId) : null; if (!y || !['assemblage', 'tirage'].includes(y.type) || l.id !== y.lotId) return l; const g = {}; (y.sources || []).forEach((s) => { g[s.lotId] = (g[s.lotId] || 0) + num(s.volL); }); return { ...l, parentIds: Object.keys(g), sources: Object.keys(g).map((k) => ({ lotId: k, volL: r2(g[k]) })) }; });
  if ((db.alertes || []).some((a) => a && change.has(a.opId) && a.lotId === c.L)) db.alertes = db.alertes.map((a) => (a && change.has(a.opId) && a.lotId === c.L ? { ...a, lotId: c.N } : a));
  // analyses faites ensuite sur ce vin (jamais celles du jour même : on ne sait pas si elles sont d'avant) et opérations à réaliser
  let analyses = 0; const ecrit = (m) => peutModule(db, op.par || '', m, 'ecriture');
  if (ecrit('analyses')) { const C = new Set(Object.values(R2.pinfo || {}).filter((y) => y && y.lotId === c.N).map((y) => y.contenantId)); const etats = {};
    db.analyses = (db.analyses || []).map((a) => { if (!a || a.lotId !== c.L || !a.contenantId || !C.has(a.contenantId) || !(a.date > c.sl.date)) return a; const R = etats[a.date] || (etats[a.date] = replay(db, a.date)); const P = Object.values(R.portions).filter((y) => y.contenantId === a.contenantId && y.vol > 0.5).map((y) => y.lotId); if (!P.includes(c.N) || P.includes(c.L)) return a; analyses += 1; return { ...a, lotId: c.N }; }); }
  if (ecrit('previsions')) db.previsions = (db.previsions || []).map((y) => (y && y.statut !== 'realisee' && y.statut !== 'annulee' && y.f && c.ids.has(y.f.portionId) ? { ...y, f: sousLotRemplacer(sousLotRemplacer(y.f, c.ids, c.portionId), L1, c.N) } : y));
  R2 = null; return okr({ suivantes: change.size, analyses });
}
// base remise telle qu'avant (refus)
function sousLotSauver(db) { const k = ['ops', 'lots', 'lotsFinis', 'alertes', 'analyses', 'previsions']; const av = Object.fromEntries(k.map((x) => [x, Array.isArray(db[x]) ? db[x].slice() : db[x]])); const m = { ...db.meta }; return (r) => { k.forEach((x) => { if (av[x] !== undefined) db[x] = av[x]; }); db.meta = m; return r; }; }
// suppression dans une saisie groupée : le sous-lot d'une opération part avec elle (reste s'il est repris ensuite)
const opSupprimerSousLot = (db, id, opts) => { const o = (db.ops || []).find((x) => x && x.id === id); return o && o.sousLotId ? opAvecLieesSupprimer(db, id, opts) : opDelete(db, id, opts); };
// n° tapé pour la première cuve : les suivantes à la suite (DS26, DS26-2…) ; '' = n° proposé pour chacune
const sousLotCodeRang = (code, i) => { const c = String(code || '').trim(); return !c || !i ? c : repriseCodeSerie(c, i + 1); };
