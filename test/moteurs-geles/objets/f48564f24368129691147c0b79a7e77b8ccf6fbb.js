/* ============ PARAMÈTRES D'ANALYSE DE CHAQUE STADE (0.217.0-alpha.1) ============
   Demande de l'exploitation (29/12/2026) : « personnaliser les paramètres des analyses à chaque stade ».
   Pour chaque stade du vin (lists.stades : renommés, ajoutés, masqués) et pour la réception des moûts, l'exploitation choisit les
   paramètres montrés à la saisie ; chacun est « affiché » ou « attendu ». Un paramètre attendu qui manque est rappelé sur la fiche du
   lot et de la cuve, jamais bloquant ; seule compte une analyse faite depuis l'entrée du lot dans le stade.
   - settings.analysesStades = { [id du stade | ANA_ST_RECEPTION]: { params: [{ id, attendu }], par, le } } : un stade absent n'est pas
     réglé, tout reste comme avant (modèle choisi à la saisie, modèle « Moût » à la réception) ; réuni stade par stade à la synchronisation ;
   - analyses[].listeStade = stade dont la liste a servi à la saisie (modeleId vide) ; une version antérieure garde les deux.
   Rien n'est jamais caché : une valeur déjà saisie reste visible, un bulletin importé n'est jamais filtré. */
const ANA_ST_RECEPTION = '_reception'; // jamais l'identifiant d'un stade (richListCont n'en crée pas qui commence par « _ »)
const ANA_ST_RECEPTION_NOM = 'Réception des moûts';
const ANA_ST_LISTE = 'Liste de la réception'; // nom montré à la place du modèle « Moût » quand la réception est réglée
const ANA_ST_CHOIX = '_stade'; // valeur du choix « Selon le stade » dans la fiche d'une analyse (jamais gardée)
const ANA_ST_MAX = 60;

/* ---------- lecture ---------- */
const anaStTout = (db) => { const s = ((db && db.settings) || {}).analysesStades; return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; };
// réglage d'un stade → { params: [{ id, attendu }], par, le } (paramètres encore dans la liste, dans l'ordre de la liste) | null
// ctx (0.222) : le vin visé { couleur, type, qualif } ou une fonction qui le donne ; absent = la liste du stade seule (16fh)
function anaStReglage(db, st, ctx) {
  const x = st && Object.prototype.hasOwnProperty.call(anaStTout(db), st) ? anaStTout(db)[st] : null; if (!x || typeof x !== 'object' || !Array.isArray(x.params)) return null;
  const M = new Map(x.params.filter((p) => p && p.id).map((p) => [p.id, !!p.attendu])); const params = (db.analysesParams || []).filter((p) => p && M.has(p.id)).map((p) => ({ id: p.id, attendu: M.get(p.id) }));
  return params.length ? { params: anaVinCompleter(db, st, params, ctx), par: x.par || '', le: x.le || '' } : null;
}
const anaStListe = (db, st, ctx) => { const x = anaStReglage(db, st, ctx); return x ? x.params.map((p) => p.id) : null; };
const anaStAttendus = (db, st, ctx) => { const x = anaStReglage(db, st, ctx); return x ? x.params.filter((p) => p.attendu).map((p) => p.id) : []; };
const anaStNom = (db, st) => (st === ANA_ST_RECEPTION ? ANA_ST_RECEPTION_NOM : stadeLabel(db, st));
const anaStParam = (db, id) => (db.analysesParams || []).find((p) => p && p.id === id) || { id, nom: id, unite: '', dec: 2 };
const anaStExiste = (db, st) => st === ANA_ST_RECEPTION || !!stadeDef(db, st);
// étapes proposées dans les réglages : réception, puis les stades de la liste (un stade masqué seulement s'il est réglé)
function anaStEtapes(db) {
  return [{ id: ANA_ST_RECEPTION, label: ANA_ST_RECEPTION_NOM, masque: false }, ...stadeList(db).filter((s) => s && s.id && (!s.masque || anaStReglage(db, s.id))).map((s) => ({ id: s.id, label: s.label, masque: !!s.masque }))];
}
// modèle « Moût » de la réception, tel qu'avant la 0.217
function anaStModeleMout(db) {
  const M = (db && db.analysesModeles) || [];
  return M.find((m) => m.id === 'm_mout') || M.find((m) => norm(m.nom) === 'mout' && norm(m.etape) === 'debourbage') || M.find((m) => norm(m.nom) === 'mout') || { id: 'm_mout', nom: 'Moût', etape: 'Débourbage', paramIds: ['tap', 'at', 'ph', 'azote'] };
}
// valeurs de départ d'un stade, d'après les modèles de fiches de l'exploitation : même nom ou même étape que le stade, sinon le modèle
// d'origine de sa phase → { modele, params: [{ id, attendu: false }] }
function anaStOrigine(db, st) {
  const M = (db.analysesModeles || []).filter((m) => m && Array.isArray(m.paramIds)); const parId = (id) => M.find((m) => m.id === id) || null; let m = null;
  if (st === ANA_ST_RECEPTION) m = anaStModeleMout(db);
  else {
    const s = stadeDef(db, st) || {}; const noms = [s.label, s.court].map((x) => norm(x || '').trim()).filter(Boolean);
    m = M.find((x) => noms.includes(norm(x.nom || '').trim()) || (norm(x.etape || '').trim() && noms.includes(norm(x.etape).trim()))) || null;
    if (!m) m = s.phase === 'mout' ? anaStModeleMout(db) : s.role === 'bacteries' ? parId('m_fml') : s.phase === 'ferm' ? parId('m_ferm') : st === 'stabilise' ? parId('m_pretirage') || parId('m_clair') : parId('m_clair');
  }
  const ids = new Set((m && m.paramIds) || []); return { modele: m ? m.nom : '', params: (db.analysesParams || []).filter((p) => p && ids.has(p.id)).map((p) => ({ id: p.id, attendu: false })) };
}
const anaStDepart = (db, st) => { const x = anaStReglage(db, st); return x ? x.params : anaStOrigine(db, st).params; };

