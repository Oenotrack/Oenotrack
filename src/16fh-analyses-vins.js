/* ============ ANALYSES D'UN STADE SELON LE VIN, ORDRE DU STADE, RAPPEL DANS « MA JOURNÉE » (0.222) ============
   Réponses de l'exploitation (31/12/2026) : la liste d'un stade peut changer selon la couleur, le type de vin et la revendication ; une
   analyse attendue qui manque se rappelle aussi dans « Ma journée » (rubrique réglable). Rien n'est jamais bloqué.
   - settings.analysesStadesPlus = { [stade | _reception]: { ordre?: [ids], cas?: [{ id, couleurs, types, qualifs, params: [{ id, attendu }] }],
     par, le } }, à côté de settings.analysesStades (16fg) : une version antérieure qui corrige la liste d'un stade ne connaît pas ces réglages
     et les garde ; un stade qui n'est plus réglé ne les lit plus ;
   - une liste « selon le vin » s'AJOUTE à celle du stade, jamais ne la remplace ; quand plusieurs conviennent, seule la plus précise compte
     (le plus de critères ; à égalité, toutes) ; « attendu » l'emporte sur « affiché » ;
   - critère illisible pour ce vin (revendication supprimée, couleur inconnue) : la liste ne convient pas, elle ne s'élargit jamais. */
const ANA_VIN_TYPES = [['effervescent', 'Effervescent'], ['tranquille', 'Tranquille'], ['doux', 'Doux (moelleux, liquoreux, muté)']];
const ANA_VIN_MAX = 12; const ANA_VIN_SUCRES_DOUX = 18; // g/L : au-dessus de tout demi-sec (règlement délégué (UE) 2019/33, annexe III, partie B)
const ANA_VIN_BULLES = ['effervescent', 'ancestrale', 'cuve_close'];
const anaVinTout = (db) => { const s = ((db && db.settings) || {}).analysesStadesPlus; return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; };
const anaVinIds = (L) => uniq((Array.isArray(L) ? L : []).filter((x) => typeof x === 'string' && x));
// réglage d'un stade → { ordre: [ids], cas: [{ id, couleurs, types, qualifs, params }] } (paramètres disparus ignorés)
function anaVinReglage(db, st) {
  const x = st && Object.prototype.hasOwnProperty.call(anaVinTout(db), st) ? anaVinTout(db)[st] : null; if (!x || typeof x !== 'object') return { ordre: [], cas: [] }; const P = new Set((db.analysesParams || []).filter(Boolean).map((p) => p.id));
  const cas = (Array.isArray(x.cas) ? x.cas : []).filter((c) => c && typeof c === 'object').map((c, i) => ({ id: c.id || `c${i + 1}`, couleurs: anaVinIds(c.couleurs), types: anaVinIds(c.types), qualifs: anaVinIds(c.qualifs), params: (Array.isArray(c.params) ? c.params : []).filter((p) => p && P.has(p.id)).map((p) => ({ id: p.id, attendu: !!p.attendu })) }));
  return { ordre: anaVinIds(x.ordre).filter((id) => P.has(id)), cas: cas.filter((c) => anaVinPrecision(c) > 0 && c.params.length) };
}
const anaVinPrecision = (c) => ['couleurs', 'types', 'qualifs'].filter((k) => c[k].length).length;
const anaVinConvient = (c, x) => (!c.couleurs.length || c.couleurs.includes(x.couleur)) && (!c.types.length || c.types.includes(x.type)) && (!c.qualifs.length || c.qualifs.includes(x.qualif));
const anaVinCasPour = (cas, x) => { const L = x ? cas.filter((c) => anaVinConvient(c, x)) : []; const n = Math.max(0, ...L.map(anaVinPrecision)); return L.filter((c) => anaVinPrecision(c) === n); };
const anaVinRanger = (params, ordre) => (ordre.length ? [...ordre.map((id) => params.find((p) => p.id === id)).filter(Boolean), ...params.filter((p) => !ordre.includes(p.id))] : params);
// liste d'un stade complétée pour un vin ; ctx : { couleur, type, qualif }, ou fonction qui le donne (calculé seulement si le stade a des cas)
function anaVinCompleter(db, st, params, ctx) {
  const r = anaVinReglage(db, st); let L = params;
  if (r.cas.length && ctx) { const C = anaVinCasPour(r.cas, typeof ctx === 'function' ? ctx() : ctx); if (C.length) { L = params.map((p) => ({ ...p })); C.forEach((c) => c.params.forEach((p) => { const x = L.find((y) => y.id === p.id); if (x) x.attendu = x.attendu || p.attendu; else L.push({ ...p }); })); } }
  return anaVinRanger(L, r.ordre);
}

