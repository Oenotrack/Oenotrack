/* ============ RAPPEL D'UN PRODUIT D'HYGIÈNE SELON LES DATES D'UTILISATION (0.223, chantier b) ============
   Le fournisseur retire un lot ; au journal, le n° de lot n'a pas toujours été noté. Départ d'un rappel de plus (25g) :
     { type: 'hygiene', produitId, numLot ('' = tous), du, au ('' = sans limite) }
   Chaque utilisation du produit entre les deux dates est rangée : « lot » (ce n° est noté), « doute » (aucun n° noté : peut-être ce lot) ou écartée (un
   AUTRE n° est noté : jamais comptée, mais dite). Une utilisation où ce n° est noté compte même hors des dates. Vins : le premier passé ensuite dans la
   cuve ou le matériel (lotProdEnsuite, 25d), puis ce qui en vient à partir de ce jour (25ga). Clients, restes, blocage, liste à prévenir : ceux de 25g.
   Rien n'est gardé, sauf le rappel que l'on choisit de garder ; une version antérieure le montre avec son titre, sans le recalculer. */
const RH_CERTITUDES = { lot: ['lot noté', 'bad'], doute: ['lot non noté', 'warn'] };
const rhIso = (d) => { const x = String(d || '').slice(0, 10); return isoValide(x) ? x : ''; };
function rhDepart(db, x) { const p = hygDef(db, x.produitId); if (!p) return null; const du = rhIso(x.du); const au = rhIso(x.au); return { type: 'hygiene', produitId: p.id, numLot: String(x.numLot || '').trim().slice(0, HYG_LOT_MAX), du, au: du && au && au < du ? '' : au }; }
function rhTitre(db, d) { const p = hygDef(db, d.produitId); return [(p && p.nom) || '', d.numLot ? `lot ${d.numLot}` : 'tous lots', d.du && d.au ? `du ${fmtDate(d.du)} au ${fmtDate(d.au)}` : d.du ? `depuis le ${fmtDate(d.du)}` : d.au ? `jusqu’au ${fmtDate(d.au)}` : ''].filter(Boolean).join(' · '); }
// dates proposées pour un lot : de sa première réception (ou de son premier emploi noté) à la réception du lot suivant s'il est épuisé, sinon aujourd'hui
function rhDates(db, produitId, numLot, jour) {
  const L = hygLotsSuivis(db, produitId); const k = hygLotCle(numLot); const x = k ? L.find((y) => hygLotCle(y.numLot) === k) : null; const du = x ? [x.recuLe, x.premiere].filter(isoOK).sort()[0] || '' : '';
  return { du, au: jour || todayISO() };
}
// utilisations → [{ h, date, certitude, numLot, qty, unite, cibles [{ type, id, nom, ensuite }] }], et celles d'un autre lot
function rhUtilisations(db, d, X0) {
  const k = hygLotCle(d.numLot); const X = X0 || lotProdIndex(db); const U = []; const autres = [];
  (db.hygiene || []).filter((h) => h && isoOK(h.date) && Array.isArray(h.produits)).forEach((h) => {
    const L = h.produits.filter((l) => l && l.produitId === d.produitId); if (!L.length) return; const dans = (!d.du || h.date >= d.du) && (!d.au || h.date <= d.au);
    const sien = k ? L.find((l) => hygLotCle(l.numLot) === k) : null; const sans = L.find((l) => !hygLotCle(l.numLot)); const l = sien || sans || (k ? null : L[0]); if (!sien && !dans) return;
    if (!l) { autres.push({ h, date: h.date, numLot: L.map((y) => y.numLot).join(', ') }); return; }
    U.push({ h, id: h.id, date: h.date, certitude: sien || (!k && hygLotCle(l.numLot)) ? 'lot' : 'doute', numLot: l.numLot || '', qty: hasNum(l.quantite) ? num(l.quantite) : null, unite: l.unite || '', cibles: hygCiblesDe(h).map((c) => ({ type: c.type, id: c.id, nom: hygCibleNom(db, c.type, c.id) || c.id, ensuite: lotProdEnsuite(db, X, c, h.date, h.id) })) });
  });
  const tri = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0); return { U: U.sort(tri), autres: autres.sort(tri) };
}
/** lots de vin et lots finis touchés, au format de traceIntrant ; T.hyg = { utilisations, autres, lieux [{ type, id, nom, n, premiere, derniere, certitude }], certains (Set des lots de vin d'un emploi au n° noté) } */
function rhTrace(db, R, d) {
  const { U, autres } = rhUtilisations(db, d); const direct = new Map(); const certains = new Set(); const lieux = new Map();
  U.forEach((u) => u.cibles.forEach((c) => {
    const k = `${c.type}:${c.id}`; const y = lieux.get(k) || { cle: k, type: c.type, id: c.id, nom: c.nom, n: 0, premiere: u.date, derniere: u.date, certitude: 'doute' }; y.n += 1; if (u.date < y.premiere) y.premiere = u.date; if (u.date > y.derniere) y.derniere = u.date; if (u.certitude === 'lot') y.certitude = 'lot'; lieux.set(k, y);
    if (c.ensuite) c.ensuite.lots.filter((id) => lotById(db, id)).forEach((id) => { const t = c.ensuite.date || ''; if (!direct.has(id) || t < direct.get(id)) direct.set(id, t); if (u.certitude === 'lot') certains.add(id); });
  }));
  const X = rdIndex(db, R); const touches = new Map(); const res = {}; const memo = {}; const certTous = new Set(certains);
  direct.forEach((t, id) => { res[id] = { lotId: id, direct: true, apps: [], share: 1, from: [] }; });
  direct.forEach((t0, src) => rdPropager(X, src, t0).forEach((p, id) => {
    if (id !== src) { const sh = shareFrom(db, id, src, memo); if (sh <= 0 && !p.lien) return; const r = (res[id] = res[id] || { lotId: id, direct: false, apps: [], share: 0, from: [] }); if (!r.direct) { r.share = Math.min(1, r.share + sh); if (sh <= 0) r.lien = true; } r.from.push(src); if (certains.has(src)) certTous.add(id); }
    if (!touches.has(id) || p.t < touches.get(id)) touches.set(id, p.t);
  }));
  const lots = Object.values(res).map((r) => ({ ...r, ...(touches.get(r.lotId) ? { depuisLe: touches.get(r.lotId) } : {}), ...stockOfLot(R, r.lotId), lot: (R.lots || {})[r.lotId] || lotById(db, r.lotId) || {} })).sort((a, b) => (a.direct === b.direct ? frCompareNum(a.lot.code || '', b.lot.code || '') : a.direct ? -1 : 1));
  const finis = {}; lots.forEach((r) => rdFinis(X, r.lotId, touches.get(r.lotId) || '').dedans.forEach((f) => { if (!finis[f.id]) finis[f.id] = { fini: f, share: r.share, apps: [], via: r.lotId, direct: false }; }));
  return { arrs: [], apps: [], lots, finis: Object.values(finis), avant: [], hyg: { utilisations: U, autres, lieux: [...lieux.values()].sort((a, b) => (a.type === b.type ? frCompareNum(a.nom, b.nom) : a.type === 'contenant' ? -1 : b.type === 'contenant' ? 1 : a.type < b.type ? -1 : 1)), certains: certTous } };
}

