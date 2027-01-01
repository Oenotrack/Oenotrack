/* ============ PLAN DE VINIFICATION : UN REPÈRE, JAMAIS DES OPÉRATIONS CRÉÉES (0.217.0-alpha.1) ============
   Choix validés le 29/12/2026 : plus aucune fenêtre ouverte d'office à la création d'un lot et plus aucune opération « à réaliser » créée par
   le plan. Il se lit à trois endroits : la ligne « Prévu au plan » du formulaire d'une opération (bouton « Reprendre », rien n'est rempli
   d'office), la rubrique repliée « Plan de vinification » des fiches d'un lot et d'une cuve, une ligne par lot dans « Ma journée ».
   - colonne d'un lot (planRepColonne) : celle choisie à la main (lots[].planVinif = { planId, g, r, f, par, le }) si elle existe encore, sinon
     la première qui correspond (variante la plus précise, type de vin) ; un plan d'exemple jamais vérifié n'est pris que s'il a été choisi ;
   - étapes faites (planRepLot) : cochées d'après les opérations du lot et de ses lots d'origine (celles d'un lot d'origine s'arrêtent au
     moment où il a donné naissance au suivant), dans l'ordre du tableau ; même opération du catalogue et même produit ou même famille ; un
     intrant ajouté pendant une autre opération (SO₂ au soutirage…) compte aussi ; chaque ligne d'intrant ne sert qu'une fois ;
     deux passages d'une même opération se partagent d'après les étapes qui les séparent ; un intrant ajouté pendant une autre opération ne
     compte que s'il l'a été avant les étapes suivantes déjà faites ; la prochaine étape suit la dernière faite, sans celles dont le temps est
     passé (débourbage d'un vin fini) ;
   - rien n'est jamais gardé : tout est recalculé depuis l'état rejoué (un index par état R, une réponse par lot).
   Opérations à réaliser créées par les versions d'avant : planRepAnciennes, proposées une seule fois au retrait (settings.planRepere). */

/* ---------- index d'un état rejoué ---------- */
const PLANR_IX = new WeakMap();
function planRepIndex(db, R) {
  let x = PLANR_IX.get(R); if (x) return x;
  const parOp = new Map(); (R.apps || []).forEach((a) => { if (!a || !a.produitId || !a.lotId) return; const L = parOp.get(a.opId); if (L) L.push(a); else parOp.set(a.opId, [a]); });
  x = { ops: new Map((db.ops || []).filter((o) => o && o.id).map((o) => [o.id, o])), apps: parOp, prods: new Map((db.produits || []).filter((p) => p && p.id).map((p) => [p.id, p])), lots: new Map(), colonnes: new Map() };
  PLANR_IX.set(R, x); return x;
}
const planRepRang = (o) => `${o.date || ''}|${String(Math.round(num(o.seq) * 1000)).padStart(14, '0')}`;

