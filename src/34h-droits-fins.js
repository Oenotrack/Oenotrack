/* ============ DROITS À PART ET DROITS DE LECTURE (0.205.0-alpha.1, audit L3a-03 à L3a-06, L1-06, L1-07, L3b-04, L6c-17) ============
   Choix de l'exploitation (26/12/2026, décision B) : écriture et lecture resserrées pour les profils prêts.
   - deux droits à part, en plus des modules : « Contrats d'achat » (aucun, lecture, saisie) et « Réglages techniques et seuils de
     conformité » (oui, non : barèmes, coefficients, catalogue, codification… ; référentiel réglementaire, plafonds, règles par revendication) ;
     réglage d'un profil : profils[].droitsFins = { contrats: 'aucun' | 'lecture' | 'ecriture', technique: true | false } ;
   - réglage absent :
     · profil prêt encore d'origine (nom, description, modules et droits particuliers d'une version d'Œnotrack : DFIN_SIGNATURES) → la règle
       de la 0.205 (DFIN_ORIGINE). Elle est calculée, jamais écrite : aucun profil ne change dans la base, rien n'attend l'accord d'un
       administrateur sur les autres postes ;
     · profil créé ou modifié par l'exploitation → comme avant : contrats = Pressoir, réglages techniques = Paramètres, seuils = Intrants.
   - niveauModule(db, uid, 'contrats' | 'technique' | 'conformite') : trois « modules » de droits, sans onglet.
   - lecture : rubriques des fiches d'une cuve et d'un lot, ouverture d'une fiche (lien d'étiquette compris), résultats de la recherche.
   - synchronisation : un seuil de conformité ou un coefficient de calcul assoupli ailleurs attend l'accord d'un administrateur (cle
     'conformite' de meta.syncQuarantaine) ; ce qui resserre passe tout de suite.
   Comme les autres droits, cela organise le travail : toute la base reste sur l'appareil. Une version antérieure garde droitsFins et l'ignore. */
const DROITS_FINS = [
  ['contrats', 'Contrats d’achat', 'Contrats d’achat, avenants, échéances, réserve de propriété, livraisons hors contrat et fichier des associés.'],
  ['technique', 'Réglages techniques et seuils de conformité', 'Barèmes de jaugeage, coefficients de calcul, catalogue des opérations, stades, codification, étiquettes ; référentiel réglementaire, plafonds et règles par revendication. L’ancienne et la nouvelle valeur sont notées au journal des accès.'],
];
const DFIN_IDS = ['contrats', 'technique', 'conformite'];
const DFIN_NOMS = { contrats: 'Contrats d’achat', technique: 'Réglages techniques', conformite: 'Seuils de conformité' };
// règle de la 0.205 pour les profils prêts : contrats au bureau et au chef de cave, réglages techniques et seuils au chef de cave
const DFIN_ORIGINE = {
  pf_admin: { contrats: 'ecriture', technique: true }, pf_chef: { contrats: 'ecriture', technique: true }, pf_administratif: { contrats: 'ecriture', technique: false },
  pf_operateur: { contrats: 'aucun', technique: false }, pf_labo: { contrats: 'aucun', technique: false }, pf_consult: { contrats: 'aucun', technique: false }, pf_quai: { contrats: 'aucun', technique: false }, pf_qualite: { contrats: 'aucun', technique: false },
};
// description affichée tant que le profil est d'origine (les données gardent la leur)
const DFIN_DESCRIPTIONS = {
  pf_operateur: 'Saisie des opérations, analyses, réceptions d’intrants, hygiène et opérations à réaliser ; consultation du reste ; ni correction ni suppression, sauf ses saisies du jour, ni seuils de conformité, ni contrats d’achat.',
  pf_labo: 'Saisie des analyses ; consultation de la cuverie, des opérations, de la traçabilité et des registres.', // 0.223
  pf_quai: 'Pesées, tickets et pressurages, avec la correction de ses saisies du jour ; consultation de la cuverie, des opérations à réaliser et de l’hygiène ; rien d’autre, ni contrats d’achat, ni clients, ni analyses.',
  pf_administratif: 'Partenaires et société, contrats d’achat, réceptions d’intrants, traçabilité, registres et déclarations ; consultation du reste ; ni réglages techniques, ni seuils de conformité, ni correction, ni suppression.',
  pf_qualite: 'Hygiène, équipements, analyses, dégustation, réceptions d’intrants et traçabilité ; consultation du reste ; ni correction ni suppression, ni seuils de conformité, ni contrats d’achat.',
};
/* ---------- profil prêt encore d'origine ---------- */
// modules connus de la 0.203 : liste figée, un module ajouté plus tard ne change pas la signature
const DFIN_MODULES = ['cuverie', 'pressoir', 'ops', 'previsions', 'plan', 'declass', 'analyses', 'degustation', 'tirage', 'cave', 'degorgement', 'mise', 'intrants', 'hygiene', 'equipements', 'trace', 'registres', 'params'];
const dfinSignature = (p) => hash36(JSON.stringify([p.nom === PROFIL_LABO_ANCIEN ? PROFIL_LABO_NOM : String(p.nom || ''), String(p.description || ''), DFIN_MODULES.map((m) => profilNiveauBrut(p, m)), Object.keys(p.speciaux || {}).filter((k) => p.speciaux[k]).sort()]));
// signatures de tous les profils prêts livrés de la 0.15 à la 0.203
const DFIN_SIGNATURES = {
  pf_chef: ['lefo5rm4r6b6'],
  pf_operateur: ['syip4d8gpfrq', '18ws8l619bfwc3', 'pga3vc1rde16s', '169p5ot1375tsi', '9zimdc138rirh'],
  pf_labo: ['1v1ql461988jsa', '1y3ze2yena6wt'],
  pf_consult: ['njswlbvt5sg'],
  pf_quai: ['14go0hasa971n'],
  pf_administratif: ['jsxn87pkod6d'],
  pf_qualite: ['65l8vv1rsk4k5'],
};
function profilOrigine(p) {
  if (!p || !DFIN_ORIGINE[p.id] || !(DFIN_SIGNATURES[p.id] || []).includes(dfinSignature(p))) return false;
  if (!p.degustation) return true; const sans = { ...p }; delete sans.degustation; return JSON.stringify(profilDgDroits(p)) === JSON.stringify(profilDgDroits(sans)); // enregistré sans rien changer
}
/* 0.223 (chantier b) : le profil « Laboratoire » d'origine lit les Registres (registre des analyses, manipulations, acidification…). Comme la règle de
   la 0.205, c'est calculé et jamais écrit : la fiche garde « registres : aucun », rien n'attend d'accord à la synchronisation, une version antérieure
   garde son comportement. Un profil réglé par l'exploitation n'est jamais touché ; retirer l'accès dans la fiche écrit droitsFins, qui l'emporte. */