/* ---------- réglage ---------- */
// params = [{ id, attendu }] ; null = retour aux valeurs d'origine (le stade n'est plus réglé) ; stades : un identifiant ou plusieurs
// plus (0.222) = { ordre: [ids], cas: [listes selon le vin] } ; absent = ce qui est déjà réglé reste
function anaStSet(db, stades, params, uid, maintenant, plus) {
  const S = uniq((Array.isArray(stades) ? stades : [stades]).filter(Boolean)); if (!S.length) return fail('Choisissez un stade.', { champ: 'stade' });
  if (params !== null || S.length > 1) { const inconnu = S.find((s) => !anaStExiste(db, s)); if (inconnu) return fail('Ce stade n’est plus dans la liste.', { champ: 'stade' }); }
  const T = { ...anaStTout(db) };
  if (params === null) { S.forEach((s) => { delete T[s]; }); } else {
    const M = new Map((params || []).filter((p) => p && p.id).map((p) => [p.id, !!p.attendu])); const P = (db.analysesParams || []).filter((p) => p && M.has(p.id)).map((p) => ({ id: p.id, attendu: M.get(p.id) }));
    if (!P.length) return fail('Gardez au moins un paramètre, ou revenez aux valeurs d’origine.', { champ: 'params' });
    if (P.length > ANA_ST_MAX) return fail(`Au plus ${ANA_ST_MAX} paramètres par stade.`, { champ: 'params' });
    const le = maintenant || new Date().toISOString(); if (plus) { const c = anaVinControle(db, plus.cas); if (c.msg) return fail(c.msg, { champ: c.champ }); anaVinEcrire(db, S, { ordre: plus.ordre, cas: c.cas }, uid, le); }
    S.forEach((s) => { T[s] = { params: P.map((p) => ({ ...p })), par: uid || '', le }; });
  }
  if (params === null) anaVinEcrire(db, S, null);
  db.settings = { ...(db.settings || {}) }; if (Object.keys(T).length) db.settings.analysesStades = T; else delete db.settings.analysesStades;
  return okr({ n: S.length });
}
// paramètre supprimé : retiré des listes ; une liste devenue vide n'est plus un réglage
function anaStRetirerParam(db, id) {
  anaVinRetirerParam(db, id); // 0.222
  const T = anaStTout(db); const S = Object.keys(T).filter((s) => T[s] && Array.isArray(T[s].params) && T[s].params.some((p) => p && p.id === id)); if (!S.length) return;
  const N = { ...T }; S.forEach((s) => { const P = N[s].params.filter((p) => p && p.id !== id); if (P.length) N[s] = { ...N[s], params: P }; else delete N[s]; });
  db.settings = { ...(db.settings || {}) }; if (Object.keys(N).length) db.settings.analysesStades = N; else delete db.settings.analysesStades;
}
// stade supprimé de la liste (jamais utilisé) : son réglage part avec lui
function anaStRetirerStade(db, st) { if (Object.prototype.hasOwnProperty.call(anaStTout(db), st) || Object.prototype.hasOwnProperty.call(anaVinTout(db), st)) anaStSet(db, st, null); }