/* ---------- tableaux (écran, impression) ---------- */
const RH_NOTE = 'Un emploi sans n° de lot noté est compté « peut-être » : mieux vaut un vin vérifié pour rien qu’un vin oublié. Le vin cité est le premier passé dans la cuve ou le matériel après l’emploi ; un nouveau nettoyage entre les deux est dit, sans l’écarter.';
const RH_GENRES = { contenant: 'Cuve ou fût', equipement: 'Matériel', local: 'Lieu' };
const RH_LIEUX_ENTETES = ['Nature', 'Cuve, matériel ou lieu', 'Emplois', 'Premier', 'Dernier', 'Lot du produit'];
const rhLieux = (T) => ((T && T.hyg && T.hyg.lieux) || []).map((x) => [RH_GENRES[x.type] || '', x.nom, x.n, x.premiere, x.derniere, RH_CERTITUDES[x.certitude][0]]);
const RH_EMPLOIS_ENTETES = ['Date', 'Où', 'Action', 'Lot du produit', 'Vin passé ensuite'];
const rhEnsuiteTexte = (db, R, e) => (e ? `${fmtDate(e.date)} ${e.lots.map((id) => ((R.lots || {})[id] || lotById(db, id) || {}).code || '—').join(', ')}${e.repris ? ` (nettoyé de nouveau le ${fmtDate(e.repris)})` : ''}`.trim() : '—');
const rhEmplois = (db, R, T) => ((T && T.hyg && T.hyg.utilisations) || []).flatMap((u) => u.cibles.map((c) => [u.date, c.nom, hygActionsTexte(db, u.h), u.numLot || 'non noté', rhEnsuiteTexte(db, R, c.ensuite)]));