/* ---------- le vin d'un lot, d'un moût reçu ---------- */
// types possibles d'après des appellations : 'effervescent' ou 'doux' quand elles ne donnent rien d'autre, '' sinon
function anaVinTypeApp(db, ids) {
  const T = []; for (const id of ids) { const a = ((db.lists && db.lists.appellations) || []).find((x) => x && x.id === id); const r = a ? (a.ref && a.ref.id && appRefDef(a.ref.id)) || appRefParNom(a.label) : null; if (!r || r.libre) return ''; T.push(...appTypes(r)); }
  if (!T.length) return ''; return T.every((t) => ANA_VIN_BULLES.includes(t)) ? 'effervescent' : T.every((t) => t === 'doux') ? 'doux' : '';
}
function anaVinType(db, R, lotId) {
  const l = ((R && R.lots) || {})[lotId]; if (!l) return ''; const c = lotCategorie(db, R, lotId).id;
  if (c === 'liqueur') return 'doux'; if (['mousseux', 'cuve_close', 'petillant', 'gazeifie', 'gaz_petillant'].includes(c) || lotTypeVin(db, R, lotId) === 'effervescent') return 'effervescent';
  let A = []; try { A = lotAppellations(db, R, lotId).map((x) => x.appId).filter(Boolean); } catch (e) { A = []; } const t = A.length ? anaVinTypeApp(db, uniq(A)) : ''; if (t) return t;
  if (stadePhase(db, l.stade) === 'vin' || l.type === 'mise_bouteille') { const s = lotTitre(db, R, lotId, 'sucres'); if (s && num(s.v) > ANA_VIN_SUCRES_DOUX) return 'doux'; }
  return 'tranquille';
}
function anaVinLot(db, R, lotId) { const l = ((R && R.lots) || {})[lotId]; return l ? { couleur: l.couleur || '', type: anaVinType(db, R, lotId), qualif: l.qualif || '' } : null; }
// moût d'une réception (ligne du formulaire ou de l'opération) : le lot n'existe pas encore
function anaVinMout(db, e) {
  if (!e) return null; const couleur = e.couleur || moutLigneCouleur(db, e) || ''; const pc = e.parcelleId ? (db.parcelles || []).find((p) => p && p.id === e.parcelleId) : null; const t = pc && pc.appellationId ? anaVinTypeApp(db, [pc.appellationId]) : '';
  return { couleur, type: t || (champenois(db) && couleur !== 'rouge' ? 'effervescent' : 'tranquille'), qualif: e.qualifId || '' };
}
// « Rouge · Doux · Bio » ; termes → [{ texte, donnee }] (la revendication est une donnée de la cave)
const anaVinTermes = (db, c) => [...c.couleurs.map((id) => ({ texte: couleurLabel(db, id) })), ...c.types.map((id) => ({ texte: (ANA_VIN_TYPES.find((t) => t[0] === id) || [id, id])[1] })), ...c.qualifs.map((id) => ({ texte: qLabel(id), donnee: true }))];

/* ---------- réglage ---------- */
// contrôle des listes « selon le vin » d'un stade → { cas } | { msg, champ }
function anaVinControle(db, cas) {
  const L = Array.isArray(cas) ? cas : []; if (L.length > ANA_VIN_MAX) return { msg: `Au plus ${ANA_VIN_MAX} listes selon le vin par stade.`, champ: 'cas' }; const out = []; const vus = new Set(); const P = new Set((db.analysesParams || []).filter(Boolean).map((p) => p.id));
  for (let i = 0; i < L.length; i += 1) {
    const c = L[i] || {}; const x = { id: c.id || '', couleurs: anaVinIds(c.couleurs), types: anaVinIds(c.types).filter((t) => ANA_VIN_TYPES.some((y) => y[0] === t)), qualifs: anaVinIds(c.qualifs), params: [] }; const M = new Map((Array.isArray(c.params) ? c.params : []).filter((p) => p && P.has(p.id)).map((p) => [p.id, !!p.attendu])); x.params = [...M].map(([id, attendu]) => ({ id, attendu }));
    if (!anaVinPrecision(x)) return { msg: 'Choisissez pour quels vins cette liste s’ajoute : couleur, type de vin ou revendication.', champ: `cas.${i}` };
    if (!x.params.length) return { msg: 'Ajoutez au moins un paramètre à cette liste, ou retirez-la.', champ: `cas.${i}` };
    const k = ['couleurs', 'types', 'qualifs'].map((y) => x[y].slice().sort().join()).join('|'); if (vus.has(k)) return { msg: 'Deux listes visent les mêmes vins : réunissez-les.', champ: `cas.${i}` }; vus.add(k); out.push(x);
  }
  const pris = new Set(out.map((c) => c.id).filter(Boolean)); let n = 1; out.forEach((c) => { if (c.id) return; while (pris.has(`c${n}`)) n += 1; c.id = `c${n}`; pris.add(c.id); }); return { cas: out };
}
// plus = { ordre, cas } (appelé par anaStSet, déjà contrôlé) ; null = retiré
function anaVinEcrire(db, stades, plus, uid, le) {
  const T = { ...anaVinTout(db) }; const canon0 = (db.analysesParams || []).filter(Boolean).map((p) => p.id);
  stades.forEach((s) => { const ordre = plus ? anaVinIds(plus.ordre).filter((id) => canon0.includes(id)) : []; const propre = ordre.some((id, i) => i && canon0.indexOf(id) < canon0.indexOf(ordre[i - 1])); const cas = plus ? plus.cas || [] : [];
    if (!propre && !cas.length) { delete T[s]; return; } T[s] = { ...(propre ? { ordre } : {}), ...(cas.length ? { cas: cas.map((c) => ({ ...c, params: c.params.map((p) => ({ ...p })) })) } : {}), par: uid || '', le }; });
  db.settings = { ...(db.settings || {}) }; if (Object.keys(T).length) db.settings.analysesStadesPlus = T; else delete db.settings.analysesStadesPlus;
}
function anaVinRetirerParam(db, id) {
  const T = anaVinTout(db); if (!Object.keys(T).length) return; const N = {};
  Object.keys(T).forEach((s) => { const x = T[s]; if (!x || typeof x !== 'object') return; const y = { ...x }; if (Array.isArray(x.ordre)) { y.ordre = x.ordre.filter((k) => k !== id); if (!y.ordre.length) delete y.ordre; } if (Array.isArray(x.cas)) { y.cas = x.cas.map((c) => (c && Array.isArray(c.params) ? { ...c, params: c.params.filter((p) => p && p.id !== id) } : c)).filter((c) => c && (c.params || []).length); if (!y.cas.length) delete y.cas; } if (y.ordre || y.cas) N[s] = y; });
  db.settings = { ...(db.settings || {}) }; if (Object.keys(N).length) db.settings.analysesStadesPlus = N; else delete db.settings.analysesStadesPlus;
}

