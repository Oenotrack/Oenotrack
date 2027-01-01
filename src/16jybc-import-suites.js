/* ============ IMPORT EN NOMBRE, SUITES (0.226) ============
   Ajouts à l'import depuis un tableur (16jyb : titres reconnus, revue à cocher, tout ou rien) — aucun champ nouveau dans la base :
   - correspondance des colonnes retenue d'un import à l'autre, sur cet appareil : titre de colonne → champ choisi (ou « non reprise »), et
     unité corrigée à la main (impMemo…) ; gardée par l'interface (oenotrack-import-colonnes), jamais une valeur du tableur ;
   - contenants : essence, origine du bois, chauffe, grain et premier vin d'un fût ; compartiments d'un belon, d'une citerne, d'une cuve à étages
     (une seule cellule : « 60 / 40 », « Avant 60 hL ; Arrière 40 hL ») ;
   - partenaires, option coopérative active seulement : parts sociales (nombre, jamais leur valeur) et engagement de l'associé ;
   - barèmes de jaugeage : une ligne par hauteur, plusieurs cuves dans la même feuille. */
const IMP_LIGNES_BAREMES = 20000;
const impLignesMax = (sorte) => (sorte === 'baremes' ? IMP_LIGNES_BAREMES : IMP_LIGNES_MAX);
{ const L = IMP_CHAMPS.contenants; const i = L.findIndex((c) => c.id === 'notes');
  L.splice(i, 0,
    { id: 'essence', label: 'Essence du bois', ex: '', mots: 'essence|essence bois|bois|type bois|wood' },
    { id: 'origine', label: 'Origine du bois', ex: '', mots: 'origine bois|origine|foret|forets|provenance bois|provenance' },
    { id: 'chauffe', label: 'Chauffe', ex: '', mots: 'chauffe|type chauffe|brulage|bousinage|toast|toasting' },
    { id: 'grain', label: 'Grain', ex: '', mots: 'grain|type grain|grain bois' },
    { id: 'premierVin', label: 'Premier vin (année)', court: 'Premier vin', ex: '', mots: 'premier vin|1er vin|annee premier vin|annee 1er vin|millesime premier vin|millesime 1er vin|nombre vins|nb vins|age fut|age|vins' },
    { id: 'comps', label: 'Compartiments', ex: '', mots: 'compartiments|compartiment|capacite compartiments|volume compartiments|volumes compartiments' });
}
// seulement avec l'option coopérative (Paramètres › Partenaires)
const IMP_CHAMPS_COOP = [
  { id: 'partsNb', label: 'Parts sociales (nombre)', ex: '', mots: 'parts sociales|nombre parts|nb parts|parts|n parts|nombre parts sociales' },
  { id: 'partsCat', label: 'Catégorie de parts', ex: '', mots: 'categorie parts|type parts|nature parts' },
  { id: 'engType', label: 'Engagement', ex: '', mots: 'engagement|type engagement|engagement apport|nature engagement' },
  { id: 'engSurface', label: 'Surface engagée (ha)', ex: '', mots: 'surface engagee|surface engagement|superficie engagee|ha engages|hectares engages' },
  { id: 'engDuree', label: 'Durée de l’engagement (années)', ex: '', mots: 'duree engagement|engagement annees|annees engagement|duree engagement annees' },
  { id: 'engDebut', label: 'Début de l’engagement', ex: '', mots: 'debut engagement|date debut engagement|engagement debut|date engagement' },
  { id: 'engEcheance', label: 'Échéance de l’engagement', ex: '', mots: 'echeance engagement|fin engagement|date fin engagement|engagement echeance|date echeance engagement' },
];
const impCoop = (sorte, db) => sorte === 'partenaires' && !!db && caCoopActif(db);
const impChamps = (sorte, db) => (impCoop(sorte, db) ? [...IMP_CHAMPS.partenaires, ...IMP_CHAMPS_COOP] : IMP_CHAMPS[sorte] || []);

/* ---------- correspondance des colonnes retenue ----------
   mem = { [sorte]: { cols: { [titre simplifié]: 'champ' | 'champ|champ' (colonne reprise deux fois) | '' }, unites: { [champ]: unité }, le } } ; un titre seulement, jamais son contenu */
