/* ============ CHIFFRES JUSTES ET CAVE, SUITES (0.225) ============
   Restes de l'audit général (0.203 à 0.205) : tout est proposé, jamais imposé ni refusé.
   1. Sous-lot d'une opération qui change la catégorie du vin d'une cuve quand le lot est aussi ailleurs (mutage, gazéification,
      désalcoolisation, édulcoration) : même mécanisme que la cuve close (catSousLotCreer, 16lb), à la demande (case décochée).
      op.sousLotId = opération qui a créé le sous-lot, juste avant ; elle suit la date et l'heure de l'opération corrigée. Suite : 16ndb (0.226).
   2. Mention d'étiquetage rappelée à l'habillage d'après la catégorie du vin, avec les textes déjà cités par 16lb. Rien n'est écrit.
   3. Régime d'une expédition de cartons proposé d'après son titre de mouvement (TM_TYPES, 16ye), sinon d'après la référence tapée.
   4. Emploi, remplacement et destruction du VCI, notés par la personne : db.vciMouvements = [{ id, date, campagne (récolte qui a donné ce
      VCI), cle (« appellation|couleur »), type, volL, ref?, notes?, par, le, maj }] ; le reste se calcule, rien n'est jugé.
   5. Encuvage mis au compte d'un client : écart entre le volume estimé et le volume mesuré, proposé après l'écoulage et le pressurage.
   6. Pesées encore au séchage : signalées à l'encuvage. */

/* ---------- 1. sous-lot proposé ---------- */
const SOUS_LOT_OPS = ['mutage', 'gazeification', 'desalcoolisation', 'edulcoration'];
// à proposer pour une opération sur une seule cuve → { lot, code, autres: [noms des autres cuves], suivantes } ou null ; 0.226 : aussi à la correction (old)
function sousLotPropose(db, R, sousType, portionId, date, old) {
  if (!SOUS_LOT_OPS.includes(sousType) || !portionId || (old && old.sousLotId)) return null; const A = sousLotAutres(R, portionId); if (!A) return null; const pid = sousLotPid(R, portionId); const j = isoOK(date) ? date : R.upTo || todayISO();
  const p = R.portions[pid]; const l = (R.lots || {})[p.lotId] || {}; const noms = uniq(A.map((x) => contName(db, x.contenantId)));
  return { lot: l.code || '', code: catSousLotCode(db, R, pid, j).code, autres: noms, suivantes: sousLotSuivantes(db, R, pid, { date: j, seq: old && old.date === j ? old.seq : Infinity }, old ? [old.id, old.recalageId] : []) };
}
// sous-lot d'une opération corrigée : même date et même heure qu'elle, juste avant elle ; db.ops est remplacé
function sousLotSuivre(db, s, old) {
  const sl = old && old.sousLotId ? (db.ops || []).find((o) => o && o.id === old.sousLotId) : null; if (!sl || (sl.date === s.date && (sl.heure || '') === (s.heure || ''))) return;
  const q = opSeqPour(db, s, old, [sl.id]); db.ops = db.ops.map((o) => (o === sl ? { ...sl, date: s.date, heure: s.heure || '', seq: opSeqAvant(db, s.date, q, [sl.id, old.id]) } : o));
}
// n° tapé pour le sous-lot : jamais celui du lot d'origine
const sousLotMemeCode = (R, portionId, code) => { const p = R.portions[portionId]; const l = p && (R.lots || {})[p.lotId]; const t = String(code || '').trim().toLowerCase(); return !!(t && l && t === String(l.code || '').trim().toLowerCase()); };
const SOUS_LOT_MEME = 'Ce n° est celui du lot d’origine : donnez-en un autre à cette cuve.';
// opSave d'une opération qui peut recevoir un sous-lot ; sousLot : { actif, code, avec: [cuves de la même saisie] } — tout ou rien
// 0.226 : aussi pour une opération corrigée, et avec des opérations enregistrées ensuite sur la cuve (16ndb)
function opSaveSousLot(db, spec, editId, opts, sousLot) {
  const old = editId ? (db.ops || []).find((o) => o && o.id === editId) : null; const suit = !!(old && old.sousLotId); const apercu = !!(opts && opts.apercu);
  if (apercu || (!suit && !(sousLot && sousLot.actif && SOUS_LOT_OPS.includes(spec.sousType) && isoOK(spec.date)))) return opSave(db, spec, editId, opts);
  const annuler = sousLotSauver(db); let s = spec; let x = null;
  if (suit) { if (isoOK(spec.date)) sousLotSuivre(db, spec, old); s = { ...spec, sousLotId: old.sousLotId }; }
  else { const seq = opSeqPour(db, spec, old); const exclure = old ? [old.id, old.recalageId] : []; const R0 = replayAvant(db, { date: spec.date, seq }, exclure); if (!sousLotAutres(R0, spec.portionId, sousLot.avec)) return opSave(db, spec, editId, opts);
    x = sousLotPoser(db, R0, spec, spec.sousType, { seq, exclure, code: sousLot.code || '' }); if (!x.ok) return annuler(x); s = { ...spec, portionId: x.portionId, sousLotId: x.op.id }; }
  const r = opSave(db, s, editId, opts); if (!r.ok) return annuler(r); if (!x) return r; const f = sousLotFinir(db, x.ctx, opts); return f.ok ? r : annuler(f);
}

