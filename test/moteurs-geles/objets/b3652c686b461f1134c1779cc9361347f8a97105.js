/* ============ BULLETIN D'EAU ET ATTESTATION DE FORMATION LUS AU DÉPÔT (0.222.0) — préfixe hsl ============
   Hygiène › Nuisibles, eau, formation (34m, 34ma). Le texte du document est lu sur l'appareil ; les valeurs sont proposées à cocher, jamais
   enregistrées d'elles-mêmes. Le résultat du laboratoire n'est jamais coché d'office, et proposé seulement quand la conclusion ne dit qu'une
   chose. Aucune limite réglementaire ici : le nom et la valeur d'une mesure sont recopiés tels qu'écrits. Le nom d'une personne n'est cherché
   que dans la liste des opérateurs, sur l'appareil. IA facultative, à la demande et seulement si l'usage est déjà permis : deux usages déclarés
   plus bas ; la trace « ia » reste avec la ligne. */
const hslTrace = (s) => { const t = s && s.ia ? iaTraceNorm(s.ia) : null; return t ? { ia: t } : {}; };
const HSL_TEXTE_MAX = 120000;
const hslPlat = (t) => plier(String(t || '').replace(/[’‘]/g, "'")).replace(/[ \t\u00a0\u202f]+/g, ' ');
const HSL_DATE = /(\d{1,2}\s?[/.-]\s?\d{1,2}\s?[/.-]\s?\d{2,4}|\d{4}-\d{2}-\d{2}|\d{1,2}(?:er)? [a-z]+\.? \d{4})/.source;
// première date lue après l'un de ces mots (dans l'ordre donné)
function hslDate(f, mots, jour) { for (const m of mots) { const r = new RegExp(`${m.source}\\s*:?\\s*(?:le )?${HSL_DATE}`).exec(f); const d = r && fdsDate(r[r.length - 1]); if (d && (!jour || d <= jour)) return d; } return ''; }
const hslMots = (s) => hslPlat(s).replace(/[^a-z0-9]+/g, ' ').trim();
const hslContient = (F, s) => { const k = hslMots(s); return k.length >= 3 && ` ${F} `.includes(` ${k} `); };
const hslPropre = (s, n) => String(s || '').replace(/\s+/g, ' ').replace(/^[\s:–-]+|[\s:;,–-]+$/g, '').slice(0, n);
// mesures reconnues ; le nom et la valeur sont recopiés tels qu'écrits, jamais comparés à une limite
const HSL_MESURES = [
  /escherichia coli|e\. ?coli/, /enterocoques(?: intestinaux| fecaux)?/, /(?:bacteries )?coliformes(?: totaux)?/, /(?:germes|bacteries|micro-?organismes|flore)[a-z ]*? a? ?(?:22|20) ?°? ?c?(?: ?[-(]? ?(?:68|72) ?h\)?)?/,
  /(?:germes|bacteries|micro-?organismes|flore)[a-z ]*? a? ?(?:36|37) ?°? ?c?(?: ?[-(]? ?(?:44|24|48) ?h\)?)?/, /(?:spores|bacteries)[a-z -]*sulfito-?reductrices/, /pseudomonas aeruginosa/, /legionell?a?e?s?(?: pneumophila)?/,
  /ph(?: a \d+ ?°c)?/, /conductivite(?: a \d+ ?°c)?/, /turbidite/, /nitrates?(?: \(?en no3-?\)?)?/,
  /nitrites?(?: \(?en no2-?\)?)?/, /ammonium(?: \(?en nh4\+?\)?)?/, /chlore libre/, /chlore total/,
  /durete(?: totale)?|titre hydrotimetrique/, /fer(?: total| dissous)?/, /manganese(?: total)?/, /cuivre/,
  /plomb/, /arsenic/, /aluminium(?: total)?/, /chlorures/,
  /sulfates/,
];
const HSL_PH = /^ph\b/;
const HSL_UNITE = /(?:[a-z]{1,4}\.?|n) ?\/ ?(?:\d+ ?)?(?:ml|l|cm|cm2)\b|µs\/cm|us\/cm|ms\/cm|mg\/l|µg\/l|ug\/l|nfu|ntu|fnu|°f\b|°c\b|unites? ph/.source;
const HSL_ABSENCE = /(absence|presence|non detectee?s?|nd)(?: ?\/ ?\d+ ?ml| dans \d+ ?ml)?/.source;
function hslMesures(texte) {
  const out = []; const brut = String(texte || '').replace(/[’‘]/g, "'").replace(/[\t\u00a0\u202f]/g, ' ').split('\n');
  brut.forEach((ligne) => {
    // références de méthode retirées (à longueur égale, pour relire la valeur telle qu'écrite)
    const vide = (m) => ' '.repeat(m.length); const B = ligne.replace(/\b(?:NF|EN|ISO|T|DIN|XP)\b[ -]?(?:(?:EN|ISO|T|DIN|XP)\b[ -]?)*[\dT][\d-]*(?:[-/ ]\d{1,4}(?=[ :]|$))?(?::\d{4})?/g, vide).replace(/m[eé]thode interne[^ ]* ?\S*/gi, vide); const F = plier(B);
    for (let k = 0; k < HSL_MESURES.length; k += 1) { const re = HSL_MESURES[k].source;
      const m = new RegExp(`(?:^|[^a-z])(?:${re})(?![a-z])`).exec(F); if (!m || out.some((x) => x.k === k)) continue; const d = m.index + m[0].length; if (d > 90) continue; const R = F.slice(d); let v = null;
      const n1 = new RegExp(`(?:^|[ :(=])((?:< ?|> ?)?\\d+(?:[.,]\\d+)?) ?(${HSL_UNITE})`).exec(R); const n2 = new RegExp(`^[ :(]*(${HSL_UNITE})[) :]*((?:< ?|> ?)?\\d+(?:[.,]\\d+)?)(?![\\d.,])`).exec(R); const a = new RegExp(`(?:^|[ :])${HSL_ABSENCE}(?![a-z])`).exec(R); const s = HSL_PH.test(re) ? /^[ :a-z]*?(\d{1,2}(?:[.,]\d+)?)(?![\d.,/])/.exec(R) : null;
      const pris = (r, x) => { const i = d + r.index + r[0].indexOf(x); return B.slice(i, i + x.length).trim(); };
      if (n2) v = `${pris(n2, n2[2])} ${pris(n2, n2[1])}`; else if (n1 && !/[≤≥]\s*$/.test(R.slice(0, n1.index + 1))) v = pris(n1, n1[0].trim().replace(/^[:(=]\s*/, '')); else if (a) v = pris(a, a[0].trim().replace(/^:\s*/, '')); else if (s) v = pris(s, s[1]);
      const j = m.index + (/^[^a-z]/.test(m[0]) && m[0].length > 1 ? 1 : 0); const nom = hslPropre(B.slice(j, d), 60); if (v && nom) out.push({ k, nom, valeur: v.replace(/\s+/g, ' ').slice(0, 40) }); break;
    }
  });
  return out.slice(0, 30).map((x) => ({ nom: x.nom, valeur: x.valeur }));
}
/* conclusion du laboratoire : la phrase qui la porte, et ce qu'elle dit quand elle ne dit qu'une chose ; « conforme aux limites … non conforme aux
   références » ne se tranche pas ici : la phrase est montrée, la personne choisit */
function hslConclusion(texte) {
  const L = String(texte || '').replace(/[’‘]/g, "'").split('\n').map((x) => x.replace(/\s+/g, ' ').trim()); const F = L.map(plier); const legende = (f) => /^\(?\*|\b(?:nc|c) ?[:=] ?(?:non )?conforme|\blegende\b/.test(f); const re = /\bnon[- ]?conform|\bconform(?:e|ite)|\bimpropre|\bpotable|\bne (?:respecte|satisfait|repond)/;
  let i = F.findIndex((f) => /^(?:conclusions?|avis|interpretation|commentaires?|declaration de conformite)\b/.test(f)); let P = [];
  if (i >= 0) { for (let k = i; k < Math.min(L.length, i + 4); k += 1) if (re.test(F[k].replace(/^declaration de conformite/, '')) && !legende(F[k])) P.push(k); }
  if (!P.length) { i = F.findIndex((f) => !legende(f) && /\beau\b[^.]{0,80}\b(?:non[- ]?conforme|conforme|impropre|potable|ne (?:respecte|satisfait|repond))/.test(f)); if (i >= 0) P = [i, ...(L[i + 1] && !/[.]$/.test(L[i]) && re.test(F[i + 1]) ? [i + 1] : [])]; }
  if (!P.length) return { conforme: '', citation: '' }; const f = P.map((k) => F[k]).join(' ').replace(/declaration de conformite/g, ' '); const citation = hslPropre(P.map((k) => L[k]).join(' '), 300);
  const non = /\bnon[- ]?conform|\bimpropre|\bnon potable|\bn'est pas (?:conforme|potable)|\bpas conforme|\bne (?:respecte|satisfait|repond)[a-z ]* pas/; const reste = f.replace(/\bnon[- ]?conform[a-z]*|\bnon potable|\bn'est pas (?:conforme|potable)|\bpas conforme/g, ' '); const oui = /\bconforme|\bpotable|\b(?:respecte|satisfait|repond)\b/.test(reste) && !/\bne (?:respecte|satisfait|repond)/.test(reste);
  return { conforme: non.test(f) ? (oui ? '' : 'non') : oui ? 'oui' : '', citation };
}
const HSL_LABOS = /\b(eurofins|inovalys|carso|labeo|qualyse|aurea|wessling|cerballiance|biofaq|merieux nutrisciences|sgs|bureau veritas|agrobio|capinov|phytocontrol)\b/;
function hslLigneDe(texte, re, n) { for (const x of String(texte || '').split('\n')) { const m = re.exec(x); if (m && hslPropre(m[1], n)) return hslPropre(m[1], n); } return ''; }
// bulletin d'eau → { date, pointId, laboratoire, reference, conforme, citation, parametres } ; rien n'est enregistré
function hslEau(db, texte, o) {
  const jour = (o && o.jour) || todayISO(); const T = String(texte || '').slice(0, HSL_TEXTE_MAX); const f = hslPlat(T); const F = hslMots(T);
  const date = hslDate(f, [/date (?:et heure )?(?:de |du )?prelevement/, /preleve(?:e|s|ment)?(?: effectue)?(?: du| le)?/, /date d.echantillonnage/, /sampling date/, /sampled on/], jour);
  const P = hsvEnPlace(db, 'eauPoints').filter((p) => hslContient(F, p.nom)).sort((a, b) => b.nom.length - a.nom.length); const pointId = P.length && !P.some((p) => p !== P[0] && !hslContient(hslMots(P[0].nom), p.nom)) ? P[0].id : '';
  const connus = uniq(hsvTous(db, 'eauAnalyses').map((x) => x.laboratoire).filter(Boolean)); const lg = T.split('\n').find((x) => HSL_LABOS.test(plier(x)));
  const laboratoire = connus.find((x) => hslContient(F, x)) || hslLigneDe(T, /^\s*(Laboratoire\s+(?!d['’]|de\s+(?:pr[eé]l|r[eé]f)|accr|agr)[^:;]{3,80})$/i, 120) || hslLigneDe(T, /laboratoire\s*:\s*(.{3,100})/i, 120) || (lg && lg.trim().length <= 80 ? hslPropre(lg, 120) : '');
  const r = /(?:rapport|bulletin)(?: d['’]analyses?| d['’]essais?)?\s*(?:n[°ºo]|num[eé]ro|r[eé]f(?:[eé]rence)?)\s*\.?\s*:?\s*([A-Za-z0-9][A-Za-z0-9./_-]{2,40})/i.exec(T) || /n[°º]\s*(?:de |du |d['’])(?:rapport|bulletin|dossier|[eé]chantillon|analyse)\s*:?\s*([A-Za-z0-9][A-Za-z0-9./_-]{2,40})/i.exec(T) || /r[eé]f[eé]rence (?:du )?(?:dossier|rapport|bulletin)\s*:?\s*([A-Za-z0-9][A-Za-z0-9./_-]{2,40})/i.exec(T);
  return { date, pointId, laboratoire, reference: r && /\d/.test(r[1]) ? r[1].replace(/[./_-]+$/, '') : '', ...hslConclusion(T), parametres: hslMesures(T) };
}
// mots d'un intitulé d'origine ; un intitulé de l'exploitation se reconnaît à son nom
const HSL_FORMATIONS = [['certiphyto', /certiphyto|certificat individuel|phytopharmaceutique|phytosanitaire/], ['espaces', /espaces? confines?|milieux? confines?|\bcatec\b|\bco2\b|dioxyde de carbone|gaz carbonique/], ['electrique', /habilitation electrique|risques? electriques?|c ?18-?510/], ['engins', /\bcaces\b|cariste|conduite d'engins|chariots? (?:elevateurs?|automoteurs?)|\bpemp\b|nacelle|autorisation de conduite/], ['secours', /sauveteur|secouriste|secourisme|premiers secours|\bpsc ?1\b|\bsst\b/], ['incendie', /incendie|extincteurs?|evacuation|equipiers? (?:de )?(?:premiere|seconde) intervention/], ['hygiene', /hygiene (?:alimentaire|des aliments|des denrees)|\bhaccp\b|securite (?:sanitaire )?des (?:aliments|denrees)|bonnes pratiques d'hygiene/]];
// attestation → { operateurs [ids], type, date, organisme, fin, finCalc (durée écrite, date calculée) }
function hslFormation(db, texte, o) {
  const jour = (o && o.jour) || todayISO(); const T = String(texte || '').slice(0, HSL_TEXTE_MAX); const f = hslPlat(T).replace(new RegExp(`\\b(?:nee?(?:\\(e\\))?|naissance)[^\\n]{0,30}?${HSL_DATE}`, 'g'), ' '); const F = hslMots(T);
  const operateurs = (db.operateurs || []).filter((x) => x && x.id && x.actif !== false && x.prenom && x.nom && (hslContient(F, `${x.prenom} ${x.nom}`) || hslContient(F, `${x.nom} ${x.prenom}`))).map((x) => x.id);
  const L = hygListeItems(db, 'hygFormations').filter((x) => !x.masque); const propres = L.filter((x) => !HSV_FORMATIONS.some((y) => y[0] === x.id) && hslContient(F, x.label)); const ids = propres.length ? propres.map((x) => x.id) : HSL_FORMATIONS.filter(([id, re]) => re.test(f) && L.some((x) => x.id === id)).map((x) => x[0]);
  const per = new RegExp(`(?:du|from) ${HSL_DATE} (?:au|to) ${HSL_DATE}`).exec(f.replace(new RegExp(`(?:valable|valide|validite)[^\\n]{0,40}?du ${HSL_DATE} au ${HSL_DATE}`), ' ')); const dp = per && fdsDate(per[2]);
  const date = (dp && dp <= jour ? dp : '') || hslDate(f, [/date (?:de (?:la |fin de )?)?(?:formation|session|stage)/, /(?:formation|session|stage)[^\n]{0,60}?(?:suivie?|realisee?|effectuee?|dispensee?|organisee?)?(?: en date)?(?: du| le)/, /date d'obtention/, /obtenue? le/, /delivree? le/, /date de delivrance/, /date d'emission/, /\ble/], jour);
  let fin = fdLireDates(f, false).fin || hslDate(f, [/(?:valable|valide|validite)[^\n]{0,30}?jusqu'au/, /(?:date )?(?:limite|fin) de validite/, /a renouveler avant/, /recyclage (?:a prevoir )?avant/, /date d'echeance/, /echeance/]); if (fin && date && fin < date) fin = '';
  const du = /(?:valable|valide|validite)[^\n]{0,30}?(\d{1,2}) ?(ans?|mois)\b/.exec(f); const finCalc = !fin && date && du ? ajouterMois(date, Number(du[1]) * (/^an/.test(du[2]) ? 12 : 1)) : '';
  const connus = uniq(hsvTous(db, 'formations').map((x) => x.organisme).filter(Boolean));
  const organisme = connus.find((x) => hslContient(F, x)) || hslLigneDe(T, /organisme(?: de formation)?\s*:\s*(.{3,100})/i, 120) || hslLigneDe(T, /(?:dispens[eé]e?|organis[eé]e?|d[eé]livr[eé]e?|anim[eé]e?) par\s*:?\s*(.{3,100})/i, 120);
  return { operateurs, type: ids.length === 1 ? ids[0] : '', date, organisme, fin, finCalc };
}
const HSL_LIBELLES = { date: 'Date', pointId: 'Point d’eau', laboratoire: 'Laboratoire', reference: 'N° du bulletin', conforme: 'Résultat', operateurs: 'Personne', type: 'Formation', organisme: 'Organisme', fin: 'Valable jusqu’au' };
/* lignes à cocher : [{ k, champ, label, v, texte, trad (texte à traduire), avant, coche, calcule? }] ; ce que la fiche a déjà n'est pas proposé. Coché d'office : ce qui
   complète un champ vide ou une valeur mise d'avance (init) que personne n'a changée ; jamais ce qui remplace une saisie, ni le résultat du
   laboratoire, ni une date calculée. */
function hslPropositions(db, sujet, lu, f, init) {
  const out = []; if (!lu) return out; const vide = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length); const intact = (k) => vide(f[k]) || (!!init && String(f[k]) === String(init[k]));
  const nom = { pointId: (v) => (hsvDe(db, 'eauPoints', v) || {}).nom || '', conforme: (v) => (v ? hygLib(HSV_CONFORMES, v) : ''), type: (v) => (v ? hsvFormationNom(v) : ''), date: (v) => (v ? fmtDate(v) : ''), fin: (v) => (v ? fmtDate(v) : '') };
  const add = (k, v, o) => { if (vide(v) || String(f[k] || '') === String(v)) return; const n = nom[k] || String; out.push({ k, champ: k, label: HSL_LIBELLES[k], v, texte: n(v), trad: ['conforme', 'type'].includes(k), avant: vide(f[k]) ? '' : n(f[k]), coche: intact(k) && k !== 'conforme' && !(o && o.calcule), ...(o || {}) }); };
  if (sujet === 'eau') {
    ['date', 'pointId', 'laboratoire', 'reference', 'conforme'].forEach((k) => add(k, lu[k])); const P = f.parametres || [];
    (lu.parametres || []).forEach((x) => { const y = P.find((z) => hslMots(z.nom) === hslMots(x.nom)); if (y && String(y.valeur || '') === x.valeur) return; out.push({ k: `p:${x.nom}`, champ: 'parametres', label: x.nom, mesure: true, v: x, texte: x.valeur, avant: y ? y.valeur || '' : '', coche: !lu.ocr /* 0.224 : photo ou scan */ && (!y || !y.valeur) }); }); return out;
  }
  const O = f.operateurs || []; (lu.operateurs || []).filter((id) => !O.includes(id)).forEach((id) => out.push({ k: `o:${id}`, champ: 'operateurs', label: HSL_LIBELLES.operateurs, v: id, texte: operateurNom(db, id), avant: O.map((x) => operateurNom(db, x)).join(', '), coche: !O.length && lu.operateurs.length === 1 }));
  ['type', 'date', 'organisme', 'fin'].forEach((k) => add(k, lu[k])); if (!lu.fin && lu.finCalc) add('fin', lu.finCalc, { calcule: true }); return out;
}
// champs du formulaire après reprise des lignes cochées ; seule = une seule personne par ligne (correction)
function hslReprendre(f, L, seule) {
  const p = {}; L.forEach((x) => { if (x.champ === 'parametres') { const P = p.parametres || (f.parametres || []).map((y) => ({ ...y })); const y = P.find((z) => hslMots(z.nom) === hslMots(x.v.nom)); if (y) y.valeur = x.v.valeur; else P.push({ ...x.v }); p.parametres = P; } else if (x.champ === 'operateurs') p.operateurs = seule ? [x.v] : uniq([...(p.operateurs || f.operateurs || []), x.v]); else p[x.champ] = x.v; }); return p;
}
/* ---------- lecture par l'IA : à la demande, seulement si l'usage est déjà permis ---------- */
IA_USAGES.push(
  { id: 'bulletinEau', nom: 'Lire un bulletin d’analyse d’eau', niveau: 1, module: 'hygiene', envoie: 'Le texte du bulletin déposé (ou l’image d’un scan) ; rien d’autre de l’exploitation.' },
  { id: 'attestationFormation', nom: 'Lire une attestation de formation', niveau: 2, module: 'hygiene', envoie: 'Le texte de l’attestation déposée (ou l’image d’un scan), avec le nom de la personne formée qui y figure, et vos intitulés de formation. Jamais la liste de vos opérateurs.' });
Object.assign(IA_USAGES_REGLAGES, { bulletinEau: ['extraire', 4000], attestationFormation: ['extraire', 2000] });
const HSL_USAGES = { eau: 'bulletinEau', formation: 'attestationFormation' };
const hslTexteIa = (n) => ({ type: 'string', nullable: true, maxLength: n });
const HSL_SCHEMAS = {
  eau: { type: 'object', properties: { date: hslTexteIa(40), point: hslTexteIa(120), laboratoire: hslTexteIa(120), reference: hslTexteIa(60), conclusion: hslTexteIa(300), mesures: { type: 'array', nullable: true, maxItems: 30, items: { type: 'object', properties: { nom: { type: 'string', maxLength: 60 }, valeur: { type: 'string', maxLength: 40 } }, required: ['nom', 'valeur'] } } } },
  formation: { type: 'object', properties: { personne: hslTexteIa(120), formation: hslTexteIa(60), date: hslTexteIa(40), organisme: hslTexteIa(120), fin: hslTexteIa(40) } },
};
function hslPrompt(db, sujet, { texte, fichier, images }) {
  const doc = iaDonnee(String(texte || '').slice(0, 20000), 'document', fichier || 'document'); const fin = 'Une valeur absente du document vaut null : n’invente rien, ne calcule rien.';
  const system = sujet === 'eau' ? `Tu lis un bulletin d’analyse d’eau. Réponds en JSON : date (prélèvement, jour/mois/année ; jamais la date de réception ni d’édition), point (point de prélèvement tel qu’écrit), laboratoire, reference (n° du bulletin ou du rapport), conclusion (phrase de conclusion du laboratoire recopiée mot pour mot, sans la juger), mesures (nom, et valeur avec son unité, telles qu’écrites ; jamais la limite réglementaire). ${fin}` : `Tu lis une attestation de formation. Réponds en JSON : personne (personne formée, telle qu’écrite), formation (code de la liste), date (dernier jour de la formation, sinon délivrance ; jour/mois/année), organisme (organisme de formation), fin (fin de validité si elle est écrite). ${fin}`;
  const L = sujet === 'eau' ? '' : `Formations :\n${hygListeItems(db, 'hygFormations').filter((x) => !x.masque).map((x) => `${x.id} = ${x.label}`).join('\n')}\n\n`;
  return { system, texte: `${L}${doc}`, schema: HSL_SCHEMAS[sujet], nom: HSL_USAGES[sujet], images: images || [] };
}
function hslLireIa(db, sujet, v, o) {
  v = v || {}; const jour = (o && o.jour) || todayISO(); const d = (s, max) => { const r = s ? iadDate(s) : null; const x = (r && !r.mois && r.iso) || (s && !r && fdsDate(s)) || ''; return isoOK(x) && (!max || x <= max) ? x : ''; }; const t = (s, n) => hslPropre(s, n);
  if (sujet === 'eau') { const P = v.point ? hsvEnPlace(db, 'eauPoints').filter((p) => hslContient(hslMots(v.point), p.nom)) : []; return { date: d(v.date, jour), pointId: P.length === 1 ? P[0].id : '', laboratoire: t(v.laboratoire, 120), reference: t(v.reference, 60), ...hslConclusion(v.conclusion ? `Conclusion : ${v.conclusion}` : ''), parametres: (v.mesures || []).map((x) => ({ nom: t(x.nom, 60), valeur: t(x.valeur, 40) })).filter((x) => x.nom && x.valeur).slice(0, 30) }; }
  const date = d(v.date, jour); const fin = d(v.fin); const lu = v.personne ? hslFormation(db, v.personne, o).operateurs : []; return { operateurs: lu, type: hygListeItems(db, 'hygFormations').some((x) => x.id === v.formation) ? v.formation : '', date, organisme: t(v.organisme, 120), fin: fin && (!date || fin >= date) ? fin : '', finCalc: '' };
}
// lecture de l'appareil d'abord, l'IA complète ce qui manque ; conclusions opposées : aucune des deux n'est retenue
function hslReunir(a, b) {
  const r = { ...(a || {}) }; Object.keys(b || {}).forEach((k) => { if (k === 'parametres') { const P = r.parametres || []; r.parametres = [...P, ...(b.parametres || []).filter((x) => !P.some((y) => hslMots(y.nom) === hslMots(x.nom)))].slice(0, 30); } else if (k === 'operateurs') { if (!(r.operateurs || []).length) r.operateurs = b.operateurs; } else if (!r[k]) r[k] = b[k]; });
  if (a && b && a.conforme && b.conforme && a.conforme !== b.conforme) r.conforme = ''; if (a && a.citation && !a.conforme) r.conforme = ''; if (r.fin) r.finCalc = ''; return r;
}
const hslVide = (lu) => !lu || !Object.keys(lu).some((k) => k !== 'ocr' && (Array.isArray(lu[k]) ? lu[k].length : !!lu[k]));