const IMP_MEMO_MAX = 120;
const impMemoTitre = (t) => impMots(t).join(' ').slice(0, 80);
function impMemoNorm(x) {
  const out = {}; if (!x || typeof x !== 'object') return out;
  [...IMP_SORTES].forEach((s) => { const m = x[s]; if (!m || typeof m !== 'object') return; const ok = new Set([...(IMP_CHAMPS[s] || []), ...(s === 'partenaires' ? IMP_CHAMPS_COOP : [])].map((c) => c.id)); const cols = {};
    Object.keys(m.cols && typeof m.cols === 'object' ? m.cols : {}).slice(-IMP_MEMO_MAX).forEach((t) => { const c = m.cols[t]; if (!t || typeof c !== 'string') return; const C = c.split('|').filter((x) => ok.has(x)); if (!c || C.length) cols[t] = C.join('|'); }); const unites = {}; Object.keys(m.unites && typeof m.unites === 'object' ? m.unites : {}).forEach((k) => { if (ok.has(k) && typeof m.unites[k] === 'string' && m.unites[k].length < 6) unites[k] = m.unites[k]; });
    if (Object.keys(cols).length) out[s] = { cols, unites, le: String(m.le || '') }; });
  return out;
}
// ce que cet import apprend : chaque titre non vide et les champs qu'il remplit, ou « non reprise »
function impMemoGarder(mem, sorte, titres, corr, le) {
  const M = impMemoNorm(mem); const a = M[sorte] || { cols: {}, unites: {} }; const cols = { ...a.cols }; const par = {}; Object.keys((corr || {}).cols || {}).forEach((k) => { const i = corr.cols[k]; if (i >= 0) par[i] = par[i] ? `${par[i]}|${k}` : k; });
  (titres || []).forEach((t, i) => { const k = impMemoTitre(t); if (!k) return; delete cols[k]; cols[k] = par[i] || ''; });
  return impMemoNorm({ ...M, [sorte]: { cols, unites: { ...a.unites, ...((corr || {}).unites || {}) }, le: le || '' } });
}
/* réglages de départ corrigés par ce qui a été retenu → { ...depart, memo: n (colonnes changées par la mémoire) } ; un titre jamais vu garde la
   colonne reconnue, un champ dont le titre n'est plus là aussi */
function impMemoAppliquer(mem, sorte, titres, dep) {
  const m = impMemoNorm(mem)[sorte]; if (!m) return { ...dep, memo: 0 }; const cols = { ...dep.cols }; let n = 0; const vu = new Set();
  (titres || []).forEach((t, i) => { const c = m.cols[impMemoTitre(t)]; if (c === undefined) return;
    const C = c ? c.split('|') : []; Object.keys(cols).forEach((k) => { if (cols[k] === i && !C.includes(k)) { delete cols[k]; n += 1; } });
    C.forEach((k) => { if (vu.has(k)) return; vu.add(k); if (cols[k] !== i) { cols[k] = i; n += 1; } }); });
  const unites = { ...dep.unites }; let su = 0; if (!dep.uniteSure) Object.keys(unites).forEach((k) => { if (m.unites[k] && m.unites[k] !== unites[k] && cols[k] >= 0) { unites[k] = m.unites[k]; su += 1; } });
  return { ...dep, cols, unites, memo: n + su };
}