const dfinLaboRegistres = (p) => !!p && p.id === 'pf_labo' && (p.modules || {}).registres === 'aucun' && !dfinRegle(p) && profilOrigine(p);
function dfinLaboFiger(p, modules) { if (modules.registres === 'aucun' && dfinLaboRegistres(p)) p.droitsFins = { ...(p.droitsFins || {}), contrats: DFIN_ORIGINE.pf_labo.contrats, technique: DFIN_ORIGINE.pf_labo.technique }; }
const profilDescAffiche = (p) => (!p ? '' : DFIN_DESCRIPTIONS[p.id] && !dfinRegle(p) && profilOrigine(p) ? DFIN_DESCRIPTIONS[p.id] : String(p.description || ''));
const dfinRegle = (p) => { const x = p && p.droitsFins; return x && typeof x === 'object' && !Array.isArray(x) && (['aucun', 'lecture', 'ecriture'].includes(x.contrats) || typeof x.technique === 'boolean') ? x : null; };
/**
 * niveaux d'un profil → { contrats, technique, conformite: aucun | lecture | ecriture, source: regle (réglé), origine (profil prêt), avant (comme avant la 0.205) }
 */
function profilDroitsFins(p) {
  if (!p) return { contrats: 'aucun', technique: 'aucun', conformite: 'aucun', source: 'avant' };
  if (p.speciaux && p.speciaux.utilisateurs) return { contrats: 'ecriture', technique: 'ecriture', conformite: 'ecriture', source: 'origine' };
  const r = dfinRegle(p) || {}; const o = profilOrigine(p) ? DFIN_ORIGINE[p.id] : null;
  const lire = (m) => (profilNiveau(p, m) === 'aucun' ? 'aucun' : 'lecture');
  const contrats = ['aucun', 'lecture', 'ecriture'].includes(r.contrats) ? r.contrats : o ? o.contrats : profilNiveau(p, 'pressoir');
  const t = typeof r.technique === 'boolean' ? r.technique : o ? o.technique : null;
  return { contrats, technique: t === null ? profilNiveau(p, 'params') : t ? 'ecriture' : lire('params'), conformite: t === null ? profilNiveau(p, 'intrants') : t ? 'ecriture' : lire('intrants'), source: dfinRegle(p) ? 'regle' : o ? 'origine' : 'avant' };
}
// réglage à garder d'après la fiche du profil : seulement ce qui est reconnu ; null = rien à écrire
function profilDroitsFinsNorm(x, ancien) {
  if (!x || typeof x !== 'object') return null; const o = { ...(ancien && typeof ancien === 'object' ? ancien : {}) };
  if (['aucun', 'lecture', 'ecriture'].includes(x.contrats)) o.contrats = x.contrats; if (typeof x.technique === 'boolean') o.technique = x.technique;
  return Object.keys(o).length ? o : null;
}
// profil prêt que l'on modifie : la règle qu'il suivait est écrite avec lui (sinon il retrouverait les droits d'avant sans qu'on l'ait demandé)
function profilDroitsFinsFiger(avant, apres) {
  if (!avant || !apres || !profilOrigine(avant) || dfinRegle(avant) || profilOrigine(apres) || (apres.speciaux && apres.speciaux.utilisateurs)) return; const o = DFIN_ORIGINE[avant.id];
  apres.droitsFins = { contrats: o.contrats, technique: o.technique, ...(dfinRegle(apres) || {}) };
}
const dfinTexte = (p) => { const x = profilDroitsFins(p); return `contrats d’achat : ${{ aucun: 'aucun accès', lecture: 'lecture', ecriture: 'saisie' }[x.contrats]} ; réglages techniques : ${x.technique === 'ecriture' ? 'oui' : 'non'} ; seuils de conformité : ${x.conformite === 'ecriture' ? 'oui' : 'non'}`; };
// journal des accès : droits à part changés dans la fiche d'un profil ('' = rien)
const dfinAuditTexte = (a, b) => { const x = dfinTexte(a); const y = dfinTexte(b); return x === y ? '' : y; };

