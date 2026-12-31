/* ============ CENTRES DE PRESSURAGE TIERS (0.218.0-alpha.1) ============
   Demande de l'exploitation (27/12/2026) : « un récoltant peut faire pressurer dans une société qui n'est pas partenaire de l'entreprise ».
   Principe : séparer à qui sont les raisins (le récoltant, un partenaire) et qui les a pressés (une société sans lien commercial avec vous).
   Choix validés : trois cas au choix, jamais devinés en silence ; petite liste à part, jamais proposée comme apporteur, vendeur, client ou
   destinataire ; tout facultatif et replié sur l'entrée de moûts ; avis bio, jamais bloquant.
     db.centresPressurage = [{ id, nom, commune, cp, adresse, siret, agrement, contact, notes, certifBio?, archive?, par, le, maj, majPar }]
     apporteurs[].centresPressurage = [ids] : centres habituels d'un récoltant (le premier est repris à l'entrée, modifiable)
     ops[] (entree_mout).pressages = [{ partId (onglet du partenaire), centreId, cas: mouts | raisins | cafi | '' (votre exploitation),
       marcs: [{ id, date, num, kg, kgTaille? (0.222 : kilos de la taille, compris dans kg), lignes: [clés de moûts] | absent (tous), produits: [{ nom, produitId?, qty, unite, numLot }] }] }]
     ops[].entrees[].marcs = [ids] : marcs d'où vient ce moût, seulement quand il ne vient pas de tous
     contratsAchat[].centreId : centre relié à l'ancien texte libre (centrePressurage, toujours gardé)
   Les kilos pressés ailleurs n'entrent jamais dans le registre des pesées ni dans le carnet de pressoir ; les produits ajoutés là-bas comptent
   dans la traçabilité, le SO₂ et la conformité du lot, jamais dans le stock. Documents datés : db.fournisseursDocs, domaine « centres ».
   Une version antérieure garde tout et ne compte ni les kilos ni les produits. */

const CT_DOMAINE = 'centres';
const FD_CENTRES = [CT_DOMAINE, 'Centres de pressurage', 'centresPressurage', '', 'pressoir'];
const CT_MAX = 500;
const CT_MARCS_MAX = 30;
const CT_PRODUITS_MAX = 20;
// moûts blancs de Champagne : 4 000 kg pour 25,5 hL (cahier des charges) ; sert seulement à proposer un équivalent marqué « estimé »
const CT_KG_PAR_L = 4000 / 2550;
const CT_CAS = [
  { id: 'mouts', label: 'Il vous vend ses moûts', court: 'moûts achetés', aide: 'Le contrat et les déclarations comptent des hectolitres de moûts.' },
  { id: 'raisins', label: 'Vous achetez ses raisins, pressés là-bas', court: 'raisins achetés', aide: 'Le contrat et les déclarations comptent les kilos pressés : notez-les.' },
  { id: 'cafi', label: 'CAF individuelle : ses moûts restent à lui', court: 'CAF individuelle', aide: 'Vous les vinifiez pour lui : ni achat, ni votre récolte.' },
];
const CT_VERIFIER = 'À vérifier auprès de votre interprofession (Comité Champagne…) et des douanes : la façon de déclarer des raisins pressés chez un tiers n’est écrite dans aucun texte lu par Œnotrack.';
const ctCasDef = (id) => CT_CAS.find((x) => x.id === id) || null;
const ctTxt = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n || 120);