/* ---------- contenants : fûts et compartiments ---------- */
const IMP_FUT_SYN = {
  essence: [['chene_am', /\b(americain|usa|americaine|missouri|alba)\b/], ['chene_eu', /\b(europe|europeen|hongrois|hongrie|slovaque|slovenie|slavonie|roumain|roumanie|caucase|est)\b/], ['chene_fr', /\b(francais|france|allier|troncais|nevers|vosges|limousin|bertranges|jupilles|argonne)\b/], ['acacia', /\bacacia\b/], ['chataignier', /\bchataignier\b/], ['cerisier', /\b(cerisier|merisier)\b/]],
  chauffe: [['sans', /\b(sans|aucune|non|no)\b/], ['moyenne_plus', /\b(m ?plus|moyenne plus|moyenne longue|medium plus|mt ?plus)\b/], ['legere', /\b(legere|light|l|lt|cl)\b/], ['moyenne', /\b(moyenne|medium|m|mt|cm)\b/], ['forte', /\b(forte|heavy|f|h|ht|cf)\b/]],
  grain: [['extra_fin', /\b(extra fin|tres fin|extra|ef)\b/], ['fin', /\b(fin|fine|f)\b/], ['moyen', /\b(moyen|mi fin|medium|m)\b/], ['gros', /\b(gros|large|g)\b/]],
};
const IMP_FUT_LISTES = { essence: () => FUT_ESSENCES, chauffe: () => FUT_CHAUFFES, grain: () => FUT_GRAINS };
function impFutChoix(k, texte) {
  const t = impCle(String(texte).replace(/\+/g, ' plus ')); if (!t) return ''; const L = IMP_FUT_LISTES[k](); const nu = (x) => x.replace(/^(chauffe|grain) /, '');
  const e = L.find((x) => x[0] === t.replace(/ /g, '_') || impCle(x[1].replace(/\+/g, ' plus ')) === t || nu(impCle(x[1].replace(/\+/g, ' plus '))) === nu(t)); if (e) return e[0];
  const s = IMP_FUT_SYN[k].find(([, re]) => re.test(nu(t))); if (s) return s[0]; return '';
}
// « 2024 », « neuf », « 2 vins » → millésime du premier vin (nombre de vins : même règle que la fiche, futNbVins) ; 0 = illisible
function impPremierVin(texte, date) {
  const t = impCle(texte); const a = (t.match(/\b(19\d\d|20\d\d)\b/) || [])[1]; if (a) return { an: Number(a) }; if (/\bneufs?\b|\bnew\b/.test(t)) return { an: futAnneeRef(date), n: 0 };
  const m = t.match(/^(\d{1,2})\b/); return m && Number(m[1]) <= 30 ? { an: futAnneeRef(date) - Number(m[1]), n: Number(m[1]) } : { an: 0 };
}
// « 60 / 40 », « Avant 60 hL ; Arrière 40 hL » → [{ nom, volMax (L) }] ; null = illisible
function impCompsLire(texte, unite) {
  const t = String(texte || '').trim(); if (!t) return null; const P = t.split(/\s*[;|+\n]\s*|\s*\/\s*/).map((x) => x.trim()).filter(Boolean); const out = [];
  for (const p of P) { const m = p.match(/^(.*?)[\s:=-]*(\d[\d\s\u00a0\u202f]*(?:[.,]\d+)?\s*(?:hl|hectolitres?|litres?|l|m3|m³)?)$/i); if (!m) return null; const v = impLitres(m[2], unite); if (!(v > 0)) return null; out.push({ nom: m[1].replace(/[\s:=-]+$/, '').trim(), volMax: Math.round(v * 100) / 100 }); }
  return out.length ? out : null;
}
const impCompsTexte = (L) => L.map((x) => `${x.nom ? `${x.nom} ` : ''}${fmtL(x.volMax)}`).join(' / ');
// ajouté aux champs d'une ligne de contenant ; c = { ex, typeId, matiereId, typeTexte, comps }
function impContPlus(db, g, P, r, c) {
  const e = c.ex || {}; const val = {}; ['essence', 'origine', 'chauffe', 'grain', 'premierVin'].forEach((k) => { if (g(k)) val[k] = g(k); });
  if (Object.keys(val).length) {
    const t0 = c.typeId || e.type; const m0 = c.matiereId || e.matiere; const bois = contEstBois(db, { type: t0, matiere: m0 }) || ['fut', 'foudre'].includes((IMP_TYPES_SYN.find(([, re]) => re.test(impCle(c.typeTexte))) || [])[0]);
    if (!bois) r.alertes.push('Essence, chauffe, grain et premier vin : repris seulement pour un contenant en bois.');
    else { const f = e.fut || {};
      ['essence', 'chauffe', 'grain'].forEach((k) => { if (!val[k]) return; const id = impFutChoix(k, val[k]); const L = IMP_FUT_LISTES[k](); if (!id) { r.alertes.push(`${impChampDef('contenants', k).label} : valeur « ${val[k]} » non reconnue, laissée vide.`); return; } impPoser(P, k, f[k] ? futLib(L, f[k]) : '', futLib(L, id), { [`fut_${k}`]: id }, f[k] === id); });
      if (val.origine) { const o = val.origine.slice(0, FUT_ORIGINE_MAX); impPoser(P, 'origine', f.origine, o, { fut_origine: o }, impCle(f.origine) === impCle(o)); }
      if (val.premierVin) { const v = impPremierVin(val.premierVin); if (!v.an) r.alertes.push(`Premier vin illisible : « ${val.premierVin} ».`); else { if (v.n !== undefined && v.an !== num(f.premierVin)) r.infos.push(`Premier vin : ${v.an}, d’après « ${val.premierVin} ».`); impPoser(P, 'premierVin', f.premierVin ? String(f.premierVin) : '', String(v.an), { fut_premierVin: v.an }, num(f.premierVin) === v.an); } } }
  }
  if (c.comps) {
    const S = c.comps; const ok = compPossible(db, c.typeId || e.type); const av = c.ex ? compDe(db, c.ex.id) : [];
    if (av.length) { if (av.length !== S.length || av.some((x, i) => Math.abs(num(x.volMax) - S[i].volMax) > 0.5)) r.alertes.push('Compartiments déjà enregistrés : changez-les dans la fiche du contenant.'); }
    else if (c.ex && compEst(c.ex)) r.alertes.push('Un compartiment ne peut pas avoir lui-même des compartiments.');
    else if (S.length < 2 || S.length > COMP_MAX) r.alertes.push(`Compartiments : de deux à ${COMP_MAX}.`);
    else if (!ok) r.alertes.push('Seuls un belon, une citerne ou une cuve (à étages) peuvent avoir des compartiments.');
    else if (c.ex && (getR(db).contVol[c.ex.id] || 0) > 0.5) r.alertes.push('Ce contenant est occupé : videz-le avant de lui donner des compartiments.');
    else impPoser(P, 'comps', '', impCompsTexte(S), { comps: S }, false);
  }
}
// patch d'une ligne → ce que contSave attend
function impContPatch(db, ex, p) {
  const q = { ...p }; const F = Object.keys(q).filter((k) => k.startsWith('fut_')); if (F.length) { q.fut = { ...((ex || {}).fut || {}) }; F.forEach((k) => { q.fut[k.slice(4)] = q[k]; delete q[k]; }); }
  if (q.comps) { const nom = q.nom || (ex || {}).nom; const pris = []; q.compartiments = q.comps.map((x, i) => { const n = x.nom && !/^\d+$/.test(x.nom) ? (norm(x.nom).startsWith(norm(nom)) ? x.nom : `${nom} · ${x.nom}`) : compNomPropose(db, nom, i + 1, pris); pris.push(n); return { nom: n, volMax: x.volMax }; }); delete q.comps; }
  return q;
}

