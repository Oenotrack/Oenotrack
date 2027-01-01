/* ============ « PRÉVU AU PLAN » DANS LES FORMULAIRES PROPRES ; PRODUIT D'UN TABLEUR À CHOISIR (0.222) ============
   Suites demandées le 31/12/2026 du plan de vinification « simple repère » (16sd) — toujours rien de rempli ni de créé d'office :
   - planFormePropre : ce que le plan prévoit pour un formulaire propre (mise en flacons, tirage, mutage, encuvage, écoulage et pressurage des
     marcs, cuve close, suivi du levain), une réponse par lot visé ; planFormeReprise : ce que « Reprendre » mettrait dans ce formulaire, et
     seulement dans des champs qu'il montre ;
   - planRepAChoisir / planRepProches : le plan nomme un produit qui n'est pas exactement celui de la cave (plan venu d'un tableur) → produits
     les plus proches, dans l'ordre, sans jamais en retenir un : la personne choisit ;
   - planFormeAutres : la même chose pour chaque contenant d'une saisie sur plusieurs contenants. */

/* ---------- produit nommé autrement dans le plan ---------- */
const PLANF_PROCHES_MAX = 5; const PLANF_PROCHE_MIN = 0.45;
const PLANF_MOTS_VIDES = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'et', 'en', 'au', 'aux', 'ou', 'a', 'l', 'd', 'g', 'kg', 'ml', 'cl', 'hl']);
const planfQte = (q) => String(q).replace('.', ','); // quantité écrite dans un formulaire : forme française
const planfMots = (t) => catCle(t || '').split(' ').filter((m) => m && !PLANF_MOTS_VIDES.has(m));
// ressemblance de deux mots (0 à 1) : mêmes lettres, début commun, paires de lettres communes (« Lysis » et « Lyzis »)
function planfMotProche(a, b) {
  if (a === b) return 1; const [c, l] = a.length < b.length ? [a, b] : [b, a]; if (/\d/.test(a) || /\d/.test(b)) return a.replace(/\D/g, '') === b.replace(/\D/g, '') && c.length >= 3 && l.includes(c) ? 0.8 : 0;
  if (c.length >= 4 && l.startsWith(c)) return 0.8; if (c.length < 4) return 0;
  const P = (s) => { const o = []; for (let i = 0; i < s.length - 1; i += 1) o.push(s.slice(i, i + 2)); return o; }; const A = P(a); const B = P(b); let n = 0; A.forEach((x) => { const i = B.indexOf(x); if (i >= 0) { n += 1; B.splice(i, 1); } });
  const s = (2 * n) / (a.length + b.length - 2); return s >= 0.6 ? s : 0;
}
function planfNomProche(t, nom) {
  const A = planfMots(t); const B = planfMots(nom); if (!A.length || !B.length) return 0; const moy = (X, Y) => sum(X, (x) => Math.max(...Y.map((y) => planfMotProche(x, y)))) / X.length;
  return moy(A, B) * 0.6 + moy(B, A) * 0.4;
}
// produits de la cave les plus proches de ce que dit le plan, le plus proche d'abord → [{ produitId, nom, unite, score, raison: 'nom' | 'famille' }]
function planRepProches(db, texte, opId, max) {
  const fam = catFamilleDevine(texte || '') || PLANV_EXCLU_FAMILLES[opId] || ''; const out = [];
  (db.produits || []).forEach((p) => {
    if (!p || !p.id || !p.nom || p.actif === false || p.categorie === 'sec') return; const n = planfNomProche(texte, p.nom); const f = fam && planVinifExcluFamDe(p) === fam ? 1 : 0; if (n < PLANF_PROCHE_MIN && !f) return;
    out.push({ produitId: p.id, nom: p.nom, unite: p.unite, score: Math.round((n + f * 0.3) * 1000) / 1000, raison: n >= PLANF_PROCHE_MIN ? 'nom' : 'famille' });
  });
  return out.sort((a, b) => b.score - a.score || (norm(a.nom) < norm(b.nom) ? -1 : 1)).slice(0, max || PLANF_PROCHES_MAX);
}
// étapes qui nomment un produit que la cave n'a pas sous ce nom → [{ cle, etape, texte, valeur, opId, dose: { hl, so2 } | null, volL, proches }]
const planRepAChoisir = (db, G, volL) => G.filter((e) => !e.items.length && String(e.produit || '').trim()).map((e) => ({ cle: e.cle, etape: e.etape, texte: e.produit, valeur: e.valeur, opId: e.opId, dose: e.texte || null, volL, proches: planRepProches(db, e.produit, e.opId) }))
  .filter((e) => e.proches.length || PLANV_OP_FAMILLE[e.opId]);