/* ---------- saisie ---------- */
// lot dont le stade choisit la liste : le lot visé, sinon celui de la cuve (le plus gros)
function anaStLotVise(Rd, c) {
  if (!c) return ''; if (c.lotId) return c.lotId; if (!c.contenantId) return '';
  const P = Object.values((Rd && Rd.portions) || {}).filter((p) => p && p.contenantId === c.contenantId && p.vol > 0.0001).sort((a, b) => b.vol - a.vol); return P.length ? P[0].lotId : '';
}
const anaStDuLot = (Rd, lotId) => ((((Rd && Rd.lots) || {})[lotId]) || {}).stade || '';
// fiche d'une analyse → { st, reglee, actif, params, attendus } ; choix : '' (d'office), ANA_ST_CHOIX, ou autre (modèle ou libre)
function anaStFiche(db, Rd, o) {
  const st = o.stade || anaStDuLot(Rd, o.lotId); const x = anaStReglage(db, st, () => anaVinLot(db, Rd, o.lotId)); const actif = !!x && (o.choix === '' || o.choix === undefined || o.choix === ANA_ST_CHOIX);
  return { st, reglee: !!x, actif, params: actif ? x.params.map((p) => p.id) : [], attendus: x ? x.params.filter((p) => p.attendu).map((p) => p.id) : [] };
}
// ordre des colonnes d'un lot : la liste de son stade d'abord, puis le reste comme avant
function anaStOrdonner(db, R, lotId, ids) { const L = anaStListe(db, anaStDuLot(R, lotId), () => anaVinLot(db, R, lotId)); return L ? [...L.filter((x) => ids.includes(x)), ...ids.filter((x) => !L.includes(x))] : ids; }
// « Analyses demandées » proposées pour des échantillons : listes réglées des stades visés (la température se relève en cave) ; '' = rien de réglé
function anaStDemandes(db, Rd, cibles) {
  const ids = new Set(); (cibles || []).forEach((c) => { const l = c && !c.prepId ? anaStLotVise(Rd, c) : ''; (l ? anaStListe(db, anaStDuLot(Rd, l), () => anaVinLot(db, Rd, l)) || [] : []).forEach((x) => { if (x !== 'temp') ids.add(x); }); });
  return (db.analysesParams || []).filter((p) => p && ids.has(p.id)).map((p) => p.nom).join(', ');
}
// paramètres dont le nom est écrit dans les demandes d'un échantillon : montrés à la saisie de ses résultats
function anaStDemandesLues(db, texte) {
  const mots = String(texte || '').split(/[,;\n]+/).map((x) => norm(x).trim()).filter(Boolean); return (db.analysesParams || []).filter((p) => p && mots.includes(norm(p.nom).trim())).map((p) => p.id);
}

/* ---------- rappel des paramètres attendus ---------- */
// entrée d'un lot dans son stade : début de la dernière suite du même stade (une couleur changée entre-temps ne compte pas)
function anaStEntree(R, lotId) {
  const H = ((R && R.stadeHist) || {})[lotId] || []; if (!H.length) return { date: '', naissance: true }; let i = H.length - 1; while (i > 0 && H[i - 1].stade === H[i].stade) i -= 1; return { date: H[i].date || '', naissance: i === 0 };
}
// du vin de ce lot est encore là : en cuve, sur lattes ou sur pointes, ou en flacons finis
function anaStPresent(db, R, lotId) {
  if (Object.values(R.portions || {}).some((p) => p && p.lotId === lotId && p.vol > VOL_TOLERANCE_L)) return true; const t = (R.tir || {})[lotId]; if (t && t.nb > 0) return true;
  return (db.lotsFinis || []).some((f) => f && f.sourceLotId === lotId && finiStockTotal(db, f) > 0);
}
// cuves qui comptent pour la fiche d'une cuve : '' = toutes (lot dans une seule cuve, ou en fûts), sinon seulement celle-ci
function anaStCuveSeule(db, R, lotId, contId) {
  if (!contId) return ''; const C = uniq(Object.values(R.portions || {}).filter((p) => p && p.lotId === lotId && p.vol > VOL_TOLERANCE_L).map((p) => p.contenantId)); if (C.length < 2) return '';
  return contEstBois(db, (db.contenants || []).find((c) => c && c.id === contId)) ? '' : contId;
}
// analyses et relevés rangés par lot, pour demander le rappel de beaucoup de lots à la suite (« Ma journée ») ; jamais gardé
function anaStIndex(db, R) {
  const A = new Map(); const S = new Map(); const mettre = (M, k, v) => { const L = M.get(k); if (L) L.push(v); else M.set(k, [v]); };
  (db.analyses || []).forEach((a) => { if (a && a.lotId) mettre(A, a.lotId, a); }); (db.ops || []).forEach((op) => { if (!op || op.type !== 'suivi') return; const p = (R.pinfo || {})[op.portionId]; if (p && p.lotId) mettre(S, p.lotId, op); }); return { A, S };
}
/**
 * paramètres attendus d'un lot → null (rien d'attendu) | { st, depuis, cuve, attendus, manquants: [{ id, nom, avant, mouts }] }
 *   avant : dernière mesure faite avant l'entrée dans le stade ('' = jamais) ; mouts : n° des moûts reçus sans cette analyse
 *   o = { contId (fiche d'une cuve), stade + depuis (lot fini : stade et date du dégorgement), ix (anaStIndex, pour beaucoup de lots) }
 * comptent : analyses du lot, relevés de densité et de température, analyses des moûts à la réception (tous les moûts du lot mesurés)
 */