/* ---------- la liste ---------- */
const ctCentres = (db) => (Array.isArray(db && db.centresPressurage) ? db.centresPressurage : []).filter((x) => x && x.id);
const ctCentre = (db, id) => (id ? ctCentres(db).find((x) => x.id === id) || null : null);
const ctNom = (db, id) => { const c = ctCentre(db, id); return c ? String(c.nom || '') : id ? 'centre supprimé' : ''; };
const ctNomCle = (t) => norm(ctTxt(t, 200)).replace(/[^a-z0-9]+/g, ' ').trim();
const ctDeNom = (db, nom) => { const k = ctNomCle(nom); return k ? ctCentres(db).find((x) => ctNomCle(x.nom) === k) || null : null; };
const ctAdresse = (c) => (c ? [c.adresse, [c.cp, c.commune].filter(Boolean).join(' ')].filter(Boolean).join(', ') : '');
// opérations où il a pressé, récoltants dont c'est le centre habituel, contrats qui le citent
function ctUsage(db, id) {
  const ops = (db.ops || []).filter((o) => ctPressages(o).some((p) => p.centreId === id)).length; const rec = (db.apporteurs || []).filter((a) => a && Array.isArray(a.centresPressurage) && a.centresPressurage.includes(id)).length;
  const con = (db.contratsAchat || []).filter((c) => c && c.centreId === id).length; return { ops, recoltants: rec, contrats: con, n: ops + rec + con };
}
function ctSave(db, s, id, uid, maintenant) {
  const x = s || {}; const le = maintenant || new Date().toISOString(); const ex = id ? ctCentre(db, id) : null; if (id && !ex) return fail('Centre de pressurage introuvable.');
  const nom = ctTxt(x.nom, 120); if (!nom) return fail('Indiquez le nom du centre de pressurage.', { champ: 'nom' });
  const na = archiveNomPris(db, CT_DOMAINE, nom, id); if (na) return na; const pris = ctDeNom(db, nom); if (pris && pris.id !== id) return fail(`Le centre « ${pris.nom} » existe déjà.`, { champ: 'nom' });
  const siret = siretChiffres(x.siret); if (siret && siret !== siretChiffres(ex && ex.siret)) { const e = siretErreur(siret); if (e) return fail(e, { champ: 'siret' }); }
  const cp = ctTxt(x.cp, 5); if (cp && !/^\d{5}$/.test(cp)) return fail('Code postal invalide (cinq chiffres).', { champ: 'cp' });
  const item = { nom, commune: ctTxt(x.commune, 80), cp, adresse: ctTxt(x.adresse, 160), siret, agrement: ctTxt(x.agrement, 60), contact: ctTxt(x.contact, 200), notes: String(x.notes || '').trim().slice(0, 1000) };
  if (!Array.isArray(db.centresPressurage)) db.centresPressurage = [];
  if (ex) { Object.assign(ex, item, { maj: le, majPar: uid || '' }); db.centresPressurage.sort((a, b) => frCompareNum(a.nom, b.nom)); return okr({ id }); }
  if (ctCentres(db).length >= CT_MAX) return fail(`Trop de centres de pressurage (${CT_MAX} au plus).`);
  const c = { id: nid(db, 'ctp'), ...item, par: uid || '', le }; db.centresPressurage.push(c); db.centresPressurage.sort((a, b) => frCompareNum(a.nom, b.nom)); return okr({ id: c.id });
}
function ctDelete(db, id) {
  const c = ctCentre(db, id); if (!c) return fail('Centre de pressurage introuvable.'); const u = ctUsage(db, id);
  if (u.n) return archiveRefus(db, CT_DOMAINE, id, fail(`Ce centre est cité par ${u.ops} entrée(s) de moûts, ${u.recoltants} récoltant(s) et ${u.contrats} contrat(s) : il ne peut pas être supprimé.`));
  if (fdDocs(db, CT_DOMAINE, id).length) return archiveRefus(db, CT_DOMAINE, id, fail('Des certificats sont rangés sur ce centre : retirez-les d’abord.')); db.centresPressurage = db.centresPressurage.filter((x) => x.id !== id); return okr();
}
// ce qui est en cours, dit avant d'archiver
function ctEnCours(db, id) {
  const out = []; const A = (db.apporteurs || []).filter((a) => a && !estArchive(a) && Array.isArray(a.centresPressurage) && a.centresPressurage.includes(id)); if (A.length) out.push({ k: 'recoltants', n: A.length, texte: `${A.length} récoltant(s) dont c’est le centre habituel`, detail: archiveDetail(A.map((a) => a.nom)) });
  const V = archivePrevisions(db, id); if (V.length) out.push({ k: 'previsions', n: V.length, texte: `${V.length} opération(s) à réaliser`, detail: '' }); return out;
}
// centres habituels d'un récoltant (fiches connues seulement) ; null = clé absente du formulaire
const ctHabituels = (db, pid) => { const a = apporteurDe(db, pid); return (a && Array.isArray(a.centresPressurage) ? a.centresPressurage : []).filter((x) => ctCentre(db, x)); };
const ctHabituelsNorm = (db, L) => uniq((Array.isArray(L) ? L : []).filter((x) => ctCentre(db, x))).slice(0, 10);

/* ---------- ce qui est noté sur une entrée de moûts ---------- */
const ctPressages = (op) => (op && op.type === 'entree_mout' && Array.isArray(op.pressages) ? op.pressages : []).filter((p) => p && p.centreId);
const ctMarcs = (p) => (p && Array.isArray(p.marcs) ? p.marcs : []).filter((m) => m && m.id);
// pressage d'un moût : celui de son onglet ; une version antérieure peut avoir réuni les onglets
function ctDeMout(op, e, P0) { const L = ctPressages(op); if (!L.length || !e) return null; const P = P0 || moutPartenaires(op); const k = lignePartId(op, e, P); return L.find((p) => p.partId === k) || (P.length === 1 && L.length === 1 ? L[0] : null); }
// marcs d'où vient un moût : ceux notés sur lui, sinon par la clé de la ligne, sinon tous ceux de l'onglet
function ctMarcsDe(p, e) {
  const M = ctMarcs(p); if (M.length < 2) return M; if (e && Array.isArray(e.marcs)) { const L = M.filter((m) => e.marcs.includes(m.id)); if (L.length) return L; }
  const c = cleLigne(e); return M.filter((m) => !Array.isArray(m.lignes) || !m.lignes.length || m.lignes.includes(c)); }
const ctCasMout = (op, e, P) => { const p = ctDeMout(op, e, P); return p ? p.cas || '' : ''; };
// cas noté pour un partenaire dans une opération ('' : rien de noté)
function ctCasPartenaire(op, pid) { const L = ctPressages(op); if (!L.length) return ''; const P = moutPartenaires(op); const x = P.find((y) => y.apporteurId === pid); const p = x && L.find((y) => y.partId === x.id); return p ? p.cas || '' : (P.length === 1 && L.length === 1 ? L[0].cas || '' : ''); }