/* ---------- écriture : ce que chaque droit couvre (gardeDroits) ---------- */
// réglages du bureau : l'écriture sur les Paramètres suffit ; tout autre réglage demande le droit « Réglages techniques »
const DFIN_REGLAGES_BUREAU = ['partenairesNum', 'partenairesComptes', 'contratsAchat', 'recolte', 'drm', 'titres', 'exercice', 'domaine', 'travailFacon', 'operateurObligatoire'];
const DFIN_LISTES_BUREAU = ['crus', 'apporteurs', 'centresPressurage', 'parcelles', 'operateurs', 'entreprise', 'drmProduits', 'drmRattachements'];
const dfinDroitReglage = (cle) => (DFIN_REGLAGES_BUREAU.includes(cle) ? 'params' : 'technique');
const dfinDroitCollection = (cle) => (DFIN_LISTES_BUREAU.includes(cle) ? 'params' : 'technique');
// référentiel réglementaire : la veille des textes (dates relevées, « relu ») reste au module Intrants ; le reste est un seuil
function dfinReferentielDroit(a, b) { const s = (x) => canon(sansCles(x || {}, ['veille'])); return s(a) === s(b) ? 'intrants' : 'conformite'; }
// règles par revendication changées sans être la suite d'un produit créé ou supprimé, ni d'une revendication ajoutée ou retirée
const dfinRegleCle = (r) => `${r.produitId}|${r.qualifId}`;
function dfinReglesPropres(avant, apres) {
  const d = diffParId(avant.regles, apres.regles, null, dfinRegleCle); const ids = (db) => new Set((db.produits || []).filter(Boolean).map((p) => p.id)); const qs = (db) => new Set((((db.lists || {}).qualifs) || []).filter(Boolean).map((q) => q.id));
  const pA = ids(avant), pB = ids(apres), qA = qs(avant), qB = qs(apres); const lie = (r) => pA.has(r.produitId) && pB.has(r.produitId) && !(qA.size && qB.size && qA.has(r.qualifId) !== qB.has(r.qualifId));
  return { cree: d.cree.filter(lie), modif: d.modif, suppr: d.suppr.filter(lie), n: d.cree.filter(lie).length + d.modif.length + d.suppr.filter(lie).length };
}

