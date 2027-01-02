/* ============ RAISINS MIS À SÉCHER (0.223 — vin de paille, passerillage hors souche) ============
   Un séchage part de pesées déjà enregistrées : elles ne changent jamais. db.sechages = [{ id, numero (SE-AA-NN), date (mise à sécher),
   lieu, siteId?, support (SECH_SUPPORTS), nbSupports?, charges [{ apportId, kg }] (kilos frais), controles [{ id, date, kg?, sucres?,
   triKg?, note?, par }], notes, par, le, maj }].
   - Pressurage : le marc garde ses kilos FRAIS dans op.charges (composition, rendement à l'hectare, registres et versions antérieures comme
     avant) ; op.sechages = [{ id, charges [{ apportId, kg }], kgPresses }] dit quels kilos viennent d'un séchage et leur poids au pressoir.
   - Tout le reste se recalcule (sechEtat) : kilos restants, perte de poids, durée, kilos pressés ; rien n'est gardé.
   - Cahier des charges : durée minimale et sucres au pressurage lus dans les blocs « vin de paille » (16of), alerte seulement. */

const SECH_SUPPORTS = [['claies', 'Claies'], ['paille', 'Lits de paille'], ['caisses', 'Caisses ou cagettes'], ['suspendus', 'Raisins suspendus'], ['autre', 'Autre support']];
const SECH_MAX = 2000;
const SECH_CONTROLES_MAX = 200;
const sechages = (db) => (Array.isArray(db && db.sechages) ? db.sechages.filter((s) => s && s.id) : []);
const sechDe = (db, id) => sechages(db).find((s) => s.id === id) || null;
const sechSupport = (id) => (SECH_SUPPORTS.find((x) => x[0] === id) || ['', ''])[1];
const sechCharges = (s) => (Array.isArray(s && s.charges) ? s.charges.filter((c) => c && c.apportId && num(c.kg) > 0) : []);
const sechKgDepart = (s) => r2(sum(sechCharges(s), (c) => c.kg));
const sechControles = (s) => (Array.isArray(s && s.controles) ? s.controles.filter((c) => c && c.id && isoOK(c.date)) : []).slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
const sechDuMarc = (op) => (op && op.type === 'pressurage' && Array.isArray(op.sechages) ? op.sechages.filter((x) => x && x.id) : []);
const sechFraisMarc = (x) => r2(sum(Array.isArray(x && x.charges) ? x.charges : [], (c) => num(c && c.kg)));
// marcs qui ont pressé un séchage : [{ op, x }]
const sechMarcs = (db, id, saufOp) => (db.ops || []).filter((o) => o && o.type === 'pressurage' && o.id !== saufOp).flatMap((op) => sechDuMarc(op).filter((x) => x.id === id).map((x) => ({ op, x }))).sort((a, b) => byDate(a.op, b.op));
function sechNumeroSuivant(db, date) {
  const p = `SE${String(yearOf(isoOK(date) ? date : todayISO())).slice(2)}-`; const n = Math.max(0, ...sechages(db).map((s) => (String(s.numero || '').startsWith(p) ? num(String(s.numero).slice(p.length)) : 0)));
  return `${p}${pad(n + 1)}`;
}