/* ---------- plan et colonne d'un lot ---------- */
const planRepExemple = (p) => !!(p && p.exemple && p.aVerifier !== false);
const planRepActifs = (db) => plansVinifDe(db).filter((p) => p.actif !== false);
const planRepColonneTexte = (c) => (c ? `${c.g.label} · ${c.r.label} · ${c.f.label}` : '');
// → null (lot inconnu) | { plan, col, choisi, propose (plan qui conviendrait, colonne à choisir), groupe, revendication, fraction }
function planRepColonne(db, R, lotId) {
  const l = R && R.lots && R.lots[lotId]; if (!l) return null; const ix = planRepIndex(db, R); if (ix.colonnes.has(lotId)) return ix.colonnes.get(lotId);
  const P = planRepActifs(db); let out = null; const ch = l.planVinif && typeof l.planVinif === 'object' ? l.planVinif : null;
  if (ch) { const p = P.find((x) => x.id === ch.planId); const col = p ? planVinifColonnes(p).find((c) => c.g.id === ch.g && c.r.id === ch.r && c.f.id === ch.f) : null; if (col) out = { plan: p, col, choisi: true, propose: p }; }
  if (!out && P.some((p) => !planRepExemple(p))) {
    const type = lotTypeVin(db, R, lotId); const L = planVinifPourLotChoix(db, R, lotId).proposes.filter((p) => !planRepExemple(p) && planVinifPourType(p, type));
    for (const p of L) { const c = planVinifColonnePourLot(db, R, p, lotId); if (c.col) { out = { plan: p, col: c.col, choisi: false, propose: p }; break; } if (!out) out = { plan: null, col: null, choisi: false, propose: p, groupe: c.groupe, revendication: c.revendication, fraction: c.fraction }; }
  }
  out = out || { plan: null, col: null, choisi: false, propose: null }; ix.colonnes.set(lotId, out); return out;
}
// plan et colonne choisis à la main pour un lot ; x = null : retour au choix automatique
function planRepChoisir(db, lotId, x, uid, maintenant) {
  const l = (db.lots || []).find((y) => y && y.id === lotId); if (!l) return fail('Lot introuvable.');
  if (!x) { delete l.planVinif; return okr(); }
  const p = planRepActifs(db).find((y) => y.id === x.planId); if (!p) return fail('Choisissez un plan de vinification.', { champ: 'planId' });
  for (const [k, liste, quoi] of [['g', 'groupes', 'Choisissez le groupe de cépages.'], ['r', 'revendications', 'Choisissez la revendication.'], ['f', 'fractions', 'Choisissez la fraction.']]) if (!planVinifListe(p[liste]).some((y) => y.id === x[k])) return fail(quoi, { champ: k });
  l.planVinif = { ...(l.planVinif && typeof l.planVinif === 'object' ? l.planVinif : {}), planId: p.id, g: x.g, r: x.r, f: x.f, par: uid || '', le: maintenant || new Date().toISOString() }; return okr();
}

/* ---------- étapes : ce que chacune attend ---------- */
const PLANR_EQUIV = { debourbage_froid: 'debourbage' };
const planRepOpId = (id) => { const x = opFusionVers(id); return PLANR_EQUIV[x] || x; };
// produit de la cave écrit en toutes lettres sur la ligne du plan (plan repris d'un tableur) : même nom, ou seul produit dont le nom y figure
function planRepProduitTexte(db, t) {
  const n = norm(String(t || '')).trim(); if (n.length < 3) return null; const L = (db.produits || []).filter((p) => p && p.id && p.actif !== false && p.categorie !== 'sec' && p.nom);
  const m = L.filter((p) => norm(p.nom).trim() === n); if (m.length) return m.length === 1 ? m[0] : null;
  const d = L.filter((p) => { const k = norm(p.nom).trim(); return k.length >= 4 && ` ${n} `.includes(` ${k} `); }); return d.length === 1 ? d[0] : null;
}
// étapes de la colonne, dans l'ordre : { cle, rang, ligne, section, etape, produit, valeur, opId, def, items [{ produitId, nom, unite, hl: { v, base } | null, so2? }], familles }
function planRepEtapes(db, p, col) {
  const cle = (l) => planVinifCle(l.etendue, col);
  return planVinifEtapes(db, null, p, col, 0).map((e, i) => {
    const l = e.ligne; const doses = planVinifDosesDe(l, cle(l)); let items = doses.map((x) => { const pr = planVinifProd(db, x.produitId); return pr ? { produitId: pr.id, nom: pr.nom, unite: pr.unite, dose: x, hl: planVinifDoseHL(x) } : null; }).filter(Boolean);
    const d = planVinifDose(e.valeur); const so2 = String(e.valeur).match(/(\d+(?:[.,]\d+)?)\s*g\s*\/\s*hl?\s+(?:de\s+)?so\s*[2₂]/i); let texte = null;
    if (!items.length) { const exact = planRepProduitTexte(db, l.produit); const pr = exact || planNomRetenu(db, p, l.produit); /* 0.224 : nom retenu (16sf) */ if (pr) items = [{ produitId: pr.id, nom: pr.nom, unite: pr.unite, texte: true, ...(exact ? {} : { retenu: true }), hl: d ? { v: d.parL * 100, base: d.base } : null, ...(so2 ? { so2: num(so2[1]) } : {}) }]; else texte = d ? { hl: { v: d.parL * 100, base: d.base } } : so2 ? { so2: num(so2[1]) } : null; }
    const fam = uniq([...items.map((x) => planVinifExcluFamDe(planVinifProd(db, x.produitId))), catFamilleDevine(l.produit || '')].filter(Boolean));
    return { cle: l.id, rang: i + 1, ligne: l, section: e.section, etape: l.etape, produit: l.produit || '', valeur: e.valeur, opId: e.opId ? planRepOpId(e.opId) : planfEstMixtion(l.etape) ? 'mixtion' : '', def: PLANF_RAPPELS.includes(e.opId) ? null : e.def, /* 0.222 : le levain n'est pas un lot, son étape reste un rappel (elle ne se coche pas) */ items, texte, familles: fam };
  });
}

