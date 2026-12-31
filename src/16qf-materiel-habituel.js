/* ============ MATÉRIEL HABITUEL D'UNE OPÉRATION (0.223.0-alpha.1) ============
   Pendant la saisie, les équipements qui reviennent le plus avec la même opération du catalogue sont proposés, jamais cochés en
   silence : relevé des MH_OPS dernières opérations du même type jusqu'à la date de la saisie qui citent du matériel (champ « Équipements
   utilisés ») ; un équipement est « habituel » s'il a servi au moins MH_MIN fois et dans au moins la moitié d'entre elles. Au plus MH_MAX,
   en service et libérés ce jour-là. Simple lecture du journal : rien n'est gardé, rien à régler. */
const MH_OPS = 30; const MH_MIN = 3; const MH_MAX = 4;
const mhCat = (op) => { const k = (op && (op.sousType || op.type)) || ''; return typeof opFusionVers === 'function' ? opFusionVers(k) || k : k; };
// → { n (opérations comptées), equips [{ id, nom, n }] } du plus au moins utilisé
function materielHabituel(db, catId, date) {
  const k = mhCat({ type: catId }); const d = isoOK(date) ? date : '9999-12-31';
  const O = (db.ops || []).filter((o) => o && mhCat(o) === k && Array.isArray(o.equipementIds) && o.equipementIds.length && String(o.date || '') <= d).sort((a, b) => (a.date === b.date ? num(b.seq) - num(a.seq) : a.date < b.date ? 1 : -1)).slice(0, MH_OPS);
  const N = new Map(); O.forEach((o) => uniq(o.equipementIds).forEach((id) => N.set(id, (N.get(id) || 0) + 1)));
  const P = new Map(equipementsProposes(db).map((e) => [e.id, e])); const seuil = Math.max(MH_MIN, O.length / 2);
  const E = [...N.entries()].filter(([id, n]) => n >= seuil && P.has(id) && !(isoOK(date) && equipNonLibere(db, id, date))).map(([id, n]) => ({ id, nom: equipLibelle(P.get(id)), n })).sort((a, b) => b.n - a.n || frCompareNum(a.nom, b.nom)).slice(0, MH_MAX);
  return { n: O.length, equips: E };
}