/* ---------- 2. mention d'étiquetage d'après la catégorie du vin ---------- */
const ETQ_DESALC = 'Règlement (UE) 2021/2117, article 1er (étiquetage : article 119 du règlement (UE) n° 1308/2013)';
// catégorie ou mention calculée (16lb) → termes et texte ; le vin mousseux ordinaire n'est pas rappelé
const ETQ_MENTIONS = {
  liqueur: ['vin de liqueur', 'Règlement (UE) n° 1308/2013, annexe VII, partie II, point 3'], gazeifie: ['vin mousseux gazéifié', 'Règlement (UE) n° 1308/2013, annexe VII, partie II, point 7'], petillant: ['vin pétillant', 'Règlement (UE) n° 1308/2013, annexe VII, partie II, point 8'], gaz_petillant: ['vin pétillant gazéifié', 'Règlement (UE) n° 1308/2013, annexe VII, partie II, point 9'],
  desalc_total: ['désalcoolisé', ETQ_DESALC], desalc_part: ['partiellement désalcoolisé', ETQ_DESALC] };
// source : { type: 'fini' | 'habillage', id } → { finiId, mentions: [{ id, terme, texte }], part, tav } ou null
function etqMentions(db, R, source) {
  if (!source || !source.id) return null; const fini = source.type === 'fini' ? (db.lotsFinis || []).find((f) => f && f.id === source.id) : habillageFini(db, { source }); if (!fini) return null;
  const c = lotCategorie(db, R, fini.id); const ids = [c.prouvee ? c.id : '', ...c.mentions].filter((k) => ETQ_MENTIONS[k]); if (!ids.length) return null;
  const t = lotTitre(db, R, fini.sourceLotId, 'tav'); return { finiId: fini.id, mentions: ids.map((id) => ({ id, terme: ETQ_MENTIONS[id][0], texte: ETQ_MENTIONS[id][1] })), part: c.part, tav: t ? t.v : null };
}
// 0.226 : formulaire (type habillage ou carton) — un carton ne répète pas ce que l'habillage d'origine a déjà rappelé (habillages[].etiquetteVue)
const etqVues = (db, source) => { const V = []; let h = source && source.type === 'habillage' ? habillageSource(db, source) : null; for (let i = 0; i < 50 && h; i += 1) { V.push(...(Array.isArray(h.etiquetteVue) ? h.etiquetteVue : [])); h = h.source && h.source.type === 'habillage' ? habillageSource(db, h.source) : null; } return V; };
function etqRappel(db, R, source, type) { const e = etqMentions(db, R, source); if (!e || type !== 'carton') return e; const V = etqVues(db, source); return e.mentions.some((m) => !V.includes(m.id)) ? e : null; }

/* ---------- 3. régime d'un carton proposé d'après son titre ---------- */
// DAE : droits suspendus ; DSA : droits acquittés, en France ; un DAES (droits acquittés vers l'Union européenne) n'a pas sa rubrique ici
const DRM_REGIME_TITRES = { dae: 'suspendus', dsa: 'acquittes' };
// x : ligne de drmCartonsEtat → { regime, de: 'titre' | 'reference', texte } ou null
function drmRegimePropose(x) {
  if (!x) return null; if (x.titreType) return DRM_REGIME_TITRES[x.titreType] ? { regime: DRM_REGIME_TITRES[x.titreType], de: 'titre', texte: x.titre } : null;
  const ref = String((x.e && x.e.ref) || '').trim(); const m = ref.match(/(?:^|[^A-Za-zÀ-ÿ])(DAES?|DSA)(?![A-Za-zÀ-ÿ])/i); const k = m ? m[1].toLowerCase() : ''; return DRM_REGIME_TITRES[k] ? { regime: DRM_REGIME_TITRES[k], de: 'reference', texte: ref } : null;
}
// expéditions sans régime qui ont une proposition, réunies par régime : { suspendus: [ids], acquittes: [ids] }
const drmRegimesProposes = (lignes) => { const o = {}; (lignes || []).forEach((x) => { const p = !x.regime && !x.deposee ? drmRegimePropose(x) : null; if (p) (o[p.regime] = o[p.regime] || []).push(x.id); }); return o; };