/* ---------- contrôle à l'enregistrement ---------- */
const CT_UNITES = [{ value: 'g/hL', label: 'g/hL' }, { value: 'mL/hL', label: 'mL/hL' }, { value: 'mgSO2/L', label: 'mg/L de SO₂' }, { value: 'g', label: 'g' }, { value: 'kg', label: 'kg' }, { value: 'mL', label: 'mL' }, { value: 'L', label: 'L' }];
const ctUniteNom = (u) => (CT_UNITES.find((x) => x.value === u) || { label: u || '' }).label;
const CT_PRODUITS_USUELS = ['SO₂ (sulfitage)', 'Enzymes de débourbage', 'Bentonite', 'Charbon œnologique', 'Caséine', 'Protéines de pois', 'PVPP', 'Tanins', 'Acide tartrique'];
const ctVide = (v) => String(v == null ? '' : v).trim() === '';
// → { pressages } (vide : rien à garder) | { msg, champ }
function ctPressagesNorm(db, op) {
  const P = moutPartenaires(op); const out = []; const vus = new Set();
  for (const p of (Array.isArray(op.pressages) ? op.pressages : [])) {
    if (!p) continue; const part = P.find((x) => x.id === p.partId) || (P.length === 1 ? P[0] : null); if (!part || vus.has(part.id)) continue; const ch = `pressages.${part.id}`;
    const marcs = []; const M = (Array.isArray(p.marcs) ? p.marcs : []).slice(0, CT_MARCS_MAX);
    for (let j = 0; j < M.length; j += 1) {
      const m = M[j] || {}; const cm = `${ch}.marcs.${j}`; const date = ctTxt(m.date, 10); if (date && !isoValide(date)) return { msg: 'Date du pressurage invalide.', champ: `${cm}.date` }; if (date && isoOK(op.date) && date > op.date) return { msg: 'Le pressurage est après la réception des moûts : vérifiez la date.', champ: `${cm}.date` };
      if (!ctVide(m.kg) && (!hasNum(m.kg) || num(m.kg) < 0 || num(m.kg) > 1000000)) return { msg: 'Kilos pressés invalides.', champ: `${cm}.kg` };
      if (!ctVide(m.kgTaille) && (!hasNum(m.kgTaille) || num(m.kgTaille) < 0)) return { msg: 'Kilos de la taille invalides.', champ: `${cm}.kgTaille` }; if (num(m.kgTaille) > 0 && num(m.kgTaille) > num(m.kg)) return { msg: 'Les kilos de la taille sont compris dans les kilos pressés : ils ne peuvent pas les dépasser.', champ: `${cm}.kgTaille` }; const pr = []; const L = (Array.isArray(m.produits) ? m.produits : []).slice(0, CT_PRODUITS_MAX);
      for (let k = 0; k < L.length; k += 1) {
        const x = L[k] || {}; const cp = `${cm}.produits.${k}`; const def = x.produitId ? (db.produits || []).find((y) => y && y.id === x.produitId) || null : null; const nom = ctTxt(x.nom, 80) || (def ? ctTxt(def.nom, 80) : ''); const qv = ctVide(x.qty); const lot = ctTxt(x.numLot, 60);
        if (!nom && qv && !lot) continue; if (!nom) return { msg: 'Indiquez le produit ajouté au pressoir.', champ: `${cp}.nom` }; if (!qv && (!hasNum(x.qty) || !(num(x.qty) > 0))) return { msg: 'Dose ou quantité invalide.', champ: `${cp}.qty` };
        const unite = CT_UNITES.some((u) => u.value === x.unite) ? x.unite : 'g/hL'; if (!qv && def && x.unite !== 'mgSO2/L' && !ctUniteOk(def.unite, unite)) return { msg: `« ${nom} » se compte en ${def.unite} : choisissez une unité compatible.`, champ: `${cp}.unite` };
        pr.push({ nom, ...(def || x.produitId ? { produitId: x.produitId } : {}), qty: qv ? null : num(x.qty), unite, numLot: lot });
      }
      const num0 = ctTxt(m.num, 40); const kg = ctVide(m.kg) || !(num(m.kg) > 0) ? null : Math.round(num(m.kg) * 10) / 10; if (!date && !num0 && kg == null && !pr.length) continue; const id = ctTxt(m.id, 20) || `m${j + 1}`;
      marcs.push({ id: marcs.some((y) => y.id === id) ? `${id}-${j + 1}` : id, date, num: num0, kg, ...(kg != null && num(m.kgTaille) > 0 ? { kgTaille: Math.round(num(m.kgTaille) * 10) / 10 } : {}), ...(m.estime && kg != null ? { estime: true } : {}), produits: pr });
    }
    if (!p.centreId) { if (marcs.length) return { msg: 'Choisissez le centre de pressurage.', champ: `${ch}.centreId` }; continue; }
    const cas = ctCasDef(p.cas) ? p.cas : ''; if (!cas && part.apporteurId && !drEstPropre(db, part.apporteurId)) return { msg: 'Précisez ce que vous recevez : ses moûts, ses raisins pressés là-bas ou une CAF individuelle.', champ: `${ch}.cas` };
    vus.add(part.id); out.push({ partId: part.id, centreId: p.centreId, cas, marcs });
  }
  // moûts de chaque marc, aussi par la clé de la ligne (une version antérieure qui réécrit les moûts perd e.marcs)
  (op.entrees || []).forEach((e) => { if (!e) return; const p = out.find((x) => x.partId === lignePartId(op, e, P)); const ids = Array.isArray(e.marcs) ? e.marcs.filter((m) => p && p.marcs.some((y) => y.id === m)) : []; if (p && p.marcs.length > 1 && ids.length && ids.length < p.marcs.length) e.marcs = ids; else delete e.marcs; });
  out.forEach((p) => { if (p.marcs.length < 2) return; const E = (op.entrees || []).filter((e) => e && lignePartId(op, e, P) === p.partId); if (!E.some((e) => Array.isArray(e.marcs))) return; p.marcs.forEach((m) => { m.lignes = E.filter((e) => !Array.isArray(e.marcs) || e.marcs.includes(m.id)).map(cleLigne); }); });
  return { pressages: out };
}
// appelé par opSave : refus sous le champ ; dans un aperçu, ce qui est incomplet est laissé de côté
function ctOpNorm(db, op, apercu) {
  if (op.pressages === undefined) return null; const r = ctPressagesNorm(db, op); if (r.msg) { if (!apercu) return r; delete op.pressages; return null; }
  if (r.pressages.length) op.pressages = r.pressages; else delete op.pressages; return null;
}

