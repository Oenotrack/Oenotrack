/* ============ LANGUES (0.24.0-alpha.1) : langue de l'interface, dictionnaires, traduction ============
   Le texte de l'application est écrit en français ; les traductions (17c-traductions.js) associent à chaque texte français sa version
   dans les autres langues, et les « motifs » ({a}, {b}… : nombres, noms, dates) traduisent les phrases qui contiennent des valeurs.
   La traduction se fait à l'affichage (40c-langue.jsx) : ce qui n'est pas encore traduit reste en français. Les données saisies, les
   registres exportés et les fichiers ne sont jamais traduits.
   Langue : réglage de l'appareil (comme le thème), jamais dans la base ; à la première ouverture, celle du navigateur si Œnotrack la
   connaît (aucune géolocalisation) ; qui utilisait déjà Œnotrack garde le français. */
/*LANGUE-DEBUT : repris tel quel par l'écran de chargement du site (tools/demarrage-modele.js, build.mjs), qui doit connaître la langue avant
  d'avoir chargé l'application — rien ici ne dépend d'autre chose */
const LANGUES = [
  { id: 'fr', nom: 'Français', locale: 'fr-FR' },
  { id: 'en', nom: 'English', locale: 'en-GB' },
  { id: 'es', nom: 'Español', locale: 'es-ES' },
  { id: 'it', nom: 'Italiano', locale: 'it-IT' },
  { id: 'de', nom: 'Deutsch', locale: 'de-DE' },
  { id: 'pt', nom: 'Português', locale: 'pt-PT' },
];
const LANGUE_KEY = 'oenotrack-langue';
const langueConnue = (id) => LANGUES.some((l) => l.id === id);
// première langue connue de la liste du navigateur (navigator.languages : « en-GB », « pt-BR »…)
// 0.208.0-alpha.1 : appareil réglé dans une langue qu'Œnotrack n'a pas (néerlandais, japonais…) → anglais ; appareil qui ne dit rien → français
function langueDuNavigateur(liste) {
  const L = (Array.isArray(liste) ? liste : [liste]).map((x) => String(x || '').trim().toLowerCase()).filter(Boolean);
  for (const x of L) { const k = x.split(/[-_]/)[0]; if (langueConnue(k)) return k; }
  return L.length ? 'en' : 'fr';
}
// langue au démarrage : celle choisie sur cet appareil ; sinon le français pour qui utilisait déjà Œnotrack (base présente), sinon celle du navigateur
function langueInitiale({ stockee, base, navigateur } = {}) {
  if (langueConnue(stockee)) return stockee;
  if (base) return 'fr';
  return langueDuNavigateur(navigateur);
}
/*LANGUE-FIN*/
const LANGUES_TRAD = ['en', 'es', 'it', 'de', 'pt']; // colonnes des tables de traduction, après le français
let LANGUE = 'fr';

