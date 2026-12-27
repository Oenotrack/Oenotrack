/* ============ « COMMENT FAIRE ? » : RECHERCHE DANS TOUTE L'APPLICATION (0.209.0-alpha.1, demande de l'exploitation) ============
   Une question → les meilleurs extraits de ce qu'Œnotrack sait de lui-même, cherchés sur l'appareil, sans rien envoyer :
   - G guides, V étapes de la visite, P pages et réglages, N notes de version : lus dans l'application, avec leurs conditions d'affichage ;
   - E écrans (boutons, champs, aides, conditions d'affichage) et M règles du moteur (contrôles, refus et leur condition, formules) : index du
     code fait à la construction (tools/aide-index.cjs), chargé à la première question ; L textes légaux ;
   - T textes de référence : règles des intrants par label, cahiers des charges des appellations.
   La recherche lit les mots sans accents, par famille (« sulfiter » / « sulfitage »), avec les mots courants (RECH_SYNONYMES, AIDE_SYNONYMES) ;
   dans une autre langue, les mots sont d'abord ramenés au français par les traductions de l'interface (aideFrancais).
   Rien de l'exploitation n'est lu ici : aideDonnees (17an) fait seule ce travail, pour l'usage de niveau 2. */
// ce que tape une personne → mots du code et des écrans (« a+b » : ces mots qui se suivent ; en plus de RECH_SYNONYMES, qui sert aussi la recherche des guides)
const AIDE_SYNONYMES = [
  ['refuser refuse bloquer bloque interdit impossible empeche message erreur', 'refus impossible'], ['raisin pesee peser apport', 'pesee'], ['fut barrique', 'fut contenant'], ['cuve tank citerne', 'cuve contenant'],
  ['numero code nommer', 'code numero codification'], ['drm douane', 'drm douane'], ['imprimer pdf papier', 'imprimer rapport'], ['hectolitre hl litre volume', 'volume'], ['dose doses dosage', 'dose'], ['qr flash scanner', 'qr etiquette'],
  ['envoyees envoyee envoye envoyer transmises partagees confidentialite rgpd privee', 'confidentialite editeur envoyees'], ['anglais allemand espagnol italien portugais english deutsch', 'langue'], ['synchronisation synchro synchroniser drive', 'reconnecter connexion+a+renouveler'],
  ['regrouper reunir fusionner melanger rassembler', 'reunir assemblage'], ['liqueur dosage', 'liqueur dosage'], ['analyse analyses bulletin', 'analyse bulletin'], ['droit droits acces permission', 'droits profil'], ['hors reseau internet connexion wifi offline', 'sans+reseau hors+connexion sans+connexion hors+ligne'], ['chiffrer chiffrement securite', 'chiffrement mot+de+passe'],
  ['calcul calculer calcule formule', 'calcul formule'], ['bio biologique', 'bio revendication'], ['remuer remuage', 'remuage pointes'], ['soutirer soutirage', 'soutirage transfert'], ['levure levurer levurage', 'levurage'], ['client facon', 'client facon'],
].map(([de, vers]) => [de.split(' '), vers.split(' ')]);
const aidePlat = (s) => ` ${norm(s).replace(/₂/g, '2').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ')} `;
// début commun d'un mot : « enregistrer » trouve « enregistrement », « cuves » trouve « cuve » ; un mot court n'est cherché qu'entier (« lot » : ni « lotion »)
function aideRacine(m) { const x = rechSing(m); if (x.length < 5) return x; const nom = /^(.{5,})ement$/.exec(x); const n = Math.max(5, Math.ceil(x.length * 0.72)); return x.slice(0, nom ? Math.min(nom[1].length, n) : n); } // « dégorgement » trouve « dégorger »
const aideForme = (m) => { if (m.includes('+')) return [` ${m.replace(/\+/g, ' ')}`]; const r = aideRacine(m); return r.length < 5 ? [` ${r} `, ` ${r}s `, ` ${r}x `] : [` ${r}`]; };
const AIDE_VIDES = new Set('oenotrack application appli logiciel peut dois doit savoir voudrais aimerais existe moyen facon maniere chose passe sert servir utiliser marche marcher voir ouvrir aller clique cliquer bouton depuis entre quoi pourquoi ca cela y quelqu quelque quelques elles sans peut peux on soit etc deux trois mettre dit dire noter plusieurs meme avant deja toujours jamais ici'.split(' '));
// question → [{ m, formes: [[texte cherché, force]] }] ; `plus` = mots français trouvés par la langue ou demandés par l'assistant
function aideTermes(q, plus) {
  const bruts = uniq(rechDecouper(q)).filter((m) => m.length > 1 && !RECH_VIDES.has(m)); const forts = bruts.filter((m) => !AIDE_VIDES.has(m)); const M = [...(forts.length ? forts : bruts), ...uniq((plus || []).flatMap(rechDecouper)).filter((m) => m.length > 1 && !RECH_VIDES.has(m))];
  return uniq(M).slice(0, 24).map((m) => {
    const F = new Map(); const mettre = (x, f) => aideForme(x).forEach((k) => { if (!(F.get(k) >= f)) F.set(k, f); }); mettre(m, 1);
    [...RECH_SYNONYMES, ...AIDE_SYNONYMES].forEach(([de, vers]) => { if (de.some((y) => y === m || rechSing(y) === rechSing(m))) vers.forEach((v) => mettre(v, v.includes('+') ? 0.9 : 0.6)); });
    return { m, formes: [...F] };
  });
}

