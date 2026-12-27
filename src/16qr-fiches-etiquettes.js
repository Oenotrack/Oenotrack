/* ============ ÉTIQUETTES QR LISIBLES SANS ŒNOTRACK (0.209.0-alpha.1) ============
   Produits (hygiène, maintenance, intrants), cuves, lots et lots finis : un seul QR code pour tous. Sur un appareil qui a Œnotrack avec cet élément,
   la page du site propose la fiche à jour ; sinon elle affiche la fiche simple écrite dans le QR (format : 10ba-qr-fiche.js).
   Ce qu'une fiche peut contenir est limité ici : jamais un stock, un prix, un livreur, un client ni une personne ; un nom connu de la base trouvé
   dans un texte (désignation d'un lot, nom de parcelle…) est remplacé par « … ».
   Réglage commun : db.settings.qrFiche = { contenu: 'fiche' | 'court', sans: { cuve, lot, produit : [informations retirées] }, par, le } ; absent = fiche
   complète. L'adresse et le mode « code seul » restent ceux des étiquettes (settings.qr, qrReglages) : sans adresse, pas de fiche possible.
   Sur l'appareil : QF_ICI_CLE = repères opaques des éléments de la base, lus par la page pour dire si la fiche à jour est ici. */
const QF_MODULE_MM = 0.4; // côté d'un carré imprimé pour qu'un téléphone lise sans peine à bout de bras
const QF_MODULE_MIN_MM = 0.3; // en dessous, beaucoup de téléphones ne lisent plus
const QF_LOTS_MAX = 8; const QF_REPERES_MAX = 20000;
// informations qu'on peut retirer (l'identifiant et le nom restent toujours) : [clé, libellé, clés du format]
const QF_INFOS = {
  cuve: [['lieu', 'Site et zone', 'sz'], ['caracs', 'Type, matière, capacité, année et n° de série', 'kmvar'], ['contenu', 'Contenu du jour : lots, volumes, appellation, couleur, millésime', 'l']],
  lot: [['designation', 'Désignation et type de vin', 'gk'], ['vin', 'Appellation, couleur, millésime, revendication', 'ecyq'], ['origine', 'Origine des raisins : crus et vos parcelles', 'u'], ['etapes', 'Étapes datées et dosage', 'ho'], ['analyses', 'Analyses : TAV, sucres, SO₂ total', 'txb'], ['allergenes', 'Allergènes', 'j']],
  produit: [['usage', 'Usage', 'w'], ['dose', 'Dose ou concentration', 'p'], ['danger', 'Dangers : mention, pictogrammes, phrases H', 'MPH'], ['protections', 'Protections à porter', 'EC'], ['secours', 'Premiers secours', 'S'], ['urgence', 'Numéro d’urgence', 'U'], ['allergenes', 'Allergènes', 'j'], ['fds', 'Lien vers la FDS du fournisseur', 'F']],
};
const qfFamille = (type) => (type === 'fini' ? 'lot' : type);
const QF_SECURITE = ['danger', 'protections', 'secours', 'urgence']; // retirées d'un produit : c'est dit

// ---------- réglage commun ----------
function qfReglage(db) {
  const s = ((db && db.settings) || {}).qrFiche; const o = s && typeof s === 'object' ? s : {}; const x = o.sans && typeof o.sans === 'object' ? o.sans : {}; const sans = {};
  Object.keys(QF_INFOS).forEach((f) => { sans[f] = QF_INFOS[f].map((i) => i[0]).filter((k) => Array.isArray(x[f]) && x[f].includes(k)); });
  return { contenu: o.contenu === 'court' ? 'court' : 'fiche', sans };
}
// s : { contenu?, sans?: { famille: [clés] } } — ce qui n'est pas envoyé est gardé, information inconnue d'une version plus récente comprise
function qfReglageSet(db, s, uid, maintenant) {
  const x = s || {}; if (x.contenu !== undefined && !['fiche', 'court'].includes(x.contenu)) return fail('Choisissez ce que contient le QR code.', { champ: 'contenu' });
  const av = db.settings && db.settings.qrFiche && typeof db.settings.qrFiche === 'object' ? db.settings.qrFiche : {}; const sans = { ...(av.sans && typeof av.sans === 'object' ? av.sans : {}) };
  Object.keys(QF_INFOS).forEach((f) => { if (!x.sans || !Array.isArray(x.sans[f])) return; const connus = QF_INFOS[f].map((i) => i[0]); sans[f] = [...connus.filter((k) => x.sans[f].includes(k)), ...(Array.isArray(sans[f]) ? sans[f] : []).filter((k) => !connus.includes(k))]; });
  db.settings = db.settings || {}; db.settings.qrFiche = { ...av, contenu: x.contenu || qfReglage(db).contenu, sans, par: uid || '', le: maintenant || new Date().toISOString() }; return okr();
}