/* ---------- 4. suivi du volume complémentaire individuel ---------- */
const VCI_TYPES = [
  { id: 'emploi', label: 'Employé', aide: 'VCI revendiqué pour compléter une récolte.', sens: -1 },
  { id: 'remplacement', label: 'Remplacé', aide: 'VCI remplacé par du vin d’une récolte plus récente : le nouveau VCI est dans la ligne T de sa déclaration.', sens: -1 },
  { id: 'destruction', label: 'Détruit', aide: 'VCI détruit ou envoyé aux prestations viniques.', sens: -1 },
  { id: 'reprise', label: 'Déjà constitué avant Œnotrack', aide: 'VCI d’une récolte dont la déclaration n’est pas dans Œnotrack.', sens: 1 },
];
const VCI_MAX = 5000;
const vciType = (id) => VCI_TYPES.find((t) => t.id === id) || null;
const vciMouvements = (db) => (Array.isArray(db && db.vciMouvements) ? db.vciMouvements : []).filter((m) => m && m.id && m.cle);
// déclarations retenues qui ont une ligne T : [{ d, colonnes }]
const vciDeclarations = (db, R) => uniq(drDecls(db).map((d) => num(d.campagne))).map((a) => drDeclCampagne(db, a)).filter((d) => d && (Object.values(d.valeurs || {}).some((v) => num(v && v.T) > 0) || (((d.instantane || {}).colonnes) || []).some((c) => num(((c || {}).v || {}).T) > 0)))
  .map((d) => ({ d, colonnes: drColonnes(db, R, d).filter((c) => num((c.v || {}).T) > 0) }));