/* ---------- journal des accès : ancienne et nouvelle valeur ---------- */
const dfinVal = (v) => (v === undefined || v === null || v === '' ? '—' : v === true ? 'oui' : v === false ? 'non' : typeof v === 'number' ? fmtNombreJournal(v) : typeof v === 'object' ? (Array.isArray(v) ? `${v.length} élément(s)` : 'réglage') : String(v).slice(0, 60));
const fmtNombreJournal = (n) => String(Math.round(n * 1e6) / 1e6).replace('.', ',');
const DFIN_COEFS = { coefSucre: 'sucre, g/L par point de densité', sucresTapCoef: 'glucose-fructose pour 1 % vol (g/L)', volBouteilleL: 'volume d’un flacon (L)', chaptalMax: 'enrichissement maximal (% vol)', chaptalTAV: 'TAV visé après enrichissement (% vol)' };
// écarts feuille par feuille : ['chemin : avant → après'] ; les listes à identifiant sont comparées élément par élément
const DFIN_TRACES = ['par', 'le', 'maj', 'majPar', 'modifLe', 'verifieLe', 'verifiePar', 'aVerifier', 'note', 'source'];
const DFIN_CHAMPS = { label: 'libellé', aide: 'aide', masque: 'masqué', groupe: 'groupe', volMax: 'capacité', valeur: 'valeur', doseMax: 'dose maximale', autorise: 'autorisé', unite: 'unité', couleurs: 'couleurs', phases: 'phases', maceration: 'vendange en cuve avec ses peaux', types: 'types de vins', regions: 'vignobles', region: 'vignoble' };
function dfinEcarts(a, b, chemin, out) {
  out = out || []; if (out.length > 40 || canon(a) === canon(b)) return out; const obj = (x) => !!x && typeof x === 'object'; const nom = (x, k) => String((x && (x.label || x.nom || x.libelle)) || k).slice(0, 60);
  if (Array.isArray(a) && Array.isArray(b) && [...a, ...b].every((x) => obj(x) && x.id)) {
    const A = parId(a), B = parId(b); const p = chemin ? `${chemin} › ` : '';
    B.forEach((x, id) => { if (!A.has(id)) out.push(`${p}${nom(x, id)} : ajouté`); else dfinEcarts(A.get(id), x, `${p}${nom(x, id)}`, out); }); A.forEach((x, id) => { if (!B.has(id)) out.push(`${p}${nom(x, id)} : retiré`); });
    if (!out.length && a.map((x) => x.id).join('\u0001') !== b.map((x) => x.id).join('\u0001')) out.push(`${chemin || 'liste'} : ordre modifié`); return out;
  }
  if (obj(a) && obj(b) && !Array.isArray(a) && !Array.isArray(b)) { uniq([...Object.keys(a), ...Object.keys(b)]).filter((k) => !DFIN_TRACES.includes(k)).forEach((k) => dfinEcarts(a[k], b[k], chemin ? `${chemin} › ${DFIN_CHAMPS[k] || k}` : DFIN_CHAMPS[k] || k, out)); return out; }
  out.push(`${chemin || 'valeur'} : ${dfinVal(a)} → ${dfinVal(b)}`); return out;
}
// une phrase bornée (le journal garde 300 caractères) : les premiers écarts, puis combien il en reste
function dfinPhrase(debut, E, max) { let s = debut; let n = 0; for (const e of E) { const x = `${n ? ' ; ' : ''}${e}`; if (s.length + x.length > (max || 260)) break; s += x; n += 1; } if (!n && E.length) { s += E[0].slice(0, (max || 260) - debut.length); n = 1; } return E.length > n ? `${s} ; et ${E.length - n} autre(s)` : s; }
// réglages techniques : une entrée par réglage changé
function dfinReglagesAudit(A, B, cles) {
  return cles.map((k) => {
    const nom = GARDE_REGLAGES_NOMS[k] || k; const P = auditReglagesTexte(A || {}, B || {}, [k]);
    return dfinPhrase('', P.length === 1 && P[0] === nom ? [nom, ...dfinEcarts((A || {})[k], (B || {})[k], '')] : P);
  });
}
const dfinRegleValeur = (r) => (!r ? 'aucune règle' : !r.autorise ? 'interdit' : `autorisé${r.doseMax == null || r.doseMax === '' ? ', sans dose maximale' : `, dose maximale ${dfinVal(r.doseMax)}`}`) + (r && r.aVerifier ? ' (à vérifier)' : '');
const dfinPlafondValeur = (p) => (!p ? 'aucun plafond' : p.objet === 'substance' ? (p.autorise === false ? 'interdit' : `autorisé${p.doseMax == null ? '' : `, ${dfinVal(p.doseMax)} ${p.unite || ''}`}`) : `${dfinVal(p.valeur)} mg/L`) + (p && p.aVerifier ? ' (à vérifier)' : '');
const dfinExceptionValeur = (e) => (!e ? 'valeur d’origine' : e.valeur != null ? `${dfinVal(e.valeur)} mg/L` : [REG_STATUTS[e.statut] || e.statut, e.doseMax != null ? `dose maximale ${dfinVal(e.doseMax)} g/hL` : '', e.teneurMax != null ? `teneur maximale ${dfinVal(e.teneurMax)} mg/L` : ''].filter(Boolean).join(', '));
const dfinExceptionNom = (cle) => { const [l, c, v] = String(cle).split('|'); const lab = refLabel(l) ? refLabelNom(l) : l; const comp = c === 'so2t' ? 'SO₂ total' : ((refCompose(c) || {}).label || (refCompose(c) || {}).nom || c); return `${lab}, ${comp}${v ? ` (${vinTypeLabel(v).toLowerCase()})` : ''}`; };
const dfinQualifNom = (db, q) => { const x = (((db && db.lists) || {}).qualifs || []).find((y) => y && y.id === q); return (x && (x.label || x.court)) || q; };
/**
 * seuils de conformité qui diffèrent entre deux bases → [{ p: 'referentiel' | 'exceptions' | 'composes' | 'plafonds' | 'regles' | 'coef', k, a, b, texte }]
 * (produits créés ou supprimés, revendications ajoutées ou retirées : leurs règles suivent, elles ne sont pas comptées)
 */
