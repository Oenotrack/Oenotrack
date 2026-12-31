/* ============ RAPPEL D'UN LOT D'INTRANT SELON LES DATES (0.219.0-alpha.1, contrôle des audits) ============
   Un vin prélevé AVANT l'ajout du produit n'en contient pas : il n'est plus compté parmi les lots concernés, ni ses clients dans la liste à
   prévenir. Sécurité des aliments d'abord — un lot n'est écarté que si TOUS les passages connus du vin vers lui sont d'une date strictement
   antérieure à l'ajout. En cas de doute il reste concerné : même jour (l'heure ne suffit pas), passage sans date, lot né d'une réunion au
   versement, d'une reprise (retour de vin, remise en cercle), lies récupérées. Les lots écartés sont toujours rendus à part (T.avant), avec
   leurs clients, à vérifier : une date mal saisie se voit là. Rien n'est gardé dans la base.
     rdPropager(X, src, date) → Map lot → { t (premier jour où il a pu contenir le produit ; '' = inconnu), lien (reçu par une liqueur, un
       levain, un ouillage, des lies, ou part inconnue) }
     T.avant = [{ kind: 'lot' | 'fini', id, x (lot ou lot fini), date (dernier passage), depuis (code du lot d'où il vient), ajout }] */
const RD_REUNIONS = ['lot_cuve', 'regroupement'];
function rdIndex(db, R) {
  const ops = new Map(); (db.ops || []).forEach((o) => { if (o && o.id) ops.set(o.id, o); }); const lots = new Map(); const enfants = new Map();
  (db.lots || []).forEach((l) => { if (!l) return; lots.set(l.id, l); uniq(l.parentIds || []).forEach((p) => { if (p !== l.id) enfants.set(p, [...(enfants.get(p) || []), l.id]); }); });
  const liens = liensLots(db).aval; const prel = new Map(); // vin d'un lot prélevé pour une liqueur ou un levain : [{ date, prepId }]
  (R.flows || []).forEach((f) => { const o = ops.get(f.opId); if (f.kind !== 'prelevement' || !f.lotId || !o || !o.prepId) return; prel.set(f.lotId, [...(prel.get(f.lotId) || []), { date: f.date, prepId: o.prepId }]); });
  // préparations reçues par un lot ou un lot fini, et celles qui sont entrées dans une préparation (toutes, quelle que soit la date)
  const recues = new Map(); const mettre = (k, id) => { if (k && id) (recues.get(k) || recues.set(k, new Set()).get(k)).add(id); };
  (R.prepUse || []).forEach((u) => mettre(u.lotId, u.prepId)); (db.lotsFinis || []).forEach((f) => f && (f.prepIds || []).forEach((id) => mettre(f.id, id))); (R.prepDans || []).forEach((u) => { mettre(u.lotId, u.prepId); mettre(u.finiId, u.prepId); });
  const dans = new Map(); (db.ops || []).forEach((o) => { if (o && o.prepId) (o.prepUses || []).forEach((u) => { if (u && u.prepId && u.prepId !== o.prepId) dans.set(o.prepId, [...(dans.get(o.prepId) || []), u.prepId]); }); });
  return { db, R, ops, lots, enfants, liens, prel, recues, dans, memo: new Map() };
}
// dates où du vin de s est parti dans une liqueur ou un levain que c a reçu ; préparation non retrouvée : toutes celles de s ; [] = inconnu
function rdPrel(X, s, c) {
  const P = X.prel.get(s) || []; const S = new Set(X.recues.get(c) || []); const file = [...S]; while (file.length) (X.dans.get(file.pop()) || []).forEach((id) => { if (!S.has(id)) { S.add(id); file.push(id); } });
  const L = P.filter((x) => S.has(x.prepId)); return (L.length ? L : P).map((x) => x.date);
}
// passages du vin de s vers c → { dates, doute (jamais écarté), lien (par autre chose qu'un assemblage, ou part inconnue) }
function rdPassage(X, s, c) {
  const k = `${s}>${c}`; const m = X.memo.get(k); if (m) return m; const L = X.lots.get(c) || {}; const dates = new Set(); let doute = false; let lien = false;
  const d = (o) => { if (o && isoOK(o.date)) dates.add(o.date); else doute = true; };
  const communes = new Set((X.R.opsByLot || {})[s] || []); ((X.R.opsByLot || {})[c] || []).forEach((id) => { if (communes.has(id)) d(X.ops.get(id)); });
  if ((L.parentIds || []).includes(s)) {
    const o = X.ops.get(L.opId); d(o || L); if (!o || o.type === 'reprise' || o.cuveAuto || RD_REUNIONS.includes(o.sousType)) doute = true;
    if (!(L.sources || []).some((x) => x && x.lotId === s)) lien = true;
  }
  ((X.liens[s] || []).filter((x) => x.id === c)).forEach(({ via }) => {
    if (!(L.sources || []).some((x) => x && x.lotId === s)) lien = true;
    if (via === 'ouillage') ((X.R.ouillages || {})[c] || []).forEach((x) => { if (x.lotId === s) d(x); });
    else if (via === 'prep') { const P = rdPrel(X, s, c); if (P.length) P.forEach((x) => d({ date: x })); else doute = true; }
    else doute = true; // lies récupérées, lien inconnu
  });
  if (!dates.size) doute = true; const r = { dates: [...dates].sort(), doute, lien }; X.memo.set(k, r); return r;
}
// premier jour où le vin de s, touché depuis t, a pu passer (null : jamais ; '' : inconnu)
function rdEntree(p, t) {
  if (!p.dates.length) return ''; const apres = p.dates.find((x) => x >= t); if (apres !== undefined) return p.doute ? p.dates[0] : apres; return p.doute ? p.dates[0] : null;
}
const rdSuivants = (X, id) => uniq([...(X.enfants.get(id) || []), ...(X.liens[id] || []).map((x) => x.id).filter((c) => X.lots.has(c))]).filter((c) => c !== id);
function rdPropager(X, src, date) {
  const T = new Map([[src, { t: date || '', lien: false }]]); const file = [src];
  while (file.length) {
    const s = file.shift(); const a = T.get(s);
    rdSuivants(X, s).forEach((c) => { const p = rdPassage(X, s, c); const t = rdEntree(p, a.t); if (t === null) return; const lien = a.lien || p.lien; const b = T.get(c); if (b && b.t <= t && (b.lien || !lien)) return; T.set(c, { t: b && b.t < t ? b.t : t, lien: lien || !!(b && b.lien) }); file.push(c); });
  }
  return T;
}
// lots finis tirés d'un lot touché depuis t : { dedans, avant (dernier passage) }
function rdFinis(X, id, t) {
  const F = X.finis || (X.finis = (X.db.lotsFinis || []).filter(Boolean)); const V = X.verses || (X.verses = (X.db.ops || []).filter((o) => o && o.type === 'degorgement' && o.versFiniId));
  const L = new Set((X.liens[id] || []).map((x) => x.id)); const dedans = []; const avant = [];
  F.forEach((f) => {
    const verses = V.filter((o) => o.versFiniId === f.id && o.sourceLotId === id); const sien = f.sourceLotId === id; if (!sien && !verses.length && !L.has(f.id)) return; const dates = []; let doute = false;
    if (sien) { const o = X.ops.get(f.opId); const d = (o || f).date; if (isoOK(d)) dates.push(d); else doute = true; if (o && o.type === 'reprise') doute = true; }
    verses.forEach((o) => dates.push(o.date)); if (L.has(f.id)) { const P = rdPrel(X, id, f.id); if (P.length) dates.push(...P); else if (!sien && !verses.length) doute = true; }
    dates.sort(); if (doute || !dates.length || dates[dates.length - 1] >= t) dedans.push(f); else avant.push({ f, date: dates[dates.length - 1] });
  });
  return { dedans, avant };
}
/** tout ce qui descend d'un lot touché sans être touché : lots et lots finis tirés avant l'ajout ; touches : Map lot → t ; finis : Set d'identifiants concernés */
function rdAvant(X, touches, finis, ajout0) {
  const out = new Map(); const file = [...touches.keys()];
  const mettre = (kind, id, x, date, depuis, ajout) => { const k = `${kind}|${id}`; if (out.has(k) || !x) return false; out.set(k, { kind, id, x, date: date || x.date || '', depuis: (X.lots.get(depuis) || {}).code || '', ajout: ajout || '' }); return true; };
  while (file.length) {
    const s = file.shift(); const t = touches.get(s); const aj = t !== undefined ? t : ajout0;
    rdSuivants(X, s).forEach((c) => { if (touches.has(c)) return; const D = rdPassage(X, s, c).dates; if (mettre('lot', c, X.lots.get(c), D[D.length - 1], s, aj)) file.push(c); });
    const F = rdFinis(X, s, t !== undefined ? t : '9999-12-31'); [...F.avant, ...(t === undefined ? F.dedans.map((f) => ({ f, date: f.date })) : [])].forEach(({ f, date }) => { if (!finis.has(f.id)) mettre('fini', f.id, f, date, s, aj); });
  }
  return [...out.values()].sort((a, b) => (a.kind === b.kind ? frCompareNum(a.x.code || '', b.x.code || '') : a.kind === 'lot' ? -1 : 1));
}
// livraisons des lots écartés, et celles d'un lot concerné parties avant qu'il ne le soit : jamais dans la liste à prévenir, dites à part
function regLivraisonsAvant(db, R, T) {
  if (!T || !Array.isArray(T.avant)) return []; const lots = new Set(T.avant.filter((x) => x.kind === 'lot').map((x) => x.id)); const finis = new Set(T.avant.filter((x) => x.kind === 'fini').map((x) => x.id));
  const dedans = new Set(regLivraisons(db, R, T).map((x) => x.id)); const debut = new Map((T.lots || []).map((r) => [r.lotId, r.depuisLe || ''])); if (!lots.size && !finis.size && ![...debut.values()].some(Boolean)) return [];
  return regSorties(db, R, () => true).filter((x) => regLivre(x) && !dedans.has(x.id) && (x.finiId ? finis.has(x.finiId) : lots.has(x.lotId)));
}
const RAPPEL_AVANT_TITRE = 'Prélevés avant l’ajout : à vérifier';
const RAPPEL_AVANT_NOTE = 'D’après les dates saisies, ces vins ont été prélevés avant l’ajout du produit : ils ne sont ni comptés, ni rappelés. Vérifiez les dates avant de les écarter : si l’une est fausse, ils sont concernés.';
const RAPPEL_AVANT_ENTETES = ['Lot', 'Désignation', 'Vient du lot', 'Prélevé le', 'Produit ajouté le', 'Livré à'];
// lignes : valeurs brutes (dates ISO) ; L : regLivraisonsAvant
function rappelAvant(db, R, T, L) {
  const V = L || regLivraisonsAvant(db, R, T);
  return ((T && T.avant) || []).map((a) => [a.x.code || '', a.x.designation || '', a.depuis, a.date, a.ajout, uniq(V.filter((x) => (a.kind === 'fini' ? x.finiId === a.id : !x.finiId && x.lotId === a.id)).map((x) => `${x.tiers || '—'} (${fmtDate(x.date)})`)).join(', ')]);
}