/* ---------- dernier choix pour ce récoltant ---------- */
// → { centreId, cas, date, opId } | null ; sauf : opération en cours de correction
function ctDernier(db, pid, sauf) {
  if (!pid) return null; let best = null;
  (db.ops || []).forEach((o) => { if (!o || o.id === sauf || !isoOK(o.date)) return; const L = ctPressages(o); if (!L.length) return; const x = moutPartenaires(o).find((y) => y.apporteurId === pid); const p = x && L.find((y) => y.partId === x.id); if (p && (!best || o.date > best.date || (o.date === best.date && num(o.seq) >= best.seq))) best = { centreId: p.centreId, cas: p.cas || '', date: o.date, seq: num(o.seq), opId: o.id }; });
  return best;
}
// centre et cas proposés à la saisie ; d'où : 'cafi' (sa fiche), 'dernier' (sa dernière livraison), '' (à choisir)
function ctPropose(db, pid, date, sauf) {
  const H = ctHabituels(db, pid).filter((id) => !estArchive(ctCentre(db, id))); const d = ctDernier(db, pid, sauf); const a = apporteurDe(db, pid); const propre = drEstPropre(db, pid);
  const cafi = !propre && cafiEnCampagne(a, caCampagneDe(isoOK(date) ? date : todayISO())); return { centreId: H[0] || '', cas: propre ? '' : cafi ? 'cafi' : (d && d.cas !== 'cafi' ? d.cas : '') || '', dou: propre ? '' : cafi ? 'cafi' : d && d.cas && d.cas !== 'cafi' ? 'dernier' : '', le: d ? d.date : '' };
}

/* ---------- formulaire de la réception de moûts : f.pressages = { [onglet]: { centreId, cas, dou, le, auto, nomLu?, marcs } } ---------- */
const ctS = (v) => (v === null || v === undefined ? '' : String(v));
const ctMarcNeuf = (L, x) => { let n = (L || []).length + 1; while ((L || []).some((m) => m.id === `m${n}`)) n += 1; return { id: `m${n}`, date: '', num: '', kg: '', produits: [], ...(x || {}) }; };
const ctProduitNeuf = () => ({ nom: '', produitId: '', qty: '', unite: 'g/hL', numLot: '' });
function ctFormDeOp(op) {
  const P = moutPartenaires(op); const out = {};
  ctPressages(op).forEach((p) => { const k = P.some((x) => x.id === p.partId) ? p.partId : P.length === 1 ? P[0].id : ''; if (!k) return; out[k] = { centreId: p.centreId, cas: p.cas || '', dou: '', le: '', marcs: ctMarcs(p).map((m) => ({ id: m.id, date: m.date || '', num: m.num || '', kg: ctS(m.kg), ...(num(m.kgTaille) > 0 ? { kgTaille: ctS(m.kgTaille) } : {}), ...(m.estime ? { estime: true } : {}), produits: (m.produits || []).map((y) => ({ nom: y.nom || '', produitId: y.produitId || '', qty: ctS(y.qty), unite: y.unite || 'g/hL', numLot: y.numLot || '' })) })) }; }); return out;
}
// marcs d'un moût dans le formulaire, seulement s'il ne vient pas de tous (la clé de la ligne sert si une version antérieure a perdu e.marcs)
function ctFormMarcs(op, e, P) { const p = e ? ctDeMout(op, e, P) : null; const n = ctMarcs(p).length; const L = p && n > 1 ? ctMarcsDe(p, e).map((m) => m.id) : []; return L.length && L.length < n ? L : null; }
const ctFormSpec = (f, tabs) => { const X = (f && f.pressages) || {}; return (tabs || []).filter((p) => X[p.id]).map((p) => ({ partId: p.id, centreId: X[p.id].centreId || '', cas: X[p.id].cas || '', marcs: X[p.id].marcs || [] })); };
// récoltant choisi dans un onglet : son centre habituel et le dernier cas sont proposés, jamais sur une saisie déjà enregistrée ni par-dessus un choix fait à la main
function ctFormPoser(db, f, tab, pid, sauf) {
  const X = f.pressages || {}; const c = X[tab]; if (sauf || (c && c.centreId && !c.auto)) return f; const p = pid ? ctPropose(db, pid, f.date) : { centreId: '' }; const Y = { ...X };
  if (p.centreId) Y[tab] = { centreId: p.centreId, cas: p.cas, dou: p.dou, le: p.le, auto: true, marcs: (c && c.marcs) || [] }; else if (c && c.auto) delete Y[tab]; else return f; return { ...f, pressages: Y };
}
// document lu par l'IA : centre reconnu dans la liste (sinon son nom, à créer), date, n° de marc, kilos — tout reste à vérifier
function ctFormIa(db, f0, tab, pid, x, sauf) {
  const f = ctFormPoser(db, f0, tab, pid, sauf); if (!x) return f; const c = (f.pressages || {})[tab] || {}; const p = ctPropose(db, pid, f.date); const a = x.date || x.num || x.kg; const M = c.marcs || [];
  return { ...f, pressages: { ...(f.pressages || {}), [tab]: { ...c, centreId: x.centreId || c.centreId || '', cas: c.cas || p.cas, dou: c.cas ? c.dou : p.dou, le: c.cas ? c.le : p.le, auto: false, ...(x.nom && !x.centreId ? { nomLu: x.nom } : {}), marcs: a ? [...M.filter((m) => m.date || m.num || m.kg || (m.produits || []).length), ctMarcNeuf(M, { date: x.date || '', num: x.num || '', kg: ctS(x.kg) })] : M } } };
}

/* ---------- répartition : un marc peut donner plusieurs moûts, un moût venir de plusieurs marcs ----------
   Le volume d'un moût est partagé entre ses marcs selon leurs kilos (à parts égales s'il en manque) ; les kilos d'un marc sont partagés entre
   ses moûts selon ces volumes. Kilos de la taille notés (0.222) : ils vont aux seuls moûts de taille, le reste aux autres ; une taille qui n'est pas
   livrée n'emporte pas ses kilos. → [{ i, e, vol, p, marcs: [{ m, volL, totL, kg }], kg, sansKg }] : seulement les moûts pressés chez un tiers */