/* ---------- cahier des charges ---------- */
// texte d'élevage d'un bloc : « passerillage hors souche ≥ 6 semaines … raisins entre 320 et 420 g/L au pressurage » → { joursMin, sucresMin, sucresMax, strict }
function sechRegleTexte(el) {
  const t = String(el || ''); if (!/passerillage hors souche|s[ée]chage sur/i.test(t)) return null; const phrase = t.split(/;\s*[ée]levage/i)[0].trim();
  const s = phrase.match(/(?:≥|au moins)\s*(\d+)\s*semaines?/i); const j = phrase.match(/(?:≥|au moins)\s*(\d+)\s*jours?/i); const e = phrase.match(/(?:entre\s+)?(\d{3})\s*(?:et|à)\s*(\d{3})\s*g\s*\/\s*L/i); const m = e ? null : phrase.match(/(≥|>)\s*(\d{3})\s*g\s*\/\s*L/i);
  return { texte: phrase, joursMin: s ? num(s[1]) * 7 : j ? num(j[1]) : null, sucresMin: e ? num(e[1]) : m ? num(m[2]) : null, sucresMax: e ? num(e[2]) : null, strict: !!(m && m[1] === '>') };
}
const sechRegleCdc = (cdc) => { const B = ((cdc && cdc.fiche && cdc.fiche.t) || []); for (const b of B) { const r = sechRegleTexte(b.el); if (r) return { ...r, source: cdc.source || '', version: cdc.version || '' }; } return null; };
// appellations des pesées d'un séchage dont le cahier décrit un vin de raisins séchés
function sechRegles(db, s) {
  const ids = uniq(sechCharges(s).map((c) => { const o = opDe(db, c.apportId); if (!o) return ''; const p = o.parcelleId ? (db.parcelles || []).find((x) => x && x.id === o.parcelleId) : null; return (o.pesee || {}).appellationId || (p || {}).appellationId || ''; }).filter(Boolean));
  return ids.map((id) => { const r = sechRegleCdc(cdcDeListe(db, id)); return r ? { ...r, appId: id, label: ((db.lists.appellations || []).find((a) => a.id === id) || {}).label || '' } : null; }).filter(Boolean);
}
// proposé si le Vignoble donne des vins doux ou une appellation à vin de paille ; toujours là quand un séchage existe
const profilVeutSechage = (db) => (((db && db.settings && db.settings.profilViticole) || {}).types || []).includes('doux') || sechages(db).length > 0
  || (((db && db.lists) || {}).appellations || []).some((a) => a && a.id && a.masque !== true && !!sechRegleCdc(cdcDeListe(db, a.id)));

/* ---------- kilos rejoués ---------- */
// kilos frais d'une pesée encore au séchage (tous les séchages, ou un seul ; sans un marc)
function sechPeseeAuSechage(db, apportId, o) {
  const x = o || {}; return r2(sum(sechages(db).filter((s) => (x.id ? s.id === x.id : s.id !== x.sauf)), (s) => {
    const mis = sum(sechCharges(s).filter((c) => c.apportId === apportId), (c) => c.kg); if (!mis) return 0;
    const pris = sum(sechMarcs(db, s.id, x.saufMarc), ({ x: y }) => sum((y.charges || []).filter((c) => c && c.apportId === apportId), (c) => c.kg)); return Math.max(0, mis - pris); }));
}
// kilos d'une pesée que l'on peut mettre à sécher : ni pressés, ni déjà au séchage ailleurs
function sechPeseeDispo(db, apportId, saufSechage) {
  const deja = saufSechage ? sum(sechMarcs(db, saufSechage), ({ x }) => sum((x.charges || []).filter((c) => c && c.apportId === apportId), (c) => c.kg)) : 0;
  return r2(Math.max(0, peseeReste(db, apportId) + deja - sechPeseeAuSechage(db, apportId, { sauf: saufSechage || '' })));
}
const sechJours = (a, b) => (isoOK(a) && isoOK(b) ? Math.round((new Date(`${b}T00:00:00Z`) - new Date(`${a}T00:00:00Z`)) / 864e5) : null);
// état d'un séchage à une date (absente : aujourd'hui, ou le dernier pressurage quand tout est pressé)
function sechEtat(db, s, date) {
  const M = sechMarcs(db, s.id); const kg = sechKgDepart(s); const C = sechControles(s); const avec = (k) => C.filter((c) => hasNum(c[k])); const derKg = avec('kg').pop() || null; const derS = avec('sucres').pop() || null;
  const fraisPresses = r2(sum(M, ({ x }) => sechFraisMarc(x))); const kgPresses = r2(sum(M, ({ x }) => num(x.kgPresses))); const reste = r2(Math.max(0, kg - fraisPresses));
  const etat = !M.length ? 'en_cours' : reste > 0.5 ? 'partiel' : 'presse'; const der = M.length ? M[M.length - 1].op.date : ''; const fin = date || (etat === 'presse' ? der : todayISO());
  const kgSec = etat === 'presse' ? kgPresses : derKg ? num(derKg.kg) : null; const perte = kgSec !== null && kg > 0 && (etat === 'presse' || !M.length) ? Math.round((1 - kgSec / kg) * 1000) / 10 : null;
  return { kg, reste, fraisPresses, kgPresses, etat, jours: Math.max(0, sechJours(s.date, fin) || 0), fin: etat === 'presse' ? der : '', dernierKg: derKg ? { v: num(derKg.kg), date: derKg.date } : null, sucres: derS ? { v: num(derS.sucres), date: derS.date } : null,
    triKg: r2(sum(avec('triKg'), (c) => c.triKg)), pertePct: perte, marcs: M };
}
// poids au séchage ramené aux kilos frais encore là : proposé comme poids au pressoir
function sechPoidsPropose(db, s, frais) { const d = sechControles(s).filter((c) => hasNum(c.kg)).pop(); const kg = sechKgDepart(s); return d && kg > 0 && num(frais) > 0 ? Math.round((num(d.kg) * num(frais)) / kg) : null; }
// alertes d'un séchage : durée et sucres du cahier des charges, à la date du pressurage (ou d'une date) — jamais un refus
function sechAlertes(db, s, date) {
  const out = []; const j = sechJours(s.date, date); const S = sechControles(s).filter((c) => hasNum(c.sucres) && (!date || c.date <= date)).pop();
  sechRegles(db, s).forEach((r) => {
    if (r.joursMin && j !== null && j < r.joursMin) out.push({ type: 'duree', appellation: r.label, msg: `Séchage de ${fmt(j)} jour(s) : le cahier des charges « ${r.label} » en demande au moins ${fmt(r.joursMin)}.` });
    if (S && r.sucresMin !== null && (r.strict ? num(S.sucres) <= r.sucresMin : num(S.sucres) < r.sucresMin)) out.push({ type: 'sucres', appellation: r.label, msg: `Sucres de ${fmt(S.sucres, 0)} g/L au dernier contrôle : le cahier des charges « ${r.label} » demande ${r.strict ? 'plus de' : 'au moins'} ${fmt(r.sucresMin, 0)} g/L au pressurage.` });
    if (S && r.sucresMax !== null && num(S.sucres) > r.sucresMax) out.push({ type: 'sucres', appellation: r.label, msg: `Sucres de ${fmt(S.sucres, 0)} g/L au dernier contrôle : le cahier des charges « ${r.label} » s’arrête à ${fmt(r.sucresMax, 0)} g/L au pressurage.` });
  });
  const C = sechControles(s); const kg = sechKgDepart(s); C.forEach((c, i) => { const av = C.slice(0, i).filter((x) => hasNum(x.kg)).pop(); if (hasNum(c.kg) && num(c.kg) > (av ? num(av.kg) : kg) + 0.5) out.push({ type: 'poids', msg: `Poids du ${fmtDate(c.date)} (${fmt(c.kg)} kg) au-dessus du précédent : à vérifier.` }); });
  return out;
}

