/* ============ PLAN DE VINIFICATION : NOM RETENU, MIXTION, RÉCEPTION DE MOÛTS (0.224) ============
   Suites du plan « simple repère » (16sd, 16se) : toujours rien de rempli ni de choisi d'office.
   - nom retenu, à la demande seulement : plansVinif[].nomsRetenus = [{ id (tiré du nom), nom (écrit au plan), produitId, par, le }]. Le produit
     choisi une fois vaut ensuite pour ce nom partout où un plan l'écrit : quantité calculée, « Reprendre », étape reconnue. Le texte du plan ne
     change jamais ; un produit de la cave qui porte exactement ce nom passe toujours avant ; produit archivé ou retiré : le nom redevient
     inconnu ; « Ne plus le retenir » le retire de tous les plans ;
   - cuve de mixtion : étapes nommées « Mixtion », sinon celles du tirage ; sucre, liqueur et levain y entrent par leur préparation, jamais en
     ligne d'intrant ; un adjuvant déjà mis dans la cuve de mixtion n'est plus proposé au tirage qui la prend ;
   - réception de moûts : colonne d'après le cépage, la fraction et la revendication de chaque moût ; étapes « Réception des moûts », sinon la
     première étape prévue ensuite. Lecture seule (ce formulaire n'a pas d'intrants).
   Une version antérieure garde le champ et ne le lit pas. */

/* ---------- nom retenu ---------- */
const planNomCle = (t) => norm(String(t || '')).replace(/\s+/g, ' ').trim();
const planNomsDe = (p) => (p && Array.isArray(p.nomsRetenus) ? p.nomsRetenus.filter((x) => x && x.nom && x.produitId) : []);
// produit retenu pour ce nom : celui du plan lu, sinon celui d'un autre plan ; null s'il n'est plus proposé dans la cave
function planNomRetenu(db, p, texte) {
  const k = planNomCle(texte); if (!k) return null;
  for (const q of [p, ...plansVinifDe(db).filter((y) => y !== p)]) { const x = planNomsDe(q).find((y) => planNomCle(y.nom) === k); if (!x) continue; const pr = (db.produits || []).find((y) => y && y.id === x.produitId); return pr && pr.actif !== false && pr.categorie !== 'sec' ? pr : null; }
  return null;
}
function planNomRetirer(db, k) { let n = 0; (Array.isArray(db.plansVinif) ? db.plansVinif : []).forEach((q) => { if (!planNomsDe(q).some((y) => planNomCle(y.nom) === k)) return; q.nomsRetenus = q.nomsRetenus.filter((y) => !y || planNomCle(y.nom) !== k); if (!q.nomsRetenus.length) delete q.nomsRetenus; n += 1; }); return n; }
function planNomRetenir(db, planId, texte, produitId, uid, maintenant) {
  const k = planNomCle(texte); if (!k) return fail('Aucun nom de produit écrit à cette étape du plan.');
  if (!(db.produits || []).some((x) => x && x.id === produitId)) return fail('Produit introuvable.', { champ: 'produitId' });
  const p = plansVinifMaterialiser(db).find((x) => x && x.id === planId); if (!p) return fail('Plan de vinification introuvable.');
  planNomRetirer(db, k); p.nomsRetenus = [...(Array.isArray(p.nomsRetenus) ? p.nomsRetenus : []), { id: `pn-${hash36(k)}`, nom: planVinifTexte(texte, 160), produitId, par: uid || '', le: maintenant || new Date().toISOString() }];
  return okr();
}
const planNomOublier = (db, texte) => (planNomRetirer(db, planNomCle(texte)) ? okr() : fail('Ce nom n’est plus retenu.'));
// noms retenus qui servent à un plan : les siens, et ceux d'un autre plan qu'il écrit aussi
function planNomsListe(db, p) {
  const ecrits = new Set((p.lignes || []).map((l) => planNomCle(l && l.produit)).filter(Boolean)); const vus = new Set(); const out = [];
  [p, ...plansVinifDe(db).filter((y) => y !== p)].forEach((q) => planNomsDe(q).forEach((x) => { const k = planNomCle(x.nom); if (vus.has(k) || (q !== p && !ecrits.has(k))) return; vus.add(k); const pr = planVinifProd(db, x.produitId); const ok = !!planNomRetenu(db, p, x.nom); out.push({ nom: x.nom, produitId: x.produitId, produit: (pr && pr.nom) || '', valable: ok, ecrit: ecrits.has(k) }); }));
  return out.sort((a, b) => (norm(a.nom) < norm(b.nom) ? -1 : 1));
}