/* ---------- associés : parts sociales et engagement ---------- */
function impAssocies(db, g, P, r, as, neuf) {
  const C = ['partsNb', 'partsCat', 'engType', 'engSurface', 'engDuree', 'engDebut', 'engEcheance'].filter((k) => g(k)); if (!C.length) return; if (!as && !neuf) { r.alertes.push('Parts et engagement : repris seulement avec un n° d’associé.'); return; }
  const a = as || {}; const e = a.engagement || {};
  if (g('partsNb')) { const n = impNombre(g('partsNb')); if (n === null || n < 0) r.alertes.push(`Nombre de parts illisible : « ${g('partsNb')} ».`); else { const cat = g('partsCat').slice(0, 60) || ((a.parts || [])[0] || {}).categorie || 'Parts sociales'; const av = (a.parts || []).find((x) => impCle(x.categorie) === impCle(cat)); impPoser(P, 'partsNb', av ? `${av.categorie} : ${fmt(av.nombre, 0)}` : '', `${cat} : ${fmt(n, 0)}`, { ass_parts: { categorie: cat, nombre: n } }, av && num(av.nombre) === n); } }
  else if (g('partsCat')) r.alertes.push('Catégorie de parts sans nombre : non reprise.');
  if (g('engType')) { const t = impCle(g('engType')); const id = /\bpartiel/.test(t) ? 'partiel' : /\btotal/.test(t) ? 'total' : ''; if (!id) r.alertes.push(`Engagement non reconnu : « ${g('engType')} » (total ou partiel).`); else impPoser(P, 'engType', as && e.type ? caLabel(CA_ENGAGEMENTS, e.type) : '', caLabel(CA_ENGAGEMENTS, id), { eng_type: id }, as && e.type === id); }
  if (g('engSurface')) { const s = impAres(g('engSurface'), 'ha'); if (!(s > 0)) r.alertes.push(`Surface illisible : « ${g('engSurface')} ».`); else { const ha = Math.round(s * 100) / 10000; impPoser(P, 'engSurface', e.surfaceHa ? `${fmt(e.surfaceHa, 2)} ha` : '', `${fmt(ha, 2)} ha`, { eng_surfaceHa: ha }, Math.abs(num(e.surfaceHa) - ha) < 0.0001); } }
  if (g('engDuree')) { const n = impNombre(g('engDuree')); if (!(n > 0 && n <= 50)) r.alertes.push(`Durée illisible : « ${g('engDuree')} ».`); else impPoser(P, 'engDuree', e.duree ? String(e.duree) : '', String(n), { eng_duree: n }, num(e.duree) === n); }
  [['engDebut', 'debut'], ['engEcheance', 'echeance']].forEach(([k, c]) => { if (!g(k)) return; const d = impDate(g(k)); if (!d) r.alertes.push(`Date illisible : « ${g(k)} ».`); else impPoser(P, k, e[c] ? fmtDate(e[c]) : '', fmtDate(d), { [`eng_${c}`]: d }, e[c] === d); });
}
// patch → fiche associé complète (ex : fiche d'avant) ; rien sans fiche associé
function impAssociePatch(ex, q) {
  const K = Object.keys(q).filter((k) => k === 'ass_parts' || k.startsWith('eng_')); if (!K.length) return q; const out = { ...q }; K.forEach((k) => delete out[k]); const b = q.associe || (ex && ex.associe); if (!b) return out;
  const a = { ...b, engagement: { ...(b.engagement || {}) } };
  if (q.ass_parts) { const p = q.ass_parts; const L = Array.isArray(b.parts) ? b.parts : []; const i = L.findIndex((x) => impCle(x.categorie) === impCle(p.categorie)); a.parts = i >= 0 ? L.map((x, j) => (j === i ? { ...x, nombre: p.nombre } : x)) : [...L, { ...p, valeur: null }]; }
  K.filter((k) => k.startsWith('eng_')).forEach((k) => { a.engagement[k.slice(4)] = q[k]; }); if ((q.eng_duree || q.eng_debut) && !q.eng_echeance) a.engagement.echeance = ''; // recalculée d'après le début et la durée
  out.associe = a; return out;
}

