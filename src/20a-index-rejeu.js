/* ============ REJEU PLUS RAPIDE : PORTIONS RANGÉES PAR CUVE ET PAR LOT (0.206.0-alpha.1, audit L8-08, L8-04, L2-15) ============
   Le rejeu relisait toutes les cuves de la cave à chaque opération (capacité, intrants d'un lot, vidanges et remplissages) : son temps
   dépendait du nombre de cuves multiplié par le nombre d'opérations. Cet index tient, pendant un rejeu seulement, la liste des portions de
   chaque cuve et de chaque lot. Le résultat est EXACTEMENT celui d'avant : chaque liste garde l'ordre de R.portions (celui des clés d'un
   objet JavaScript : les clés entières d'abord, puis l'ordre d'arrivée), donc les mêmes sommes, les mêmes avertissements, dans le même ordre.
   Toute écriture d'une portion pendant le rejeu passe par poser, retirer ou noter — jamais par R.portions directement. */
const RJ_CLE_ENTIERE = /^(0|[1-9]\d{0,9})$/;
const rjEntier = (k) => (RJ_CLE_ENTIERE.test(k) && Number(k) < 4294967295 ? Number(k) : -1);
function rejeuIndex(R) {
  const parCuve = new Map(); const parLot = new Map(); const rangs = new Map(); let suite = 0; const VIDE = [];
  // place d'une portion dans l'ordre des clés de R.portions
  const avantDe = (a, b) => { const ea = rjEntier(String(a.id)); const eb = rjEntier(String(b.id)); if (ea >= 0 || eb >= 0) return ea >= 0 && (eb < 0 || ea < eb); return rangs.get(String(a.id)) < rangs.get(String(b.id)); };
  const ranger = (M, k, p) => { const L = M.get(k); if (!L) { M.set(k, [p]); return; } let i = L.length; while (i > 0 && avantDe(p, L[i - 1])) i -= 1; if (i === L.length) L.push(p); else L.splice(i, 0, p); };
  const oter = (M, k, p) => { const L = M.get(k); const i = L ? L.indexOf(p) : -1; if (i >= 0) { if (L.length === 1) M.delete(k); else L.splice(i, 1); } };
  const deCuve = (cid) => parCuve.get(cid) || VIDE; const deLot = (lotId) => parLot.get(lotId) || VIDE;
  // cuves touchées par l'opération en cours : volume et première portion d'avant (événements des plans d'hygiène)
  let touchees = null; let suivi = null; // suivi (1.0.0-beta.2) : ensemble des cuves dont une portion a bougé, relu par l'appelant
  const lire = (cid) => { let v; let tete = null; for (const p of deCuve(cid)) if (p.vol) { v = (v || 0) + p.vol; if (!tete) tete = p; } return { v, tete }; };
  const noter = (cid) => { if (suivi) suivi.add(cid); if (touchees && !touchees.has(cid)) { const x = lire(cid); touchees.set(cid, x.tete ? { v: x.v, id: String(x.tete.id), rang: rangs.get(String(x.tete.id)) } : { v: undefined }); } };
  const poser = (id, p) => {
    noter(p.contenantId); const k = String(id); const a = R.portions[id];
    if (a) { noter(a.contenantId); oter(parCuve, a.contenantId, a); oter(parLot, a.lotId, a); } else { rangs.set(k, suite); suite += 1; }
    R.portions[id] = p; ranger(parCuve, p.contenantId, p); ranger(parLot, p.lotId, p);
  };
  const retirer = (id) => { const p = R.portions[id]; if (!p) return; noter(p.contenantId); oter(parCuve, p.contenantId, p); oter(parLot, p.lotId, p); delete R.portions[id]; };
  // cuves dont le volume a changé : [{ cid, avant, apres }], celles qui contenaient déjà quelque chose d'abord (ordre des portions), comme avant
  const changees = () => {
    const out = []; touchees.forEach((x, cid) => {
      const y = lire(cid); const a = x.v || 0; const b = y.v || 0; if (Math.abs(a - b) < 1e-9) return;
      const la = x.v !== undefined; out.push({ cid, avant: a, apres: b, groupe: la ? 0 : 1, entier: rjEntier(String(cid)), id: la ? x.id : String(y.tete.id), rang: la ? x.rang : rangs.get(String(y.tete.id)) });
    });
    if (out.length < 2) return out;
    const cmpPortion = (p, q) => { const ep = rjEntier(p.id); const eq = rjEntier(q.id); if (ep >= 0 || eq >= 0) return ep < 0 ? 1 : eq < 0 ? -1 : ep - eq; return p.rang - q.rang; };
    return out.sort((p, q) => p.groupe - q.groupe || (p.entier >= 0 || q.entier >= 0 ? (p.entier < 0 ? 1 : q.entier < 0 ? -1 : p.entier - q.entier) : cmpPortion(p, q)));
  };
  // place d'une portion dans l'ordre de R.portions (un nombre : plus petit = avant)
  const rang = (id) => { const e = rjEntier(String(id)); return e >= 0 ? e - 4294967296 : rangs.get(String(id)); };
  return { rang, suivre: (S) => { suivi = S; }, deCuve, deLot, noter, poser, retirer, changees, debut: () => { touchees = new Map(); }, fin: () => { touchees = null; }, cuves: () => [...parCuve.keys()] };
}
// 0.223.0-beta.1 : liqueurs stockées en cuve, rangées par cuve pendant un rejeu — le volume de chaque cuve relisait toutes les préparations de
// la base (560 pour dix campagnes) à chaque opération. naitre(id) avant l'écriture d'une préparation dans R.preps, noter(cid, id) quand elle est
// posée dans une cuve ; la cuve, le reste et la préparation elle-même sont toujours relus dans R.preps. Même ordre que Object.values(R.preps).
function rejeuLiqueurs(R) {
  const parCuve = new Map(); const rangs = new Map();
  const avant = (a, b) => { const ea = rjEntier(a); const eb = rjEntier(b); return ea >= 0 || eb >= 0 ? (ea < 0 ? 1 : eb < 0 ? -1 : ea - eb) : rangs.get(a) - rangs.get(b); };
  const ici = (cid, mini) => { const S = parCuve.get(cid); if (!S) return []; const I = []; S.forEach((id) => { const p = R.preps[id]; if (p && p.contenantId === cid && p.remaining > mini) I.push(id); }); if (I.length > 1) I.sort(avant); return I.map((id) => R.preps[id]); };
  return {
    naitre: (id) => { const k = String(id); if (!rangs.has(k)) rangs.set(k, rangs.size); },
    noter: (cid, id) => { const S = parCuve.get(cid); if (S) S.add(String(id)); else parCuve.set(cid, new Set([String(id)])); },
    volume: (cid) => sum(ici(cid, 0), (p) => p.remaining), dans: (cid) => (cid ? ici(cid, LIQ_RESTE_MIN_L)[0] || null : null),
  };
}
// événements des contenants (plans d'hygiène) après une opération : seules les cuves touchées sont relues ; une revendication changée sans
// mouvement (déclassement) relit le contenu de toutes
function evenementsOp(R, op, ix) {
  R.evts = R.evts || []; R._contenu = R._contenu || {}; R._vidange = R._vidange || {}; R._contenuLots = R._contenuLots || {};
  const pleines = (cid) => ix.deCuve(cid).filter((p) => p.vol > 0.005);
  const lots = (cid) => uniq(pleines(cid).map((p) => p.lotId).filter(Boolean)); const qualifs = (cid) => uniq(pleines(cid).map((p) => (R.lots[p.lotId] || {}).qualif).filter(Boolean));
  ix.changees().forEach(({ cid, avant: a, apres: b }) => {
    if (a > 0.5 && b <= 0.5) { R.evts.push({ type: 'vidange', date: op.date, opId: op.id, opType: op.type, contenantId: cid, qualifs: R._contenu[cid] || [] }); R._vidange[cid] = op.date; }
    else if (a <= 0.5 && b > 0.5) R.evts.push({ type: 'remplissage', date: op.date, opId: op.id, opType: op.type, contenantId: cid, qualifs: qualifs(cid), avant: R._contenu[cid] || [], depuisVidange: R._vidange[cid] || '', lots: lots(cid), avantLots: R._contenuLots[cid] || [] });
    if (b > 0.5) { R._contenu[cid] = qualifs(cid); R._contenuLots[cid] = lots(cid); }
  });
  if (op.type === 'declassement') ix.cuves().forEach((cid) => { if (sum(ix.deCuve(cid), (p) => p.vol) > 0.5) { R._contenu[cid] = qualifs(cid); R._contenuLots[cid] = lots(cid); } });
}