/* ---------- dictionnaires ---------- */
// TRAD_TABLE (17c) : [français, english, español, italiano, deutsch, português] ; TRAD_MOTIFS : même forme, avec {a}, {b}…
// 0.208.0-alpha.1 : sur le site, chaque langue est dans ses fichiers (tools/site-fichiers.cjs), chargés avant l'ouverture pour la langue de
// l'appareil, à la demande pour les autres ; tradColonnes rend les mêmes lignes dans les deux cas, null si la langue n'est pas là (jamais une
// langue à moitié : OENOTRACK_DEMARRAGE.parties contrôle que chaque tranche est arrivée et va avec ses textes français)
const TRAD = {}; const TRAD_RE = {};
const motifEchappe = (s) => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
const tradSite = () => (typeof window !== 'undefined' && window.OENOTRACK_DEMARRAGE) || null;
const tradTables = () => typeof TRAD_TABLE !== 'undefined';
const tradLangueDispo = (lg) => lg === 'fr' || (LANGUES_TRAD.includes(lg) && (!!TRAD[lg] || tradTables() || !!(tradSite() && tradSite().parties(lg))));
function tradColonnes(lg) {
  const i = LANGUES_TRAD.indexOf(lg); if (i < 0) return null; const paires = (L) => L.filter((r) => r && r[0] && r[i + 1]).map((r) => [r[0], r[i + 1]]);
  if (tradTables()) return { table: paires(TRAD_TABLE), motifs: paires(typeof TRAD_MOTIFS !== 'undefined' ? TRAD_MOTIFS : []) };
  const P = tradSite() && tradSite().parties(lg); if (!P) return null;
  const lier = (cles, mots) => P.flatMap((p) => p[cles].map((fr, k) => [fr, p[mots][k]])).filter((r) => r[0] && r[1]);
  return { table: lier('ct', 't'), motifs: lier('cm', 'm') };
}
function tradPreparer(lg) {
  if (TRAD[lg]) return; const C = tradColonnes(lg); if (!C) return;
  const D = {}; C.table.forEach(([fr, tr]) => { D[fr] = tr; });
  TRAD_RE[lg] = C.motifs.map(([fr, tr]) => {
    // une valeur peut être vide (« Vin en cuverie{a} » : « Vin en cuverie » ou « Vin en cuverie (site) »)
    const noms = []; const re = new RegExp(`^${fr.split(/(\{[a-j]\})/).map((p) => { const m = /^\{([a-j])\}$/.exec(p); if (m) { noms.push(m[1]); return '(.*?)'; } return motifEchappe(p); }).join('')}$`, 's');
    const lit = fr.replace(/\{[a-j]\}/g, '');
    const gen = !/[A-Za-zÀ-ÿ]/.test(lit);
    // 0.58.0-alpha.2 (audit, lot F) : faible = motif d'un ou deux mots (« Relevés {a} », « {a} obligatoire ») ; voir traduireMotifs
    const faible = !gen && (lit.match(/[A-Za-zÀ-ÿœŒ’']+/g) || []).length <= 2;
    // 0.209.0-alpha.1 : début, fin et plus long morceau fixe du motif — s'il en manque un, l'expression n'est pas essayée (même résultat,
    // plusieurs milliers d'essais évités par phrase)
    const P = fr.split(/\{[a-j]\}/); const deb = P[0]; const fin = P[P.length - 1]; const mil = P.slice(1, -1).reduce((x, y) => (y.length > x.length ? y : x), '');
    return { re, noms, dst: tr, src: fr, lit: lit.length, gen, faible, deb, fin, mil }; // gen : motif générique (« {a} · {b} », « {a} : {b} »…)
  }).sort((a, b) => b.lit - a.lit); // le motif le plus précis d'abord (« Pesée n° {a} validée. » avant « Pesée n° {a} »)
  TRAD[lg] = D;
}
// texte français → langue active (ou lg) ; inchangé s'il n'est pas (encore) traduit. Les valeurs d'un motif sont traduites à leur tour
// (sans leurs espaces autour). strict : pas de motif générique au premier niveau (phrase faite de plusieurs nœuds, voir 40c)
const TRAD_CACHE = {}; // texte → traduction, par langue (les mêmes textes reviennent à chaque rendu : tableaux, listes)
function traduire(texte, lg, prof, strict) {
  lg = lg || LANGUE; if (lg === 'fr' || texte == null || texte === '') return texte; tradPreparer(lg);
  const D = TRAD[lg]; if (!D) return texte; const s = String(texte);
  if (D[s] !== undefined) return D[s];
  if (!prof) {
    const C = TRAD_CACHE[lg] || (TRAD_CACHE[lg] = new Map()); const k = (strict ? '\u0001' : '') + s;
    let r = C.get(k); if (r !== undefined) return r;
    const avant = TRAD_MEMO; TRAD_MEMO = new Map();
    try { r = traduireMotifs(s, lg, 0, strict); } finally { TRAD_MEMO = avant; }
    if (C.size > 20000) C.clear(); C.set(k, r); return r;
  }
  // 0.58.0-alpha.2 (audit) : morceaux déjà traduits pendant la traduction d'un même texte mémorisés — sans cela, essayer les motifs
  // suivants (motifs faibles ou génériques écartés) retraduisait les mêmes morceaux à chaque niveau (temps exponentiel, page figée)
  if (TRAD_MEMO) { const k = (strict ? '\u0001' : '') + s; let r = TRAD_MEMO.get(k); if (r === undefined) { r = traduireMotifs(s, lg, prof, strict); TRAD_MEMO.set(k, r); } return r; }
  return traduireMotifs(s, lg, prof, strict);
}
let TRAD_MEMO = null;
const tradNombres = (t, lg) => (typeof nombresLocaliser === 'function' ? nombresLocaliser(t, lg) : t);
// texte montré : traduit, sinon ses nombres écrits dans la langue (« 12,50 hL » → « 12.50 hL » en anglais) — 40c-langue, exports
function traduireAffiche(texte, lg, strict) {
  lg = lg || LANGUE; if (lg === 'fr' || texte == null || texte === '') return texte;
  const tr = traduire(texte, lg, 0, strict); return tr === texte ? tradNombres(String(texte), lg) : tr;
}
// 0.58.0-alpha.2 : morceau de phrase française (commence par une minuscule ; plusieurs mots, un mot accentué ou un mot d'au moins 4 lettres)
// — jamais un nom propre, un code, une unité courte ni un nombre
const tradProseFr = (t) => /^[a-zà-ÿœ]/.test(t) && (/\s/.test(t) || /[à-ÿœ]/.test(t) || /^[a-zœ]{4,}$/.test(t));
// phrase française (séparateurs génériques) : commence par une minuscule, au moins trois mots dont un mot outil (de, la, pour…)
const TRAD_MOTS_OUTILS = /(^|\s)(de|du|des|la|le|les|l’|d’|et|à|au|aux|en|pour|par|sur|avec|dans|un|une|ou|ne|qui|que|ceux|celles?)(\s|$)/;
const tradPhraseFr = (t) => /^[a-zà-ÿœ]/.test(t) && t.split(/\s+/).length >= 3 && TRAD_MOTS_OUTILS.test(t);
// 0.89.0-alpha.1 : une phrase française dont la traduction garde encore au moins deux de ses mots outils (« sheet: Traitements et ajouts de »)
// n'est qu'à moitié traduite — un motif d'un ou deux mots ne s'y applique pas (« … de products »)
const TRAD_OUTILS_MIXTE = /(^|[\s’'(])(de|du|des|la|le|les|et|pour|avec|dans|sur|par|une|aux?|qui|que)(?=[\s)]|$)/g;
const tradMixte = (tr, fr) => { const n = (String(tr).match(TRAD_OUTILS_MIXTE) || []).length; return n >= 2 && n >= (String(fr).match(TRAD_OUTILS_MIXTE) || []).length; };
function traduireMotifs(s, lg, prof, strict) {
  if ((prof || 0) > 10) return s;
  for (const m of TRAD_RE[lg] || []) {
    if (s.length < m.lit || (strict && m.gen) || (m.deb && !s.startsWith(m.deb)) || (m.fin && !s.endsWith(m.fin)) || (m.mil && !s.includes(m.mil))) continue;
    const r = m.re.exec(s); if (!r) continue;
    let change = false; let prose = false;
    // 0.89.0-alpha.1 (audit E-C1) : une valeur restée telle quelle (nombre, mesure) prend le séparateur décimal de la langue — sans compter
    // pour une traduction (les règles des motifs faibles et génériques ne changent pas)
    const vals = {}; m.noms.forEach((n, i) => { const c = r[i + 1]; const t = c.trim(); const tt0 = t ? traduire(t, lg, (prof || 0) + 1) : t; if (tt0 !== t) change = true; else if ((m.faible && tradProseFr(t)) || (m.gen && tradPhraseFr(t))) prose = true; if (m.faible && tt0 !== t && tradPhraseFr(t) && tradMixte(tt0, t)) prose = true; const tt = tt0 === t ? tradNombres(t, lg) : tt0; vals[n] = t ? c.replace(t, () => tt) : c; });
    if (m.gen && !change) continue; // séparateur seul (« {a} · {b} ») : utile seulement si une partie est traduite ; sinon le séparateur suivant
    // 0.58.0-alpha.2 : un motif d'un ou deux mots ne traduit pas ces seuls mots dans une phrase française restée sans traduction
    // (« Relevés de densité… » ne devient plus « Statements de densité… ») ; un nom propre ou une valeur (« Cuve 12 ») reste traduit ;
    // de même un séparateur (« {a} : {b} ») dont une partie est une phrase française (« Sucre : g/L par point de densité »)
    if (prose) continue;
    return m.dst.replace(/\{([a-j])\}/g, (x, n) => (vals[n] !== undefined ? vals[n] : x));
  }
  return s;
}

// contrôle des tables : chaque ligne a ses 6 langues ; un motif garde ses {a}, {b}… dans chaque langue
function tradControle() {
  const pb = []; const table = typeof TRAD_TABLE !== 'undefined' ? TRAD_TABLE : []; const motifs = typeof TRAD_MOTIFS !== 'undefined' ? TRAD_MOTIFS : [];
  const vus = new Set();
  table.forEach((r, i) => { if (!Array.isArray(r) || r.length !== 6 || r.some((x) => typeof x !== 'string' || !x)) pb.push(`ligne ${i + 1} incomplète : ${JSON.stringify(r).slice(0, 80)}`); else if (vus.has(r[0])) pb.push(`ligne ${i + 1} en double : ${r[0].slice(0, 60)}`); else vus.add(r[0]); });
  const mvus = new Set();
  motifs.forEach((r, i) => {
    if (!Array.isArray(r) || r.length !== 6 || r.some((x) => typeof x !== 'string' || !x)) { pb.push(`motif ${i + 1} incomplet : ${JSON.stringify(r).slice(0, 80)}`); return; }
    if (mvus.has(r[0])) pb.push(`motif ${i + 1} en double : ${r[0].slice(0, 60)}`); mvus.add(r[0]);
    const cles = (x) => (x.match(/\{[a-j]\}/g) || []).sort().join('');
    r.slice(1).forEach((x, k) => { if (cles(x) !== cles(r[0])) pb.push(`motif ${i + 1} (${LANGUES_TRAD[k]}) : valeurs {…} différentes`); });
  });
  return pb;
}