const ctKgPart = (m, taille) => (num(m && m.kgTaille) > 0 ? (taille ? num(m.kgTaille) : Math.max(0, num(m.kg) - num(m.kgTaille))) : num(m && m.kg));
const ctVolMout = (e) => sum(Array.isArray(e && e.dests) ? e.dests : [], (d) => num(d && d.volL)) || num(e && e.volL);
function ctVentilation(op, db) {
  if (!ctPressages(op).length) return []; const P = moutPartenaires(op); const tot = new Map(); const totK = new Map(); const cleK = (m, t) => (num(m.kgTaille) > 0 ? `${m.id}|${t ? 't' : 'c'}` : `${m.id}|`);
  const L = (Array.isArray(op.entrees) ? op.entrees : []).map((e, i) => {
    const p = e ? ctDeMout(op, e, P) : null; const vol = p ? ctVolMout(e) : 0; if (!p || !(vol > 0)) return null; const M = ctMarcsDe(p, e); const taille = M.some((m) => num(m.kgTaille) > 0) && ctFraction(db, e) === 'taille'; const k = (m) => ctKgPart(m, taille); const tous = M.length > 0 && M.every((m) => k(m) > 0); const w = sum(M, (m) => (tous ? k(m) : 1));
    return { i, e, vol, p, taille, marcs: M.map((m) => { const volL = vol * (tous ? k(m) : 1) / w; const c = `${p.partId}|${cleK(m, taille)}`; tot.set(m, (tot.get(m) || 0) + volL); totK.set(c, (totK.get(c) || 0) + volL); return { m, volL, c }; }) };
  }).filter(Boolean);
  L.forEach((x) => { x.marcs.forEach((y) => { y.totL = tot.get(y.m); y.kg = num(y.m.kg) > 0 ? ctKgPart(y.m, x.taille) * y.volL / totK.get(y.c) : 0; delete y.c; }); x.estime = x.marcs.some((y) => y.m.estime); x.sansKg = !x.marcs.length || x.marcs.some((y) => !(num(y.m.kg) > 0)); x.kg = sum(x.marcs, (y) => y.kg); });
  return L;
}
const ctKgEstime = (volL) => Math.round(num(volL) * CT_KG_PAR_L);
const ctFraction = (db, e) => (e && e.fractionId ? fracRole(db, e.fractionId) : '');

/* ---------- produits ajoutés au pressoir ---------- */
const CT_UNITE_BASE = { g: ['m', 1], kg: ['m', 1000], mL: ['v', 1], L: ['v', 1000] };
const ctUniteOk = (uProd, u) => { const b = CT_UNITE_BASE[uProd]; const c = u === 'g/hL' ? 'm' : u === 'mL/hL' ? 'v' : (CT_UNITE_BASE[u] || [])[0]; return !!b && b[0] === c; };
// produit sans fiche : un produit de lecture seule, retrouvé par son nom ; jamais dans la liste des intrants ni dans le stock
const ctProduitCle = (nom, sorte) => `tp:${hash36(`${norm(ctTxt(nom, 80))}|${sorte}`)}`;
const ctProduitFait = (nom, sorte) => ({ id: ctProduitCle(nom, sorte), nom: ctTxt(nom, 80), unite: sorte === 'v' ? 'mL' : 'g', categorie: 'aux', famille: sorte === 's' ? 'sulfitage' : catFamilleDevine(nom) || '', ...(sorte === 's' ? { so2: '1 g/g' } : {}), tiers: true });
const ctSorte = (u) => (u === 'mgSO2/L' ? 's' : u === 'mL/hL' || u === 'mL' || u === 'L' ? 'v' : 'm');
const CT_PRODUITS = new WeakMap();
function ctProduitVirtuel(db, id) {
  if (!db || typeof id !== 'string' || !id.startsWith('tp:')) return null; const c = CT_PRODUITS.get(db); if (c && c.has(id)) return c.get(id); const m = new Map();
  (db.ops || []).forEach((o) => ctPressages(o).forEach((p) => ctMarcs(p).forEach((x) => (x.produits || []).forEach((y) => { if (!y || !y.nom) return; const v = ctProduitFait(y.nom, ctSorte(y.unite)); if (!m.has(v.id)) m.set(v.id, v); })))); CT_PRODUITS.set(db, m); return m.get(id) || null;
}
// ajout d'un marc → { pr (produit), dose (unité du produit par hL) | null, so2 (mg/L) | null } ; totL : volume des moûts de ce marc
function ctAjout(db, x, totL) {
  let pr = x.produitId ? (db.produits || []).find((y) => y && y.id === x.produitId) || null : null; const q = x.qty == null || !(num(x.qty) > 0) ? null : num(x.qty);
  if (x.unite === 'mgSO2/L') { const t = pr ? so2Teneur(pr) : null; if (!pr || t == null) pr = ctProduitFait(x.nom, 's'); return { pr, dose: q == null ? null : q / 10 / (t || 1), so2: q }; } // dose en SO₂, ramenée au produit quand sa teneur est connue
  if (!pr) pr = ctProduitFait(x.nom, ctSorte(x.unite)); const b = CT_UNITE_BASE[pr.unite]; if (q == null || !b || !ctUniteOk(pr.unite, x.unite)) return { pr, dose: null, so2: null };
  const parHL = /\/hL$/.test(x.unite); const dose = (parHL ? q : q * CT_UNITE_BASE[x.unite][1] / (totL / 100)) / b[1]; const t = so2Teneur(pr); return { pr, dose, so2: t == null ? null : dose * t * 10 };
}
// ajouts reçus par un lot de moût (l : élément de moutLots) → { conc, L: [{ pr, dose, qty, so2, date, marc, centreId, numLot, volL }] }
function ctAjoutsLot(db, op, l, V) {
  const par = new Map(V.map((x) => [x.i, x])); const conc = {}; const L = [];
  (l.parts || []).forEach((pa) => { const x = par.get(pa.i); if (!x || !(l.vol > 0)) return;
    x.marcs.forEach(({ m, volL, totL }) => { const v = pa.vol * volL / x.vol; // part de ce marc dans ce qui est versé ici
      (m.produits || []).forEach((y) => { if (!y || !y.nom) return; const a = ctAjout(db, y, totL); const k = [m.id, x.p.partId, a.pr.id, y.numLot || ''].join('|'); let g = L.find((z) => z.k === k);
        if (!g) { g = { k, pr: a.pr, dose: a.dose == null ? null : 0, qty: 0, so2: 0, volL: 0, date: m.date || '', marc: m, centreId: x.p.centreId, partId: x.p.partId, numLot: y.numLot || '' }; L.push(g); }
        g.volL += v; if (a.dose != null) { g.qty += a.dose * v / 100; g.dose = a.dose; conc[a.pr.id] = (conc[a.pr.id] || 0) + a.dose * v / l.vol; } if (a.so2 != null) { g.so2 += a.so2 * v / l.vol; conc['@so2'] = (conc['@so2'] || 0) + a.so2 * v / l.vol / 10; } }); }); });
  return { conc, L };
}
// dans le rejeu : ajouts notés dans R.apps (jamais dans R.arrUsed), SO₂ daté du pressurage, avertissements sans motif à donner
function ctRejeu(db, R, op, l, T, warn) {
  const lot = R.lots[l.lotId] || {}; const veille = addDays(op.date, -1);
  T.L.forEach((x) => { const date = x.date && x.date < op.date ? x.date : op.date; const r = lot.qualif ? regleEffective(db, x.pr, lot.qualif, lot.labelsVises) : null; const unauth = !!(lot.qualif && !(r && r.autorise)); const max = r && r.autorise && hasNum(r.doseMax) ? num(r.doseMax) : null; const over = max != null && x.dose != null && x.dose > max + 1e-9 && !produitSulfitant(x.pr);
    if (unauth) warn(op, `${x.pr.nom}, ajouté au pressoir de ${ctNom(db, x.centreId)} : non autorisé pour ${qLabel(lot.qualif)}.`); if (over) warn(op, `${x.pr.nom}, ajouté au pressoir de ${ctNom(db, x.centreId)} : dose ${fmt(x.dose, 1)} ${doseUnit(x.pr.unite)} supérieure à la dose maximale (${fmt(max, 1)}) pour ${qLabel(lot.qualif)}.`);
    R.apps.push({ opId: op.id, date, opType: op.type, opSousType: op.sousType || '', produitId: x.pr.id, arrivageId: null, numLot: x.numLot, qty: x.qty, nonDecompte: x.qty, unite: x.pr.unite, kind: 'portion', portionId: l.portionId || null, lotId: l.lotId || null, contenantId: l.contenantId || null, prepId: null, vol: x.volL, dose: x.dose, qualif: lot.qualif || null, unauth, over, volLot: l.vol, cumul: T.conc[x.pr.id] == null ? null : T.conc[x.pr.id], so2: x.so2, tiers: x.centreId, marc: x.marc.num || '' }); });
  // l'analyse faite à la réception contient déjà ce SO₂ : il est daté au plus tard de la veille
  const J = {}; T.L.forEach((x) => { if (x.so2 > 1e-9) { const d = x.date && x.date < veille ? x.date : veille; J[d] = (J[d] || 0) + x.so2; } }); Object.keys(J).forEach((d) => { (R.so2Ev[l.lotId] = R.so2Ev[l.lotId] || []).push({ date: d, opId: op.id, mgL: J[d], tiers: true }); });
}