// ligne d'intrant d'un produit choisi pour cette étape : quantité d'après la dose écrite, '' quand l'unité du produit ne s'y prête pas
function planRepLigneChoisie(db, R, a, produitId) {
  const pr = planVinifProd(db, produitId); if (!pr) return null; const d = a.dose || {}; let q = null; const v = num(a.volL);
  if (d.hl && v > 0) { const fac = (d.hl.base === 'g' ? { g: 1, kg: 1000 } : { mL: 1, cL: 10, L: 1000 })[pr.unite]; if (fac) q = r3((d.hl.v * v) / 100 / fac); } else if (d.so2 && v > 0) { const t = so2Teneur(pr); if (t) q = r3((d.so2 * v) / 100 / t); }
  return { produitId: pr.id, arrivageId: planRepArrivage(db, R, pr.id), qty: q == null ? '' : planfQte(q) };
}

/* ---------- formulaires propres ---------- */
const PLANF_GENRES = { mise_bouteille: 'sources', tirage: 'sources', mixtion: 'sources', entree_mout: 'mouts', mutage: 'cuve', ecoulage: 'cuve', pressurage_marcs: 'cuve', prise_mousse_cuve: 'cuve', suivi_cuve_close: 'cuve', arret_cuve_close: 'cuve', alimentation: 'levain', encuvage: 'encuvage' };
const PLANF_AVEC_LIGNES = ['tirage', 'alimentation', 'mixtion']; // formulaires propres qui montrent des intrants à la ligne (les autres : seulement leurs propres champs)
// vendange pas encore encuvée : colonne d'après les pesées choisies (cépage au poids, revendication la plus basse, fraction « vendange »)
function planFormeEncuvage(db, R, f) {
  const P = planRepActifs(db).filter((p) => !planRepExemple(p)); if (!P.length) return null; const C = Object.entries((f && f.charges) || {}).map(([id, kg]) => ({ r: (R.raisins || {})[id], apportId: id, kg: num(kg) })).filter((x) => x.r && x.kg > 0); if (!C.length) return null;
  const kg = {}; const fr = { cru: {}, app: {} }; C.forEach((c) => { const L = apportCepages(c.r).filter(Boolean); L.forEach((id) => { kg[id] = (kg[id] || 0) + c.kg / L.length; }); if (c.r.cruId) fr.cru[c.r.cruId] = (fr.cru[c.r.cruId] || 0) + c.kg; if (c.r.apporteurId) fr.app[c.r.apporteurId] = (fr.app[c.r.apporteurId] || 0) + c.kg; });
  const Q = C.map((c) => c.r.qualifId).filter(Boolean); const qualif = Q.length ? minQualif(Q) : 'conv'; const part = (o) => { const t = sum(Object.values(o), (x) => x); return Object.fromEntries(Object.entries(o).map(([id, v]) => [id, t > 0 ? v / t : 0])); }; const k = { cepage: majoritaire(part(kg)), cepages: part(kg), fraction: 'vendange' };
  const type = (f.couleur || encuvageCouleur(db, R, C)) === 'rouge' ? 'rouge' : 'blanc_rose'; const crit = { ...k, revendication: qualif, cru: majoritaire(part(fr.cru)), apporteur: majoritaire(part(fr.app)) };
  const L = P.map((p, i) => ({ p, i, s: planVinifScore(p, crit) })).filter((x) => x.s >= 0 && planVinifPourType(x.p, type)).sort((a, b) => b.s - a.s || a.i - b.i);
  for (const { p } of L) { const c = planVinifColonneDe(db, p, k, qualif); if (c.col) return planRepFormeLot(db, 'encuvage', '', encuvageEstimation(db, R, C, f.rendements || {}).volL, R, { plan: p, col: c.col, colonne: planRepColonneTexte(c.col), etapes: planRepEtapes(db, p, c.col) }); }
  return null;
}
// au tirage et dans un levain, sucre, liqueur et levain arrivent par une préparation : le plan les dit, ils ne deviennent jamais une ligne d'intrant (compté deux fois)
const planfParPreparation = (db, texte, produitId) => (produitId ? planVinifExcluFamDe(planVinifProd(db, produitId)) : catFamilleDevine(texte || '')) === 'sucre / MCR' || (!produitId && /\b(liqueur|levain|sucre)/.test(norm(texte || '')));
const planFormeNette = (db, catId, x) => (PLANF_AVEC_LIGNES.includes(catId) ? { ...x, lignes: x.lignes.filter((l) => !planfParPreparation(db, '', l.produitId)), aChoisir: x.aChoisir.filter((a) => !planfParPreparation(db, a.texte)) } : x);
// ce que le plan prévoit pour un formulaire propre : [réponse de planRepForme], une par lot visé ; [] quand le plan ne dit rien
const planFormePropre = (db, catId, f, R) => planFormePropre0(db, catId, f, R).map((x) => planFormeNette(db, catId, x));
function planFormePropre0(db, catId, f, R) {
  const g = PLANF_GENRES[catId]; if (!g || !f || !R) return []; const net = (L) => L.filter(Boolean);
  if (g === 'mouts') return planFormeMouts(db, R, f); // 0.224 (16sf)
  if (g === 'encuvage') return net([planFormeEncuvage(db, R, f)]);
  if (g === 'cuve') { const p = (R.portions || {})[f.portionId]; return net([p ? planRepFormeLot(db, catId, p.lotId, num(p.vol), R) : null]); }
  if (g === 'levain') { // vin de base de l'étape saisie, sinon les vins déjà dans le levain ; quantités pour tout le levain
    const lev = (R.preps || {})[f.prepId] || {}; const p = (R.portions || {})[f.sourcePortionId]; const vol = num(lev.remaining) + num(f.sourceVolL) + num(f.liqueurL) + num(f.eauL) + num(f.autreL);
    for (const id of uniq([p ? p.lotId : '', ...((R.prepLots || {})[f.prepId] || [])].filter(Boolean))) { const x = planRepFormeLot(db, catId, id, vol, R); if (x) return [x]; } return [];
  }
  const V = new Map(); (Array.isArray(f.sources) ? f.sources : []).forEach((s) => { const p = s && (R.portions || {})[s.portionId]; if (p) V.set(p.lotId, (V.get(p.lotId) || 0) + (num(s.volL) > 0 ? num(s.volL) : num(p.vol))); });
  return net([...V].map(([id, vol]) => { if (catId === 'mixtion') return planfMixtion(db, id, vol, R); const x = planRepFormeLot(db, catId, id, vol, R); return x && catId === 'tirage' ? planfSansMixtion(db, R, x) : x; }));
}
// intrants de plusieurs lots réunis : un même produit, quantités additionnées
function planFormeLignes(P) {
  const L = []; P.forEach((p) => p.lignes.forEach((l) => { const x = L.find((y) => y.produitId === l.produitId); if (!x) { L.push({ ...l }); return; } x.qty = x.qty === '' || l.qty === '' ? '' : planfQte(r3(num(x.qty) + num(l.qty))); })); return L;
}
const planFormeNombre = (P, re) => { const V = uniq(P.flatMap((p) => p.etapes.map((e) => { const m = String(e.valeur).match(re); return m ? num(m[1]) : null; })).filter((x) => x !== null)); return V.length === 1 ? V[0] : null; }; // une seule valeur écrite, sinon rien
// ce que « Reprendre » mettrait dans le formulaire → { champ: valeur } | null (rien à reprendre : la ligne se lit seulement)
function planFormeReprise(db, catId, f, P) {
  if (!P.length) return null; const o = {}; const t = (v) => String(v).replace('.', ',');
  if (PLANF_AVEC_LIGNES.includes(catId)) { const L = planFormeLignes(P); if (L.length) o.lignes = planRepReprendre(f.lignes, L); }
  if (['tirage', 'mixtion', 'prise_mousse_cuve'].includes(catId)) { const v = planFormeNombre(P, /(\d+(?:[.,]\d+)?)\s*g\s*\/\s*l\b/i); if (v !== null && v > 0) o.pointGL = t(v); }
  if (catId === 'prise_mousse_cuve') { const v = planFormeNombre(P, /(\d+(?:[.,]\d+)?)\s*bars?\b/i); if (v !== null && v > 0) o.pressionVisee = t(v); }
  if (catId === 'mutage') {
    const L = planFormeLignes(P); const l = L.length === 1 ? L[0] : null; const pr = l ? mutageProduits(db).find((p) => p.id === l.produitId) : null; if (pr) { o.produitId = pr.id; o.arrivageId = l.arrivageId; }
    const v = planFormeNombre(P, /(\d+(?:[.,]\d+)?)\s*%\s*vol/i); if (v !== null && v > 0) { o.mode = 'tav'; o.tavVise = t(v); } else if (pr && l.qty !== '' && MUTAGE_UNITE_L[pr.unite]) { o.mode = 'alcool'; o.alcoolL = t(r3(num(l.qty) * MUTAGE_UNITE_L[pr.unite])); }
  }
  return Object.keys(o).length ? o : null;
}
const planFormeRepris = (f, o, P) => !!o && Object.keys(o).every((k) => (k === 'lignes' ? planRepRepris(f.lignes, planFormeLignes(P)) : hasNum(o[k]) ? hasNum(f[k]) && Math.abs(num(f[k]) - num(o[k])) < 1e-9 : k === 'arrivageId' ? !o[k] || !!f[k] : f[k] === o[k]));

/* ---------- saisie sur plusieurs contenants ---------- */
// lignes : [{ cle, portionId, f (état complet de la ligne) }] ; RdDe(date) : état à la date de la ligne → [{ cle, p, repris }] pour celles que le plan prévoit
function planFormeAutres(db, catId, lignes, RdDe) {
  return (lignes || []).map((x) => { const R = RdDe(x.f.date); const p = planRepForme(db, catId, x.portionId, x.f.date, R, planRepVolume(x.f)); if (!p) return null; const avec = Array.isArray(x.f.lignes); return { cle: x.cle, portionId: x.portionId, contId: ((R.portions || {})[x.portionId] || {}).contenantId || '', p, avec, repris: avec && p.lignes.length > 0 && planRepRepris(x.f.lignes, p.lignes) }; }).filter(Boolean);
}
