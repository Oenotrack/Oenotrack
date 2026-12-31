/* ============ PRESSION D'UNE ANCESTRALE, VOLUME À 20 °C, PASTEURISATION EN FLACONS (0.223) ============ */

/* ---------- méthode ancestrale : pression attendue d'après les sucres restants ----------
   Même règle que le point de tirage : 24 g/L de sucre fermenté ≈ 6 bar de pression relative à 20 °C, soit 4 g/L par bar (à vérifier).
   op.ancestrale = { sucresGL, gardesGL?, pressionBar, analyseLe? } — rappel de la saisie, sans effet sur les volumes. */
const TIRAGE_GL_PAR_BAR = 4;
const ANC_PRESSION_USUELLE = 6;
const pressionDeSucres = (gL) => Math.round((Math.max(0, num(gL)) / TIRAGE_GL_PAR_BAR) * 10) / 10;
// sucres des cuves mises en flacons, d'après leur dernière analyse, au prorata des volumes : { v, date } ; null si une cuve n'en a pas
function ancSucresSources(db, R, sources, date) {
  const S = (sources || []).filter((s) => s && s.portionId && num(s.volL) > 0); if (!S.length) return null; let t = 0; let v = 0; let le = '';
  for (const s of S) { const p = ((R && R.portions) || {})[s.portionId]; if (!p) return null; const x = lotTitre(db, R, p.lotId, 'sucres', date); if (!x || !hasNum(x.v)) return null; t += num(x.v) * num(s.volL); v += num(s.volL); if (x.date && (!le || x.date < le)) le = x.date; }
  return { v: Math.round((t / v) * 10) / 10, date: le };
}
// f : { ancSucres, ancGardes, categorie } ; P : sucres d'après les analyses → { sucresGL, gardesGL, bar, propose, alertes }
function ancCalcul(f, P) {
  const propose = !hasNum(f && f.ancSucres) && !!P; const s = hasNum(f && f.ancSucres) ? num(f.ancSucres) : P ? P.v : null; if (s === null) return null; const g = hasNum(f && f.ancGardes) ? num(f.ancGardes) : 0; const bar = pressionDeSucres(s - g); const A = [];
  if (g > s) A.push({ type: 'gardes', msg: 'Les sucres gardés dépassent les sucres restants : à vérifier.' });
  else if ((f || {}).categorie === 'petillant') { if (bar > 2.5) A.push({ type: 'pression', msg: 'Trop de sucres pour un vin pétillant (1 à 2,5 bar) : laissez fermenter encore, ou changez « Vin obtenu ».' }); else if (bar < 1) A.push({ type: 'pression', msg: 'Trop peu de sucres pour un vin pétillant (1 bar au moins).' }); }
  else if (bar < 3) A.push({ type: 'pression', msg: 'Trop peu de sucres pour un vin mousseux (3 bar au moins).' });
  if (bar > ANC_PRESSION_USUELLE + 0.25) A.push({ type: 'forte', msg: `Pression plus forte que celle d’un tirage habituel (${ANC_PRESSION_USUELLE} bar) : vérifiez la résistance des flacons et du bouchage.` });
  return { sucresGL: s, gardesGL: g, bar, propose, date: propose ? P.date : '', alertes: A };
}
// partie de l'opération : { ancestrale } | { msg, champ } | {}
function ancSpec(db, R, f) {
  if ((f || {}).mode !== 'ancestrale') return {}; const borne = (k) => f[k] !== '' && f[k] !== null && f[k] !== undefined && !(hasNum(f[k]) && num(f[k]) >= 0 && num(f[k]) <= 400);
  if (borne('ancSucres')) return { msg: 'Sucres entre 0 et 400 g/L.', champ: 'ancSucres' }; if (borne('ancGardes')) return { msg: 'Sucres entre 0 et 400 g/L.', champ: 'ancGardes' };
  const c = ancCalcul(f, ancSucresSources(db, R, f.sources, f.date)); if (!c) return {}; return { ancestrale: { sucresGL: c.sucresGL, ...(c.gardesGL > 0 ? { gardesGL: c.gardesGL } : {}), pressionBar: c.bar, ...(c.propose && c.date ? { analyseLe: c.date } : {}) } };
}

/* ---------- volume jaugé ramené à 20 °C ----------
   Case décochée au départ. op.jaugeTemp = { tempC, coefPct, mesureL, corrigeL } ; op.volMesure = volume corrigé (seul lu par le rejeu et les
   versions antérieures). Coefficient de dilatation du vin en % par °C : 0,025 par défaut, réglable (settings.jaugeCoef20, 16oqa) — ordre de
   grandeur d'un mélange eau-éthanol à 12 % vol environ (0,021 entre 10 et 20 °C, 0,029 entre 20 et 25 °C), À VÉRIFIER. */