/* ---------- certificat bio du centre : avis, jamais un refus ---------- */
function ctBioEtat(db, cid, date) {
  const c = ctCentre(db, cid); if (!c) return null; const t = isoOK(date) ? date : todayISO(); const arret = cbAlerte(c, t); if (arret) return { ok: false, centre: c, doc: null, arret, msg: cbAlerteTexte(c.nom, arret) };
  const B = fdDocs(db, CT_DOMAINE, cid).filter((x) => fdTypeCertificatBio(x.type)); const bon = B.find((x) => fdValideLe(x, t)); if (bon) return { ok: true, centre: c, doc: bon };
  const vieux = B.filter((x) => isoOK(x.fin) && x.fin < t).sort((a, b) => b.fin.localeCompare(a.fin))[0] || null;
  return { ok: false, centre: c, doc: vieux, msg: vieux ? `Certificat bio du centre « ${c.nom} » expiré le ${fmtDate(vieux.fin)} : demandez le certificat en cours.` : `Aucun certificat bio en cours de validité pour le centre « ${c.nom} » : rangez-le sur sa fiche.` };
}
// moûts bio reçus d'un centre : [{ opId, date (pressurage, sinon réception), cid, qualifId, lotIds }]
function ctBioReceptions(db) {
  const out = []; (db.ops || []).forEach((o) => { if (!ctPressages(o).length || !isoOK(o.date)) return; const P = moutPartenaires(o);
    (o.entrees || []).forEach((e) => { const p = e ? ctDeMout(o, e, P) : null; if (!p || !vbQualifBio(db, e.qualifId)) return; const C = (e.dests || []).map((x) => x && x.contenantId); const lotIds = (o.lots || []).filter((l) => l && C.includes(l.contenantId)).map((l) => l.lotId).filter(Boolean); const D = ctMarcsDe(p, e).map((m) => m.date).filter(isoOK).sort(); out.push({ opId: o.id, date: D[0] || o.date, reception: o.date, cid: p.centreId, qualifId: e.qualifId, lotIds: uniq(lotIds) }); }); }); return out;
}
// conformité d'un lot bio, comme pour les vendeurs : l'absence de certificat n'est signalée que si au moins un document de centre est rangé
function confCentresBio(db, R, lotId) {
  if (!ctCentres(db).length) return []; const suivi = fdDocs(db, CT_DOMAINE).length > 0; if (!suivi && !ctCentres(db).some((c) => cbAlerte(c))) return []; const fini = (db.lotsFinis || []).find((x) => x && x.id === lotId); const l = (R.lots || {})[lotId] || fini; if (!l || !vbQualifBio(db, l.qualif)) return [];
  const src = fini ? fini.sourceLotId : lotId; const ids = new Set([src, ...ancestors(db, src)]); const m = {};
  ctBioReceptions(db).filter((r) => r.lotIds.some((x) => ids.has(x))).forEach((r) => { const e = ctBioEtat(db, r.cid, r.date); if (!e || e.ok || (!suivi && !e.arret)) return; const x = (m[r.cid] = m[r.cid] || { type: 'centreBio', centreId: r.cid, partenaire: e.centre.nom, valeur: 0, date: '', ops: [] }); if (x.ops.includes(r.opId)) return; x.ops.push(r.opId); x.valeur += 1; if (r.date >= x.date) { x.date = r.date; x.fin = e.doc ? e.doc.fin : ''; if (e.arret) x.arret = e.arret; else delete x.arret; } });
  return Object.values(m).sort((a, b) => frCompareNum(a.partenaire, b.partenaire));
}
const ctBioTexte = (a) => (a.arret ? cbAlerteTexte(a.partenaire, a.arret) : a.fin ? `Certificat bio du centre « ${a.partenaire} » expiré le ${fmtDate(a.fin)}, pressurage du ${fmtDate(a.date)}` : `Aucun certificat bio valable pour le centre « ${a.partenaire} » au pressurage du ${fmtDate(a.date)}`);