/* ---------- opérations du lot et de ses lots d'origine ---------- */
// lots d'origine → rang de l'opération qui a donné naissance au lot suivant (les opérations d'après ne concernent plus ce vin)
function planRepOrigines(R, ix, lotId) {
  const M = new Map(); const FIN = '9999';
  const voir = (id, lim) => { const cur = M.get(id); if (cur !== undefined && cur >= lim) return; M.set(id, lim); const l = R.lots[id]; if (!l) return; const o = l.opId ? ix.ops.get(l.opId) : null; const r = o ? planRepRang(o) : `${l.date || ''}|~`; const suite = r < lim ? r : lim;
    uniq([...(l.parentIds || []), ...(l.sources || []).map((s) => s && s.lotId)].filter(Boolean)).forEach((p) => { if (p !== id) voir(p, suite); }); };
  voir(lotId, FIN); return M;
}
// → [{ op, rang, id (opération du catalogue), lotId, lignes [{ produitId, nom, famille, qty, unite, dose, so2, pris }], pris }] dans l'ordre
function planRepFaits(db, R, ix, lotId) {
  const M = planRepOrigines(R, ix, lotId); const vus = new Map();
  M.forEach((lim, id) => ((R.opsByLot || {})[id] || []).forEach((oid) => { const o = ix.ops.get(oid); if (!o || o.lie) return; const r = planRepRang(o); if (r > lim) return; const v = vus.get(oid); if (!v || id === lotId) vus.set(oid, { op: o, rang: r, lotId: id }); }));
  return [...vus.values()].sort((a, b) => (a.rang < b.rang ? -1 : a.rang > b.rang ? 1 : 0)).map((x) => {
    const parP = new Map(); (ix.apps.get(x.op.id) || []).filter((a) => M.has(a.lotId)).forEach((a) => { const p = ix.prods.get(a.produitId); if (!p || p.categorie === 'sec') return; const k = `${a.produitId}|${a.portionId || ''}`; const y = parP.get(a.produitId);
      if (!y) parP.set(a.produitId, { k, produitId: p.id, nom: p.nom, famille: planVinifExcluFamDe(p), qty: num(a.qty), unite: p.unite, dose: a.dose == null ? null : num(a.dose), so2: num(a.so2) / 10, pris: false }); else if (y.k === k) { y.qty += num(a.qty); if (a.dose != null) y.dose = num(y.dose) + num(a.dose); y.so2 += num(a.so2) / 10; } });
    return { ...x, id: planRepOpId(x.op.sousType || x.op.type), lignes: [...parP.values()], pris: false };
  });
}
const planRepScore = (e, l) => (e.items.some((x) => x.produitId === l.produitId) ? 3 : e.produit && norm(l.nom).length >= 4 && norm(e.produit).includes(norm(l.nom)) ? 2 : l.famille ? (e.familles.includes(l.famille) ? 1 : 0) : 0.5);
// ce que l'opération f apporte à l'étape e : lignes d'intrants retenues, [] (l'opération elle-même suffit) ou null
function planRepCouvre(e, f) {
  const libres = f.lignes.filter((l) => !l.pris); const attendu = e.items.length || e.familles.length;
  if (f.id !== e.opId) { // intrant ajouté pendant une autre opération : seulement pour une étape qui est l'ajout de cet intrant
    if (!PLANV_EXCLU_FAMILLES[e.opId]) return null; const F = e.familles.length ? e.familles : [PLANV_EXCLU_FAMILLES[e.opId]];
    const L = libres.filter((l) => e.items.some((x) => x.produitId === l.produitId)); if (L.length) return L; const u = libres.find((l) => l.famille && F.includes(l.famille)); return u ? [u] : null;
  }
  if (!f.lignes.length) return f.pris ? null : [];
  if (!attendu) return libres.length ? [libres[0]] : f.pris ? null : [];
  const exacts = libres.filter((l) => e.items.some((x) => x.produitId === l.produitId)); if (exacts.length) return exacts;
  const T = libres.map((l) => ({ l, s: planRepScore(e, l) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s); return T.length ? [T[0].l] : null;
}
// dose réelle à côté de la dose prévue, par hectolitre ; écart en % quand les deux se comparent
function planRepCompare(e, l) {
  const it = e.items.find((x) => x.produitId === l.produitId); const t = it || (!e.items.length ? e.texte : null); const base = ['g', 'kg'].includes(l.unite) ? 'g' : doseUnit(l.unite) ? 'mL' : '';
  const o = { produitId: l.produitId, nom: l.nom, qty: r3(l.qty), unite: l.unite, dose: l.dose, prevu: null, unitePrevue: '', ecart: null, autre: !!(e.items.length && !it) };
  if (t && t.so2 && l.so2 > 0) { o.prevu = t.so2; o.reel = r3(l.so2); o.unitePrevue = 'so2'; } else if (t && t.hl && t.hl.base === base && l.dose > 0) { o.prevu = r3(t.hl.v); o.reel = r3(l.dose); o.unitePrevue = `${base}/hL`; }
  if (o.prevu > 0) { const x = Math.round(((o.reel - o.prevu) / o.prevu) * 100); o.ecart = x === 0 ? 0 : x; } return o;
}
// étape dont le temps est passé : le vin n'est plus à la phase où elle se fait (opérations du catalogue : moût, fermentation, vin) ; une étape
// valable à plusieurs phases prend celle des étapes qui la suivent (un sulfitage avant le débourbage se fait sur moût)
function planRepPhases(db, S, phase) {
  const lot = OP_PHASES_IDS.indexOf(phase); const B = S.map((e) => { const L = (opPhasesDe(db, e.def.id) || []).map((x) => OP_PHASES_IDS.indexOf(x)); return L.length ? [Math.min(...L), Math.max(...L)] : [0, 3]; });
  let bas = 0; const bases = B.map(([m]) => { bas = Math.max(bas, m); return bas; }); let haut = 3; for (let i = S.length - 1; i >= 0; i -= 1) { haut = Math.min(haut, B[i][1]); S[i].passee = !S[i].fait && lot > Math.max(haut, bases[i]); }
}
/* → { lotId, plan, col, colonne, choisi, propose…, etapes [{ …, fait: { opId, date, lotId, lignes } | null, sautee }], n (étapes reliées à une
   opération), faites, prochaine } ; plan null : aucun plan ne correspond (propose = plan dont il reste à choisir la colonne) */
function planRepLot(db, lotId, R0) {
  const R = R0 || getR(db); const k = planRepColonne(db, R, lotId); if (!k) return null; const ix = planRepIndex(db, R); if (ix.lots.has(lotId)) return ix.lots.get(lotId);
  const out = { lotId, ...k, colonne: planRepColonneTexte(k.col), etapes: [], n: 0, faites: 0, prochaine: null }; ix.lots.set(lotId, out); if (!k.col) return out;
  const E = planRepEtapes(db, k.plan, k.col); const F = planRepFaits(db, R, ix, lotId); const ident = (e) => `${e.opId}|${e.familles.join()}|${e.familles.length ? '' : e.items.map((x) => x.produitId).join()}`;
  // 1. étapes prévues une seule fois ; 2. étapes répétées, chacune entre les étapes qui la séparent des autres passages ; 3. intrant ajouté
  //    pendant une autre opération, jamais après une étape suivante déjà faite (un SO₂ de soutirage ne vaut pas le sulfitage d'avant levurage)
  E.forEach((e) => { e.fait = null; }); const voisine = (e, i, pas) => { for (let j = i + pas; j >= 0 && j < E.length; j += pas) if (ident(E[j]) === ident(e)) return j; return -1; };
  const entre = (e, i, j) => E.slice(Math.min(i, j) + 1, Math.max(i, j)).filter((x) => x.fait && x.opId !== e.opId).map((x) => x.fait.rang).sort();
  const autres = (e, i, j) => E.slice(Math.min(i, j) + 1, Math.max(i, j)).some((x) => x.def && x.opId !== e.opId);
  const poser = (e, ok, meme) => { for (const f of F) { if ((f.id === e.opId) !== meme || !ok(f.rang)) continue; const L = planRepCouvre(e, f); if (!L) continue; f.pris = true; L.forEach((l) => { l.pris = true; }); e.fait = { opId: f.op.id, date: f.op.date, rang: f.rang, lotId: f.lotId, autreOp: meme ? '' : opNom(f.op), lignes: L.map((l) => planRepCompare(e, l)) }; return; } };
  const T = E.map((e, i) => ({ e, i, av: e.def ? voisine(e, i, -1) : -1, ap: e.def ? voisine(e, i, 1) : -1 })).filter((x) => x.e.def); const seule = (x) => x.av < 0 && x.ap < 0;
  const C = planCoches(R, k.plan, planRepOrigines(R, ix, lotId)); // 0.226 : étapes notées faites à la main (16sg) — un passage répété d'abord, sinon après l'opération qui l'a faite
  T.filter((x) => !seule(x)).forEach((x) => { const c = C.get(x.e.cle); if (c) x.e.fait = c; }); T.filter(seule).forEach((x) => poser(x.e, () => true, true)); E.forEach((e) => { if (!e.fait && C.has(e.cle)) e.fait = C.get(e.cle); });
  const bornes = (x) => { let bas = ''; if (x.av >= 0 && autres(x.e, x.i, x.av)) { const R1 = entre(x.e, x.i, x.av); if (!R1.length) return null; [bas] = R1; } const R2 = x.ap >= 0 ? entre(x.e, x.i, x.ap) : []; return { bas, haut: R2.length ? R2[R2.length - 1] : '~' }; };
  T.filter((x) => !seule(x) && !x.e.fait).forEach((x) => { const y = bornes(x); if (y) poser(x.e, (r) => r > y.bas && r < y.haut, true); });
  T.filter((x) => !x.e.fait).forEach((x) => { const y = seule(x) ? { bas: '', haut: '~' } : bornes(x); if (!y) return; const suite = E.slice(x.i + 1).filter((z) => z.fait).map((z) => z.fait.rang).sort()[0] || '~'; poser(x.e, (r) => r > y.bas && r < y.haut && r <= suite, false); });
  const S = E.filter((e) => e.def); let der = -1; S.forEach((e, i) => { if (e.fait) der = i; e.no = i + 1; }); planRepPhases(db, S, opPhaseLot(db, R, lotId)); S.forEach((e, i) => { e.sautee = !e.fait && (i < der || e.passee); });
  Object.assign(out, { etapes: E, n: S.length, faites: S.filter((e) => e.fait).length, prochaine: S.find((e, i) => i > der && !e.passee) || null }); return out;
}
// quantités d'une étape pour un volume : [{ produitId?, nom, qty, unite }]
function planRepQuantites(e, volL) {
  if (e.items.length) return e.items.map((x) => { let q = null; const u = x.unite; const fac = x.hl ? (x.hl.base === 'g' ? { g: 1, kg: 1000 }[u] : { mL: 1, cL: 10, L: 1000 }[u]) : 0; if (fac && num(volL) > 0) q = r3((x.hl.v * num(volL)) / 100 / fac); return { produitId: x.produitId, nom: x.nom, qty: q, unite: u, so2: x.so2 || 0 }; });
  const q = planVinifQuantite(e.valeur, volL); return q ? [{ produitId: '', nom: '', qty: q.qte, unite: q.unite }] : [];
}
// étape ouverte à la saisie : opération et cuve la plus pleine du lot (ou la cuve demandée), jamais une création
function planRepOuvrir(db, R, e, lotId, contId) {
  if (!e || !e.def || ['encuvage', 'mise_bouteille'].includes(e.def.id)) return null; const P = Object.values(R.portions || {}).filter((p) => p.lotId === lotId && p.vol > 0.5 && (!contId || p.contenantId === contId)).sort((a, b) => b.vol - a.vol)[0]; if (!P) return null;
  if (e.def.id === 'tirage') return { type: 'tirage', preset: { sources: [{ portionId: P.id, volL: '' }] } }; // 0.222
  return { type: e.def.id, preset: e.def.base === 'etape' ? { lotId, ...(e.def.stadeAuto && e.def.stadeAuto.actif ? { newStade: e.def.stadeAuto.stade } : {}) } : { portionId: P.id } };
}

/* ---------- formulaire d'une opération : « Prévu au plan » ---------- */
const planRepVolume = (f) => (f && f.destId !== undefined && Array.isArray(f.lignes) && num(f.volL) > 0 ? num(f.volL) : 0); // mouvement : dose rapportée au vin déplacé (0.222)
/* opération catId sur la cuve portionId : l'étape prévue (la première pas encore faite, sinon la dernière) et les lignes qui la suivent dans la
   même étape (un produit par ligne) → { planNom, colonne, lotCode, etapes [{ etape, produit, valeur, quantites }], rang, nb, fait, volL, lignes
   (pour « Reprendre » : produit, lot du fournisseur à la date la plus proche, quantité) } ou null */
function planRepForme(db, catId, portionId, date, R0, vol) { // vol (0.222) : volume déplacé par un mouvement ; sinon toute la cuve
  if (!catId || !portionId) return null; const R = R0 || getR(db, date || todayISO()); const po = R.portions && R.portions[portionId]; if (!po || !po.lotId) return null;
  return planRepFormeLot(db, catId, po.lotId, num(vol) > 0 ? num(vol) : num(po.vol), R);
}
// 0.222 : même réponse pour un lot et un volume donnés (formulaires propres, 16se) ; x0 : étapes déjà calculées (vendange pas encore encuvée)
function planRepFormeLot(db, catId, lotId, volL, R, x0) {
  const x = x0 || planRepLot(db, lotId, R); if (!x || !x.col) return null; const id = planRepOpId(catId); const levain = PLANF_RAPPELS.includes(id); const L = x.etapes.filter((e) => (e.def || levain) && e.opId === id); if (!L.length) return null;
  const cur = L.find((e) => !e.fait) || L[L.length - 1]; const i = x.etapes.indexOf(cur); const G = levain ? L.slice() : [cur]; for (let j = i + 1; j < x.etapes.length && !levain; j += 1) { const e = x.etapes[j]; if (e.opId !== id || norm(e.etape) !== norm(cur.etape) || e.section !== cur.section || !!e.fait !== !!cur.fait) break; G.push(e); }
  const lignes = [];
  G.forEach((e) => planRepQuantites(e, volL).forEach((q) => {
    if (!q.produitId) return; let qty = q.qty; const pr = planVinifProd(db, q.produitId) || {};
    if (qty == null && q.so2) { const t = so2Teneur(pr); if (t) qty = r3((q.so2 * volL) / 100 / t); }
    if (!lignes.some((y) => y.produitId === q.produitId)) lignes.push({ produitId: q.produitId, arrivageId: planRepArrivage(db, R, q.produitId), qty: qty == null ? '' : planfQte(qty) });
  }));
  const rangs = L.filter((e) => !(x.etapes[x.etapes.indexOf(e) - 1] && x.etapes[x.etapes.indexOf(e) - 1].opId === id)); const rang = rangs.indexOf(rangs.filter((e) => x.etapes.indexOf(e) <= i).slice(-1)[0]) + 1;
  return { planId: x.plan.id, planNom: x.plan.nom, colonne: x.colonne, lotId, lotCode: (R.lots[lotId] || {}).code || '', volL, rang, nb: levain ? 1 : rangs.length, fait: cur.fait ? { date: cur.fait.date } : null, lignes, retenus: G.flatMap((e) => e.items.filter((q) => q.retenu).map((q) => ({ cle: e.cle, texte: e.produit, produitId: q.produitId, nom: q.nom }))), aChoisir: planRepAChoisir(db, G, volL), etapes: G.map((e) => ({ cle: e.cle, etape: e.etape, produit: e.produit, valeur: e.valeur, quantites: planRepQuantites(e, volL).map((q) => { const l = lignes.find((y) => y.produitId && y.produitId === q.produitId); return { ...q, qty: q.qty == null && l && l.qty !== '' ? num(l.qty) : q.qty }; }) })) };
}
// lot du fournisseur proposé : encore en stock, la DDM la plus proche
function planRepArrivage(db, R, produitId) { const ar = (db.arrivages || []).filter((y) => y && y.produitId === produitId && arrivalRest(R, y) > 0).sort((u, v) => ((u.dluo || '9999') < (v.dluo || '9999') ? -1 : 1))[0]; return ar ? ar.id : ''; }
// « Reprendre » : produits du plan mis dans les intrants du formulaire ; un produit déjà saisi garde son lot du fournisseur, les autres lignes restent
function planRepReprendre(lignes, prevues) {
  const L = (Array.isArray(lignes) ? lignes : []).filter((x) => x && x.produitId).map((x) => ({ ...x }));
  (prevues || []).forEach((p) => { const x = L.find((y) => y.produitId === p.produitId); if (x) { if (p.qty !== '') x.qty = p.qty; if (!x.arrivageId) x.arrivageId = p.arrivageId; } else L.push({ ...p }); }); return L;
}
const planRepRepris = (lignes, prevues) => (prevues || []).length > 0 && prevues.every((p) => { const q = (Array.isArray(lignes) ? lignes : []).filter((y) => y && y.produitId === p.produitId); return q.length > 0 && (p.qty === '' || Math.abs(sum(q, (y) => num(y.qty)) - num(p.qty)) <= Math.max(0.001, num(p.qty) * 0.001)); });

/* ---------- « Ma journée » : prochaine étape prévue de chaque lot ---------- */
// lots nés dans la campagne en cours, en cuve, dont une colonne du plan correspond ; une opération déjà datée dans « À réaliser » suffit
function journeePlan(db, R, jour) {
  if (!planRepActifs(db).some((p) => !planRepExemple(p)) && !(db.lots || []).some((l) => l && l.planVinif)) return [];
  const camp = campOf(db, jour); if (!camp) return []; const prevues = new Set(); const parLot = {};
  (db.previsions || []).forEach((p) => { if (!p || p.statut !== 'prevue' || p.sansDate) return; const f = p.f || {}; const po = R.portions[f.portionId] || (R.pinfo || {})[f.portionId]; const lot = f.lotId || (po && po.lotId); if (lot) prevues.add(`${lot}|${planRepOpId(f.sousType || p.type)}`); });
  Object.values(R.portions).forEach((p) => { if (p.vol > 0.5) (parLot[p.lotId] = parLot[p.lotId] || []).push(p); }); const out = [];
  Object.keys(parLot).forEach((id) => {
    const l = R.lots[id]; if (!l || !isoOK(l.date) || l.date < camp.debut || l.date > jour || lotEstTire(R, l)) return; const x = planRepLot(db, id, R); const e = x && x.prochaine; if (!e || prevues.has(`${id}|${e.opId}`)) return;
    const ps = parLot[id].slice().sort((a, b) => b.vol - a.vol); out.push({ cle: `pl:${id}`, sorte: 'plan', lotId: id, contId: ps[0].contenantId, nbCuves: ps.length, ligneId: e.cle, planId: x.plan.id, opId: e.def.id, etape: e.etape, produit: e.produit, valeur: e.valeur, no: e.no, nb: x.n, tone: 'info', tri: norm(l.code || '') });
  });
  return out.sort(journeeTri);
}

/* ---------- opérations à réaliser créées par le plan (versions d'avant) ---------- */
/* encore telles que le plan les a créées : jamais datées (sansDate), consigne du plan intacte — toute modification depuis le formulaire vide
   « notes » et enregistre l'état complet de la saisie (multi, mouvs) —, sans opérateur, sans groupe, sans fiche imprimée ni document joint.
   Dans le doute l'opération reste. */
function planRepAncienne(db, p, docs) {
  if (!p || p.statut !== 'prevue' || !p.plan || !p.schema || !p.schema.plan || p.sansDate !== true) return false; const f = p.f || {};
  return !!p.notes && p.notes === f.notes && f.date === p.date && !p.groupe && !p.ficheOrdre && !f.multi && !f.mouvs && !f.btLots && !(f.operateurs || []).length && !Object.keys(f.champs || {}).some((k) => { const v = f.champs[k]; return v !== '' && v != null && v !== false && !(Array.isArray(v) && !v.length); }) && !(docs || docsOf(db, 'prev', p.id)).length;
}
const planRepDuPlan = (p) => !!p && p.statut === 'prevue' && !!((p.schema && p.schema.plan) || p.plan);
// → null (déjà décidé, ou rien) | { ids, n, gardees (venues du plan mais modifiées, datées, attribuées… : jamais retirées) }
function planRepAnciennes(db) {
  if (((db.settings || {}).planRepere || {}).anciennes) return null; const P = (db.previsions || []).filter(planRepDuPlan); if (!P.length) return null;
  const docs = new Set((db.docs || []).filter((d) => d && d.cible && d.cible.type === 'prev').map((d) => d.cible.id)); const L = P.filter((p) => planRepAncienne(db, p, docs.has(p.id) ? [1] : [])); return L.length ? { ids: L.map((p) => p.id), n: L.length, gardees: P.length - L.length } : null;
}
function planRepAnciennesDecider(db, retirer, uid, maintenant) {
  const x = planRepAnciennes(db); if (!x) return fail('Il n’y a plus d’opération à réaliser venue du plan de vinification.');
  if (retirer) { const S = new Set(x.ids); db.previsions = db.previsions.filter((p) => !p || !S.has(p.id)); }
  db.settings = db.settings || {}; db.settings.planRepere = { ...(db.settings.planRepere || {}), anciennes: { choix: retirer ? 'retirees' : 'gardees', n: x.n, par: uid || '', le: maintenant || new Date().toISOString() } };
  return okr({ n: x.n, gardees: x.gardees });
}