function confSeuilsEcarts(avant, apres, o) {
  const out = []; const ra = ((avant.settings || {}).referentiel) || {}, rb = ((apres.settings || {}).referentiel) || {};
  const actA = ra.actif !== false, actB = rb.actif !== false; if (actA !== actB) out.push({ p: 'referentiel', k: 'actif', a: ra.actif, b: rb.actif, texte: `Référentiel réglementaire : ${actA ? 'activé' : 'désactivé'} → ${actB ? 'activé' : 'désactivé'}` });
  const paires = (x, y) => uniq([...Object.keys(x || {}), ...Object.keys(y || {})]).filter((k) => canon(sansCles((x || {})[k], ['le', 'par'])) !== canon(sansCles((y || {})[k], ['le', 'par'])));
  paires(ra.exceptions, rb.exceptions).forEach((k) => { const a = (ra.exceptions || {})[k], b = (rb.exceptions || {})[k]; out.push({ p: 'exceptions', k, a, b, texte: `Correction du référentiel, ${dfinExceptionNom(k)} : ${dfinExceptionValeur(a)} → ${dfinExceptionValeur(b)}` }); });
  paires(ra.composesCatalogue, rb.composesCatalogue).forEach((k) => { const n = (L) => (Array.isArray(L) ? L.map((x) => `${((refCompose(x.id) || {}).label) || x.id}${x.part != null ? ` ${dfinVal(x.part * 100)} %` : ''}`).join(', ') || 'aucun' : 'd’après le nom'); const a = (ra.composesCatalogue || {})[k], b = (rb.composesCatalogue || {})[k]; out.push({ p: 'composes', k, a, b, texte: `Substances d’un produit de catalogue (${k}) : ${n(a)} → ${n(b)}` }); });
  { const d = diffParId(plafondsDe(avant), plafondsDe(apres)); const nom = (p, base) => (p.objet === 'substance' ? `Plafond de « ${p.libelle || p.mot} », ${dfinQualifNom(base, p.qualifId)}` : `Plafond de SO₂ total, ${dfinQualifNom(base, p.qualifId)}, ${vinTypeLabel(p.vin).toLowerCase()}`);
    d.cree.forEach((b) => out.push({ p: 'plafonds', k: b.id, a: undefined, b, texte: `${nom(b, apres)} : ajouté, ${dfinPlafondValeur(b)}` })); d.suppr.forEach((a) => out.push({ p: 'plafonds', k: a.id, a, b: undefined, texte: `${nom(a, avant)} : retiré (${dfinPlafondValeur(a)})` }));
    d.modif.forEach((x) => { const vA = dfinPlafondValeur(x.avant), vB = dfinPlafondValeur(x.apres); const lA = nom(x.avant, avant), lB = nom(x.apres, apres); const lien = canon(x.avant.liens) !== canon(x.apres.liens); if (vA === vB && lA === lB && !lien && canon(sansCles(x.avant, DFIN_TRACES)) === canon(sansCles(x.apres, DFIN_TRACES))) return; out.push({ p: 'plafonds', k: x.apres.id, a: x.avant, b: x.apres, texte: lA !== lB ? `${lA} : ${vA} → ${lB} : ${vB}` : vA === vB ? `${lB} : ${lien ? 'produits reliés modifiés' : 'modifié'} (${vB})` : `${lB} : ${vA} → ${vB}` }); }); }
  { const d = dfinReglesPropres(avant, apres); const v = (r) => canon([!!r.autorise, r.doseMax == null || r.doseMax === '' ? null : num(r.doseMax), !!r.aVerifier]); const nom = (r) => { const p = [...(apres.produits || []), ...(avant.produits || [])].find((x) => x && x.id === r.produitId); return `Règle de « ${(p && p.nom) || r.produitId} » en ${dfinQualifNom(apres, r.qualifId)}`; }; const aj = (a, b) => out.push({ p: 'regles', k: dfinRegleCle(b || a), a, b, texte: `${nom(b || a)} : ${dfinRegleValeur(a)} → ${dfinRegleValeur(b)}` });
    d.cree.forEach((b) => aj(undefined, b)); d.modif.forEach((x) => { if (v(x.avant) !== v(x.apres)) aj(x.avant, x.apres); }); d.suppr.forEach((a) => aj(a, undefined)); }
  if (o && o.coefs) Object.keys(DFIN_COEFS).forEach((k) => { const a = (avant.settings || {})[k], b = (apres.settings || {})[k]; if (canon(a) !== canon(b)) out.push({ p: 'coef', k, a, b, texte: `Coefficient, ${DFIN_COEFS[k]} : ${dfinVal(a)} → ${dfinVal(b)}` }); });
  return out;
}