// « pourquoi il refuse », « je ne peux pas », « ça ne marche plus » : les refus du moteur répondent mieux que les écrans ; une opération refusée
// l'est le plus souvent pour un volume, un stock ou une capacité, que la question ne nomme pas
const AIDE_REFUS_RE = /\b(refus\w*|bloqu\w*|impossible|interdit\w*|erreur|message|empech\w*|ne (?:peux|peut|veut|marche|fonctionne|passe) (?:pas|plus)|grise\w*)\b/;
const AIDE_REFUS_OPS = /\b(transf\w*|soutir\w*|debourb\w*|assembl\w*|filtr\w*|sorti\w*|tirage|tirer|expedi\w*|remplir)\b/;
const aideRefusMots = (q) => { const t = aidePlat(q); return AIDE_REFUS_RE.test(t) ? { refus: true, plus: AIDE_REFUS_OPS.test(t) ? ['volume', 'stock', 'capacité'] : [] } : { refus: false, plus: [] }; };

/* ---------- langue de l'interface → français ---------- */
// mots d'une autre langue : mots français qui les accompagnent le plus souvent dans les traductions de l'interface (« batch » → lot)
let _aideLexique = { lg: '', L: [] };
function aideFrancais(q, lg) {
  if (!lg || lg === 'fr') return []; const C = typeof tradColonnes === 'function' ? tradColonnes(lg) : null; if (!C) return [];
  if (_aideLexique.lg !== lg) { const df = new Map(); const L = C.table.filter((r) => r[1].length < 60).map(([fr, tr]) => { const f = uniq(rechDecouper(fr)).filter((x) => x.length > 2 && !RECH_VIDES.has(x)); f.forEach((x) => df.set(x, (df.get(x) || 0) + 1)); return { f, t: aidePlat(tr) }; }); _aideLexique = { lg, L, df }; }
  const { L, df } = _aideLexique; const out = [];
  uniq(rechDecouper(q)).filter((m) => m.length > 2 && !RECH_VIDES.has(m)).slice(0, 12).forEach((m) => {
    const F = aideForme(m); const T = L.filter((x) => F.some((k) => x.t.includes(k))); if (!T.length || T.length > L.length * 0.05) return;
    const n = new Map(); T.forEach((x) => x.f.forEach((f) => n.set(f, (n.get(f) || 0) + 1))); const S = [...n].map(([f, k]) => [f, (2 * k) / (T.length + df.get(f))]).sort((a, b) => b[1] - a[1]); S.slice(0, 2).forEach(([f, s], i) => { if (!i || s > 0.25) out.push(f); });
  });
  return uniq(out);
}