/* ---------- barèmes de jaugeage : contenant, hauteur, volume ---------- */
IMP_SORTES.push('baremes');
IMP_CHAMPS.baremes = [
  { id: 'nom', label: 'Contenant', oblig: true, ex: 'Cuve d’exemple', mots: 'contenant|cuve|nom|nom cuve|nom contenant|reservoir|recipient|n cuve|tank|vessel|name' },
  { id: 'hauteur', label: 'Hauteur (cm)', court: 'Hauteur', oblig: true, ex: '10', mots: 'hauteur|h|hauteur liquide|niveau|cote|centimetres|cm|mm|creux|vide|hauteur creuse|height|depth|dip' },
  { id: 'volume', label: 'Volume (L)', court: 'Volume', oblig: true, ex: '250', mots: 'volume|v|contenance|litres|hectolitres|hl|l|capacite|volume liquide' },
  { id: 'date', label: 'Date du jaugeage', ex: '15/03/2024', mots: 'date jaugeage|date|date epalement|jaugeage|date certificat' },
  { id: 'organisme', label: 'Organisme', ex: '', mots: 'organisme|jaugeur|societe|etabli par' },
];
const IMP_H_UNITES = { mm: 0.1, cm: 1, m: 100 };
const impUniteH = (t) => { const x = ` ${impSimple(t).replace(/[^a-z]+/g, ' ')} `; return / (mm|millimetres?) /.test(x) ? 'mm' : / (cm|centimetres?) /.test(x) ? 'cm' : / (m|metres?) /.test(x) ? 'm' : ''; };
// unités des deux colonnes : titre, cellules, sinon d'après les valeurs (à vérifier)
function impUnitesBareme(lignes, corr) {
  const T = (lignes || [])[corr.entete] || []; const C = corr.cols || {}; const D = impDonnees(lignes, corr.entete); const V = (k) => D.map((d) => (C[k] >= 0 ? d.v[C[k]] : '')).filter(Boolean); const max = (k) => Math.max(0, ...V(k).map(impNombre).filter((x) => x !== null));
  const h1 = C.hauteur >= 0 ? impUniteH(T[C.hauteur]) || impUniteH((V('hauteur')[0] || '').replace(/\d/g, ' ')) : ''; const v1 = C.volume >= 0 ? impUnite(T[C.volume]) || impUnite((V('volume')[0] || '').replace(/\d/g, ' ')) : '';
  const mh = max('hauteur'); const okV = ['hL', 'L'].includes(v1); return { unites: { hauteur: h1 || (mh > 0 && mh <= 12 ? 'm' : mh > 1500 ? 'mm' : 'cm'), volume: okV ? v1 : max('volume') >= 1000 ? 'L' : 'hL' }, sure: !!h1 && okV };
}
function impBaremes(C, D, lire, titres) {
  const { db, K } = C; const U = { hauteur: 'cm', volume: 'L', ...(K.unites || {}) }; const fH = IMP_H_UNITES[U.hauteur] || 1; const creux = /\b(creux|creuse|vide)\b/.test(impMots((titres || [])[(K.cols || {}).hauteur]).join(' ')); const G = new Map(); let der = '';
  D.forEach((d) => { const nom = lire(d, 'nom').replace(/\s+/g, ' ').trim() || der; der = nom; const k = impNomPris(nom); if (!G.has(k)) G.set(k, { d, nom, pts: [], faux: [], date: '', org: '' }); const o = G.get(k); const h = impNombre(lire(d, 'hauteur')); const v = impLitres(lire(d, 'volume'), U.volume);
    if (h === null || h < 0 || v === null || v < 0) { if (lire(d, 'hauteur') || lire(d, 'volume')) o.faux.push(d.n); } else { const uc = impUniteH(lire(d, 'hauteur').replace(/\d/g, ' ')); o.pts.push([Math.round(h * (uc ? IMP_H_UNITES[uc] : fH) * 1000) / 1000, Math.round(v * 1000) / 1000]); } if (!o.date) o.date = lire(d, 'date'); if (!o.org) o.org = lire(d, 'organisme'); });
  const parNom = new Map((db.contenants || []).filter(Boolean).map((c) => [impNomPris(c.nom).replace(/\s+/g, ' '), c]));
  return [...G.values()].map((o) => {
    const r = { i: o.d.i, n: o.d.n, nom: o.nom, champs: [], alertes: [], infos: [] }; if (!o.nom) return { ...r, etat: 'refusee', raison: 'Contenant absent.' };
    const c = parNom.get(impNomPris(o.nom)); if (!c) return { ...r, etat: 'refusee', raison: `Contenant inconnu : « ${o.nom} ». Importez ou créez d’abord les contenants.` }; if (contEstCadre(db, c)) return { ...r, etat: 'refusee', raison: 'Ce contenant a des compartiments : donnez un barème à chaque compartiment.' };
    if (o.faux.length) r.alertes.push(`Hauteur ou volume illisible, lignes ${o.faux.slice(0, 5).join(', ')}${o.faux.length > 5 ? '…' : ''} : non reprises.`);
    const b = { mesure: creux ? 'creux' : 'hauteur', points: o.pts, meta: {} }; const points = baremeNettoyer(b); if (points.length < 2) return { ...r, etat: 'refusee', raison: 'Moins de deux lignes lisibles (hauteur, volume).' };
    const dt = impDate(o.date); if (o.date && !dt) r.alertes.push(`Date illisible : « ${o.date} ».`); const meta = { ...(dt ? { date: dt } : {}), ...(o.org ? { organisme: o.org.slice(0, 80) } : {}) }; const nb = { ...b, points, meta };
    baremeControle(nb).filter((x) => x.niveau !== 'info').forEach((x) => r.alertes.push(x.msg)); const vMax = Math.max(...points.map((p) => p[1])); if (num(c.volMax) > 0 && Math.abs(vMax - num(c.volMax)) / num(c.volMax) > 0.1) r.alertes.push(`Volume le plus grand : ${fmtL(vMax)}, pour un contenant de ${fmtL(c.volMax)}. Vérifiez les unités.`);
    const av = baremeDe(db, c.id); const meme = av && (av.mesure === 'creux') === creux && JSON.stringify(baremePts(av)) === JSON.stringify(points); r.infos.push(`${points.length} hauteurs lues.`);
    if (meme) return impFin(r, c, 'nom'); impPoser(r.champs, 'hauteur', av ? baremePlage(av) : '', baremePlage(nb), { bareme: { contenantId: c.id, nom: c.nom, mesure: nb.mesure, points, meta } }, false);
    if (av) { r.infos.push('L’ancien barème est archivé, pas effacé.'); return impFin(r, c, 'nom'); } r.etat = 'nouvelle'; return r;
  });
}
const impEcrireBareme = (db, p) => (p.bareme ? baremeSave(db, { ...p.bareme, cible: 'contenant' }, null) : okr());