// ---------- noms à ne jamais écrire ----------
const QF_MOTS = /[\p{L}\p{N}]+/gu; const qfMots = (s) => (String(s || '').match(QF_MOTS) || []).map((m) => norm(m));
const QF_GENERIQUES = new Set('domaine domaines maison maisons champagne champagnes chateau clos vignoble vignobles vigneron vignerons cave caves cooperative cooperatif negoce negociant viticulteur viticulteurs earl gaec scev scea sarl sas sasu sa eurl snc gfa ets etablissement etablissements societe compagnie cie groupe mr mme mlle monsieur madame pere mere fils fille filles frere freres soeur soeurs et associes de des du d la le les l aux au a en client fournisseur transports transport distillerie laboratoire'.split(' '));
const QF_VOCABULAIRE = 'blanc blanche blancs blanches rose roses rouge rouges noir noirs gris grise brut sec doux demi extra nature reserve cuvee grand grande grands premier premiere cru crus vin vins mout lot tirage taille assemblage cuve fut chai site cabernet sauvignon chardonnay meunier pinot chenin gamay syrah merlot grenache petit gros bon riche fort fleur roche mont val valle vallee cote coteau coteaux saint sainte bois pre champ champs vigne vignes'.split(' ');
let QF_NOMS = null;
function qfNoms(db) {
  if (QF_NOMS && QF_NOMS.db === db) return QF_NOMS.L; const vocab = new Set(QF_VOCABULAIRE);
  [...(db.crus || []), ...((db.lists || {}).appellations || []), ...((db.lists || {}).cepages || [])].forEach((c) => { const m = qfMots(c && (c.nom || c.label)); if (m.length === 1) vocab.add(m[0]); });
  const S = new Map(); const garder = (m) => { if (m.length && m.join('').length >= 3 && !(m.length === 1 && vocab.has(m[0]))) S.set(m.join(' '), m); };
  const societe = (nom) => { const m = qfMots(String(nom || '').replace(/\([^)]*\)/g, ' ')); if (m.length > 1) garder(m); let c = m.slice(); while (c.length && QF_GENERIQUES.has(c[0])) c = c.slice(1); while (c.length && QF_GENERIQUES.has(c[c.length - 1])) c = c.slice(0, -1); if (c.length) garder(c); };
  const personne = (prenom, nom) => { const p = qfMots(prenom); const n = qfMots(nom); if (p.length && n.length) { garder([...p, ...n]); garder([...n, ...p]); } if (n.length) garder(n); };
  (db.apporteurs || []).forEach((a) => { if (!a) return; societe(a.nom); if (typeof a.contact === 'string') { const m = qfMots(a.contact); if (m.length <= 4) societe(a.contact); if (m.length > 1 && m.length <= 4 && m[m.length - 1].length >= 4) garder(m.slice(-1)); } });
  (db.operateurs || []).forEach((o) => { if (o) personne(o.prenom, o.nom); });
  (db.utilisateurs || []).forEach((u) => { const m = qfMots(u && u.nom); if (m.length > 1) { garder(m); garder(m.slice(1)); } else garder(m); });
  (db.parcelles || []).forEach((p) => { if (p && p.bailleur) societe(p.bailleur); });
  const L = [...S.values()].sort((a, b) => b.length - a.length); QF_NOMS = { db, L }; return L;
}
// texte sans les noms connus : { texte, masque }
function qfSansNoms(db, texte) {
  const s = String(texte == null ? '' : texte); const M = []; let m; QF_MOTS.lastIndex = 0; while ((m = QF_MOTS.exec(s))) M.push({ a: m.index, b: m.index + m[0].length, n: norm(m[0]) }); if (!M.length) return { texte: s, masque: false };
  const Z = []; let i = 0; const N = qfNoms(db); while (i < M.length) { const x = N.find((c) => c.length <= M.length - i && c.every((w, k) => M[i + k].n === w)); if (x) { Z.push([M[i].a, M[i + x.length - 1].b]); i += x.length; } else i += 1; }
  if (!Z.length) return { texte: s, masque: false }; let out = ''; let p = 0; Z.forEach(([a, b]) => { out += `${s.slice(p, a)}…`; p = b; }); return { texte: (out + s.slice(p)).replace(/…(?:[\s&,;/-]*…)+/g, '…'), masque: true };
}

