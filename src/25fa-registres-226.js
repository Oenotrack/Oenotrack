/* ============ REGISTRES À PRÉSENTER : SUITES (0.226) ============
   1. Site d'une pesée : celui noté sur la pesée, sinon le seul endroit où ses raisins ont été pressés ; inconnu : dit, jamais deviné.
   2. Ouillage fait avec un autre vin : c'est un coupage quand les deux vins diffèrent par le millésime, les cépages, la couleur (règle déjà
      citée par assemblageCoupage, 12b : règlement délégué (UE) 2019/934, art. 7) ou l'appellation. Il figure alors dans « Coupages » et dans
      « Manipulations ». Un ouillage fait avec le même vin n'est pas un coupage : il reste au journal des opérations.
   Rien dans la base ; les volumes viennent de l'état rejoué (R.ouillages, 20-engine). */

/* ---------- site d'une pesée ---------- */
// → (opération de pesée) => id du site ('' = inconnu) ; une recherche par base, pas une par pesée
function rxPeseeSites(db, R) {
  const M = new Map(); const S = quaiSites(db); if (S.length < 2) return () => (S.length ? S[0].id : '');
  (db.ops || []).forEach((o) => { if (!o || o.type !== 'pressurage') return; const L = (Array.isArray(o.charges) ? o.charges : []).filter((c) => c && c.apportId); if (!L.length) return; const ms = marcSiteDe(db, o); const s = ms ? [ms] : siteElementListe(db, 'op', o, R); L.forEach((c) => { if (!M.has(c.apportId)) M.set(c.apportId, new Set()); s.forEach((id) => M.get(c.apportId).add(id)); }); });
  return (o) => { const s = peseeSiteDe(db, o); if (s) return s; const m = o && M.get(o.id); return m && m.size === 1 ? [...m][0] : ''; };
}

/* ---------- ouillages qui sont des coupages ---------- */
// ce qui distingue deux vins : ['millesimes', 'cepages', 'couleurs', 'appellations'] ; une donnée inconnue ne compte pas comme une différence
function rxVinsDifferents(db, R, a, b, ca, cb) {
  const la = R.lots[a] || {}; const lb = R.lots[b] || {}; const cles = (m) => Object.keys(m || {}).filter((k) => k !== '?' && m[k] > 0.0005); const plus = (x, y) => { const X = cles(x); const Y = cles(y); return X.length && Y.length && (X.some((k) => !Y.includes(k)) || Y.some((k) => !X.includes(k))); };
  const pa = rxAppLot(db, R, a); const pb = rxAppLot(db, R, b);
  return [plus(ca.millesimes, cb.millesimes) ? 'millesimes' : '', plus(ca.cepages, cb.cepages) ? 'cepages' : '', la.couleur && lb.couleur && la.couleur !== lb.couleur ? 'couleurs' : '', pa && pb && pa !== pb ? 'appellations' : ''].filter(Boolean);
}
/* ouillages de la période qui mélangent deux vins différents :
   [{ op, lotId (lot du fût), vinId (lot versé), cid, srcCid, avantL (dans le fût), volL, apresL, comp (vin obtenu dans le fût), motifs }] */
function regExOuillages(db, R, ok) {
  const P = rxOps(db); const E = []; Object.keys(R.ouillages || {}).forEach((lx) => (R.ouillages[lx] || []).forEach((x, i) => { const op = P[x.opId]; if (op && x.volL > 0 && x.lotId !== lx && ok(op.date)) E.push({ op, lx, x, i }); })); if (!E.length) return [];
  const T = regExJournal(db, R).touches; const avant = (a, b) => byDate(a, b) < 0;
  return E.map(({ op, lx, x }) => {
    // composition des deux vins juste avant : les ouillages suivants (et celui-ci) ne comptent pas encore
    const O = {}; Object.keys(R.ouillages).forEach((k) => { O[k] = R.ouillages[k].filter((y) => y.opId !== op.id && P[y.opId] && avant(P[y.opId], op)); }); const Ra = { ...R, ouillages: O, _cm: {} }; const memo = {};
    const ca = composition(db, Ra, lx, memo); const cb = composition(db, Ra, x.lotId, memo); const motifs = rxVinsDifferents(db, R, lx, x.lotId, ca, cb); if (!motifs.length) return null;
    const t = T[op.id] || { ch: [] }; const c = t.ch.find((y) => y.type === 'v' && y.lotId === lx && y.cid === op.destId) || {}; const s = t.sur || {}; const avantL = num(c.avant); const volL = num(x.volL);
    return { op, lotId: lx, vinId: x.lotId, cid: op.destId || '', srcCid: s.cid || ((R.pinfo || {})[op.portionId] || {}).contenantId || '', avantL, volL, apresL: num(c.apres) || avantL + volL, cptAvant: c.cptAvant || null, cptApres: c.cptApres || null, cptVin: s.cptAvant || null, comp: mixComp([{ comp: ca, w: avantL }, { comp: cb, w: volL }]), motifs };
  }).filter(Boolean).sort((a, b) => byDate(a.op, b.op));
}
// manipulation d'un ouillage, au format de regExManipulation : le vin du fût et le vin versé, puis le vin obtenu
const rxOuillageManip = (x) => ({ avant: [{ lotId: x.lotId, cid: x.cid, vol: x.avantL, nb: 0, cpt: x.cptAvant }, { lotId: x.vinId, cid: x.srcCid, vol: x.volL, nb: 0, cpt: x.cptVin }], apres: [{ lotId: x.lotId, cid: x.cid, vol: x.apresL, nb: 0, cpt: x.cptApres || x.cptAvant }] });