/* ---------- enregistrement ---------- */
const sechCampagne = (db, date) => { const c = campOf(db, date); return !c ? 'Aucune campagne ne couvre cette date. Créez-la dans Paramètres › Campagnes.' : c.figee ? `La campagne ${c.nom} est figée.` : ''; };
function sechSave(db, s, id, uid, maintenant) {
  const old = id ? sechDe(db, id) : null; if (id && !old) return fail('Séchage introuvable.');
  if (!isoValide(s.date)) return fail('Indiquez la date de mise à sécher.', { champ: 'date' }); { const m = sechCampagne(db, s.date) || (old && old.date !== s.date ? sechCampagne(db, old.date) : ''); if (m) return fail(m, { champ: 'date' }); }
  if (s.support && !SECH_SUPPORTS.some((x) => x[0] === s.support)) return fail('Support inconnu.', { champ: 'support' });
  if (hasNum(s.nbSupports) && !(num(s.nbSupports) >= 0 && num(s.nbSupports) <= 100000 && Math.round(num(s.nbSupports)) === num(s.nbSupports))) return fail('Indiquez un nombre entier.', { champ: 'nbSupports' });
  const L = (Array.isArray(s.charges) ? s.charges : []).filter((c) => c && c.apportId); if (!L.length) return fail('Choisissez au moins une pesée à faire sécher.', { champ: 'charges' });
  if (new Set(L.map((c) => c.apportId)).size !== L.length) return fail('Une même pesée apparaît deux fois.', { champ: 'charges' });
  const pris = {}; if (old) sechMarcs(db, id).forEach(({ x }) => (x.charges || []).forEach((c) => { pris[c.apportId] = (pris[c.apportId] || 0) + num(c.kg); }));
  for (let i = 0; i < L.length; i += 1) {
    const c = L[i]; const o = opDe(db, c.apportId); const n = o ? regNum(o) || '?' : '?'; if (!o || o.type !== 'apport') return fail('Pesée introuvable.', { champ: `charges.${i}.apportId` }); if (peseeRefusee(o)) return fail(`La pesée n° ${n} est refusée.`, { champ: `charges.${i}.apportId` });
    if (o.date > s.date) return fail(`La pesée n° ${n} est du ${fmtDate(o.date)}, après la mise à sécher.`, { champ: `charges.${i}.apportId` });
    if (!(num(c.kg) > 0)) return fail('Indiquez les kilos mis à sécher.', { champ: `charges.${i}.kg` }); const d = sechPeseeDispo(db, c.apportId, id || '');
    if (num(c.kg) > d + 0.5) return fail(`Pesée n° ${n} : ${fmt(c.kg)} kg demandés pour ${fmt(d)} kg disponibles.`, { champ: `charges.${i}.kg` });
    if (num(c.kg) < (pris[c.apportId] || 0) - 0.5) return fail(`Pesée n° ${n} : ${fmt(pris[c.apportId])} kg de ce séchage sont déjà pressés.`, { champ: `charges.${i}.kg` });
  }
  { const sans = Object.keys(pris).find((a) => pris[a] > 0.5 && !L.some((c) => c.apportId === a)); if (sans) return fail('Une pesée de ce séchage est déjà pressée : elle ne peut pas en être retirée.', { champ: 'charges' }); }
  if (old) { const m = sechMarcs(db, id)[0]; if (m && m.op.date < s.date) return fail(`Ces raisins ont été pressés le ${fmtDate(m.op.date)}.`, { champ: 'date' }); const c = sechControles(old)[0]; if (c && c.date < s.date) return fail(`Un contrôle est enregistré le ${fmtDate(c.date)}.`, { champ: 'date' }); }
  const numero = String(s.numero || '').trim().slice(0, 40) || (old && old.numero) || sechNumeroSuivant(db, s.date); if (sechages(db).some((x) => x.id !== id && norm(x.numero) === norm(numero))) return fail(`Le séchage n° ${numero} existe déjà.`, { champ: 'numero' });
  const quand = maintenant || new Date().toISOString(); const x = { numero, date: s.date, lieu: String(s.lieu || '').trim().slice(0, 120), support: s.support || '', charges: L.map((c) => ({ apportId: c.apportId, kg: r2(num(c.kg)) })), notes: String(s.notes || '').trim().slice(0, 1000), maj: quand };
  if (hasNum(s.nbSupports) && num(s.nbSupports) > 0) x.nbSupports = num(s.nbSupports); if (s.siteId && (db.sites || []).some((y) => y && y.id === s.siteId)) x.siteId = s.siteId;
  if (!Array.isArray(db.sechages)) db.sechages = [];
  if (old) { const n = { ...old, ...x }; if (x.nbSupports === undefined) delete n.nbSupports; if (s.siteId !== undefined && x.siteId === undefined) delete n.siteId; db.sechages = db.sechages.map((y) => (y && y.id === id ? n : y)); return okr({ id }); }
  if (sechages(db).length >= SECH_MAX) return fail(`Au plus ${SECH_MAX} séchages.`); const nv = nid(db, 'sec'); db.sechages.push({ id: nv, ...x, controles: [], par: uid || '', le: quand }); return okr({ id: nv });
}
function sechDelete(db, id) {
  const s = sechDe(db, id); if (!s) return fail('Séchage introuvable.'); { const m = sechCampagne(db, s.date); if (m) return fail(m); }
  const M = sechMarcs(db, id); if (M.length) return fail(`Suppression impossible : ces raisins sont pressés dans ${M.length} marc(s).`); db.sechages = db.sechages.filter((x) => !x || x.id !== id); return okr();
}
function sechControleSave(db, id, c, cid, uid, maintenant) {
  const s = sechDe(db, id); if (!s) return fail('Séchage introuvable.'); const L = Array.isArray(s.controles) ? s.controles : []; const old = cid ? L.find((x) => x && x.id === cid) : null; if (cid && !old) return fail('Contrôle introuvable.');
  if (!isoValide(c.date)) return fail('Indiquez la date du contrôle.', { champ: 'date' }); if (c.date < s.date) return fail(`Ces raisins sont au séchage depuis le ${fmtDate(s.date)}.`, { champ: 'date' }); { const m = sechCampagne(db, c.date); if (m) return fail(m, { champ: 'date' }); }
  const B = [['kg', 0, 1000000, 'Poids invalide (kg).'], ['sucres', 0, 800, 'Sucres entre 0 et 800 g/L.'], ['triKg', 0, 1000000, 'Poids retiré invalide (kg).']]; const x = { date: c.date };
  for (const [k, mn, mx, msg] of B) { const v = c[k]; if (v === '' || v === null || v === undefined) continue; if (!hasNum(v) || num(v) < mn || num(v) > mx) return fail(msg, { champ: k }); x[k] = r2(num(v)); }
  const note = String(c.note || '').trim().slice(0, 500); if (note) x.note = note; if (Object.keys(x).length === 1) return fail('Indiquez un poids, les sucres, les raisins retirés ou une remarque.', { champ: 'kg' });
  if (!old && L.length >= SECH_CONTROLES_MAX) return fail(`Au plus ${SECH_CONTROLES_MAX} contrôles par séchage.`);
  const quand = maintenant || new Date().toISOString(); const n = old ? { ...old, ...x } : { id: nid(db, 'sco'), ...x, par: uid || '', le: quand }; if (old) ['kg', 'sucres', 'triKg', 'note'].forEach((k) => { if (x[k] === undefined) delete n[k]; });
  db.sechages = db.sechages.map((y) => (y && y.id === id ? { ...y, controles: old ? L.map((z) => (z && z.id === cid ? n : z)) : [...L, n], maj: quand } : y)); return okr({ id: n.id });
}
function sechControleDelete(db, id, cid) {
  const s = sechDe(db, id); if (!s || !sechControles(s).some((c) => c.id === cid)) return fail('Contrôle introuvable.'); { const m = sechCampagne(db, s.date); if (m) return fail(m); }
  db.sechages = db.sechages.map((y) => (y && y.id === id ? { ...y, controles: (y.controles || []).filter((c) => !c || c.id !== cid) } : y)); return okr();
}

