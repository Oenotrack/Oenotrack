/* ============ TRAÇABILITÉ : recherches amont / aval (intrants, crus, apporteurs) ============ */

// produit par son identifiant (0.86.0-alpha.3 : défini dans le moteur — il était dans l'interface, si bien que intrantsForLots ne tournait pas en Node et n'était pas testé)
const prodOf = (db, id) => ((db && db.produits) || []).find((p) => p && p.id === id) || ctProduitVirtuel(db, id) || {}; // 0.218.0-alpha.1 : ou un produit ajouté au pressoir d'un tiers
// 0.94.0-alpha.1 : nom d'un contenant — déplacé de 40-ui.jsx (le moteur s'en sert dans 31c-entrees-multi.js)
const contName = (db, id) => { const c = elementDe((db && db.contenants) || [], id); return !c ? '—' : c.compDe && typeof compLibelle === 'function' ? compLibelle(db, c) : c.nom || '—'; }; // 0.144.0-alpha.1 : compartiment « Cadre › Nom »

// 0.129.0-alpha.1 : contenants et lots d'une opération — déplacés de 53-opview.jsx (le rapport de traçabilité s'en sert dans le moteur)
function opConts(op, R) {
  const ids = new Set(); const P = (pid) => { const pi = pid && R.pinfo[pid]; if (pi) ids.add(pi.contenantId); };
  P(op.portionId); P(op.sourcePortionId); (op.sources || []).forEach((s) => P(s.portionId));
  if (op.destId) ids.add(op.destId); if (op.contenantId) ids.add(op.contenantId);
  (op.fractions || []).forEach((f) => f.volL > 0 && ids.add(f.contenantId));
  (op.lots || []).forEach((l) => l.contenantId && ids.add(l.contenantId));
  if (op.type === 'etape') etapeContenants(op, R).forEach((c) => ids.add(c)); // 0.74.0-alpha.4 : contenants du changement de stade
  return [...ids];
}
function opLots(op, R) {
  const ids = new Set(); [op.parentLotId, op.lotId, op.sourceLotId].forEach((x) => x && ids.add(x));
  (op.fractions || []).forEach((f) => f.volL > 0 && ids.add(f.lotId));
  (op.lots || []).forEach((l) => l.lotId && ids.add(l.lotId));
  const P = (pid) => { const pi = pid && R.pinfo[pid]; if (pi) ids.add(pi.lotId); };
  P(op.portionId); P(op.sourcePortionId); (op.sources || []).forEach((s) => { if (s.lotId) ids.add(s.lotId); P(s.portionId); });
  return [...ids];
}

// Intrants (R.apps) appliqués à un ensemble de lots, regroupés par produit + n° de lot fournisseur.
function intrantsForLots(db, R, lotIds, withAnc) {
  const set = new Set(lotIds);
  if (withAnc) lotIds.forEach((id) => ancestors(db, id).forEach((a) => set.add(a)));
  const rows = {};
  R.apps.filter((a) => a.produitId && a.lotId && set.has(a.lotId)).forEach((a) => {
    const k = `${a.produitId}|${a.arrivageId || ''}`;
    const r = (rows[k] = rows[k] || { produitId: a.produitId, arrivageId: a.arrivageId, numLot: a.numLot, unite: a.unite, qty: 0, n: 0, lots: new Set(), direct: false, unauth: false });
    r.qty += num(a.qty); r.n += 1; r.lots.add(a.lotId); if (lotIds.includes(a.lotId)) r.direct = true; if (a.unauth) r.unauth = true; // 0.58.0-alpha.2 : quantité en texte lue comme un nombre ; 0.86.0-alpha.3 : lots, portée « direct » et contrôle « non autorisé » de nouveau calculés (code repris d'un commentaire)
  });
  return Object.values(rows).sort((x, y) => (prodOf(db, x.produitId).nom || '').localeCompare(prodOf(db, y.produitId).nom || '', 'fr'));
}