/* ---------- contrats, déclarations, eDR ---------- */
// kilos d'un moût acheté en raisins, pour un partenaire de part « part » → champs d'une pesée ; null : le moût reste un moût
function ctAchatRaisins(V, i, part) { const x = V.find((y) => y.i === i); if (!x || x.p.cas !== 'raisins') return null; const v = x.vol * part; return { kg: x.kg * part, centreId: x.p.centreId, sansKg: x.sansKg, estime: !!x.estime, estimeKg: x.sansKg ? ctKgEstime(v) : 0, volL: v, marcs: x.marcs.map((y) => y.m.num).filter(Boolean) }; }
const ctVentilationDe = (o, db) => (o && o.pressages ? ctVentilation(o, db) : []);
// pesées pressées ailleurs, sous la forme lue par l'eDR : une par moût et par partenaire ; sans kilos notés : comptées à part (sansKg)
function ctEdrPesees(db, a) {
  const L = []; const sans = {};
  (db.ops || []).forEach((o) => { if (!ctPressages(o).length || !isoOK(o.date) || caCampagneDe(o.date) !== a) return; ctVentilation(o, db).forEach((x) => { const e = x.e; const rouge = (e.couleur || 'blanc') === 'rouge'; const reb = ctFraction(db, e) === 'rebeche'; const sites = {}; (Array.isArray(e.dests) ? e.dests : []).forEach((d) => { const s = drSiteDe(db, d && d.contenantId); if (s && num(d.volL) > 0) sites[s] = (sites[s] || 0) + num(d.volL); });
    ligneApporteurs(e, o).forEach((ap) => { const v = x.vol * ap.part; if (x.sansKg) { const g = sans[ap.id] || (sans[ap.id] = { n: 0, volL: 0, centres: [] }); g.n += 1; g.volL += v; const c = ctNom(db, x.p.centreId); if (!g.centres.includes(c)) g.centres.push(c); }
      if (!(x.kg > 0)) return; const sp = {}; Object.keys(sites).forEach((s) => { sp[s] = sites[s] * ap.part; });
      L.push({ op: { id: `tiers|${o.id}|${x.i}|${ap.id}`, type: 'apport', tiers: true, opId: o.id, date: o.date, kg: x.kg * ap.part, apporteurId: ap.id, cruId: e.cruId || '', parcelleId: e.parcelleId || '', pesee: {}, centre: ctNom(db, x.p.centreId), cafi: x.p.cas === 'cafi' }, P: { blanc: reb || rouge ? 0 : v, rouge: !reb && rouge ? v : 0, reb: reb ? v : 0, sites: sp, kgPresses: x.kg * ap.part } }); }); }); });
  return { L, sans };
}
// remarque du relevé remis au vendeur
const ctReleveRemarque = (p) => (p && p.tiers ? [`pressé chez ${p.tiers.centres.join(', ')} (à vérifier)`, p.tiers.sansKg ? `${p.tiers.sansKg} moût(s) sans kilos notés` : ''].filter(Boolean).join(' ; ') : '');
// texte libre d'un contrat (avant 0.218) → centre proposé, jamais relié d'office
function ctContratsARelier(db) { return (db.contratsAchat || []).filter((c) => c && !c.centreId && ctTxt(c.centrePressurage)).map((c) => { const x = ctDeNom(db, c.centrePressurage); return { id: c.id, numero: c.numero, texte: ctTxt(c.centrePressurage), centreId: x ? x.id : '' }; }); }
function ctContratRelier(db, contratId, centreId, uid, maintenant) {
  const c = (db.contratsAchat || []).find((x) => x && x.id === contratId); if (!c) return fail('Contrat introuvable.'); if (centreId && !ctCentre(db, centreId)) return fail('Centre de pressurage introuvable.');
  if (centreId) c.centreId = centreId; else delete c.centreId; c.maj = maintenant || new Date().toISOString(); c.majPar = uid || ''; return okr();
}
const ctContratCentre = (db, c) => (c && c.centreId && ctCentre(db, c.centreId) ? ctNom(db, c.centreId) : (c && c.centrePressurage) || '');