/* ---------- pressurage ---------- */
// séchages que l'on peut presser à une date (des kilos restent), plus ceux déjà choisis dans le marc
const sechProposes = (db, date, garder, saufMarc) => sechages(db).filter((s) => (garder || []).includes(s.id) || ((!date || s.date <= date) && sechCharges(s).some((c) => sechPeseeAuSechage(db, c.apportId, { id: s.id, saufMarc }) > 0.5)));
// pesées à charger pour presser un séchage : ce qui y reste, en kilos frais
const sechChargesReste = (db, id, saufMarc) => sechCharges(sechDe(db, id)).map((c) => ({ apportId: c.apportId, kg: sechPeseeAuSechage(db, c.apportId, { id, saufMarc }) })).filter((c) => c.kg > 0.5);
// f.sechages [{ id, kgPresses }] + pesées chargées (kilos frais) → { sechages } | { msg, champ }
function sechMarcSpec(db, f, charges, old) {
  const L = (Array.isArray(f.sechages) ? f.sechages : []).filter((x) => x && x.id); if (!L.length) return { sechages: [] }; const reste = {}; (charges || []).forEach((c) => { reste[c.apportId] = num(c.kg); }); const out = [];
  for (let i = 0; i < L.length; i += 1) {
    const x = L[i]; const s = sechDe(db, x.id); if (!s) return { msg: 'Séchage introuvable.', champ: `sechages.${i}.id` }; if (out.some((y) => y.id === x.id)) return { msg: 'Ce séchage est déjà dans ce marc.', champ: `sechages.${i}.id` };
    if (s.date > f.date) return { msg: `Ces raisins ont été mis à sécher le ${fmtDate(s.date)}, après ce marc.`, champ: `sechages.${i}.id` };
    const ch = sechCharges(s).map((c) => { const k = r2(Math.min(reste[c.apportId] || 0, sechPeseeAuSechage(db, c.apportId, { id: s.id, saufMarc: old ? old.id : '' }))); if (k > 0) reste[c.apportId] -= k; return { apportId: c.apportId, kg: k }; }).filter((c) => c.kg > 0);
    if (!ch.length) return { msg: `Chargez au moins une pesée du séchage ${s.numero || ''}.`, champ: `sechages.${i}.id` };
    if (!(num(x.kgPresses) > 0)) return { msg: 'Indiquez les kilos pressés (poids après séchage).', champ: `sechages.${i}.kgPresses` };
    out.push({ id: s.id, charges: ch, kgPresses: r2(num(x.kgPresses)) });
  }
  return { sechages: out };
}
// un marc de raisins séchés se presse souvent l'année suivante : les pesées de ses séchages gardent leur vendange
const sechPeseeAutreAnnee = (db, f, apportId) => (Array.isArray(f && f.sechages) ? f.sechages : []).some((x) => x && x.id && sechCharges(sechDe(db, x.id)).some((c) => c.apportId === apportId));
const sechMillesime = (db, f, charges) => { if (!(Array.isArray(f && f.sechages) && f.sechages.some((x) => x && x.id))) return ''; const A = uniq((charges || []).map((c) => opDe(db, c.apportId)).filter(Boolean).map((o) => vendangeAn(o.date))); return A.length === 1 ? String(A[0]) : ''; };
// kilos réellement mis dans le pressoir (raisins séchés à leur poids sec) : capacité agréée
const marcKgPresses = (op) => { const S = sechDuMarc(op); return S.length ? r2(marcKg(op) - sum(S, sechFraisMarc) + sum(S, (x) => num(x.kgPresses))) : marcKg(op); };
// alertes d'un marc : séchage trop court, sucres, poids sec au-dessus du poids frais
function sechMarcAlertes(db, op) {
  const out = []; sechDuMarc(op).forEach((x) => { const s = sechDe(db, x.id); if (!s) return; sechAlertes(db, s, op.date).filter((a) => a.type !== 'poids').forEach((a) => out.push(a)); const fr = sechFraisMarc(x); if (num(x.kgPresses) > fr + 0.5) out.push({ type: 'poids', msg: `${s.numero || 'Séchage'} : ${fmt(x.kgPresses)} kg pressés pour ${fmt(fr)} kg frais — à vérifier.` }); });
  return out;
}
// pesées chargées dans un marc alors qu'elles sont encore au séchage, sans séchage choisi
const sechOublies = (db, f, saufMarc) => uniq((f.charges || []).filter((c) => c && c.apportId && num(c.kg) > 0).flatMap((c) => sechages(db).filter((s) => !(f.sechages || []).some((x) => x && x.id === s.id) && sechPeseeAuSechage(db, c.apportId, { id: s.id, saufMarc }) > 0.5 && num(c.kg) > peseeReste(db, c.apportId, saufMarc) - sechPeseeAuSechage(db, c.apportId, { saufMarc }) + 0.5).map((s) => s.id)));