// Cibles d'une application d'intrant : lots de vin et/ou lots finis réellement touchés
function appTargets(db, R, a) {
  if (a.kind === 'prep') {
    // 0.209.0-alpha.1 (audit L5-25) : une liqueur d'expédition ne touche que les flacons dégorgés avec elle ; ceux qui restent sur lattes sont
    // du même lot de tirage, mais n'en ont pas reçu (voisins)
    const deg = new Set((db.ops || []).filter((o) => o && o.type === 'degorgement').map((o) => o.id)); const U = R.prepUse.filter((u) => u.prepId === a.prepId && u.lotId);
    const lots = uniq(U.filter((u) => !deg.has(u.opId)).map((u) => u.lotId)); const finis = (db.lotsFinis || []).filter((f) => (f.prepIds || []).includes(a.prepId)).map((f) => f.id);
    return { lots, finis, voisins: uniq(U.filter((u) => deg.has(u.opId)).map((u) => u.lotId)).filter((id) => !lots.includes(id)) };
  }
  if (a.kind === 'deg') return { lots: [], finis: (db.lotsFinis || []).filter((f) => f.opId === a.opId).map((f) => f.id) };
  return { lots: a.lotId ? [a.lotId] : [], finis: [] };
}

// Part (0..1) d'un lot « target » qui provient du lot « source » (au prorata des volumes engagés dans les assemblages)
function shareFrom(db, target, source, memo = {}, guard = new Set()) {
  if (target === source) return 1;
  const k = `${target}>${source}`; if (k in memo) return memo[k];
  if (guard.has(target)) return 0; guard.add(target);
  const l = lotById(db, target); let r = 0;
  if (l && l.sources && l.sources.length) { const tot = sum(l.sources, (s) => s.volL); if (tot > 0) r = sum(l.sources, (s) => (num(s.volL) / tot) * shareFrom(db, s.lotId, source, memo, guard)); }
  else if (l && l.type === 'fraction' && (l.parentIds || []).length && l.apports == null) r = shareFrom(db, l.parentIds[0], source, memo, guard);
  guard.delete(target); memo[k] = r; return r;
}

const stockOfLot = (R, id) => ({ vol: R.lotVol[id] || 0, bottles: (R.tir[id] || {}).nb || 0, conts: uniq(Object.values(R.portions).filter((p) => p.lotId === id).map((p) => p.contenantId)) });

// Rappel de lot : où sont passés les intrants d'un produit / de certains lots fournisseurs ?
function traceIntrant(db, R, { produitId, arrivageIds }) {
  const arrs = db.arrivages.filter((a) => a.produitId === produitId && (!arrivageIds || !arrivageIds.length || arrivageIds.includes(a.id)));
  const sel = new Set(arrs.map((a) => a.id));
  const apps = R.apps.filter((a) => a.produitId === produitId && a.arrivageId && sel.has(a.arrivageId)).sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0));
  const direct = {}; const finisDirect = {}; const vois = new Set();
  apps.forEach((a) => { const t = appTargets(db, R, a); (t.voisins || []).forEach((id) => vois.add(id)); t.lots.forEach((id) => { (direct[id] = direct[id] || []).push(a); }); t.finis.forEach((id) => { (finisDirect[id] = finisDirect[id] || []).push(a); }); });
  // flacons dosés avec cette liqueur puis remis en cercle : le vin obtenu est concerné
  (db.ops || []).forEach((o) => { if (o && o.type === 'reprise' && o.remise && o.lotId && !direct[o.lotId]) { const L = uniq((o.remise.sources || []).map((s) => s && s.finiId).filter((id) => id && finisDirect[id])); if (L.length) direct[o.lotId] = uniq(L.flatMap((id) => finisDirect[id])); } });
  const res = {}; const memo = {};
  Object.keys(direct).forEach((id) => { res[id] = { lotId: id, direct: true, apps: direct[id], share: 1, from: [] }; });
  // 0.219.0-alpha.1 : selon les dates (25ga) — un vin prélevé avant l'ajout n'est pas concerné, il est rendu à part (avant) ; un lot qui a reçu
  // une liqueur, un levain, un ouillage ou des lies faits avec un vin touché l'est, même sans part connue (oublié jusque-là)
  const X = rdIndex(db, R); const touches = new Map(); const jour = (L) => L.map((a) => a.date).filter(isoOK).sort()[0] || '';
  Object.keys(direct).forEach((src) => rdPropager(X, src, jour(direct[src])).forEach((p, d) => {
    if (d !== src) {
      const sh = shareFrom(db, d, src, memo); if (sh <= 0 && !p.lien) return; // si petite soit-elle, une part compte
      const r = (res[d] = res[d] || { lotId: d, direct: false, apps: [], share: 0, from: [] });
      if (!r.direct) { r.share = Math.min(1, r.share + sh); if (sh <= 0) r.lien = true; } r.from.push(src);
    }
    if (!touches.has(d) || p.t < touches.get(d)) touches.set(d, p.t);
  }));
  Object.keys(res).forEach((id) => { const t = touches.get(id); if (t) res[id].depuisLe = t; });
  const lots = Object.values(res).map((r) => ({ ...r, ...stockOfLot(R, r.lotId), lot: R.lots[r.lotId] || lotById(db, r.lotId) || {} })).sort((a, b) => (a.direct === b.direct ? frCompareNum(a.lot.code || '', b.lot.code || '') : a.direct ? -1 : 1));
  const finis = {};
  lots.forEach((r) => rdFinis(X, r.lotId, touches.get(r.lotId) || '').dedans.forEach((f) => { if (!finis[f.id]) finis[f.id] = { fini: f, share: r.share, apps: [], via: r.lotId, direct: false }; })); // 0.88.0-alpha.1 : aussi les lots finis qui ont reçu une liqueur faite avec ce vin
  Object.keys(finisDirect).forEach((fid) => { const f = (db.lotsFinis || []).find((x) => x.id === fid); if (f) finis[fid] = { fini: f, share: 1, apps: finisDirect[fid], via: f.sourceLotId, direct: true }; });
  const fin = Object.values(finis); const avant = rdAvant(X, touches, new Set(Object.keys(finis)), jour(apps));
  const voisins = [...vois].filter((id) => !res[id]).map((id) => ({ lotId: id, ...stockOfLot(R, id), lot: R.lots[id] || lotById(db, id) || {} })).sort((a, b) => frCompareNum(a.lot.code || '', b.lot.code || ''));
  const arrInfo = arrs.map((a) => ({ a, recu: num(a.qty), utilise: R.arrUsed[a.id] || 0, reste: arrivalRest(R, a), nApps: apps.filter((x) => x.arrivageId === a.id).length }));
  return { produitId, arrs: arrInfo, apps, lots, finis: fin, voisins, avant, tot: { vol: sum(lots, (r) => r.vol), volExpo: sum(lots, (r) => r.vol * r.share), bottles: sum(lots, (r) => r.bottles), finiBottles: sum(fin, (f) => f.fini.nb), nLots: lots.length, nFinis: fin.length, reste: sum(arrInfo, (x) => Math.max(0, x.reste)) } };
}