function anaStRappel(db, R, lotId, o) {
  const x = o || {}; const lot = (R.lots || {})[lotId]; if (!lot || !Object.keys(anaStTout(db)).length) return null;
  const E = x.stade ? { date: x.depuis || '', naissance: false } : anaStEntree(R, lotId); const st = x.stade || lot.stade; const depuis = isoOK(E.date) ? E.date : '';
  const mouts = x.stade ? [] : moutAnalysesLot(db, lotId); const recu = mouts.length > 0 && E.naissance && stadePhase(db, st) === 'mout';
  let vin = null; const ctx = () => (vin = vin || anaVinLot(db, R, lotId)); /* 0.222 */
  const ids = uniq([...anaStAttendus(db, st, ctx), ...(recu ? anaStAttendus(db, ANA_ST_RECEPTION, ctx) : [])]); if (!ids.length || (!x.stade && !anaStPresent(db, R, lotId))) return null;
  const cuve = anaStCuveSeule(db, R, lotId, x.contId); const M = {}; const note = (id, date, cid) => { if (!ids.includes(id) || !isoOK(date) || (cuve && cid && cid !== cuve)) return; (M[id] = M[id] || []).push(date); };
  (x.ix ? x.ix.A.get(lotId) || [] : db.analyses || []).forEach((a) => { if (!a || a.lotId !== lotId || !a.valeurs) return; ids.forEach((id) => { if (hasNum(a.valeurs[id])) note(id, a.date, a.contenantId); }); });
  if (ids.includes('densite') || ids.includes('temp')) (x.ix ? x.ix.S.get(lotId) || [] : db.ops || []).forEach((op) => { if (!op || op.type !== 'suivi') return; const p = (R.pinfo || {})[op.portionId]; if (!p || p.lotId !== lotId) return; if (hasNum(op.densite)) note('densite', op.date, p.contenantId); if (hasNum(op.tempC)) note('temp', op.date, p.contenantId); });
  const vus = mouts.filter((p) => p.op && isoOK(p.op.date) && (!depuis || p.op.date >= depuis)); const complet = vus.length > 0 && vus.length === mouts.length;
  const manquants = [];
  ids.forEach((id) => {
    const D = M[id] || []; if (D.some((d) => !depuis || d >= depuis)) return; const sans = vus.filter((p) => !hasNum((p.analyses || {})[id])); if (complet && !sans.length) return;
    const avant = [...D, ...moutPartsLot(db, lotId).filter((p) => !(depuis && p.op && p.op.date >= depuis) && p.op && isoOK(p.op.date) && hasNum((p.analyses || {})[id])).map((p) => p.op.date)].sort().pop() || '';
    manquants.push({ id, nom: anaStParam(db, id).nom, avant, mouts: complet && sans.length < vus.length ? uniq(sans.map((p) => String(p.numLot || '').trim()).filter(Boolean)) : [] });
  });
  return { st, depuis, cuve, attendus: ids, manquants };
}
// réception en cours de saisie : attendus sans valeur sur au moins un des moûts → [nom]
// parts[].e (0.222) : le moût lui-même, quand la liste dépend du vin
const anaStReceptionManque = (db, parts) => { const L = (parts || []).map((p) => ({ p: p || {}, A: p && p.e ? anaVinMoutAttendus(db, p.e) : anaStAttendus(db, ANA_ST_RECEPTION) })); return anaVinRanger(uniq(L.flatMap((x) => x.A)).map((id) => ({ id })), anaVinReglage(db, ANA_ST_RECEPTION).ordre).map((x) => x.id).filter((id) => L.some((x) => x.A.includes(id) && !hasNum((x.p.analyses || {})[id]))).map((id) => anaStParam(db, id).nom); };
