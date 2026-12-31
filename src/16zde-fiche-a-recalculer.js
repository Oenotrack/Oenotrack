/* ============ FICHE PAPIER : VALEURS À RECALCULER ; DOSES À LA PIÈCE ET POUR 100 KG DE VENDANGE (0.219.0-alpha.1, contrôle L4-04, L4-16) ============
   - la fiche d'un mutage ou d'un enrichissement déjà enregistré imprime les valeurs notées à la saisie : quand une opération d'avant a été
     corrigée depuis, elle dit lesquelles ne tiennent plus et ce qu'elles valent maintenant (même règle que le formulaire : opValeursPerimees) ;
   - un produit compté à la pièce n'a pas de dose en g/hL : son nombre par hectolitre est affiché, pour information (jamais contrôlé) ;
   - sur une cuve de vendange encuvée, la dose se lit et se saisit aussi pour 100 kg de vendange : kilos encuvés, au prorata du volume quand
     le lot est dans plusieurs cuves. Dès qu'un écoulage a eu lieu, les kilos ne disent plus rien du jus restant : plus de dose aux 100 kg. */
// opérations imprimées sur une fiche → [{ opId, date, cuve, valeurs [{ cle, nom, garde, actuel }] }] ([] : tout tient)
function ficheAPerimees(db, R, ops) {
  const T = (x, n) => (x.unite === 'L' ? fmtL(n) : `${fmt(num(n), 2)} ${x.unite}`); const out = [];
  (Array.isArray(ops) ? ops : []).forEach((op) => {
    if (!op || !op.id || out.some((x) => x.opId === op.id)) return; const L = opValeursPerimees(db, R, op); if (!L.length) return;
    const c = opConts(op, R)[0];
    out.push({ opId: op.id, date: op.date || '', cuve: c ? contName(db, c) : '', valeurs: L.map((x) => ({ cle: x.cle, nom: OP_PERIMEES_NOMS[x.cle] || x.cle, garde: T(x, x.garde), actuel: T(x, x.actuel) })) });
  });
  return out;
}
// « 0,5 u/hL » : pièces par hectolitre (null : pas à la pièce, ou volume inconnu)
const dosePieces = (qty, unite, volL) => (unite === 'u' && num(qty) > 0 && num(volL) > 0 ? num(qty) / (num(volL) / 100) : null);
const dosePiecesTexte = (d) => (d === null || d === undefined ? '' : `${fmt(d, d < 1 ? 3 : 2).replace(/(,\d*?)0+$/, '$1').replace(/,$/, '')} u/hL`);
// kilos de vendange dans une cuve encuvée, à la date de l'état rejoué ; null : pas une vendange en cuve, déjà écoulée, ou kilos inconnus
function vendangeKg(db, R, portionId) {
  const p = R && R.portions ? R.portions[portionId] : null; const lot = p ? (R.lots || {})[p.lotId] : null; if (!lot || lot.fractionId !== 'vendange' || !(p.vol > 0)) return null;
  const e = (db.ops || []).find((o) => o && estEncuvage(o) && (o.fractions || []).some((f) => f && f.lotId === p.lotId)); if (!e) return null;
  const sorti = (db.ops || []).some((o) => o && (estEcoulage(o) || estPresseMarcs(o)) && (!R.upTo || String(o.date || '') <= R.upTo) && (R.prises || {})[o.id] && (o.sources || []).some((x) => x && x.lotId === p.lotId)); if (sorti) return null;
  const kg = num((e.encuvage || {}).kg) || sum(e.charges, (c) => num(c.kg)); const tout = sum(Object.values(R.portions).filter((x) => x.lotId === p.lotId && x.vol > 0), (x) => x.vol);
  return kg > 0 && tout > 0 ? Math.round(kg * (p.vol / tout) * 10) / 10 : null;
}
const DOSE_KG = 100;
const doseKgUnite = (unite) => (unite === 'g' || unite === 'kg' ? 'g/100 kg' : unite === 'mL' || unite === 'L' ? 'mL/100 kg' : '');
const doseKg = (qty, unite, kg) => (doseKgUnite(unite) && num(kg) > 0 && num(qty) > 0 ? toBase(num(qty), unite) / (num(kg) / DOSE_KG) : null);
// quantité dans l'unité du produit pour une dose aux 100 kg → texte, '' si impossible
function doseKgVersQte(dose, unite, kg) {
  if (!doseKgUnite(unite) || !(num(kg) > 0) || !hasNum(dose) || !(num(dose) >= 0)) return '';
  const un = toBase(1, unite); return un > 0 ? String(Math.round((num(dose) * (num(kg) / DOSE_KG) / un) * 1000) / 1000) : '';
}