/* ---------- synchronisation : seuils assouplis ailleurs, en attente de l'accord d'un administrateur (L3b-04) ----------
   Élément par élément : la valeur de cet appareil est gardée, la valeur reçue attend ; elle repart telle quelle vers le dossier tant que
   rien n'est décidé. Ce qui resserre (référentiel réactivé, plafond abaissé, produit interdit, dose maximale posée ou abaissée) passe. */
const CONF_CLE = 'conformite';
function confResserre(x) {
  const { p, a, b } = x; const dose = (r) => (r.doseMax == null || r.doseMax === '' ? Infinity : num(r.doseMax));
  if (p === 'referentiel') return b !== false;
  if (p === 'regles') return !!b && (!b.autorise || (!!a && !!a.autorise && dose(b) <= dose(a))); // « ✓ Vérifiée » sans changer la valeur : passe
  if (p === 'plafonds') { if (!b || (!a && !b.aVerifier) || (a && a.aVerifier && !b.aVerifier)) return false; if (!a) return true; const reste = (y) => canon(sansCles(y, [...DFIN_TRACES, 'valeur', 'doseMax', 'autorise', 'unite'])); if (reste(a) !== reste(b) || a.unite !== b.unite) return false; return b.objet === 'substance' ? b.autorise === false || (a.autorise !== false && dose(b) <= dose(a)) : num(b.valeur) <= num(a.valeur); }
  return false; // corrections du référentiel, substances d'un produit, coefficients : toujours l'accord
}
const confLire = (db, p, k) => { const r = ((db.settings || {}).referentiel) || {}; return p === 'referentiel' ? r.actif : p === 'exceptions' ? (r.exceptions || {})[k] : p === 'composes' ? (r.composesCatalogue || {})[k] : p === 'plafonds' ? plafondsDe(db).find((x) => x.id === k) : p === 'regles' ? (db.regles || []).find((x) => x && dfinRegleCle(x) === k) : (db.settings || {})[k]; };
function confEcrire(db, p, k, v) {
  const val = v === undefined || v === null ? undefined : clone(v); const poser = (o) => { if (val === undefined) delete o[k]; else o[k] = val; return o; };
  if (p === 'coef') { db.settings = poser({ ...(db.settings || {}) }); return; }
  if (['referentiel', 'exceptions', 'composes'].includes(p)) { const r = { ...((db.settings || {}).referentiel || {}) }; if (p === 'referentiel') poser(r); else { const c = p === 'exceptions' ? 'exceptions' : 'composesCatalogue'; r[c] = poser({ ...(r[c] || {}) }); } db.settings = { ...(db.settings || {}), referentiel: r }; return; }
  const cleDe = p === 'plafonds' ? (x) => x.id : dfinRegleCle; if (p === 'plafonds') db.plafonds = Array.isArray(db.plafonds) ? db.plafonds.slice() : PLAFONDS_EXEMPLES(); else db.regles = (db.regles || []).slice();
  const L = p === 'plafonds' ? db.plafonds : db.regles; const i = L.findIndex((x) => x && cleDe(x) === k); if (val === undefined) { if (i >= 0) L.splice(i, 1); } else if (i >= 0) L[i] = val; else L.push(val);
}
const confMeme = (a, b) => canon(sansCles(a === null ? undefined : a, ['le', 'par'])) === canon(sansCles(b === null ? undefined : b, ['le', 'par']));
/**
 * après une fusion (syncQuarantaine) : Q = attentes déjà gardées (modifiée en place), L = base de l'appareil, nd = base réunie (modifiée),
 * R = version reçue → nombre de seuils nouvellement retenus
 */