// par récolte et par produit : [{ campagne, cle, libelle, constitueL, emploiL, remplacementL, destructionL, resteL }] — d'après les saisies seulement
function vciBilan(db, R, D) {
  const m = {}; const de = (a, cle, lib) => { const k = `${a}|${cle}`; const x = m[k] || (m[k] = { campagne: num(a), cle, libelle: lib || '', constitueL: 0, emploi: 0, remplacement: 0, destruction: 0 }); if (!x.libelle && lib) x.libelle = lib; return x; };
  (D || vciDeclarations(db, R)).forEach(({ d, colonnes }) => colonnes.forEach((c) => { de(d.campagne, c.cle, c.libelle).constitueL += num(c.v.T); }));
  vciMouvements(db).forEach((y) => { const t = vciType(y.type); if (!t) return; const p = drCleDecoupe(y.cle); const x = de(y.campagne, y.cle, drLibelle(db, p.appellationId, p.couleur)); if (t.sens > 0) x.constitueL += num(y.volL); else x[t.id] += num(y.volL); });
  return Object.values(m).map((x) => ({ campagne: x.campagne, cle: x.cle, libelle: x.libelle, constitueL: r2(x.constitueL), emploiL: r2(x.emploi), remplacementL: r2(x.remplacement), destructionL: r2(x.destruction), resteL: r2(x.constitueL - x.emploi - x.remplacement - x.destruction) })).sort((a, b) => b.campagne - a.campagne || String(a.libelle).localeCompare(String(b.libelle), 'fr'));
}
// produits à choisir : ceux des déclarations, des mouvements déjà notés, puis les appellations de l'exploitation : [{ value, label }]
function vciProduits(db, R) {
  const o = {}; const add = (cle, lib) => { if (cle && !o[cle]) o[cle] = lib; }; vciBilan(db, R).forEach((x) => add(x.cle, x.libelle));
  drDecls(db).forEach((d) => drColonnes(db, R, d).forEach((c) => add(c.cle, c.libelle)));
  ((db.lists && db.lists.appellations) || []).filter((a) => a && a.id && !a.masque).forEach((a) => { const r = a.ref && a.ref.id ? appRefDef(a.ref.id) : null; ((r && r.couleurs && r.couleurs.length ? r.couleurs : ['blanc', 'rose', 'rouge'])).forEach((c) => add(drCle(a.id, c), drLibelle(db, a.id, c))); });
  return Object.keys(o).map((value) => ({ value, label: o[value] }));
}
function vciMouvSave(db, s, id, uid, maintenant) {
  const L = Array.isArray(db.vciMouvements) ? db.vciMouvements : []; const old = id ? L.find((m) => m && m.id === id) : null; if (id && !old) return fail('Mouvement de VCI introuvable.');
  if (!isoValide(s.date)) return fail('Indiquez la date.', { champ: 'date' }); if (!vciType(s.type)) return fail('Choisissez ce qu’est devenu ce VCI.', { champ: 'type' });
  const a = Math.round(num(s.campagne)); if (!(a >= 1990 && a <= 2100)) return fail('Indiquez l’année de la récolte qui a donné ce VCI.', { champ: 'campagne' });
  if (!s.cle || !drCleDecoupe(s.cle).appellationId) return fail('Choisissez le produit.', { champ: 'cle' }); if (!hasNum(s.volL) || !(num(s.volL) > 0)) return fail('Indiquez le volume.', { champ: 'volL' });
  if (!old && vciMouvements(db).length >= VCI_MAX) return fail(`Au plus ${VCI_MAX} mouvements de VCI.`);
  const le = maintenant || new Date().toISOString(); const x = { date: s.date, campagne: a, cle: String(s.cle), type: s.type, volL: r2(num(s.volL)), ref: String(s.ref || '').trim().slice(0, 80), notes: String(s.notes || '').trim().slice(0, 500), maj: le };
  if (old) { db.vciMouvements = L.map((m) => (m === old ? { ...old, ...x } : m)); return okr({ id }); }
  const n = nid(db, 'vci'); db.vciMouvements = [...L, { id: n, ...x, par: uid || '', le }]; return okr({ id: n });
}
function vciMouvDelete(db, id) { const L = Array.isArray(db.vciMouvements) ? db.vciMouvements : []; if (!L.some((m) => m && m.id === id)) return fail('Mouvement de VCI introuvable.'); db.vciMouvements = L.filter((m) => !(m && m.id === id)); return okr(); }
// lignes du registre : la constitution (déclarations) et les mouvements notés, avec ce qui reste de cette récolte après chaque ligne
const VCI_ENTETES = ['Récolte', 'Date', 'Déclaration', 'Statut', 'Produit', 'Code du produit', 'Superficie (ares)', 'Volume revendicable (L)', 'VCI constitué (L)', 'Dépassement ou lies (L)', 'Référence du dépôt', 'Mouvement', 'VCI employé, remplacé ou détruit (L)', 'Reste de ce VCI (L)'];
function vciRegistre(db, R, D, ok) {
  const L = []; D.forEach(({ d, colonnes }) => { const date = d.deposeLe || d.date; colonnes.forEach((c) => L.push({ date, ordre: 0, k: `${d.campagne}|${c.cle}`, plus: num(c.v.T), cells: [String(d.campagne), date, d.numero || '', d.statut === 'deposee' ? 'déposée' : 'brouillon', c.libelle || '', c.code || '', c.ares || '', num(c.v.P), num(c.v.T), num(c.v.Q), d.reference || '', 'Constitué', ''] })); });
  vciMouvements(db).forEach((m) => { const t = vciType(m.type); if (!t) return; const p = drCleDecoupe(m.cle); L.push({ date: m.date, ordre: t.sens > 0 ? 0 : 1, k: `${m.campagne}|${m.cle}`, plus: t.sens * num(m.volL), cells: [String(m.campagne), m.date, '', '', drLibelle(db, p.appellationId, p.couleur), drCode(db, p.appellationId, p.couleur), '', '', t.sens > 0 ? num(m.volL) : '', '', [m.ref, m.notes].filter(Boolean).join(' · '), t.label, t.sens < 0 ? num(m.volL) : ''] }); });
  L.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.ordre - b.ordre)); const solde = {};
  // la constitution compte dès le départ : une déclaration s'enregistre souvent après l'emploi du même VCI
  L.forEach((x) => { solde[x.k] = (solde[x.k] || 0) + Math.max(0, x.plus); });
  return L.map((x) => { solde[x.k] += Math.min(0, x.plus); return { date: x.date, lien: null, manques: [], cells: [...x.cells, r2(solde[x.k])] }; }).filter((x) => ok(x.date));
}

