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
// calcul en cours : lots dont une prise de mousse en cuve close est enregistrée, lus une seule fois pendant fn (lotEstCuveClose)
let CUVES_CLOSES_LUES = null;
function avecCuvesCloses(db, fn) {
  if (CUVES_CLOSES_LUES) return fn(); const S = new Set(); (db.ops || []).forEach((o) => { if (o && o.sousType === CUVE_CLOSE_OPS.prise && o.cuveClose) S.add(o.cuveClose.lotId); });
  CUVES_CLOSES_LUES = { ops: db.ops, S }; try { return fn(); } finally { CUVES_CLOSES_LUES = null; }
}