/* ---------- traçabilité ---------- */
// séchages passés dans un lot (son marc ou ceux de sa lignée) : [{ s, op, frais, presses, jours }]
function sechDuLot(db, R, lotId) {
  if (!sechages(db).length) return []; const L = ((R && R.lots) || {}); if (!L[lotId]) return []; const ids = new Set([lotId, ...ancestors(db, lotId)]);
  return (db.ops || []).filter((o) => sechDuMarc(o).length && (ids.has(o.parentLotId) || (o.fractions || []).some((f) => f && num(f.volL) > 0 && ids.has(f.lotId)))).sort(byDate).flatMap((op) => sechDuMarc(op).map((x) => sechLigne(db, op, x)));
}
const sechLigne = (db, op, x) => { const s = sechDe(db, x.id) || { id: x.id, numero: '', date: '' }; return { s, op, frais: sechFraisMarc(x), presses: num(x.kgPresses), jours: s.date ? sechJours(s.date, op.date) : null }; };
const SECH_ENTETES = [['Séchage'], ['Mis à sécher le', 'd'], ['Lieu'], ['Support'], ['Pesées n°'], ['Kilos frais', 'n', 0], ['Contrôles', 'n', 0], ['Sucres au dernier contrôle (g/L)', 'n', 0], ['Pressé le', 'd'], ['Durée (jours)', 'n', 0], ['Kilos pressés', 'n', 0], ['Marc n°']];
const sechLigneTable = (db, l) => { const C = sechControles(l.s).filter((c) => c.date <= l.op.date); const S = C.filter((c) => hasNum(c.sucres)).pop();
  return [l.s.numero || '', l.s.date || '', l.s.lieu || '', sechSupport(l.s.support), uniq((sechDuMarc(l.op).find((x) => x.id === l.s.id) || { charges: [] }).charges.map((c) => String(regNum(opDe(db, c.apportId) || {}) || '')).filter(Boolean)).join(', '), l.frais, C.length, S ? num(S.sucres) : '', l.op.date, l.jours === null ? '' : l.jours, l.presses, String(regNum(l.op) || '')]; };