/* ---------- index du code ---------- */
const AIDE_FICHIER_LEGAL = /^(?:68l-|18-mentions)/;
const aideIndexDocs = new WeakMap(); // index → extraits prêts à chercher (une fois)
function aideDocsDuCode(index) {
  if (!index || !Array.isArray(index.extraits)) return []; const deja = aideIndexDocs.get(index); if (deja) return deja;
  const D = index.extraits.map(([f, l, nom, page, t]) => { const fichier = index.fichiers[f] || ''; const [module, sub] = String(page || '').split('|'); return { sorte: AIDE_FICHIER_LEGAL.test(fichier) ? 'L' : fichier[0] >= '4' ? 'E' : 'M', fichier, ligne: l, nom, module: module || '', sub: sub || '', texte: t, tete: `${nom.replace(/([a-z])([A-Z])/g, '$1 $2')} ${fichier.replace(/^[^-]*-|\.jsx?$/g, '')}` }; });
  aideIndexDocs.set(index, D); return D;
}

/* ---------- ce que l'application sait déjà : guides, visite, pages, notes, textes de référence ---------- */
// o : { guides, chapitres, pages: [{ module, sub, label, mots, ou }], notes: CHANGELOG }
function aideDocsDuProgramme(o) {
  const O = o || {}; const D = [];
  (O.guides || []).forEach((g) => D.push({ sorte: 'G', guide: g.id, etapes: g.etapes || [], titre: g.titre, tete: `${g.titre} ${g.mots || ''} ${g.resume}`, texte: [`# ${g.resume}`, ...(g.etapes || []).map((e, i) => `${i + 1}. ${e.titre} : ${e.texte}${e.module ? ` [${e.module}${e.sub ? `|${e.sub}` : ''}]` : ''}`)].join('\n'), module: ((g.etapes || []).find((e) => e.module) || {}).module || '', sub: '' }));
  (O.chapitres || []).forEach((c) => { let sub = ''; (c.etapes || []).forEach((e, i) => { if (e.sub) sub = e.sub; D.push({ sorte: 'V', visite: `${c.id}.${i}`, titre: `${c.titre} › ${e.titre}`, tete: `${c.titre} ${e.titre}`, texte: `${e.texte}${e.texteTel ? ` Au téléphone : ${e.texteTel}` : ''}`, module: c.module || '', sub, etape: e }); }); });
  (O.pages || []).forEach((p) => D.push({ sorte: 'P', titre: p.label, tete: `${p.label} ${p.mots || ''}`, texte: `${p.ou ? `${p.ou} › ` : ''}${p.label}${p.cache ? ' (page cachée sur cet appareil : Paramètres › Structure & affichage la réaffiche)' : ''}`, module: p.module, sub: p.sub || '' }));
  // notes de version : une par une, les récentes d'abord ; une ancienne note peut décrire un écran changé depuis
  (O.notes || []).forEach((v, k) => (v.notes || []).forEach((n) => D.push({ sorte: 'N', titre: `Version ${v.v}`, tete: '', texte: String(n), rang: k, module: '', sub: '' })));
  return D;
}
const AIDE_CDC_LIGNES = [['cp', 'cépages principaux'], ['ca', 'cépages accessoires'], ['rc', 'encépagement'], ['r', 'rendement hL/ha'], ['rb', 'rendement butoir hL/ha'], ['rk', 'rendement kg/ha'], ['su', 'richesse en sucre minimale g/L'], ['tn', 'TAV naturel minimal'], ['ta', 'TAV acquis minimal'], ['tt', 'TAV total maximal'], ['en', 'enrichissement'], ['sr', 'sucres'], ['el', 'élevage'], ['mm', 'mise en marché']];
// textes de référence cités par la question : composés des intrants (règle de chaque label), appellations (cahier des charges)
function aideReferences(q) {
  const D = []; const t = ` ${catCle(String(q || ''))} `; const dbVide = { settings: {}, lists: {} };
  REG_COMPOSES.filter((c) => c.re.test(t)).slice(0, 3).forEach((c) => { const L = REG_LABELS.map((l) => { const r = refRegle(dbVide, l.id, c.id); if (!r || (r.defaut && l.export)) return ''; return `- ${l.label} : ${r.statut === 'oui' ? 'autorisé' : r.statut === 'non' ? 'refusé' : 'sous condition'}${r.doseMax != null ? `, dose maximale ${fmt(r.doseMax)} g/hL` : ''}${r.teneurMax != null ? `, teneur maximale ${fmt(r.teneurMax)} mg/L` : ''}${r.condition ? ` — ${r.condition}` : ''}${r.verifie ? '' : ' (à vérifier)'}`; }).filter(Boolean);
    if (c.id === 'so2') REG_SO2.forEach((s) => { const l = refLabel(s.label); if (l && !l.export) L.push(`- ${l.label}, ${(typeof REF_VINS_NOMS === 'object' && REF_VINS_NOMS[s.vin]) || s.vin} : SO₂ total ${s.valeur} mg/L${s.note ? ` (${s.note})` : ''}`); });
    if (L.length) D.push({ sorte: 'T', titre: `Règles des intrants : ${c.label}`, tete: c.label, texte: `${L.join('\n')}\nÀ vérifier dans le texte officiel avant toute décision.`, module: 'intrants', sub: 'labels', fixe: 1 }); });
  const k = ` ${appCle(String(q || ''))} `; let P = appRef().filter((a) => { const n = appCle(a.nom); return n.length > 4 && k.includes(` ${n} `); }).sort((a, b) => b.nom.length - a.nom.length);
  P = P.filter((a, i) => !P.slice(0, i).some((b) => ` ${appCle(b.nom)} `.includes(` ${appCle(a.nom)} `))).slice(0, 2);
  P.forEach((a) => { const c = cdcDe(a.id); if (!c || !c.fiche) return; const f = c.fiche; const L = cdcBlocs(c, {}).slice(0, 4).map((b) => `- ${b.p || 'tous les vins'} : ${AIDE_CDC_LIGNES.filter(([x]) => b[x] != null && b[x] !== '').map(([x, n]) => `${n} ${Array.isArray(b[x]) ? b[x].join(', ') : typeof b[x] === 'number' ? fmt(b[x]) : b[x]}`).join(' ; ')}`.slice(0, 1200));
    if ((f.p || {}).i && f.p.i.length) L.push(`- pratiques interdites : ${f.p.i.join(', ')}`.slice(0, 500)); if ((f.p || {}).m && f.p.m.length) L.push(`- pratiques imposées : ${f.p.m.join(', ')}`.slice(0, 600)); if (L.length) D.push({ sorte: 'T', titre: `Cahier des charges : ${c.nom || a.nom}`, tete: a.nom, texte: `${L.join('\n')}\nRelevé dans le texte homologué : à vérifier avant toute décision.`, module: 'params', sub: 'profil', fixe: 1 }); });
  return D;
}