/* ---------- traçabilité amont : « Pressurage chez … » ---------- */
// pressurages chez un tiers des lots donnés (ids de lots de moût) → [{ cle, opId, centreId, date, num, kg, volL, pid, cas, reception, produits, lotIds }]
function ctPressuragesLots(db, lotIds) {
  const ids = lotIds instanceof Set ? lotIds : new Set(lotIds || []); const out = [];
  (db.ops || []).forEach((o) => { if (!ctPressages(o).length || !(o.lots || []).some((l) => l && ids.has(l.lotId))) return; const G = moutLots(o).filter((l) => ids.has(l.lotId)); const V = ctVentilation(o, db); const P = moutPartenaires(o); const m = new Map();
    G.forEach((l) => l.parts.forEach((pa) => { const x = V.find((y) => y.i === pa.i); if (!x) return; const E = x.marcs.length ? x.marcs : [{ m: null, volL: x.vol, kg: 0 }];
      E.forEach(({ m: mc, volL, kg }) => { const k = `${o.id}|${x.p.partId}|${mc ? mc.id : ''}`; const v = pa.vol * volL / x.vol; const g = m.get(k) || { cle: k, opId: o.id, centreId: x.p.centreId, cas: x.p.cas || '', date: mc ? mc.date || '' : '', num: mc ? mc.num || '' : '', kg: 0, kgMarc: mc ? mc.kg : null, ...(mc && num(mc.kgTaille) > 0 ? { kgTaille: mc.kgTaille } : {}), volL: 0, pid: (P.find((y) => y.id === x.p.partId) || {}).apporteurId || '', reception: o.date, produits: mc ? mc.produits || [] : [], lotIds: [] };
        g.volL += v; if (mc && volL > 0) g.kg += num(kg) * v / volL; if (!g.lotIds.includes(l.lotId)) g.lotIds.push(l.lotId); m.set(k, g); }); })); m.forEach((g) => out.push(g)); });
  return out.sort((a, b) => String(a.date || a.reception).localeCompare(String(b.date || b.reception)));
}
const ctProduitTexte = (x) => `${[x.nom, x.qty == null ? '' : `${fictifNb(x.qty)} ${ctUniteNom(x.unite)}`].filter(Boolean).join(' ')}${x.numLot ? ` (lot ${x.numLot})` : ''}`;
const ctPressurageTexte = (g) => [g.num ? `marc ${g.num}` : '', g.kgMarc ? ctMarcKgTexte({ kg: g.kgMarc, kgTaille: g.kgTaille }) : '', (g.produits || []).map(ctProduitTexte).join(', ')].filter(Boolean).join(' · ');
// un moût, en une phrase : centre, dates, n° de marc et kilos (registre des apports, résumé d'une opération)
function ctMoutTexte(db, op, e) {
  const p = ctDeMout(op, e); if (!p) return ''; const M = ctMarcsDe(p, e); const x = ctVentilation(op, db).find((y) => y.e === e); const D = uniq(M.map((m) => m.date).filter(Boolean)).sort();
  return [ctNom(db, p.centreId), D.map(fmtDate).join(', '), M.some((m) => m.num) ? `marc ${M.map((m) => m.num).filter(Boolean).join(', ')}` : '', x && x.kg > 0 ? `${fmt(Math.round(x.kg))} kg${x.estime ? ' (estimés)' : ''}` : ''].filter(Boolean).join(' · ');
}
// entrées de moûts trouvées par le nom du centre ou le n° de marc : [{ op, centreId, marcs }]
function ctChercher(db, q, marc) {
  const n = String(marc || ''); const t = norm(ctTxt(q, 80)); if (t.length < 2 && !n) return []; const C = new Set(ctCentres(db).filter((c) => norm(c.nom).includes(t)).map((c) => c.id)); const out = [];
  (db.ops || []).forEach((o) => ctPressages(o).forEach((p) => { const M = ctMarcs(p).filter((m) => m.num && (norm(m.num).includes(t) || (n && (m.num.match(/\d+/g) || []).some((y) => Number(y) === Number(n))))); if (C.has(p.centreId) || M.length) out.push({ op: o, centreId: p.centreId, marcs: M.map((m) => m.num) }); })); return out;
}
// entrées reçues d'un centre, pour sa fiche : [{ opId, date, pids, kg, volL, marcs }]
function ctReceptions(db, id) {
  return (db.ops || []).filter((o) => ctPressages(o).some((p) => p.centreId === id)).map((o) => { const V = ctVentilation(o, db).filter((x) => x.p.centreId === id); const P = moutPartenaires(o); const L = ctPressages(o).filter((p) => p.centreId === id); return { opId: o.id, date: o.date, pids: uniq(L.map((p) => (P.find((y) => y.id === p.partId) || {}).apporteurId).filter(Boolean)), kg: sum(V, (x) => x.kg), volL: sum(V, (x) => x.vol), marcs: L.flatMap((p) => ctMarcs(p).map((m) => m.num)).filter(Boolean) }; }).sort((a, b) => b.date.localeCompare(a.date));
}
// lieu d'enlèvement d'un titre de mouvement : le centre où les moûts de ce récoltant ont été pressés ; null = comme avant
function ctLieuEnlevement(db, op, pid) {
  const L = ctPressages(op); if (!L.length) return null; const x = moutPartenaires(op).find((y) => y.apporteurId === pid); const p = x && L.find((y) => y.partId === x.id); const c = p ? ctCentre(db, p.centreId) : null; if (!c) return null;
  const m = /^(\d+\s*(?:bis|ter|quater)?)[\s,]+(.+)$/i.exec(String(c.adresse || '').trim()); return { nom: c.nom, rue: m ? m[2] : c.adresse || '', numero: m ? m[1].trim() : '', cp: c.cp || '', ville: c.commune || '' };
}
// centres à prévenir pour des lots rappelés : [{ centreId, nom, contact, commune, marcs, dates, nb }]
function ctAPrevenir(db, lotIds) {
  const m = {}; ctPressuragesLots(db, lotIds).forEach((g) => { const c = ctCentre(db, g.centreId) || {}; const x = m[g.centreId] || (m[g.centreId] = { centreId: g.centreId, nom: ctNom(db, g.centreId), contact: c.contact || '', adresse: ctAdresse(c), marcs: [], dates: [], kg: 0, volL: 0 }); if (g.num && !x.marcs.includes(g.num)) x.marcs.push(g.num); const d = g.date || g.reception; if (!x.dates.includes(d)) x.dates.push(d); x.kg += g.kg; x.volL += g.volL; });
  return Object.values(m).sort((a, b) => frCompareNum(a.nom, b.nom));
}
