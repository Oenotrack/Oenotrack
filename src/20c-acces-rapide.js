/* ============ RECHERCHES RÉPÉTÉES DANS UNE GRANDE BASE (0.213.0-alpha.1) ============
   Sur une grosse cave, un registre ou une liste relisait toutes les opérations à chaque ligne. Ici, la place de chaque élément est rangée une
   fois par tableau ; la réponse est toujours vérifiée dans le tableau lui-même : même résultat que tableau.find((x) => x.id === id), jamais une
   valeur gardée (élément remplacé, ajouté ou retiré : la place est relue). Rien dans la base. */
const PLACE_DE = new WeakMap(); // tableau → { n, M: identifiant → place }
function elementDe(L, id) {
  if (!Array.isArray(L) || id === undefined || id === null || id === '') return undefined;
  if (L.length < 40) return L.find((x) => x && x.id === id);
  let P = PLACE_DE.get(L); const bon = () => { const i = P && P.M.get(id); return i !== undefined && L[i] && L[i].id === id ? L[i] : undefined; };
  if (P && P.n === L.length) { const x = bon(); if (x) return x; if (!P.M.has(id)) return L.find((y) => y && y.id === id); }
  P = { n: L.length, M: new Map() }; L.forEach((x, i) => { if (x && x.id !== undefined && !P.M.has(x.id)) P.M.set(x.id, i); }); PLACE_DE.set(L, P); return bon();
}
const opDe = (db, id) => elementDe(db && db.ops, id);
// 0.223.0-beta.1 : premier tirage d'un lot (une ligne de la Cave en demande un par lot), place rangée et toujours vérifiée
const TIRAGE_DE = new WeakMap();
function tirageDuLot(db, lotId) {
  const L = (db && db.ops) || []; const ok = (o) => !!o && o.type === 'tirage' && o.lotId === lotId; let P = TIRAGE_DE.get(L);
  if (!P || P.n !== L.length) { P = { n: L.length, M: new Map() }; L.forEach((o, i) => { if (o && o.type === 'tirage' && !P.M.has(o.lotId)) P.M.set(o.lotId, i); }); TIRAGE_DE.set(L, P); }
  const i = P.M.get(lotId); return i !== undefined && ok(L[i]) ? L[i] : L.find(ok) || null;
}
// 0.223.0-beta.1 : analyses rangées par lot (ou par préparation) pendant un calcul (rejeu, conformité des lots) — chaque dégorgement ou liqueur
// versée relisait toutes les analyses de la cave. Rend les analyses de id dans l'ordre de db.analyses, ou toute la liste hors d'un calcul :
// l'appelant garde toujours sa propre condition (lotId, date, valeurs), donc le même résultat dans les deux cas.
let LECTURES = null; const LUES_VIDE = Object.freeze([]);
function avecLectures(db, fn) {
  const avant = LECTURES; const T = db && db.analyses; if (!Array.isArray(T) || T.length < 40 || (avant && avant.T === T && avant.n === T.length)) return fn();
  LECTURES = { T, n: T.length }; try { return fn(); } finally { LECTURES = avant; }
}
function analysesLues(db, cle, id) {
  const T = (db && db.analyses) || []; const X = LECTURES; if (!X || X.T !== T || X.n !== T.length) return T;
  let M = X[cle]; if (!M) { M = X[cle] = new Map(); T.forEach((a) => { if (!a) return; const L = M.get(a[cle]); if (L) L.push(a); else M.set(a[cle], [a]); }); }
  return M.get(id) || LUES_VIDE;
}
// 0.223.0-beta.1 : intrants d'un état rejoué terminé (R.apps ne change plus) rangés par opération, lot ou produit ; l'appelant garde sa condition
const APPS_LUES = new WeakMap();
function appsLues(R, cle, id) {
  const T = (R && R.apps) || []; if (!R || T.length < 40 || !R_FINIS.has(R)) return T;
  let X = APPS_LUES.get(R); if (!X || X.T !== T || X.n !== T.length) { X = { T, n: T.length }; APPS_LUES.set(R, X); }
  let M = X[cle]; if (!M) { M = X[cle] = new Map(); T.forEach((a) => { if (!a) return; const L = M.get(a[cle]); if (L) L.push(a); else M.set(a[cle], [a]); }); }
  return M.get(id) || LUES_VIDE;
}
// calcul en cours : lots dont une prise de mousse en cuve close est enregistrée, lus une seule fois pendant fn (lotEstCuveClose)
let CUVES_CLOSES_LUES = null;
function avecCuvesCloses(db, fn) {
  if (CUVES_CLOSES_LUES) return fn(); const S = new Set(); (db.ops || []).forEach((o) => { if (o && o.sousType === CUVE_CLOSE_OPS.prise && o.cuveClose) S.add(o.cuveClose.lotId); });
  CUVES_CLOSES_LUES = { ops: db.ops, S }; try { return fn(); } finally { CUVES_CLOSES_LUES = null; }
}
