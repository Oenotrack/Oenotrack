/* ============ UN SEUL CHOIX POSSIBLE : DÉJÀ FAIT (0.200.0-alpha.1) ============
   Petit domaine : un seul lot sur lattes, une seule cuve pleine → déjà choisis dans une nouvelle saisie (étapes de cave, dégorgement, sortie de
   flacons, relevés, mise en flacons), toujours modifiables. Les cuves à lies ne comptent pas. Rien n'est écrit tant que la saisie n'est pas validée. */
const choixPortions = (R) => Object.values((R && R.portions) || {}).filter((p) => p && p.vol > 0.5 && !lotEstLies((R.lots || {})[p.lotId]));
const choixPortionUnique = (R) => { const P = choixPortions(R); return P.length === 1 ? P[0].id : ''; };
// 0.212.0-alpha.1 : plusieurs cuves pleines, mais une seule dont le vin convient à l'opération (phase et couleur réglées au catalogue) ; un vin de
// phase ou de couleur inconnue compte comme convenant : dans le doute, rien n'est choisi. phases : à la place de celles du catalogue (mise en flacons)
function choixPortionConvient(db, R, catId, phases) {
  const P = choixPortions(R); if (P.length < 2) return P.length ? P[0].id : ''; const d = opDef(db, catId); const ph = phases || opPhasesDe(db, d); if (!ph.length && !opCouleursDe(db, d).length) return '';
  const C = P.filter((p) => { const f = opPhaseLot(db, R, p.lotId); return (!f || !ph.length || ph.includes(f)) && opPourCouleur(db, d, opCouleurLot(db, R, p.lotId)); }); return C.length === 1 ? C[0].id : '';
}
// destination d'un mouvement ou d'un assemblage : seule cuve vide (hors bois) du site de la cuve de départ, assez grande quand on le sait
function choixDestSeule(db, R, portionIds, volL) {
  const S = (portionIds || []).map((p) => ((R && R.portions) || {})[p]).filter(Boolean); const c0 = S.length ? (db.contenants || []).find((c) => c.id === S[0].contenantId) : null; if (!c0) return '';
  const L = cuvesVidesPour(db, R, S.map((p) => p.contenantId)).map((id) => db.contenants.find((c) => c.id === id)).filter((c) => (c.siteId || '') === (c0.siteId || '')); const G = L.filter((c) => !(num(volL) > 0 && num(c.volMax) > 0 && num(c.volMax) < num(volL) - 0.5));
  return G.length === 1 ? G[0].id : '';
}
const choixLattes = (R) => Object.values((R && R.tir) || {}).filter((t) => t && t.nb > 0);
// dégorgement : le seul lot en stock, sinon le seul lot qui a des flacons à dégorger (sur pointes)
function choixLotDegorgement(db, R) { const T = choixLattes(R); if (T.length === 1) return T[0].lotId; const P = T.filter((t) => btDegorgeables(db, t) > 0); return P.length === 1 && btRegleDegorgement(db) ? P[0].lotId : ''; }
const CHOIX_UNE_CUVE = ['suivi', 'intrant', 'froid', 'filtration', 'jaugeage', 'sortie', 'debourbage', 'soutirage', 'transfert'];
// valeurs à poser dans l'état d'une nouvelle saisie (champs encore vides seulement) ; {} : plusieurs choix possibles, ou aucun
function choixUnique(db, R, type, catId, s) {
  const cat = opDef(db, catId) || {}; const cave = cat.groupe === OP_GROUPE_BOUTEILLES;
  // 0.206.0-alpha.1 (audit L6c-18) : toute opération qui porte sur une cuve — ajout, froid, filtration, jaugeage, expédition, mouvement
  if (CHOIX_UNE_CUVE.includes(type)) { const p = !s.portionId && choixPortionConvient(db, R, catId); return p ? { portionId: p } : {}; }
  if (type === 'degorgement') { const l = !s.sourceLotId && choixLotDegorgement(db, R); return l ? { sourceLotId: l } : {}; }
  if (type === 'casse') { const T = choixLattes(R); return !s.sourceLotId && !s.finiId && !s.habId && (s.sourceKind || 'lot') === 'lot' && T.length === 1 ? { sourceLotId: T[0].lotId } : {}; }
  if (type === 'etape' && !s.lotId) {
    if (cave) { const T = choixLattes(R); return T.length === 1 ? { lotId: T[0].lotId } : {}; }
    const L = uniq(choixPortions(R).map((p) => p.lotId)); if (L.length !== 1) return {}; const l = R.lots[L[0]]; const nx = stadeNext(db, l.stade);
    return { lotId: L[0], ...(s.newStade ? {} : { newStade: (nx && nx.id) || l.stade }) };
  }
  return {};
}
// 0.206.0-alpha.1 (audit L6c-19) : seule couleur produite d'après le Vignoble ('' : plusieurs, aucune, ou des effervescents)
function couleurSeuleProfil(db) {
  const T = (((db || {}).settings || {}).profilViticole || {}).types; if (!Array.isArray(T) || !T.length) return '';
  const c = T.filter((t) => OP_COULEURS_IDS.includes(t)); return c.length === 1 && T.length === 1 ? c[0] : '';
}
// pastilles de couleur utiles : l'une d'elles écarte au moins deux opérations de la liste
const couleursTrient = (comptes) => OP_COULEURS_IDS.some((c) => (comptes.tous || 0) - (comptes[c] || 0) >= 2);
// 0.206.0-alpha.1 (audit L6c-23) : stade posé d'office par l'opération, dit quand « Stade du vin » est rangé dans « Plus de champs » ('' = rien)
function stadePoseTexte(db, v, f) {
  if (!v || (f && f.stadeManuel) || !v.p || !v.p.stade) return ''; if (v.lot && v.lot.stade === v.p.stade) return '';
  return v.lot ? `${stadeLabel(db, v.p.stade)}${v.p.why ? ` (${v.p.why})` : ''}` : `${stadeLabel(db, v.p.stade)}${v.couleur ? ` · ${couleurLabel(db, v.couleur)}` : ''}`;
}
// création de plusieurs contenants : une cuve (inox) d'abord sur une cuverie vide, des fûts ensuite
function contLotDepart(db) {
  const T = (db.lists || {}).typesContenant || []; const M = (db.lists || {}).matieres || []; const vide = !(db.contenants || []).length;
  const t = (vide && (T.find((x) => x.id === 'cuve') || T.find((x) => x.forme === 'cuve'))) || null;
  return t ? { type: t.id, matiere: ((M.find((m) => m.finition === 'metal') || M[0]) || {}).id } : { type: ((T.find((x) => x.forme === 'fut') || T[0]) || {}).id, matiere: ((M.find((m) => m.finition === 'bois') || M[0]) || {}).id };
}
