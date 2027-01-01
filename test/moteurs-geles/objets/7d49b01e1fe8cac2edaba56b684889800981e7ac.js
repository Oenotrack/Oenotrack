/* ============ MATÉRIEL HABITUEL D'UNE OPÉRATION (0.223.0-alpha.1 ; selon le site de la cuve : 0.224) ============
   Pendant la saisie, les équipements qui reviennent le plus avec la même opération du catalogue sont proposés, jamais cochés en
   silence : relevé des MH_OPS dernières opérations du même type jusqu'à la date de la saisie qui citent du matériel (champ « Équipements
   utilisés ») ; un équipement est « habituel » s'il a servi au moins MH_MIN fois et dans au moins la moitié d'entre elles. Au plus MH_MAX,
   en service et libérés ce jour-là. Simple lecture du journal : rien n'est gardé, rien à régler.
   0.224 — le site de la cuve choisie est connu : seules comptent les opérations de ce site (et celles dont le site n'est pas connu), et le
   matériel rattaché à un autre site n'est pas proposé.
   0.225 — cuves de plusieurs sites (tirage, mise, assemblage) : les opérations de l'un de ces sites comptent, et le matériel d'un site qui
   n'en fait pas partie n'est pas proposé (avant : comme sans cuve choisie, celui de tous les sites). */
const MH_OPS = 30; const MH_MIN = 3; const MH_MAX = 4;
const mhCat = (op) => { const k = (op && (op.sousType || op.type)) || ''; return typeof opFusionVers === 'function' ? opFusionVers(k) || k : k; };
// sites des cuves de la saisie en cours (état du formulaire) : [] = une seule cave, ou pas encore de cuve
const mhSites = (db, R, f) => (!f || (db.sites || []).filter(Boolean).length < 2 ? [] : siteElementListe(db, 'prevision', { f }, R));
// '' = une seule cave, pas encore de cuve, ou cuves de plusieurs sites
function mhSite(db, R, f) { const S = mhSites(db, R, f); return S.length === 1 ? S[0] : ''; }
// o = { siteId ou sites [ids], R } (facultatif) → { n (opérations comptées), equips [{ id, nom, n }] } du plus au moins utilisé
function materielHabituel(db, catId, date, o) {
  const V = o && Array.isArray(o.sites) ? o.sites.filter(Boolean) : o && o.siteId ? [o.siteId] : []; const duSite = (x) => { if (!V.length) return true; const S = siteElementListe(db, 'op', x, o.R); return !S.length || S.some((s) => V.includes(s)); };
  const k = mhCat({ type: catId }); const d = isoOK(date) ? date : '9999-12-31';
  const T = (db.ops || []).filter((x) => x && mhCat(x) === k && Array.isArray(x.equipementIds) && x.equipementIds.length && String(x.date || '') <= d).sort((a, b) => (a.date === b.date ? num(b.seq) - num(a.seq) : a.date < b.date ? 1 : -1));
  const O = []; for (const x of T) { if (O.length >= MH_OPS) break; if (duSite(x)) O.push(x); }
  const N = new Map(); O.forEach((x) => uniq(x.equipementIds).forEach((id) => N.set(id, (N.get(id) || 0) + 1)));
  const P = new Map(equipementsProposes(db).filter((e) => !V.length || !e.siteId || !quaiSiteOk(db, e.siteId) || V.includes(e.siteId)).map((e) => [e.id, e])); const seuil = Math.max(MH_MIN, O.length / 2);
  const E = [...N.entries()].filter(([id, n]) => n >= seuil && P.has(id) && !(isoOK(date) && equipNonLibere(db, id, date))).map(([id, n]) => ({ id, nom: equipLibelle(P.get(id)), n })).sort((a, b) => b.n - a.n || frCompareNum(a.nom, b.nom)).slice(0, MH_MAX);
  return { n: O.length, equips: E };
}
