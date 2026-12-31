/* ============ PARTENAIRES EN CAF INDIVIDUELLE — « CAFI » (0.216.0-alpha.1) ============
   Choix validé (27/12/2026) : CAFI = la colonne « CAF individuelle » de l'eDR du Comité Champagne. Le vigneron livre ses raisins, la maison les
   presse et les vinifie à part pour lui ; ses moûts, ses vins et ses flacons restent à lui. La CAF collective reste saisie à la main.
     apporteurs[].cafi = { actif, depuis (année des vendanges), jusqua (année ou null) } : les campagnes hors de ces bornes ne changent pas ;
     apporteurs[].cafiAchetees = [ids d'opérations] : livraisons de ces années qui vous ont quand même été vendues ;
     declarationsRecolte[].champagne.cafLivreurs = { [partenaire]: { [clé du récapitulatif]: { i } } } : valeur corrigée à la main.
   Une livraison en CAF individuelle n'est ni votre récolte, ni un achat : hors des kilos vendus de l'eDR du livreur (16yi), des lignes G et H de son
   relevé (16yh), des contrats d'achat (16yg, sauf rattachement fait à la main) et de la déclaration de production (16yj). La règle elle-même — façon
   de remplir la colonne, qui déclare — n'a été lue dans aucun texte : chaque écran le dit « à vérifier ».
   Un partenaire coché comme votre exploitation (settings.recolte.propres) le reste : ses kilos en CAF sont alors proposés dans votre eDR.
   Une version antérieure garde ces champs et compte ces livraisons comme vendues. */
