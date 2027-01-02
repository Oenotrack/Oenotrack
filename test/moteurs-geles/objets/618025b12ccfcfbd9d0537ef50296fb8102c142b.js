/* ============ RÉUNION DE DEUX APPAREILS : LOTS D'UNE OPÉRATION GARDÉE, DEUX SAISIES SUR LA MÊME CUVE (1.0.0-beta.2) ============
   1. Une opération gardée par la réunion garde les lots et lots finis qu'elle crée (repris du côté qui les a, sinon de la version commune).
   2. Réparation à l'ouverture, d'office (choix de l'exploitation) : un lot absent alors que son opération est là est refait d'après elle ;
      trace settings.lotsRemis = { lots: [{ id, code, opId, fini? }] } SANS DATE (même résultat sur tous les appareils), montrée par un avis.
   3. Deux saisies faites chacune de son côté sur la même cuve : celle qui n'a plus tout son vin après la réunion est notée au journal des
      conflits (nature « volume », ops : l'opération et l'autre saisie) ; l'avis reste affiché pour tous jusqu'à la correction. */
const roLotsDe = (op) => { const c = opCreates(op); return [...c.lots.filter(Boolean).map((id) => ['lots', id]), ...c.finis.filter(Boolean).map((id) => ['lotsFinis', id])]; };
function roManquants(db) {
  const la = { lots: new Set((db.lots || []).map((x) => x && x.id)), lotsFinis: new Set((db.lotsFinis || []).map((x) => x && x.id)) }; const out = [];
  (db.ops || []).forEach((op) => { if (op && typeof op === 'object') roLotsDe(op).forEach(([k, id]) => { if (!la[k].has(id)) { la[k].add(id); out.push({ k, id, op }); } }); });
  return out;
}
// 1. dans syncFusion : lots remis avec leur opération ; documents de l'opération retirés avec elle sur l'autre appareil remis aussi
function syncLotsRemettre(out, B, L, R) {
  if (!Array.isArray(out.ops) || !Array.isArray(out.lots)) return 0; let n = 0; const S = [L, R, B].filter(Boolean);
  const M = roManquants(out); if (!M.length) return 0; const gardees = new Set();
  M.forEach(({ k, id, op }) => { for (const D of S) { const x = (Array.isArray(D[k]) ? D[k] : []).find((y) => y && y.id === id); if (!x) continue; out[k] = [...(Array.isArray(out[k]) ? out[k] : []), clone(x)]; gardees.add(op.id); n += 1; break; } });
  if (B && gardees.size && Array.isArray(out.docs)) { const ici = new Set(out.docs.map((x) => x && x.id)); (Array.isArray(B.docs) ? B.docs : []).forEach((x) => { if (x && !ici.has(x.id) && x.cible && x.cible.type === 'op' && gardees.has(x.cible.id)) out.docs = [...out.docs, clone(x)]; }); }
  return n;
}
// 2. à l'ouverture
function lotsRemisReparer(out) {
  const M = roManquants(out); if (!M.length) return 0; const faits = []; const ops = [...new Set(M.map((x) => x.op))];
  ops.sort(byDate).forEach((op) => {
    const t = { ...out, lots: out.lots.map((x) => x), lotsFinis: (out.lotsFinis || []).map((x) => x), ops: out.ops.map((o) => (o === op ? clone(o) : o)) };
    try { syncEntities(t, t.ops.find((o) => o && o.id === op.id)); } catch (e) { return; }
    M.filter((x) => x.op === op).forEach(({ k, id }) => { const x = t[k].find((y) => y && y.id === id); if (!x) return; out[k] = [...(out[k] || []), x]; faits.push({ id, code: x.code || '', opId: op.id, ...(k === 'lotsFinis' ? { fini: true } : {}) }); });
  });
  if (!faits.length) return 0;
  const av = ((out.settings.lotsRemis || {}).lots || []).filter((x) => x && !faits.some((y) => y.id === x.id)); out.settings.lotsRemis = { lots: [...av, ...faits] };
  return faits.length;
}
// lots remis encore présents, pour l'avis : [{ id, code, opId, fini, op }] ; cle change quand la liste change
function lotsRemisListe(db) {
  const L = Array.isArray((db.settings.lotsRemis || {}).lots) ? db.settings.lotsRemis.lots : [];
  return L.filter((x) => x && (db[x.fini ? 'lotsFinis' : 'lots'] || []).some((y) => y && y.id === x.id)).map((x) => ({ ...x, op: (db.ops || []).find((o) => o && o.id === x.opId) || null }));
}
const lotsRemisCle = (L) => hash36(L.map((x) => x.id).sort().join());
// 3. ce qu'une opération prend : cuves (portions), lots de flacons, lots finis, préparations
function roPrises(op) {
  const P = []; const a = (k, v) => { if (v) P.push(`${k}|${v}`); }; const L0 = (x) => (Array.isArray(x) ? x.filter((y) => y && typeof y === 'object') : []);
  a('p', op.portionId); a('p', op.sourcePortionId); L0(op.sources).forEach((s) => a('p', s.portionId)); L0(op.prepUses).forEach((u) => a('l', u.prepId));
  a('t', op.sourceLotId); if (op.type === 'etape') a('t', op.lotId); L0(op.remise && op.remise.sources).forEach((s) => a('t', s.lotId)); return P;
}
function roCree(op) { const c = opCreates(op); return [...c.portions.filter(Boolean).map((x) => `p|${x}`), ...c.preps.filter(Boolean).map((x) => `l|${x}`), ...c.lots.filter(Boolean).map((x) => `t|${x}`)]; }
// → [{ op, autre, retiree, vient }] : op n'a plus tout ce qu'elle prenait ; autre : la saisie venue de l'autre côté qui l'explique (retiree : supprimée)
function syncVolumesPerdus(out, L, R) {
  if (![out, L, R].every((d) => d && Array.isArray(d.ops) && Array.isArray(d.contenants))) return [];
  try {
    const Ro = replay(out); if (!Object.keys(Ro.manques).length) return [];
    const cotes = [L, R].map((d) => ({ d, D: suiteCompare(d, replay(d), out, Ro) })); const vus = new Map();
    cotes.forEach(({ d, D }) => D.forEach((x) => { const y = vus.get(x.id); if (y) y.n += 1; else vus.set(x.id, { x, d, n: 1 }); }));
    const par = (D) => new Map((D.ops || []).filter(Boolean).map((o) => [o.id, o])); const mo = par(out);
    // d'un côté l'opération n'existait pas encore : elle n'est comparée qu'à celui qui la portait
    return [...vus.values()].filter(({ x, n }) => n === 2 || !L.ops.some((o) => o && o.id === x.id) || !R.ops.some((o) => o && o.id === x.id)).map(({ x, d }) => {
      const op = mo.get(x.id); const md = par(d); const P = new Set(roPrises(op)); const J = (o) => JSON.stringify(o);
      const neuves = [...mo.values()].filter((o) => o.id !== op.id && byDate(o, op) < 0 && (!md.has(o.id) || J(md.get(o.id)) !== J(o))); const touche = (o, L0) => L0.some((k) => P.has(k));
      const autre = neuves.filter((o) => touche(o, roPrises(o))).sort(byDate).pop() || null; if (autre) return { ...x, op, autre };
      const ret = [...md.values()].filter((o) => !mo.has(o.id) && touche(o, roCree(o))).sort(byDate).pop() || null; if (ret) return { ...x, op, autre: ret, retiree: true };
      return { ...x, op, autre: neuves.filter((o) => touche(o, roCree(o))).sort(byDate).pop() || neuves.sort(byDate).pop() || null };
    });
  } catch (e) { return []; } finally { syncConfig(L); }
}
const roNom = (o) => `${opNom(o)} du ${fmtDate(o.date)}`;
// entrées du journal (dans syncFusion) ; une même opération n'est notée qu'une fois tant qu'elle n'est pas corrigée
function syncVolumesConflits(out, L, R) {
  const deja = new Set([L, R].flatMap((d) => (((d && d.meta) || {}).syncConflits || []).filter((c) => c && c.nature === 'volume').map((c) => c.id)));
  return syncVolumesPerdus(out, L, R).filter((x) => !deja.has(x.id)).map((x) => ({ cle: 'ops', id: x.id, libelle: `${roNom(x.op)}${x.autre ? ` / ${roNom(x.autre)}` : ''}`, garde: 'appareil', nature: 'volume', autre: null,
    volume: { nom: opNom(x.op), date: x.op.date, ...(x.autre ? { autreId: x.autre.id, autreNom: opNom(x.autre), autreDate: x.autre.date, ...(x.retiree ? { retiree: true } : {}) } : {}) } }));
}
// 3. avis pour tous : entrées « volume » dont l'opération manque encore de vin → [{ c, op, autre, msg }]
const volumeConflitOuvert = (R, c) => { const M = c && c.nature === 'volume' && (R.manques || {})[c.id]; return !!M && ['L', 'fl', 'cuve'].some((u) => suiteEcart(M, u) > (M[u] ? suiteTolerance(u, M[u].voulu) : 0)); };
function volumesAVoir(db, R) {
  const L = ((db.meta || {}).syncConflits || []).filter((c) => c && c.nature === 'volume'); if (!L.length) return []; const vus = new Set();
  return L.filter((c) => volumeConflitOuvert(R, c) && !vus.has(c.id) && vus.add(c.id)).map((c) => { const M = R.manques[c.id]; const u = ['L', 'fl', 'cuve'].find((k) => suiteEcart(M, k) > 0); const de = (id) => (db.ops || []).find((o) => o && o.id === id) || null; return { c, op: de(c.id), autre: c.volume ? de(c.volume.autreId) : null, msg: suiteTexte(u, M[u]) }; }).filter((x) => x.op);
}