/* ---------- cuve de mixtion ---------- */
const PLANF_RAPPELS = ['alimentation', 'entree_mout', 'mixtion']; // étapes qui se lisent sans jamais se cocher
const planfEstMixtion = (etape) => /^(?:cuve de )?mixtion\b/.test(catCle(etape || ''));
const planfMixtion = (db, lotId, vol, R) => planRepFormeLot(db, 'mixtion', lotId, vol, R) || planRepFormeLot(db, 'tirage', lotId, vol, R);
// tirage pris dans une cuve de mixtion : ce qui y a déjà été mis (même produit, ou même famille pour un produit à choisir) n'est pas repris deux fois
function planfSansMixtion(db, R, x) {
  if (!((R.lots || {})[x.lotId] || {}).mixtion) return x; const P = (R.apps || []).filter((a) => a && a.lotId === x.lotId && a.produitId).map((a) => a.produitId); if (!P.length) return x; const F = new Set(P.map((id) => planVinifExcluFamDe(planVinifProd(db, id))).filter(Boolean));
  return { ...x, lignes: x.lignes.filter((l) => !P.includes(l.produitId)), aChoisir: x.aChoisir.filter((a) => !F.has(catFamilleDevine(a.texte || ''))) };
}

/* ---------- réception de moûts : une réponse par colonne du plan, volumes réunis ---------- */
function planFormeMouts(db, R, f) {
  const P = planRepActifs(db).filter((p) => !planRepExemple(p)); if (!P.length) return []; const M = new Map();
  (f.entrees || []).forEach((e) => {
    const vol = sum((e && e.dests) || [], (d) => num(d && d.volL)); if (!e || !e.cepageId || !(vol > 0)) return; const k = { cepage: e.cepageId, cepages: { [e.cepageId]: 1 }, fraction: e.fractionId || '' }; const qualif = e.qualifId || 'conv';
    const type = e.couleur === 'rouge' ? 'rouge' : champenois(db) ? 'effervescent' : 'blanc_rose'; const ap = ((e.apporteurs || [])[0] || {}).id || e.apporteurId || f.apporteurId || ''; const crit = { ...k, revendication: qualif, cru: e.cruId || '', apporteur: ap };
    const L = P.map((p, i) => ({ p, i, s: planVinifScore(p, crit) })).filter((x) => x.s >= 0 && planVinifPourType(x.p, type)).sort((a, b) => b.s - a.s || a.i - b.i);
    for (const { p } of L) { const c = planVinifColonneDe(db, p, k, qualif); if (!c.col) continue; const cle = `${p.id}|${c.col.key}`; const y = M.get(cle) || { p, col: c.col, vol: 0 }; y.vol += vol; M.set(cle, y); return; }
  });
  return [...M].map(([cle, y]) => {
    const x0 = { plan: y.p, col: y.col, colonne: planRepColonneTexte(y.col), etapes: planRepEtapes(db, y.p, y.col) }; const rec = planRepFormeLot(db, 'entree_mout', '', y.vol, R, x0); const e = rec ? null : x0.etapes.find((z) => z.def); const suite = e && (opPhasesDe(db, e.def.id) || []).includes('mout') ? planRepFormeLot(db, e.opId, '', y.vol, R, x0) : null;
    const r = rec || suite; return r ? { ...r, cle, lotCode: `${y.col.g.label} · ${y.col.f.label}`, ensuite: !rec, lignes: [], aChoisir: [], retenus: [] } : null;
  }).filter(Boolean);
}