const CAFI_ROLE = 'CAF individuelle (CAFI)';
const CAFI_AIDE = 'Il vous livre ses raisins, vous les pressez et les vinifiez à part pour lui : ses moûts, ses vins et ses flacons restent à lui.';
const CAFI_VERIFIER = 'À vérifier auprès du Comité Champagne : la façon de déclarer une CAF individuelle n’est écrite dans aucun texte lu par Œnotrack.';
const CAFI_LIGNE = 'CAF individuelle, ligne à vérifier';
const cafiDe = (a) => (a && a.cafi && typeof a.cafi === 'object' && a.cafi.actif ? a.cafi : null);
const cafiEnCampagne = (a, an) => { const c = cafiDe(a); return !!c && (!num(c.depuis) || num(an) >= num(c.depuis)) && (!num(c.jusqua) || num(an) <= num(c.jusqua)); };
// → { cafi } | { cafi: null } (décoché) | { msg, champ }
function cafiNorm(s, ex) {
  if (!s || !s.actif) return { cafi: null }; const an = (v) => { const t = String(v == null ? '' : v).trim(); return !t ? null : /^\d{4}$/.test(t) && +t >= 1990 && +t <= 2100 ? +t : NaN; };
  const depuis = an(s.depuis); const jusqua = an(s.jusqua); if (Number.isNaN(depuis)) return { msg: 'Année des vendanges invalide (ex. 2026).', champ: 'cafi.depuis' }; if (Number.isNaN(jusqua)) return { msg: 'Année des vendanges invalide (ex. 2026).', champ: 'cafi.jusqua' };
  const d = depuis || caCampagneDe(todayISO()); if (jusqua && jusqua < d) return { msg: 'La dernière année est avant la première.', champ: 'cafi.jusqua' };
  return { cafi: { ...((ex && ex.cafi) || {}), actif: true, depuis: d, jusqua: jusqua || null } };
}
// livraison (pesée, entrée de moûts) d'un partenaire faite en CAF individuelle
function cafiLivraison(db, pid, o) {
  if (!pid || !o || !isoOK(o.date) || estVenteRaisins(o)) return false; const ct = ctCasPartenaire(o, pid); if (ct) return ct === 'cafi'; /* 0.218.0-alpha.1 : pressé chez un tiers, le cas choisi à l'entrée l'emporte */ const a = (db.apporteurs || []).find((x) => x && x.id === pid); if (!cafiDe(a)) return false;
  return cafiEnCampagne(a, caCampagneDe(o.date)) && !(Array.isArray(a.cafiAchetees) && a.cafiAchetees.includes(o.id));
}
// livraison qui vous a été vendue malgré la CAF individuelle, ou l'inverse
function cafiAcheteeRegler(db, pid, opId, achetee) {
  const a = (db.apporteurs || []).find((x) => x && x.id === pid); if (!cafiDe(a)) return fail('Ce partenaire n’est pas en CAF individuelle.'); if (!(db.ops || []).some((o) => o && o.id === opId)) return fail('Livraison introuvable.');
  const av = a.cafiAchetees; const L = (Array.isArray(av) ? av : []).filter((x) => x !== opId); if (achetee) L.push(opId); if (L.length) a.cafiAchetees = L; else delete a.cafiAchetees;
  // 0.222 : le compte du partenaire suit (pressurages de cette pesée, ou entrée de moûts) ; refusé s'il devenait négatif
  const o = opDe(db, opId); const S = o.type === 'apport' ? cafiMarcsDe(db, opId) : pcOpCompteActif(o) ? [o] : []; const cm = db.comptesMouvements; const ca = db.comptesAttributions; const r = cafiMarcsSuivre(db, S, '');
  if (!r.ok) { db.comptesMouvements = cm; db.comptesAttributions = ca; if (av) a.cafiAchetees = av; else delete a.cafiAchetees; } return r.ok ? okr() : r;
}
// livraisons d'un partenaire dans une campagne : [{ opId, kind, date, num, kg, volL, quoi, cafi }]
function cafiLivraisons(db, pid, an) {
  const D = new Map((db.ops || []).map((o) => [o && o.id, o]));
  return caReceptions(db, an).filter((r) => r.partenaireId === pid && r.kind !== 'vin').map((r) => ({ opId: r.opId, kind: r.kind, date: r.date, num: r.num, kg: num(r.kg), volL: num(r.volL), quoi: [r.cepageIds.map((c) => lbl(db, 'cepages', c)).join(', '), r.cruIds.map((c) => cruName(db, c)).join(', ')].filter(Boolean).join(' · '), cafi: cafiLivraison(db, pid, D.get(r.opId)) }));
}
const cafiCampagnes = (db, pid) => uniq(caReceptions(db).filter((r) => r.partenaireId === pid && r.kind !== 'vin').map((r) => r.campagne)).sort((a, b) => b - a);
// lots qui contiennent ses raisins ou ses moûts : [{ id, code, part, vol, nb }] ; part < 1 : mélangé avec d'autres, à vérifier
const CAFI_PART_SEULE = 0.999;
function cafiLots(db, R, pid) { const a = (db.apporteurs || []).find((x) => x && x.id === pid); return traceOrigin(db, R, 'apporteur', pid).lots.filter((r) => (r.vol > 0.5 || r.bottles > 0) && Object.keys(composition(db, R, r.lot.id).millesimes || {}).some((m) => !(num(m) > 0) || cafiEnCampagne(a, num(m)))).map((r) => ({ id: r.lot.id, code: r.lot.code || '', designation: r.lot.designation || '', part: r.share, vol: r.vol, nb: r.bottles || 0, melange: r.share < CAFI_PART_SEULE })); }
// partenaires en CAF individuelle qui ont livré dans la campagne : [{ pid, nom, kg, moutL, propre }]
function cafiResume(db, an) {
  const par = {}; const O = new Map((db.ops || []).map((o) => [o && o.id, o])); const reg = drReglage(db);
  caReceptions(db, an).forEach((r) => { if (r.kind === 'vin' || !cafiLivraison(db, r.partenaireId, O.get(r.opId))) return; const x = par[r.partenaireId] || (par[r.partenaireId] = { pid: r.partenaireId, nom: apporteurName(db, r.partenaireId), kg: 0, moutL: 0, n: 0, propre: drEstPropre(db, r.partenaireId, reg) }); x.kg += num(r.kg); x.moutL += num(r.volL); x.n += 1; });
  return Object.values(par).sort((a, b) => frCompareNum(a.nom, b.nom));
}
const cafiResumeTexte = (L) => L.map((x) => `${x.nom} (${[x.kg ? `${fmt(Math.round(x.kg))} kg` : '', x.moutL ? `${drHLTexte(x.moutL)} hL` : ''].filter(Boolean).join(', ')})`).join(' ; ');
// lignes d'un produit dans le relevé remis au livreur : ce qui est en CAF individuelle n'est ni vendu (G), ni un moût vendu (H)
function cafiReleveLignes(v, p) {
  const c = p.cafi || { kg: 0, moutL: 0 }; const reste = (tot, x) => tot > 0 && (!(x > 0) || tot > x + 0.5);
  return uniq([reste(p.kg, c.kg) ? v.ligneRaisins : '', reste(p.moutL, c.moutL) ? v.ligneMouts : '', p.cafi ? CAFI_LIGNE : ''].filter(Boolean));
}
// valeur corrigée à la main dans la déclaration de récolte (vide = retour à la valeur proposée)
function edrDeclCafLivreur(db, id, pid, cle, valeur, uid) {
  const d = drDeclDe(db, id); const m = drModifiable(d); if (m) return m; if (!(db.apporteurs || []).some((a) => a && a.id === pid)) return fail('Partenaire introuvable.');
  d.champagne = { ...(d.champagne || {}) }; const T = { ...(d.champagne.cafLivreurs || {}) }; const C = { ...(T[pid] || {}) };
  if (valeur === '' || valeur === null || valeur === undefined) delete C[cle]; else { if (!hasNum(valeur) || num(valeur) < 0) return fail('Quantité invalide (kg).', { champ: `cafl:${pid}:${cle}` }); C[cle] = { i: Math.round(num(valeur)) }; }
  if (Object.keys(C).length) T[pid] = C; else delete T[pid]; if (Object.keys(T).length) d.champagne.cafLivreurs = T; else delete d.champagne.cafLivreurs; drTouche(d, uid); return okr();
}