/* ---------- 5. encuvage mis au compte d'un client : écart avec le volume mesuré ---------- */
// mouvement « confié » d'un encuvage au volume estimé, vin écoulé et marcs pressés : [{ cle, type: 'ecart', … }] ; attendus : propositions de
// report encore ouvertes (elles passent d'abord). Un ajustement déjà noté pour cet encuvage (opId) compte ; le compte ne descend jamais sous zéro.
function pcEcartsEncuvage(db, R, attendus) {
  if (!pcActif(db)) return []; const M = pcMouvements(db); const out = [];
  M.filter((m) => m.type === 'confie' && m.lie && m.lie.kind === 'op').forEach((m) => {
    const b = rougeBilan(db, R, m.lie.id); if (!b || !b.termine || !(b.estimeL > 0)) return; if ((attendus || []).some((p) => p.partenaireId === m.partenaireId && pcAttributionLot(db, p.attributionId) === b.lotId)) return;
    const S = (db.ops || []).filter((o) => (estEcoulage(o) || estPresseMarcs(o)) && (o.sources || []).some((x) => x && x.lotId === b.lotId)); const lots = new Set(S.map((o) => o.lotId).filter(Boolean)); const cle = pcCatCle(m.cat);
    const A = M.filter((x) => x.partenaireId === m.partenaireId && x.id !== m.id); const conv = A.filter((x) => x.type === 'conversion' && pcCatCle(x.cat) === cle && (x.lotIds || []).some((id) => lots.has(id)));
    const reel = pcRond(b.totalL * (num(m.volL) / b.estimeL)); const ecart = pcRond(reel - num(m.volL) - sum(conv, (x) => num(x.versVolL) - num(x.volL)) - sum(A.filter((x) => x.type === 'ajustement' && x.opId === m.lie.id), (x) => num(x.volL)));
    if (Math.abs(ecart) <= PC_TOLERANCE_L || (hasNum(m.ecartVu) && Math.abs(num(m.ecartVu) - ecart) <= PC_TOLERANCE_L)) return;
    const volL = ecart < 0 ? -pcRond(Math.min(-ecart, Math.max(0, pcSolde(db, m.partenaireId, cle)))) : ecart; if (Math.abs(volL) <= PC_TOLERANCE_L) return;
    out.push({ cle: `encuvage|${m.id}`, type: 'ecart', mouvId: m.id, opId: m.lie.id, partenaireId: m.partenaireId, nom: (pcPartenaire(db, m.partenaireId) || {}).nom || '', code: ((b.op.fractions || [])[0] || {}).code || '', de: { cle, cat: pcCatDeCle(cle) }, volL, ecartL: ecart, estimeL: num(m.volL), reelL: reel, date: S.map((o) => o.date).sort().pop() || '' });
  });
  return out;
}
const pcAttributionLot = (db, id) => { const a = pcAttributions(db).find((x) => x.id === id); return a && a.cible.kind === 'lot' ? a.cible.id : ''; };
const pcEcartTexte = (p) => `Encuvage ${p.code} de ${p.nom} : ${fmtL(p.estimeL)} estimés à son compte, ${fmtL(p.reelL)} mesurés après l’écoulage et le pressurage. Ajuster son compte de ${p.volL > 0 ? '+' : '−'}${fmtL(Math.abs(p.volL))} ?`;
function pcEcartValider(db, p, date, uid, maintenant) {
  return pcMouvSave(db, { date: isoValide(date) ? date : p.date, partenaireId: p.partenaireId, type: 'ajustement', cat: p.de.cat, volL: p.volL, motif: `Encuvage ${p.code} : volume estimé ramené au volume mesuré`, opId: p.opId }, null, uid, maintenant);
}
// proposition écartée : elle ne revient que si l'écart change
function pcEcartIgnorer(db, p) { db.comptesMouvements = db.comptesMouvements.map((m) => (m && m.id === p.mouvId ? { ...m, ecartVu: p.ecartL } : m)); return okr(); }

/* ---------- 6. pesées encore au séchage, à l'encuvage ---------- */
// charges : [{ apportId, kg }] ; R : état avant l'encuvage → [{ apportId, kg (kilos au séchage pris par cette saisie), num, sechages: [numéros] }]
function encuvageAuSechage(db, R, charges) {
  return (charges || []).filter((c) => c && c.apportId && num(c.kg) > 0).map((c) => { const auS = sechPeseeAuSechage(db, c.apportId); if (!(auS > 0.5)) return null; const r = (R.raisins || {})[c.apportId]; const reste = r ? num(r.kg) - num(r.used) : 0; const pris = r2(Math.min(auS, num(c.kg) - Math.max(0, reste - auS))); if (!(pris > 0.5)) return null;
    return { apportId: c.apportId, kg: pris, num: regNum(opDe(db, c.apportId) || {}) || '', sechages: sechages(db).filter((s) => sechPeseeAuSechage(db, c.apportId, { id: s.id }) > 0.5).map((s) => s.numero) }; }).filter(Boolean);
}