// ---------- données d'un élément ----------
const qfCouleur = (db, id) => ({ blanc: 'B', rose: 'R', rouge: 'N' }[id] || '');
const qfPart = (m) => Object.keys(m || {}).map((k) => [k, m[k]]).filter((x) => x[1] >= 0.01).sort((a, b) => b[1] - a[1]);
function qfMillesime(db, R, lotId) {
  const l = R.lots[lotId] || {}; if (/^\d{4}$/.test(String(l.millesime || ''))) return String(l.millesime); const M = qfPart(composition(db, R, lotId).millesimes); if (M.length === 1 && /^\d{4}$/.test(M[0][0]) && l.millesime !== 'NV') return M[0][0]; return l.millesime === 'NV' || M.length > 1 ? 'NV' : '';
}
const qfAppellation = (db, R, lotId) => { const A = lotAppellations(db, R, lotId).filter((x) => x.label && x.part >= 0.01); return A.length && A[0].part >= 0.5 ? A[0].label : ''; };
function qfCuve(db, R, c) {
  const z = contZoneId(db, c); const site = (db.sites || []).find((s) => s && s.id === c.siteId); const zone = site ? (site.zones || []).find((x) => x && x.id === z) : null; const b = (db.baremes || []).find((x) => x && x.contenantId === c.id && x.meta && x.meta.numeroSerie && !x.archive);
  const lib = (k, id) => (id && (db.lists[k] || []).some((x) => x.id === id) ? lbl(db, k, id) : '');
  const v = { n: c.nom, s: site ? site.nom : '', z: zone ? zone.label || zone.nom : '', k: lib('typesContenant', c.type), m: lib('matieres', c.matiere), v: num(c.volMax) > 0 ? String(r2(c.volMax)) : '', a: /^\d{4}$/.test(String(c.annee || '')) ? String(c.annee) : '', r: b ? b.meta.numeroSerie : '' };
  if (!contEstCadre(db, c)) { // le vin est dans les compartiments, chacun a son étiquette
    const P = contParts(R, c.id).filter((p) => p.vol > 0.5).sort((x, y) => y.vol - x.vol); const q = typeof liqEnContenant === 'function' ? liqEnContenant(R, c.id) : null;
    v.l = P.slice(0, QF_LOTS_MAX).map((p) => { const l = R.lots[p.lotId] || {}; return [l.code || '?', String(r2(p.vol)), qfCouleur(db, l.couleur), qfMillesime(db, R, p.lotId), qfAppellation(db, R, p.lotId)]; });
    if (P.length > QF_LOTS_MAX) v.l[QF_LOTS_MAX - 1] = [`+ ${P.length - QF_LOTS_MAX + 1}`, String(r2(sum(P.slice(QF_LOTS_MAX - 1), (p) => p.vol)))];
    if (!v.l.length && q) v.l = [[q.code || '?', String(r2(q.remaining))]]; if (!v.l.length) v.l = [['']];
  }
  return v;
}
// étapes datées de l'origine d'un lot (opérations de ses lots d'origine et la sienne) : jamais le livreur, le client ni l'opérateur
function qfEtapes(db, R, type, id) {
  const T = traceChaine(db, R, { type, id }); const S = new Set([...T.amont, ...T.base]); const L = T.lots.filter((l) => S.has(l.id)); const op = (l) => (db.ops || []).find((o) => o && o.id === l.opId); const E = {};
  const noter = (k, d) => { if (!isoValide(String(d || ''))) return; const x = E[k] || (E[k] = [d, d]); if (d < x[0]) x[0] = d; if (d > x[1]) x[1] = d; };
  L.forEach((l) => { const o = op(l); if (!o) return; if (o.type === 'pressurage') { (o.charges || []).forEach((c) => { const a = (db.ops || []).find((y) => y && y.id === c.apportId); if (a) noter('v', a.date); }); if (o.sousType !== 'encuvage') noter('p', o.date); }
    else if (o.type === 'entree_mout' || (o.type === 'reprise' && !o.lie && !o.remise && receptionOrigineDe(o) === 'achat')) noter('r', o.date); else if (o.type === 'assemblage' && ['assemblage', 'vin_reserve'].includes(l.type) && o.sousType !== 'lot_cuve') noter('a', o.date);
    else if (o.type === 'tirage') noter(estMise(o) ? 'm' : 't', o.date); });
  if (type === 'fini') { const f = (db.lotsFinis || []).find((x) => x && x.id === id); if (f && !f.mise && !f.sansDegorgement && !f.reception) noter('d', f.date); const H = T.habillages.filter((h) => h.type === 'habillage' && h.source && h.source.type === 'fini' && h.source.id === id).map((h) => h.date).sort(); if (H.length) { noter('e', H[0]); noter('e', H[H.length - 1]); } }
  const c = (d) => d.slice(2).replace(/-/g, ''); return ['v', 'p', 'r', 'a', 't', 'm', 'd', 'e'].filter((k) => E[k]).map((k) => (E[k][0] === E[k][1] ? [k, c(E[k][0])] : [k, c(E[k][0]), c(E[k][1])]));
}
// crus, et le nom des parcelles de l'exploitation seulement (celles d'un livreur : le cru, jamais la parcelle)
function qfOrigine(db, R, lotId) {
  const C = composition(db, R, lotId); const crus = qfPart(C.crus).filter((x) => x[0] !== '?'); const reg = drReglage(db); const par = {};
  qfPart(C.parcelles).forEach(([k]) => { const p = (db.parcelles || []).find((x) => x && x.id === k); if (!p || (p.apporteurId && !drEstPropre(db, p.apporteurId, reg))) return; const n = qfSansNoms(db, p.nom || p.lieuDit || ''); if (n.texte && !n.masque) (par[p.cruId || ''] = par[p.cruId || ''] || []).push(n.texte); });
  const nom = (id) => ((db.crus || []).find((x) => x && x.id === id) || {}).nom || ''; const L = crus.map(([id, part]) => (nom(id) ? `${nom(id)} ${Math.round(part * 100)} %${par[id] ? ` (${par[id].slice(0, 4).join(', ')})` : ''}` : '')).filter(Boolean);
  return L.length > 6 ? `${L.slice(0, 6).join(', ')}, …` : L.join(', ');
}
// allergènes des intrants du lot, de ses lots d'origine et des liqueurs reçues ; sulfites aussi d'après le SO₂ ajouté ou mesuré (plus de 10 mg/L)
function qfAllergenes(db, R, type, id, so2) {
  const P = rtPerimetre(db, R, type === 'fini' ? { type: 'finis', finis: [id] } : { type: 'lots', ids: [id] }, { amont: true }); const A = new Set(); if (P.ok) { P.finis = type === 'fini' ? P.finis.filter((f) => f.id === id) : []; rtCommun(db, R, P).apps.forEach((a) => { const p = (db.produits || []).find((x) => x && x.id === a.produitId); if (!p) return; allergenesDe(p).forEach((x) => A.add(x)); if (String(p.so2 || '').trim() && so2Teneur(p) > 0) A.add('sulfites'); }); }
  if (so2 > 10) A.add('sulfites'); const L = ALLERGENES.map((x) => x[0]).filter((x) => A.has(x)); return L.length ? L.join(',') : '-';
}
function qfLot(db, R, type, id) {
  const f = type === 'fini' ? (db.lotsFinis || []).find((x) => x && x.id === id) : null; const lotId = f ? f.sourceLotId : id; const l = R.lots[lotId] || lotById(db, lotId) || {}; const x = f || l; const q = qualifList(db).find((y) => y.id === x.qualif);
  const v = { n: x.code, g: x.designation, k: f ? '' : LOT_TYPES[l.type] || '', c: qfCouleur(db, x.couleur || l.couleur), y: R.lots[lotId] ? qfMillesime(db, R, lotId) : '', e: R.lots[lotId] ? qfAppellation(db, R, lotId) : '', q: q && q.id !== 'conv' ? qualifAffiche(q) : '' };
  if (!R.lots[lotId]) return v; v.u = qfOrigine(db, R, lotId); v.h = qfEtapes(db, R, type, id); const dose = f && hasNum(f.dosageGL) ? num(f.dosageGL) : null; if (dose !== null) v.o = String(r2(dose));
  const V = essaiDernieresLot(db, lotId); let der = ''; [['t', 'tav'], ['x', 'sucres'], ['b', 'so2t']].forEach(([k, p]) => { const a = V[p]; if (!a || !(a.v >= 0) || (k === 'x' && dose !== null)) return; const d = isoValide(String(a.date || '')) ? a.date.slice(2).replace(/-/g, '') : ''; v[k] = `${r2(a.v)}${d && d !== der ? `@${d}` : ''}`; if (d) der = d; }); // sucres du vin avant dosage : le dosage les remplace
  v.j = qfAllergenes(db, R, type, id, V.so2t ? V.so2t.v : 0); return v;
}
const QF_EPI = { gants: 'g', lunettes: 'l', visiere: 'v', masque: 'm', tablier: 't', bottes: 'b' };
// lien de partage d'un Drive : c'est le document de l'exploitation, pas la page du fournisseur
const QF_PARTAGES = /(^|\.)(google\.com|goo\.gl|dropbox\.com|dropboxusercontent\.com|onedrive\.live\.com|1drv\.ms|sharepoint\.com|icloud\.com|box\.com|wetransfer\.com|we\.tl)$/;
const qfFds = (u) => { const a = u ? qfAdresseSure(typeof lienNorm === 'function' ? lienNorm(u) : u) : null; return a && !QF_PARTAGES.test(a.hote) && /^https:\/\//i.test(typeof lienNorm === 'function' ? lienNorm(u) : u) ? a.url.replace(/^https:\/\//, '') : ''; };
function qfProduit(db, dom, p) {
  const D = lpDomaine(dom); const epi = p.epi || []; const autres = epi.filter((x) => !QF_EPI[x]).map((x) => hygLib(HYG_EPI, x).replace(/;/g, ',')); const cont = (v) => String(v || '').trim();
  const v = { n: D === 'hygiene' ? hygNomAffiche(p, 'fr') : p.nom, M: p.mention === 'danger' ? 'D' : p.mention === 'attention' ? 'A' : '', P: (p.pictos || []).map((x) => (/^SGH0([1-9])$/.exec(x) || ['', ''])[1]).sort().join(''), H: p.phrasesH, E: [epi.map((x) => QF_EPI[x] || '').join(''), ...autres].join(';'), C: p.epiConditions, S: p.secours, U: p.urgence, F: qfFds(p.fdsUrl) };
  if (v.E === '') delete v.E;
  if (D === 'hygiene') { v.w = p.type ? hygLib(HYG_TYPES, p.type) : ''; v.p = [hygPlage(p), cont(p.contact)].filter(Boolean).join(' ; '); }
  else if (D === 'maintenance') v.w = cont(p.usage) || (p.nature ? hygLib(PMAINT_NATURES, p.nature) : '');
  else { v.w = p.famille ? hygLib(lpFamillesIntrants(), p.famille) : CATEGORIES[p.categorie] || ''; v.p = cont(p.doseEmploi); const A = allergenesDe(p); v.j = A.length ? A.join(',') : p.allergenesAucun ? '-' : ''; }
  return v;
}

/* ---------- élément → fiche ----------
   cible : { type: cuve | lot | fini | produit, id, domaine? } ; sans : informations retirées → { fiche, masques [clés], coupes [clés] } ou null (supprimé) */
function qfFiche(db, R, cible, sans, jour) {
  const { type, id } = cible; let v = null; if (type === 'cuve') { const c = (db.contenants || []).find((x) => x && x.id === id); v = c ? qfCuve(db, R, c) : null; }
  else if (type === 'produit') { const p = lpProduit(db, cible.domaine, id); v = p ? qfProduit(db, cible.domaine, p) : null; }
  else { const x = type === 'fini' ? (db.lotsFinis || []).find((y) => y && y.id === id) : R.lots[id] || lotById(db, id); v = x ? qfLot(db, R, type, id) : null; }
  if (!v) return null; const S = new Set(sans || []); QF_INFOS[qfFamille(type)].filter((i) => S.has(i[0])).forEach((i) => i[2].split('').forEach((k) => { delete v[k]; }));
  // crus et appellations viennent des listes officielles : « Saint-Martin-d’Ablois » reste entier même si un opérateur s'appelle Martin
  const masques = []; const net = (k, t) => { const r = qfSansNoms(db, t); if (r.masque && !masques.includes(k)) masques.push(k); return r.texte; };
  ['n', 'g', 's', 'z', 'k', 'm', 'r', 'q', 'w', 'p', 'H', 'E', 'C', 'S', 'U'].forEach((k) => { if (typeof v[k] === 'string' && v[k]) v[k] = net(k, v[k]); }); if (v.l) v.l = v.l.map((x) => x.map((y, i) => (i === 0 ? net('l', y) : y)));
  Object.keys(v).forEach((k) => { if (v[k] === '' || v[k] === undefined || v[k] === null) delete v[k]; }); if (!qfPropre(v.n, 120)) v.n = '?';
  const F = { type, date: jour || todayISO(), v }; return { fiche: F, masques, coupes: Object.keys(v).filter((k) => qfTropLong(F, k)) };
}

/* ---------- textes des QR codes ---------- */
const QR_LOT_PREFIXE = 'OENOTRACK:LOT:'; const QR_FINI_PREFIXE = 'OENOTRACK:FINI:';
const qfLien = (c) => (c.type === 'produit' ? `produit=${encodeURIComponent(lpQrId(c.domaine, c.id))}` : `${c.type}=${encodeURIComponent(c.id)}`);
// adresse de la petite page, à côté d'Œnotrack en ligne
function qfPageAdresse(base) { try { const u = new URL(String(base || '').trim()); if (!/\/$/.test(u.pathname) && !/\.[a-z0-9]+$/i.test(u.pathname)) u.pathname += '/'; const p = new URL('qr.html', u); p.search = ''; p.hash = ''; return p.href; } catch (e) { return ''; } }
const qfCourt = (db, c, baseDefaut) => { if (c.type === 'cuve') return qrTexteCuve(db, c.id, baseDefaut); if (c.type === 'produit') return lpQrTexte(db, c.domaine, c.id, baseDefaut); const q = qrReglages(db); const base = q.base || baseDefaut || ''; return q.mode === 'lien' && qrBaseValide(base) ? `${base.trim().replace(/#.*$/, '')}#${qfLien(c)}` : `${c.type === 'fini' ? QR_FINI_PREFIXE : QR_LOT_PREFIXE}${c.id}`; };
// une fiche demande une adresse (réglage « lien » et adresse valable) ; « code seul » : le QR d'avant
const qfPossible = (db, baseDefaut) => { const q = qrReglages(db); return q.mode === 'lien' && qrBaseValide(q.base || baseDefaut || ''); };
// → { texte, fiche (null = QR court), masques, coupes }
function qfTexte(db, R, cible, baseDefaut, o) {
  const x = o || {}; const court = { texte: qfCourt(db, cible, baseDefaut), fiche: null, masques: [], coupes: [] }; const r = qfReglage(db); if ((x.contenu || r.contenu) !== 'fiche' || !qfPossible(db, baseDefaut)) return court;
  const f = qfFiche(db, R, cible, x.sans || r.sans[qfFamille(cible.type)], x.jour); if (!f) return court; const texte = `${qfPageAdresse(qrReglages(db).base || baseDefaut)}#${qfFragment(qfLien(cible), f.fiche)}`;
  try { qfMatrice(texte); } catch (e) { return court; } return { texte, ...f }; // trop long pour un QR code : le court
}
// dessin : chiffres serrés et correction moyenne pour une fiche, correction forte pour un QR court (comme avant)
const qfEstFiche = (texte) => /#[^#]*&f=\d{12,}$/.test(String(texte || ''));
const qfOptions = (texte) => (qfEstFiche(texte) ? { niveau: 'M', chiffres: true } : { niveau: 'Q' });
// matrices gardées : une planche affiche, mesure et imprime les mêmes
const QF_MATRICES = new Map();
function qfMatrice(texte) { let q = QF_MATRICES.get(texte); if (!q) { q = qrMatrice(texte, qfOptions(texte)); if (QF_MATRICES.size > 600) QF_MATRICES.clear(); QF_MATRICES.set(texte, q); } return q; }
// côté imprimé (mm, marge blanche comprise) conseillé et le plus petit qui se lise encore
function qfTaille(texte) { const n = qfMatrice(texte).taille + 8; return { carres: n, conseille: Math.ceil(n * QF_MODULE_MM), mini: Math.ceil(n * QF_MODULE_MIN_MM) }; }
// étiquette de côté « mm » pour ce QR : '' (lisible), 'petit' (à essayer avant d'en imprimer beaucoup), 'illisible'
const qfLisible = (texte, mm) => { const t = qfTaille(texte); return mm >= t.conseille - 0.5 ? '' : mm >= t.mini ? 'petit' : 'illisible'; };

/* ---------- lecture d'un QR ou d'un lien ---------- */
// lien vers un lot ou un lot fini (…#lot=…, …#fini=…) → { type, id } ou null
const lienLotLire = (hash) => { const m = /(?:^|&)(lot|fini)=([^&]+)/.exec(String(hash || '').replace(/^#/, '')); if (!m) return null; try { const id = decodeURIComponent(m[2]); return /^[\w.-]{1,80}$/.test(id) ? { type: m[1], id } : null; } catch (e) { return null; } };
// étiquette d'Œnotrack avec une fiche ou d'un lot → { type, id, domaine?, fiche?, erreur? } ; null : autre QR (les lecteurs d'avant s'en chargent)
function qfQrLire(texte) {
  const s = String(texte || '').trim(); const M = s.toUpperCase(); for (const [p, type] of [[QR_LOT_PREFIXE, 'lot'], [QR_FINI_PREFIXE, 'fini']]) if (M.startsWith(p)) { const id = s.slice(p.length).trim(); return /^[\w.-]{1,80}$/.test(id) ? { type, id } : null; }
  try { const h = new URL(s).hash; const r = qfLireFragment(h); if (!r || (r.erreur === 'sans' && !['lot', 'fini'].includes(r.type))) return null; const x = { type: r.type, id: r.id }; if (r.type === 'produit') { x.domaine = LP_QR_DOM[r.domaine]; x.id = r.id.slice(2); } if (r.fiche) x.fiche = r.fiche; else if (r.erreur !== 'sans') x.erreur = r.erreur; return x; } catch (e) { return null; }
}
// nom d'un élément dans cette base, tel qu'une étiquette l'écrirait ('' : absent)
const qfNomDe = (db, c, x) => qfPropre(qfCouper(qfSansNoms(db, c.type === 'produit' && lpDomaine(c.domaine) === 'hygiene' ? hygNomAffiche(x, 'fr') : x.nom || x.code).texte, 120), 120) || '?';
const qfElement = (db, c) => (c.type === 'cuve' ? (db.contenants || []).find((y) => y && y.id === c.id) : c.type === 'produit' ? lpProduit(db, c.domaine, c.id) : c.type === 'fini' ? (db.lotsFinis || []).find((y) => y && y.id === c.id) : lotById(db, c.id)) || null;
const qfNomIci = (db, c) => { const x = qfElement(db, c); return x ? qfNomDe(db, c, x) : ''; };
// étiquette lue ici : 'ici' (même élément), 'autre' (identifiant connu, autre nom : autre exploitation ou nom changé), 'absent'
function qfEtatIci(db, c) { const n = qfNomIci(db, c); if (!n) return 'absent'; return !c.fiche || norm(n) === norm(c.fiche.v.n) ? 'ici' : 'autre'; }
// repères de cet appareil, pour la page du site
function qfReperes(db) {
  const L = []; const p = (type, x, domaine) => { if (x && x.id && L.length < QF_REPERES_MAX) L.push(qfRepere(type, domaine ? lpQrId(domaine, x.id) : x.id, qfNomDe(db, { type, domaine }, x))); };
  (db.contenants || []).forEach((c) => p('cuve', c)); ['hygiene', 'maintenance', 'intrants'].forEach((d) => lpProduits(db, d).forEach((x) => p('produit', x, d)));
  (db.lotsFinis || []).slice().reverse().forEach((f) => p('fini', f)); (db.lots || []).slice().reverse().forEach((l) => p('lot', l)); return L.join(' ');
}