function confRetenir(Q, L, nd, R, o) {
  if (!securiteActive(L)) return 0; const i = Q.findIndex((q) => q.cle === CONF_CLE); const prec = i >= 0 ? Q[i] : null; const items = []; let n = 0; const vus = new Set();
  confSeuilsEcarts(L, nd, { coefs: true }).forEach((x) => { if (confResserre(x)) return; vus.add(`${x.p}\u0001${x.k}`); const old = prec && (prec.items || []).find((y) => y.p === x.p && y.k === x.k); if (!old || !confMeme(old.recu, x.b)) n += 1;
    items.push({ p: x.p, k: x.k, avant: x.a === undefined ? null : clone(x.a), recu: x.b === undefined ? null : clone(x.b), texte: x.texte }); confEcrire(nd, x.p, x.k, x.a); });
  // déjà en attente : gardé tant que la version reçue porte encore une autre valeur que cet appareil
  ((prec && prec.items) || []).forEach((y) => { if (vus.has(`${y.p}\u0001${y.k}`)) return; const vR = R ? confLire(R, y.p, y.k) : y.recu; const vL = confLire(nd, y.p, y.k); if (confMeme(vR, vL)) return; if (y.p === 'regles' && !(nd.produits || []).some((p) => p && p.id === String(y.k).split('|')[0])) return; if (!confMeme(vL, y.avant)) return; items.push({ ...y, recu: vR === undefined ? null : clone(vR) }); });
  if (!items.length) { if (i >= 0) Q.splice(i, 1); return 0; }
  const q = { id: `sq${hash36(`${CONF_CLE}|${canon(items.map((x) => [x.p, x.k, x.recu]))}`)}`, cle: CONF_CLE, items, le: n || !prec ? (o && o.le) || '' : prec.le, source: n || !prec ? (o && o.source) || '' : prec.source };
  if (i >= 0) Q[i] = q; else Q.push(q); return n;
}
// base qui repart vers le dossier : les valeurs reçues et pas encore décidées y restent ; décidé ou changé ici depuis : la valeur d'ici
function confSortie(out, db, q) { (q.items || []).forEach((x) => { if (confMeme(confLire(db, x.p, x.k), x.avant)) confEcrire(out, x.p, x.k, x.recu); }); }
function confDecider(db, q, accepter) { if (accepter) (q.items || []).forEach((x) => confEcrire(db, x.p, x.k, x.recu)); return (q.items || []).map((x) => x.texte); }