/* ---------- recherche ---------- */
const AIDE_POIDS = { G: 1, V: 0.8, P: 0.7, E: 0.95, M: 0.85, L: 0.6, N: 0.45, T: 1 };
const AIDE_PART = { G: 0.3, V: 0.1, P: 0.04, E: 0.3, M: 0.24, L: 0.12, N: 0.08, T: 0.2 }; // part de l'envoi que chaque sorte peut prendre
const AIDE_PRETS = new WeakMap(); // extrait → [tête, texte] sans accents
const aidePret = (d) => { let p = AIDE_PRETS.get(d); if (!p) { p = [aidePlat(d.tete || ''), aidePlat(d.texte)]; AIDE_PRETS.set(d, p); } return p; };
const aideCompter = (t, k) => { let n = 0; for (let i = t.indexOf(k); i >= 0 && n < 8; i = t.indexOf(k, i + k.length - 1)) n += 1; return n; };
// note de chaque extrait (mots rares et mots de la tête comptent plus) ; o.module, o.sub : écran ouvert, un peu favorisé
function aideNoter(docs, termes, o) {
  const O = o || {}; const N = docs.length; if (!N || !termes.length) return []; const long = docs.reduce((a, d) => a + d.texte.length, 0) / N;
  const V = termes.map((T) => { const X = new Float32Array(N); let df = 0; for (let i = 0; i < N; i += 1) { const [h, t] = aidePret(docs[i]); let v = 0; for (const [k, f] of T.formes) { const a = h.includes(k) ? 2.2 : 0; const n = aideCompter(t, k); if (a || n) v = Math.max(v, f * (a + n / (n + 0.6 + 0.6 * (docs[i].texte.length / long)))); } if (v > 0) { X[i] = v; df += 1; } } return { X, idf: Math.log(1 + (N - df + 0.5) / (df + 0.5)), df }; });
  const M = termes.map((T) => aideRacine(T.m)); const total = V.reduce((a, v) => a + (v.df ? v.idf : 0), 0) || 1; const out = [];
  for (let i = 0; i < N; i += 1) {
    let s = 0; let couvert = 0; for (const v of V) if (v.X[i]) { s += v.X[i] * v.idf; couvert += v.idf; } if (!s) continue; const d = docs[i]; const [h, t] = aidePret(d);
    for (let k = 1; k < M.length; k += 1) if (V[k].X[i] && V[k - 1].X[i] && (aideProches(t, M[k - 1], M[k]) || aideProches(h, M[k - 1], M[k]))) s += (V[k].idf + V[k - 1].idf) * 0.35;
    s *= 0.35 + 0.65 * (couvert / total); if (O.module && d.module === O.module) s *= O.sub && d.sub === O.sub ? 1.2 : 1.1; if (d.nom && /^sujet du fichier/.test(d.nom)) s *= 0.9; if (d.sorte === 'N') s *= Math.max(0.3, 1 - (d.rang || 0) / 60); out.push({ d, s });
  }
  out.sort((a, b) => b.s - a.s);
  // les premiers relus ligne à ligne : une même ligne qui porte les mots de la question (un refus, quand elle parle d'un refus) passe devant
  const lire = out.slice(0, 160).filter((x) => x.d.fichier); lire.forEach((x) => { let haut = 0; let refus = 0; x.d.texte.split('\n').forEach((l) => { const t = aidePlat(l); let c = 0; termes.forEach((T, k) => { let f = 0; for (const [m, v] of T.formes) if (v > f && t.includes(m)) f = v; c += f * V[k].idf; }); if (l[0] !== 'K') haut = Math.max(haut, c); if (l[0] === 'R') refus = Math.max(refus, c); }); x.s *= 1 + 0.6 * (haut / total) + (O.refus ? 2.2 * (refus / total) : 0); });
  return lire.length ? out.sort((a, b) => b.s - a.s) : out;
}
// deux mots de la question qui se suivent (à trois mots près)
const aideProches = (t, a, b) => { for (let i = t.indexOf(` ${a}`), n = 0; i >= 0 && n < 6; i = t.indexOf(` ${a}`, i + 1), n += 1) { const s = t.slice(i + 1, i + 60).split(' ').slice(1, 5); if (s.some((x) => x.startsWith(b))) return true; } return false; };
// extrait ramené à ce qui répond : sa première ligne, puis les lignes qui portent les mots, puis la suite
function aideReduire(texte, termes, max) {
  const t = String(texte); if (t.length <= max) return t; const L = t.split('\n'); const F = termes.flatMap((T) => T.formes); const note = L.map((l, i) => { const x = aidePlat(l); return F.reduce((a, [k, f]) => a + (x.includes(k) ? f : 0), 0) * (l[0] === 'K' ? 0.4 : 1) + (i === 0 ? 0.5 : 0); });
  const ordre = L.map((_, i) => i).sort((a, b) => note[b] - note[a] || a - b); const garde = new Set(); let n = 0; for (const i of ordre) { const p = L[i].length + 1; if (n + p > max) { if (!garde.size) { garde.add(i); L[i] = `${L[i].slice(0, max - 2)} …`; break; } continue; } garde.add(i); n += p; }
  return L.filter((_, i) => garde.has(i)).join('\n');
}
// question → extraits choisis : { extraits: [{ code: 'G1', d, texte, s }], termes, nb } ; o : { max (signes), module, sub, plus (mots français), guides (ids classés), sauf (extraits déjà envoyés) }
function aideChercher(question, docs, o) {
  const O = { ...(o || {}) }; const max = O.max || AIDE_MAX.distant; const X = aideRefusMots(question); const termes = aideTermes(question, [...X.plus, ...(O.plus || [])]); O.refus = X.refus;
  // « refusé » dit quelle sorte de ligne chercher, pas de quoi on parle : il compte moins que les autres mots
  if (X.refus && termes.some((T) => !AIDE_REFUS_RE.test(` ${T.m} `))) termes.forEach((T) => { if (AIDE_REFUS_RE.test(` ${T.m} `)) T.formes = T.formes.map(([k, f]) => [k, f * 0.4]); });
  const P = {}; const sauf = new Set(O.sauf || []);
  Object.keys(AIDE_POIDS).forEach((k) => { P[k] = []; }); const parSorte = {}; docs.forEach((d) => { (parSorte[d.sorte] = parSorte[d.sorte] || []).push(d); });
  // écrans, règles et textes légaux notés ensemble (un mot est rare ou non pour tout le code) ; les autres sortes chacune de leur côté
  const noter = (sortes) => { const X = aideNoter(sortes.flatMap((k) => parSorte[k] || []), termes, O); sortes.forEach((k) => { P[k] = X.filter((x) => x.d.sorte === k); }); }; noter(['E', 'M', 'L']); ['G', 'V', 'P', 'N', 'T'].forEach((k) => noter([k]));
  // guides : l'ordre de la recherche des guides (fautes légères, traductions) quand il est donné
  if (O.guides) { const R = O.guides.map((id) => (parSorte.G || []).find((d) => d.guide === id)).filter(Boolean); const h = P.G.length ? P.G[0].s : 1; const M = new Map(P.G.map((x) => [x.d, x.s / h])); const place = (d) => { const i = R.indexOf(d); return i < 0 ? 0 : 1 / (1 + i * 0.35); }; P.G = uniq([...R, ...P.G.map((x) => x.d)]).map((d) => ({ d, s: 0.5 * (M.get(d) || 0) + 0.5 * place(d) })).sort((a, b) => b.s - a.s); }
  P.T = (parSorte.T || []).map((d) => ({ d, s: 1 }));
  const haut = Math.max(1e-9, ...['E', 'M', 'L'].map((k) => (P[k].length ? P[k][0].s : 0))); const C = [];
  Object.keys(P).forEach((k) => { const h = 'EML'.includes(k) ? haut : P[k].length ? P[k][0].s : 1; P[k].slice(0, 40).forEach((x) => { const s = (x.s / h) * AIDE_POIDS[k]; if (s > AIDE_POIDS[k] * 0.25 && !sauf.has(x.d)) C.push({ d: x.d, s }); }); });
  C.sort((a, b) => b.s - a.s); const pris = {}; const out = []; let reste = max; const parFichier = {};
  const ajouter = (x, borne) => { const k = x.d.sorte; const un = Math.min(borne, reste, k === 'G' ? max * 0.16 : k === 'T' ? max * 0.2 : Math.max(620, max * 0.07)); if (un < 220 || (un < x.d.texte.length && un < 400)) return false; const f = x.d.fichier; if (f && (parFichier[f] || 0) >= 4) return false; const t = aideReduire(x.d.texte, termes, un); out.push({ ...x, texte: t }); const p = t.length + 90; pris[k] = (pris[k] || 0) + p; reste -= p; if (f) parFichier[f] = (parFichier[f] || 0) + 1; return true; };
  C.forEach((x) => { const k = x.d.sorte; const place = max * AIDE_PART[k] - (pris[k] || 0); if (place > 0 && ajouter(x, Math.max(place, 600))) x.pris = true; });
  C.forEach((x) => { if (!x.pris && reste > 600) ajouter(x, reste); });
  const n = {}; out.sort((a, b) => b.s - a.s); out.forEach((x) => { n[x.d.sorte] = (n[x.d.sorte] || 0) + 1; x.code = `${x.d.sorte}${n[x.d.sorte]}`; }); return { extraits: out, termes, nb: out.length };
}
const AIDE_MAX = { distant: 26000, local: 7500 }; // signes d'extraits envoyés : service distant, modèle installé sur l'ordinateur (contexte court)
// seconde recherche : les extraits nouveaux d'abord, puis les premiers déjà lus tant qu'il reste de la place ; codes renumérotés
function aideReunir(nouveaux, anciens, max) {
  const out = []; let n = 0; const vus = new Set(); [...nouveaux, ...anciens].forEach((x) => { const p = x.texte.length + 90; if (vus.has(x.d) || n + p > max + 600) return; vus.add(x.d); n += p; out.push({ ...x }); });
  const k = {}; out.forEach((x) => { k[x.d.sorte] = (k[x.d.sorte] || 0) + 1; x.code = `${x.d.sorte}${k[x.d.sorte]}`; }); return out;
}