// Origine : où se retrouvent un cru (village), un apporteur ou une échelle de crus ?
function traceOrigin(db, R, kind, id) {
  const key = kind === 'cru' ? 'crus' : kind === 'apporteur' ? 'apporteurs' : kind === 'parcelle' ? 'parcelles' : 'echelles';
  const lots = Object.values(R.lots).map((l) => { const share = (composition(db, R, l.id)[key] || {})[id] || 0; return { lotId: l.id, lot: l, share, ...stockOfLot(R, l.id) }; })
    .filter((x) => x.share > 0.0005).sort((a, b) => b.share - a.share || frCompareNum(a.lot.code || '', b.lot.code || ''));
  const match = (cruId, apId, parcId) => (kind === 'cru' ? cruId === id : kind === 'apporteur' ? apId === id : kind === 'parcelle' ? parcId === id : cruEchelle(db, cruId) === id);
  const raisins = Object.values(R.raisins).filter((r) => match(r.cruId, r.apporteurId, r.parcelleId)).sort((a, b) => (a.date < b.date ? -1 : 1));
  const ventes = ventesRaisins(db).filter((o) => match(o.cruId, o.venteRaisins.acheteurId, o.parcelleId)); // 0.200.0-alpha.1 : raisins vendus (ou achetés par ce partenaire)
  const mouts = []; db.ops.filter((o) => o.type === 'entree_mout').forEach((o) => (o.entrees || []).forEach((e) => { if (kind === 'apporteur' ? ligneApporteurs(e, o).some((a) => a.id === id) : match(e.cruId, '', e.parcelleId)) mouts.push({ op: o, e }); }));
  const ids = new Set(lots.map((l) => l.lotId));
  const finis = (db.lotsFinis || []).filter((f) => ids.has(f.sourceLotId)).map((f) => ({ fini: f, share: (lots.find((l) => l.lotId === f.sourceLotId) || {}).share || 0 }));
  return { kind, id, lots, raisins, ventes, mouts, finis, tot: { kg: sum(raisins, (r) => r.kg), kgVendus: sum(ventes, venteRaisinsKg), lMout: sum(mouts, (m) => m.e.volL), volExpo: sum(lots, (l) => l.vol * l.share), vol: sum(lots, (l) => l.vol), bottles: sum(lots, (l) => l.bottles), nLots: lots.length } };
}