/* ---------- lecture : fiches, recherche, liens ---------- */
// rubriques d'une fiche → modules dont un au moins doit être lisible (absente : la fiche elle-même suffit)
const FICHE_RUBRIQUES_DROITS = {
  cont: { plan: ['plan', 'ops'], fermentation: ['ops', 'analyses'], composition: ['ops', 'trace', 'analyses', 'degustation'], intrants: ['intrants'], so2: ['intrants', 'analyses'], ajouts: ['intrants'], hygiene: ['hygiene'], analyses: ['analyses'], mouts: ['pressoir', 'ops'], degustations: ['degustation'], historique: ['ops'] },
  lot: { schema: ['previsions', 'plan', 'ops'], fermentation: ['ops', 'analyses'], composition: ['ops', 'trace', 'analyses', 'degustation'], intrants: ['intrants'], so2: ['intrants', 'analyses'], amont: ['trace', 'ops'], genealogie: ['trace', 'ops'], pertes: ['ops', 'registres'], bilan: ['ops', 'registres'], hygiene: ['hygiene'], mouts: ['pressoir', 'ops'], analyses: ['analyses'], degustations: ['degustation'], operations: ['ops'] },
};
const unLisible = (db, uid, mods) => !securiteActive(db) || mods.some((m) => niveauModule(db, uid, m) !== 'aucun');
const ficheRubriqueLisible = (db, uid, kind, id) => { const M = (FICHE_RUBRIQUES_DROITS[kind] || {})[id]; return !M || unLisible(db, uid, M); };
const FICHE_DROITS_MSG = { contenant: 'Votre profil ne permet pas de consulter la cuverie.', lot: 'Votre profil ne permet pas de consulter ce lot.', fini: 'Votre profil ne permet pas de consulter ce lot fini.' };
const FICHE_LOT_MODULES = ['cuverie', 'pressoir', 'ops', 'plan', 'analyses', 'degustation', 'tirage', 'cave', 'degorgement', 'mise', 'trace', 'registres'];
const FICHE_FINI_MODULES = ['ops', 'analyses', 'degustation', 'tirage', 'cave', 'degorgement', 'mise', 'trace', 'registres'];
// fiche d'une cuve, d'un lot ou d'un lot fini : '' = elle s'ouvre. Sans la Cuverie, une cuve s'ouvre encore pour qui y saisit (opérations, hygiène).
function ficheDroitRefus(db, uid, kind) {
  if (!securiteActive(db)) return '';
  const ok = kind === 'contenant' ? niveauModule(db, uid, 'cuverie') !== 'aucun' || ['ops', 'hygiene', 'analyses'].some((m) => niveauModule(db, uid, m) === 'ecriture') : unLisible(db, uid, kind === 'lot' ? FICHE_LOT_MODULES : FICHE_FINI_MODULES);
  return ok ? '' : FICHE_DROITS_MSG[kind] || '';
}
// partenaire montré à la recherche : avec le Pressoir seul, les apporteurs seulement (jamais les clients)
function partenaireLisible(db, uid, a) { if (!securiteActive(db)) return true; if (unLisible(db, uid, ['params', 'registres', 'contrats'])) return true; return !!a && a.apporteur !== false && niveauModule(db, uid, 'pressoir') !== 'aucun'; }
// résultat de la recherche ({ type, id }) : montré ou non selon les droits de lecture
const LOTP_MODULES = { hygiene: ['hygiene'], maintenance: ['equipements', 'hygiene'], intrants: ['intrants'] };
function rechercheLisible(db, uid, x) {
  if (!x || !securiteActive(db)) return true;
  if (x.type === 'cont') return !ficheDroitRefus(db, uid, 'contenant');
  if (x.type === 'lot' || x.type === 'fini') return !ficheDroitRefus(db, uid, x.type);
  if (x.type === 'hab') return unLisible(db, uid, ['degorgement', 'mise', 'trace', 'registres']);
  if (x.type === 'op') { const o = (db.ops || []).find((y) => y && y.id === x.id); return !o || unLisible(db, uid, [moduleDeType(o.type, o), 'ops', 'trace', 'registres']); }
  if (x.type === 'lotp') return unLisible(db, uid, LOTP_MODULES[(x.x || {}).domaine] || ['hygiene', 'intrants', 'equipements']);
  if (x.type === 'part') return partenaireLisible(db, uid, (db.apporteurs || []).find((a) => a && a.id === x.id));
  return true;
}
// page du module réservée par un droit à part (menu, recherche, visite, guides)
const dfinPageLisible = (db, uid, tab, sub) => !(tab === 'pressoir' && sub === 'contrats') || !securiteActive(db) || niveauModule(db, uid, 'contrats') !== 'aucun';
// personnes dont le profil prêt suit la nouvelle règle et qui ont moins qu'avant → [{ id, nom, profil, perd: ['contrats' | 'technique' | 'conformite'] }]
function dfinConcernes(db) {
  return (db.utilisateurs || []).filter((u) => u && u.actif !== false).map((u) => { const p = profilDe(db, u.profilId); if (!p || !profilOrigine(p) || dfinRegle(p)) return null;
    const x = profilDroitsFins(p); const rang = { aucun: 0, lecture: 1, ecriture: 2 }; const av = { contrats: profilNiveau(p, 'pressoir'), technique: profilNiveau(p, 'params'), conformite: profilNiveau(p, 'intrants') };
    const perd = DFIN_IDS.filter((k) => rang[x[k]] < rang[av[k]]); return perd.length ? { id: u.id, nom: u.nom || u.identifiant || u.id, profil: p.id, perd } : null; }).filter(Boolean);
}
// dépôt d'une FT ou d'une FDS : informations qui deviennent des règles par revendication (intrant déjà en stock)
const confCleFiche = (cible, k) => !!cible && cible.type === 'produit' && (/^rev:/.test(String(k)) || k === 'doseMax' || k === 'bio');
const confRegleAVerifier = (db, pid) => (db.regles || []).some((r) => r && r.produitId === pid && r.ia && r.aVerifier);