/* ---------- réception des moûts : liste de chaque moût ---------- */
function anaVinMoutParams(db, base, e) { const x = anaStReglage(db, ANA_ST_RECEPTION, () => anaVinMout(db, e)); return x ? x.params.map((p) => p.id) : base; }
const anaVinMoutAttendus = (db, e) => anaStAttendus(db, ANA_ST_RECEPTION, () => anaVinMout(db, e));

/* ---------- « Ma journée » : analyses attendues ---------- */
/* une ligne par lot encore en cave (en cuve, en fût, sur lattes ou sur pointes) auquel il manque une analyse attendue à son stade EN COURS :
   jamais un stade passé, jamais un lot parti, jamais des flacons finis (leur fiche le dit) ; rien non plus tant qu'aucun paramètre n'est
   « attendu » ; un échantillon déjà prélevé qui demande ces analyses suffit (il a ses propres rubriques) ; en fermentation alcoolique, densité et
   température restent à la rubrique « Relevés de fermentation » : jamais deux lignes pour la même chose */
function journeeAnalyses(db, R, jour) {
  const T = anaStTout(db); const S = new Set(Object.keys(T).filter((s) => { const x = anaStReglage(db, s); return x && (x.params.some((p) => p.attendu) || anaVinReglage(db, s).cas.some((c) => c.params.some((p) => p.attendu))); })); if (!S.size) return [];
  const parLot = new Map(); Object.values(R.portions || {}).forEach((p) => { if (!p || !(p.vol > VOL_TOLERANCE_L)) return; const L = parLot.get(p.lotId); if (L) L.push(p); else parLot.set(p.lotId, [p]); }); Object.keys(R.tir || {}).forEach((id) => { if (R.tir[id] && R.tir[id].nb > 0 && !parLot.has(id)) parLot.set(id, []); });
  const ids = [...parLot.keys()].filter((id) => { const l = R.lots[id]; return l && !(isoOK(l.date) && l.date > jour) && !lotEstLies(l) && (S.has(l.stade) || (S.has(ANA_ST_RECEPTION) && stadePhase(db, l.stade) === 'mout')); }); if (!ids.length) return [];
  const ix = anaStIndex(db, R); const E = new Map(); echantillons(db).forEach((e) => { const s = echStatut(db, e); if ((s !== 'preleve' && s !== 'envoye') || e.prepId || !isoOK(e.date)) return; const id = e.lotId || anaStLotVise(R, { contenantId: e.contenantId }); if (id) (E.get(id) || E.set(id, []).get(id)).push(e); });
  return ids.map((id) => {
    const x = anaStRappel(db, R, id, { ix }); if (!x) return null; const suivi = enFA(db, x.st) ? ['densite', 'temp'] : []; const N = x.manquants.filter((m) => !suivi.includes(m.id)); if (!N.length) return null; const M = N.map((m) => m.id);
    if ((E.get(id) || []).some((e) => { if (x.depuis && e.date < x.depuis) return false; const D = anaStDemandesLues(db, e.demandes); return !D.length || M.every((m) => D.includes(m)); })) return null;
    const P = parLot.get(id).slice().sort((a, b) => b.vol - a.vol); return { cle: `an:${id}`, sorte: 'analyse', lotId: id, contId: P.length ? P[0].contenantId : '', nbCuves: P.length, st: x.st, depuis: x.depuis, attendus: x.attendus, manquants: M, noms: N.map((m) => m.nom), tone: 'info', tri: norm((R.lots[id] || {}).code || '') };
  }).filter(Boolean).sort(journeeTri);
}