const JAUGE_REF_C = 20;
const JAUGE_COEF_DEFAUT = 0.025;
const jaugeCoef = (db) => { const e = coefEtat(db, 'jaugeCoef20'); return e && e.valeur !== null && !e.hors ? e.valeur : JAUGE_COEF_DEFAUT; };
const jaugeA20 = (volL, tempC, coefPct) => Math.round((num(volL) / (1 + (num(coefPct) / 100) * (num(tempC) - JAUGE_REF_C))) * 10) / 10;
// correction gardée avec un jaugeage ; null si le volume a été changé depuis par une version qui ne la connaît pas
// 0.224 : aussi une réception de vin en cuve (op.volL) et une réception de moûts (total des moûts versés, 16wl)
const jaugeTempVol = (op) => (!op ? null : op.type === 'jaugeage' ? num(op.volMesure) : op.type === 'reprise' ? num(op.volL) : op.type === 'entree_mout' ? sum(op.entrees || [], (e) => num(e && e.volL)) : null);
const jaugeTempDe = (op) => { const v = jaugeTempVol(op); const x = v !== null && op.jaugeTemp; return x && hasNum(x.tempC) && hasNum(x.mesureL) && Math.abs(num(x.corrigeL) - v) < 1 ? x : null; };
// k : champ du volume mesuré dans le formulaire (volMesure d'un jaugeage, volL d'une réception de vin)
const jaugeTempForm = (db, o, k) => { const x = jaugeTempDe(o); return { jt20: !!x, jtTempC: x ? String(x.tempC).replace('.', ',') : '', jtCoef: x ? num(x.coefPct) : '', ...(x && k !== null ? { [k || 'volMesure']: String(x.mesureL) } : {}) }; };
// champs de l'opération : { volMesure, jaugeTemp } | { msg, champ } | {} (case décochée)
function jaugeTempSpec(db, f, k) {
  if (!(f && f.jt20)) return {}; if (!hasNum(f.jtTempC)) return { msg: 'Indiquez la température du vin dans la cuve.', champ: 'jtTempC' }; const t = num(f.jtTempC); if (!(t >= -5 && t <= 45)) return { msg: 'Température entre −5 et 45 °C.', champ: 'jtTempC' };
  const coefPct = hasNum(f.jtCoef) ? num(f.jtCoef) : jaugeCoef(db); const c = k || 'volMesure'; const corrigeL = jaugeA20(f[c], t, coefPct); return { [c]: corrigeL, jaugeTemp: { tempC: t, coefPct, mesureL: num(f[c]), corrigeL } };
}

/* ---------- pasteurisation en flacons ----------
   Étape de cave (type « etape ») : flacons sur lattes ou sur pointes (lotId, comme toute étape), ou flacons finis (finiId, lotId vide : une
   version antérieure garde l'opération sans effet). Température et durée : champs d'origine du formulaire. Ni le stade ni le stock ne changent. */
const PASTEUR_ID = 'pasteurisation_flacons';
const estPasteur = (op) => !!op && op.type === 'etape' && op.sousType === PASTEUR_ID;
const pasteurCible = (v) => (String(v || '').startsWith('fini:') ? { finiId: String(v).slice(5) } : { lotId: String(v || '') });
// flacons proposés à une date : lots finis qui ont encore des flacons, puis lots en cave
function pasteurCibles(db, R, date, garder) {
  const F = (db.lotsFinis || []).filter((f) => f && f.id && (`fini:${f.id}` === garder || ((!date || !f.date || f.date <= date) && finiStockTotal(db, f, date) > 0))).map((f) => ({ value: `fini:${f.id}`, code: f.code || '', nb: Math.round(finiStockTotal(db, f, date)), fini: true }));
  const T = Object.values((R && R.lots) || {}).filter((l) => (R.tir || {})[l.id] && (R.tir[l.id].nb > 0 || l.id === garder)).map((l) => ({ value: l.id, code: l.code || '', nb: Math.round(R.tir[l.id].nb), fini: false }));
  const tri = (a, b) => frCompareNum(a.code, b.code); return [...F.sort(tri), ...T.sort(tri)];
}
// flacons finis : { finiId, nb?, format? } | { msg, champ }
function pasteurFiniSpec(db, f) {
  const c = pasteurCible(f.lotId); const x = finiDe(db, c.finiId); if (!x) return { msg: 'Lot fini introuvable.', champ: 'lotId' }; if (f.date && x.date && f.date < x.date) return { msg: 'Ce lot fini n’existe pas encore à cette date.', champ: 'date' };
  if (f.format && (x.formats || []).length && !(x.formats || []).some((y) => y && y.format === f.format)) return { msg: 'Ce lot n’a pas de flacons de ce format.', champ: 'format' };
  if (f.nb !== '' && f.nb !== null && f.nb !== undefined) { const n = num(f.nb); if (!hasNum(f.nb) || !(n > 0) || Math.round(n) !== n) return { msg: 'Indiquez un nombre entier de flacons.', champ: 'nb' }; const d = Math.round(finiStockTotal(db, x, f.date)); if (n > d) return { msg: `Seulement ${fmt(d)} flacon(s) de ce lot à cette date.`, champ: 'nb' }; }
  return { finiId: x.id, lotId: '', ...(hasNum(f.nb) ? { nb: num(f.nb) } : {}), ...(f.format ? { format: f.format } : {}) };
}
// pasteurisations d'un lot fini : les siennes et celles de son lot de tirage avant qu'il en sorte
const pasteurDuFini = (db, f) => (f ? (db.ops || []).filter((o) => estPasteur(o) && (o.finiId === f.id || (o.lotId && o.lotId === f.sourceLotId && (!f.date || o.date <= f.date)))).sort(byDate) : []);
