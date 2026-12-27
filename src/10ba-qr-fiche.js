/* ============ FICHE LISIBLE DANS UN QR CODE (0.209.0-alpha.1) ============
   Demande de l'exploitation du 26/12/2026 : des QR codes de produits, de cuves et de lots lisibles sans Œnotrack. Un seul QR pour les deux :
   il ouvre une petite page du site (qr.html, tools/page-qr.cjs) avec, dans le fragment de l'adresse (jamais envoyé au serveur), l'identifiant de
   l'élément et une fiche compressée :  …/qr.html#cuve=ct12&f=1<chiffres>   (cuve | lot | fini | produit ; « 1 » = version du format).
   Une version antérieure d'Œnotrack lit encore l'identifiant d'une cuve ou d'un produit : elle ignore « f ».
   Ce qui est entre QR-PAGE-DEBUT et QR-PAGE-FIN est aussi le programme de cette page (sans React, sans réseau) : ne rien y mettre qui dépende du
   reste d'Œnotrack. Extraction des données, réglage et choix : 16qr-fiches-etiquettes.js.
   FORMAT 1 FIGÉ : une étiquette collée reste des années. Ne jamais changer l'amorce, le modèle, les clés ni leur sens (le bloc de tests relit des
   fiches écrites par cette version) ; pour changer, ajouter un format 2 et garder la lecture du 1.
   Tout ce qui vient d'un QR est hostile par principe : longueurs bornées, caractères de contrôle et de sens d'écriture retirés, liens en https seulement,
   rien n'est jamais écrit comme du HTML. */
/*QR-PAGE-DEBUT*/
const QF_VERSION = 1; const QF_CHIFFRES_MAX = 7000; const QF_OCTETS_MAX = 6000;
// texte connu d'avance des deux côtés (exemples de fiches, mentions de danger du règlement CLP, premiers secours) : il apprend au modèle les tournures
// habituelles, une fiche courte tient ainsi dans un petit QR. Données fictives.
const QF_AMORCE = `p261226
nSoude caustique lessive 30 %
jsulfites,oeuf,lait
wNettoyant alcalin, détartrant, désinfectant acide, dégraissant, détergent, lubrifiant de qualité alimentaire
pde 1 à 3 % ; 15 à 30 min
MD
P57
HH290 : Peut être corrosif pour les métaux.
	H314 : Provoque de graves brûlures de la peau et de graves lésions des yeux.
	H315 : Provoque une irritation cutanée.
	H317 : Peut provoquer une allergie cutanée.
	H318 : Provoque de graves lésions des yeux.
	H319 : Provoque une sévère irritation des yeux.
	H302 : Nocif en cas d’ingestion.
	H312 : Nocif par contact cutané.
	H332 : Nocif par inhalation.
	H301 : Toxique en cas d’ingestion.
	H311 : Toxique par contact cutané.
	H331 : Toxique par inhalation.
	H330 : Mortel par inhalation.
	H304 : Peut être mortel en cas d’ingestion et de pénétration dans les voies respiratoires.
	H334 : Peut provoquer des symptômes allergiques ou d’asthme ou des difficultés respiratoires par inhalation.
	H335 : Peut irriter les voies respiratoires.
	H336 : Peut provoquer somnolence ou vertiges.
	H360 : Peut nuire à la fertilité ou au fœtus. H351 : Susceptible de provoquer le cancer.
	H373 : Risque présumé d’effets graves pour les organes à la suite d’expositions répétées ou d’une exposition prolongée.
	H225 : Liquide et vapeurs très inflammables.
	H226 : Liquide et vapeurs inflammables.
	H222 : Aérosol extrêmement inflammable.
	H229 : Récipient sous pression : peut éclater sous l’effet de la chaleur.
	H228 : Matière solide inflammable.
	H242 : Peut s’enflammer sous l’effet de la chaleur.
	H271 : Peut provoquer un incendie ou une explosion ; comburant puissant.
	H272 : Peut aggraver un incendie ; comburant.
	H280 : Contient un gaz sous pression ; peut exploser sous l’effet de la chaleur.
	H400 : Très toxique pour les organismes aquatiques.
	H410 : Très toxique pour les organismes aquatiques, entraîne des effets néfastes à long terme.
	H411 : Toxique pour les organismes aquatiques, entraîne des effets néfastes à long terme.
	H412 : Nocif pour les organismes aquatiques, entraîne des effets néfastes à long terme.
EUH031 : Au contact d’un acide, dégage un gaz toxique.
EUH066 : L’exposition répétée peut provoquer dessèchement ou gerçures de la peau.
EUH208 : Contient . Peut produire une réaction allergique.
EUH210 : Fiche de données de sécurité disponible sur demande.
Eglvtbm
CMasque : si la ventilation est insuffisante, en cas de formation de vapeurs, d’aérosols ou de poussières.
	Gants : nitrile, néoprène, PVC. Lunettes : en cas de risque de projections.
SEn cas de contact avec les yeux : rincer immédiatement et abondamment à l’eau pendant 15 minutes, paupières bien écartées, enlever les lentilles de contact, consulter un médecin ou un ophtalmologiste.
	Contact avec la peau : retirer les vêtements souillés, laver abondamment à l’eau et au savon. Si l’irritation persiste, consulter un médecin.
	Inhalation : transporter la personne à l’air frais, la garder au repos. En cas de malaise, appeler un médecin.
	Ingestion : ne pas faire vomir, rincer la bouche à l’eau, ne rien donner à boire. Appeler immédiatement un centre antipoison ou un médecin et montrer l’étiquette.
UINRS / ORFILA : +33 (0)1 45 42 59 59 ; 15 ou 112 ; numéro d’urgence 24 h/24
Fwww.fournisseur.fr/fds/fiche-de-donnees-de-securite.pdf\0p261103
nMétabisulfite de potassium
wConservateur, antioxydant (SO₂)
p5 à 10 g/hL de moût, 2 g/hL, 30 mL/hL ; dose maximale légale : 30 g/hL
MA
P7
HH319 : Provoque une sévère irritation des yeux.
Egl\0p270215
nLevure Saccharomyces cerevisiae DV10
wLevures sèches actives, enzymes, bactéries lactiques, bentonite, colle, tanins, gomme arabique, sucre, bouchons
p20 g/hL\0c261226
nCuve 12
kCuve
sChai de Saumur
zCuverie principale
mInox
v5000
a2015
rFT 2015-0342
lPN26-01\t4850\tB\t2026\tChampagne
lCH25-RES\t1200.5\tR\t2025\tCoteaux champenois\0c261104
nFût 7
kFût / barrique
sSite principal
zHalle A
mBois de chêne
v228
a2021
lVR25-03\t225\tN\t2025\tSaumur-Champigny\0c261012
nCiterne 3
kCiterne
mFibre de verre
v10000
l\0c260930
nCuve béton 4
kCuve thermorégulée
mBéton
v7500\0l261226
nAS26-01
gAssemblage 2026 – Brut sans année, cuvée Chardonnay, Pinot noir, Meunier
kAssemblage
cB
yNV
eChampagne
qConventionnel
uAmbonnay 60 %, Verzy 25 %, Cramant 15 %
hv\t260905\t260918
hp\t260905\t260919
ha\t260315
ht\t260420
t12.45@261103
x1.2
b48
jsulfites\0f261226
nLF-26-001
gBrut nature – dégorgé octobre 2026
cB
y2019
eChampagne
qBIO
uVerzenay 100 %
hv\t190910
ht\t200415
hd\t261005
he\t261120
o8
t12.5@261010
x7.5
b62
jsulfites\0f261203
nSC25-M1
gSaumur-Champigny 2025, Cabernet franc
cN
y2025
eSaumur-Champigny
hv\t250920\t250928
hm\t261125
t13.2@261118
x0.4
b85
jsulfites,oeuf\0`;

/* ---------- compression : prédiction bit à bit (contextes de 0 à 5 octets et mot en cours, mélange appris) et codage arithmétique ----------
   Calculs entiers seulement : le même résultat dans tous les navigateurs. */
const QF_N = 7; const QF_T = 131072;
const QF_SQ = [1, 2, 3, 6, 10, 16, 27, 45, 73, 120, 194, 310, 488, 747, 1101, 1546, 2047, 2549, 2994, 3348, 3607, 3785, 3901, 3975, 4022, 4050, 4068, 4079, 4085, 4089, 4092, 4093, 4094];
const QF_CONF = [0, 20, 20, 20, 18, 18, 18, 18]; const QF_VUS_MAX = 60;
function qfEcraser(d) { if (d > 2047) return 4095; if (d < -2047) return 1; const w = d & 127; const i = (d >> 7) + 16; return (QF_SQ[i] * (128 - w) + QF_SQ[i + 1] * w + 64) >> 7; }
let QF_TABLES = null;
function qfTables() {
  if (QF_TABLES) return QF_TABLES; const etire = new Int16Array(4096); let k = 0;
  for (let x = -2047; x <= 2047; x += 1) { const v = qfEcraser(x); for (let i = k; i <= v; i += 1) etire[i] = x; if (v + 1 > k) k = v + 1; } for (let i = k; i < 4096; i += 1) etire[i] = 2047;
  const pas = []; for (let i = 0; i <= QF_VUS_MAX; i += 1) pas.push(Math.floor(655360 / (10 * i + 12)));
  QF_TABLES = { etire, pas }; return QF_TABLES;
}
const qfModeleNeuf = () => ({ p: new Uint16Array(QF_N * QF_T).fill(32768), n: new Uint8Array(QF_N * QF_T), k: new Uint8Array(QF_N * QF_T), w: new Int32Array((QF_N + 1) * QF_N).fill(20000), h: new Uint32Array(QF_N), passe: [0, 0, 0, 0, 0, 0], mot: 0 });
const qfModeleCopie = (S) => ({ p: S.p.slice(), n: S.n.slice(), k: S.k.slice(), w: S.w.slice(), h: S.h.slice(), passe: S.passe.slice(), mot: S.mot });
function qfContextes(S, c) {
  if (c >= 0) { S.passe.unshift(c); S.passe.length = 6; const l = c | 32; S.mot = (l >= 97 && l <= 122) || c >= 128 || (c >= 48 && c <= 57) ? Math.imul(S.mot + l + 1, 0x2F0B4C47) >>> 0 : 0; }
  let h = 0; for (let i = 0; i < QF_N; i += 1) { if (i === QF_N - 1) h = S.mot; else if (i > 0) h = Math.imul(h + S.passe[i - 1] + 1, 0x9E3779B1) >>> 0; S.h[i] = Math.imul(h ^ (i * 0x1234567 + 1), 0x85EBCA6B) >>> 0; }
}
// un octet : bitDe(p) rend le bit lu ou à écrire, p = chance (sur 4096) que ce soit un 1
function qfOctet(S, bitDe) {
  const { etire, pas } = qfTables(); const J = new Int32Array(QF_N); const X = new Int32Array(QF_N); let c0 = 1;
  while (c0 < 256) {
    let ordre = 0;
    for (let i = 0; i < QF_N; i += 1) {
      let x = Math.imul(S.h[i] + Math.imul(c0, 0x3D4D51CB), 0xC2B2AE35) >>> 0; x = (x ^ (x >>> 15)) >>> 0; const j = i * QF_T + (x & (QF_T - 1)); const c = x >>> 24;
      if (S.k[j] !== c) { S.k[j] = c; S.p[j] = 32768; S.n[j] = 0; } J[i] = j; const n = S.n[j]; if (n) ordre += 1; X[i] = n ? (etire[S.p[j] >> 4] * QF_CONF[Math.min(n, 7)]) >> 4 : 0;
    }
    const W = ordre * QF_N; let s = 0; for (let i = 0; i < QF_N; i += 1) s += Math.imul(X[i], S.w[W + i]) >> 8; s >>= 8;
    const p = Math.min(4094, Math.max(1, qfEcraser(s))); const y = bitDe(p) ? 1 : 0; const e = ((y << 12) - p) * 8;
    for (let i = 0; i < QF_N; i += 1) { S.w[W + i] += (X[i] * e + 0x2000) >> 14; const j = J[i]; const n = S.n[j]; S.p[j] += Math.trunc((((y ? 65535 : 0) - S.p[j]) * pas[n]) / 65536); if (n < QF_VUS_MAX) S.n[j] = n + 1; }
    c0 = (c0 << 1) | y;
  }
  return c0 & 255;
}
let QF_PRET = null;
function qfModele() {
  if (!QF_PRET) { const S = qfModeleNeuf(); qfContextes(S, -1); new TextEncoder().encode(QF_AMORCE).forEach((c) => { let k = 7; qfOctet(S, () => { const b = (c >> k) & 1; k -= 1; return b; }); qfContextes(S, c); }); QF_PRET = S; }
  return qfModeleCopie(QF_PRET);
}
// octets → texte, ou null (trop long, abîmé) ; un octet nul marque la fin
function qfDecompresser(octets) {
  const S = qfModele(); let a = 0; let b = 0xffffffff; let v = 0; let i = 0; const lire = () => { const o = i < octets.length ? octets[i] : 0; i += 1; return o; };
  for (let k = 0; k < 4; k += 1) v = ((v << 8) | lire()) >>> 0;
  const bit = (p) => { const m = (a + Math.floor((b - a) / 4096) * p) >>> 0; const y = v <= m; if (y) b = m; else a = (m + 1) >>> 0; while (((a ^ b) & 0xff000000) === 0) { a = (a << 8) >>> 0; b = ((b << 8) | 255) >>> 0; v = ((v << 8) | lire()) >>> 0; } return y; };
  const L = []; for (;;) { const c = qfOctet(S, bit); if (!c) break; L.push(c); if (L.length > QF_OCTETS_MAX || i > octets.length + 8) return null; qfContextes(S, c); }
  try { return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(L)); } catch (e) { return null; }
}
// contrôle (CRC-24) de la fiche et de l'identifiant qui l'accompagne : une adresse coupée ou retapée est dite « abîmée ». Ce n'est pas une signature.
function qfControle(texte) { let c = 0xb704ce; new TextEncoder().encode(texte).forEach((o) => { c ^= o << 16; for (let k = 0; k < 8; k += 1) { c <<= 1; if (c & 0x1000000) c ^= 0x1864cfb; } }); return c & 0xffffff; }
// deux octets = cinq chiffres (un QR code écrit les chiffres trois fois plus serré que les lettres)
function qfOctetsDeChiffres(s) {
  const r = s.length % 5; if (r !== 0 && r !== 3) return null; const L = [];
  for (let i = 0; i < s.length; i += 5) { const x = s.slice(i, i + 5); const n = Number(x); if (x.length === 5) { if (n > 65535) return null; L.push(n >> 8, n & 255); } else { if (n > 255) return null; L.push(n); } }
  return L;
}

/* ---------- contenu : première ligne « type + date (aammjj) », puis une ligne par information (clé d'une lettre + valeur) ----------
   analyses : « 12.45@261103 » (valeur, date), date omise quand elle est celle de la ligne d'avant ; étape « h » : code, date, date de fin ; lot d'une cuve « l » :
   n° de lot, litres, couleur (B blanc, R rosé, N rouge), millésime, appellation (« l » seul : cuve vide) */
const QF_TYPES = { c: 'cuve', l: 'lot', f: 'fini', p: 'produit' };
const QF_LIEN_RE = /^[\w.-]{1,80}$/;
// clé : [groupe, longueur gardée, combien de lignes au plus]
const QF_CLES = {
  n: ['identite', 120], g: ['identite', 160], k: ['identite', 80], s: ['identite', 80], z: ['identite', 80], m: ['identite', 60], v: ['identite', 12], a: ['identite', 4], r: ['identite', 60],
  l: ['contenu', 120, 8], c: ['identite', 1], y: ['identite', 12], e: ['identite', 120], q: ['identite', 80],
  u: ['trace', 300], h: ['trace', 20, 12], o: ['trace', 8], t: ['analyses', 16], x: ['analyses', 16], b: ['analyses', 16], j: ['allergenes', 120],
  w: ['usage', 240], p: ['usage', 240], M: ['danger', 1], P: ['danger', 9], H: ['danger', 1400], E: ['protections', 160], C: ['protections', 400], S: ['secours', 1000], U: ['secours', 160], F: ['fds', 300],
};
const QF_GROUPES = { cuve: ['identite', 'contenu'], lot: ['identite', 'trace', 'analyses', 'allergenes'], fini: ['identite', 'trace', 'analyses', 'allergenes'], produit: ['identite', 'usage', 'danger', 'protections', 'secours', 'allergenes', 'fds'] };
// caractères de contrôle, invisibles ou qui changent le sens d'écriture : retirés (un texte ne peut pas se faire passer pour un autre)
const qfPropre = (s, max) => Array.from(String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u00ad\u061c\u115f\u1160\u17b4\u17b5\u180e\u200b-\u200f\u2028-\u202e\u2060-\u206f\u3164\ufe00-\ufe0f\ufeff\uffa0\ufff0-\uffff]/g, '')).slice(0, max || 300).join('').trim();
const qfDateLire = (s) => { const m = /^(\d\d)(\d\d)(\d\d)$/.exec(String(s || '')); if (!m) return ''; const d = `20${m[1]}-${m[2]}-${m[3]}`; const x = new Date(`${d}T00:00:00Z`); return Number.isFinite(x.getTime()) && x.toISOString().slice(0, 10) === d ? d : ''; };
// adresse d'une fiche de données de sécurité : https seulement, un vrai nom de site, ni identifiant ni port cachés dans l'adresse
function qfAdresseSure(s) {
  const t = String(s || ''); if (!t || t.length > 310 || /[\s\\<>"'`{}|^]/.test(t)) return null;
  try { const u = new URL(/^https:\/\//i.test(t) ? t : `https://${t}`); if (u.protocol !== 'https:' || u.username || u.password || u.port || !/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z][a-z0-9-]*[a-z0-9]$/.test(u.hostname) || /(^|\.)(localhost|local|lan|internal|home|arpa)$/.test(u.hostname)) return null; return { url: u.href, hote: u.hostname }; } catch (e) { return null; }
}
// texte de la fiche → { type, date, v: { clé: valeur | [lignes] } }, ou null
function qfAnalyser(texte) {
  const L = String(texte || '').split('\n'); const type = QF_TYPES[(L[0] || '')[0]]; const date = qfDateLire((L[0] || '').slice(1)); if (!type || !date) return null; const v = {}; const G = QF_GROUPES[type]; let der = '';
  L.slice(1).forEach((x) => {
    // « H », « C » et « S » tiennent sur plusieurs lignes : la suite commence par une tabulation
    if (x[0] === '\t') { if (der && !Array.isArray(v[der])) v[der] = `${v[der]}\n${x.slice(1)}`; return; }
    const k = x[0]; const D = Object.prototype.hasOwnProperty.call(QF_CLES, k) ? QF_CLES[k] : null; der = ''; if (!D || !G.includes(D[0])) return;
    if (D[2]) { v[k] = v[k] || []; if (v[k].length < D[2]) v[k].push(x.slice(1)); } else if (v[k] === undefined) { v[k] = x.slice(1); der = k; }
  });
  Object.keys(v).forEach((k) => { const D = QF_CLES[k]; if (Array.isArray(v[k])) v[k] = v[k].map((x) => x.split('\t').slice(0, 5).map((y) => qfPropre(y, D[1]))); else { v[k] = v[k].split('\n').slice(0, 30).map((y) => qfPropre(y, D[1])).filter(Boolean).join('\n').slice(0, D[1] + 30); if (!v[k]) delete v[k]; } });
  return v.n ? { type, date, v } : null;
}
// fragment d'une adresse → { type, id, domaine?, fiche } | { type, id, domaine?, erreur: 'version' | 'abime' | 'sans' } | null (autre chose qu'un élément d'Œnotrack)
function qfLireFragment(hash) {
  const h = String(hash || '').replace(/^#/, '').slice(0, QF_CHIFFRES_MAX + 400); const m = /^(cuve|lot|fini|produit)=([^&]{1,120})(?:&f=([0-9]*))?(.*)$/.exec(h); if (!m) return null;
  let id = ''; try { id = decodeURIComponent(m[2]); } catch (e) { return null; } const base = { type: m[1], id };
  if (m[1] === 'produit') { const x = /^([hmi])\.([\w.-]{1,80})$/.exec(id); if (!x) return null; base.domaine = x[1]; } else if (!QF_LIEN_RE.test(id)) return null;
  if (m[3] === undefined) return { ...base, erreur: 'sans' }; if (m[4]) return { ...base, erreur: 'abime' }; if (!m[3]) return { ...base, erreur: 'abime' };
  if (m[3][0] !== String(QF_VERSION)) return { ...base, erreur: m[3][0] === '0' ? 'abime' : 'version' };
  const O = qfOctetsDeChiffres(m[3].slice(1)); if (!O || O.length < 5) return { ...base, erreur: 'abime' }; const t = qfDecompresser(O.slice(3)); const c = (O[0] << 16) | (O[1] << 8) | O[2];
  if (t === null || qfControle(`${m[1]}=${id}\n${t}`) !== c) return { ...base, erreur: 'abime' }; const F = qfAnalyser(t); return F && F.type === m[1] ? { ...base, fiche: F } : { ...base, erreur: 'abime' };
}
// repères (opaques) des éléments de cet appareil, écrits par Œnotrack : la page dit si la fiche à jour est ici. Identifiant et nom : deux exploitations
// ont souvent les mêmes identifiants, rarement les mêmes noms
const QF_ICI_CLE = 'oenotrack-qr-ici';
const QF_BASE_CLE = 'oenotrack-db-v2';
function qfRepere(type, id, nom) { const t = `${type}|${id}|${qfPropre(nom, 120).toLowerCase()}`; let a = 0x811c9dc5; let b = 0x1b873593; for (let i = 0; i < t.length; i += 1) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x5bd1e995) ^ (b >>> 13); } return ((a >>> 0) * 1024 + ((b >>> 0) & 1023)).toString(36); }
const qfIci = (liste, r) => ` ${String(liste || '')} `.includes(` ${qfRepere(r.type, r.id, r.fiche ? r.fiche.v.n : '')} `);

/* ---------- textes de la fiche, six langues : [français, anglais, espagnol, italien, allemand, portugais] ---------- */
const QF_LANGUES = ['fr', 'en', 'es', 'it', 'de', 'pt'];
const QF_LOCALES = { fr: 'fr-FR', en: 'en-GB', es: 'es-ES', it: 'it-IT', de: 'de-DE', pt: 'pt-PT' };
const QF_TEXTES = {
  cuve: ['Contenant', 'Container', 'Recipiente', 'Contenitore', 'Behälter', 'Recipiente'], lot: ['Lot', 'Batch', 'Lote', 'Lotto', 'Charge', 'Lote'], fini: ['Lot en bouteilles', 'Bottled batch', 'Lote embotellado', 'Lotto in bottiglia', 'Flaschencharge', 'Lote engarrafado'],
  produitH: ['Produit d’hygiène', 'Cleaning product', 'Producto de higiene', 'Prodotto per l’igiene', 'Hygienemittel', 'Produto de higiene'], produitM: ['Produit de maintenance', 'Maintenance product', 'Producto de mantenimiento', 'Prodotto per la manutenzione', 'Wartungsmittel', 'Produto de manutenção'], produitI: ['Produit pour le vin', 'Winemaking product', 'Producto para el vino', 'Prodotto per il vino', 'Mittel für den Wein', 'Produto para o vinho'],
  identite: ['Identité', 'Identity', 'Identidad', 'Identità', 'Angaben', 'Identidade'], contenu: ['Contenu', 'Contents', 'Contenido', 'Contenuto', 'Inhalt', 'Conteúdo'], trace: ['Traçabilité', 'Traceability', 'Trazabilidad', 'Tracciabilità', 'Rückverfolgbarkeit', 'Rastreabilidade'],
  analyses: ['Analyses', 'Analyses', 'Análisis', 'Analisi', 'Analysen', 'Análises'], allergenes: ['Allergènes', 'Allergens', 'Alérgenos', 'Allergeni', 'Allergene', 'Alergénios'], usage: ['Emploi', 'Use', 'Uso', 'Impiego', 'Anwendung', 'Utilização'],
  danger: ['Dangers', 'Hazards', 'Peligros', 'Pericoli', 'Gefahren', 'Perigos'], protections: ['Protections à porter', 'Protection to wear', 'Protecciones que llevar', 'Protezioni da indossare', 'Schutzausrüstung', 'Proteções a usar'],
  secours: ['Premiers secours et urgence', 'First aid and emergency', 'Primeros auxilios y urgencia', 'Primo soccorso ed emergenza', 'Erste Hilfe und Notfall', 'Primeiros socorros e urgência'], fds: ['Fiche de données de sécurité', 'Safety data sheet', 'Ficha de datos de seguridad', 'Scheda di dati di sicurezza', 'Sicherheitsdatenblatt', 'Ficha de dados de segurança'],
  n: ['Nom', 'Name', 'Nombre', 'Nome', 'Name', 'Nome'], code: ['N° de lot', 'Batch no.', 'N.º de lote', 'N. di lotto', 'Chargennummer', 'N.º de lote'], g: ['Désignation', 'Description', 'Designación', 'Designazione', 'Bezeichnung', 'Designação'], k: ['Type', 'Type', 'Tipo', 'Tipo', 'Art', 'Tipo'], s: ['Site', 'Site', 'Sitio', 'Sito', 'Standort', 'Local'], z: ['Zone', 'Zone', 'Zona', 'Zona', 'Bereich', 'Zona'],
  m: ['Matière', 'Material', 'Material', 'Materiale', 'Material', 'Material'], v: ['Capacité', 'Capacity', 'Capacidad', 'Capacità', 'Fassungsvermögen', 'Capacidade'], a: ['Année', 'Year', 'Año', 'Anno', 'Baujahr', 'Ano'], r: ['N° de série', 'Serial no.', 'N.º de serie', 'N. di serie', 'Seriennummer', 'N.º de série'],
  c: ['Couleur', 'Colour', 'Color', 'Colore', 'Farbe', 'Cor'], y: ['Millésime', 'Vintage', 'Añada', 'Annata', 'Jahrgang', 'Colheita'], NV: ['non millésimé', 'non-vintage', 'sin añada', 'non millesimato', 'ohne Jahrgang', 'sem ano de colheita'], e: ['Appellation', 'Appellation', 'Denominación', 'Denominazione', 'Herkunftsbezeichnung', 'Denominação'], q: ['Revendication', 'Certification', 'Certificación', 'Certificazione', 'Zertifizierung', 'Certificação'],
  B: ['blanc', 'white', 'blanco', 'bianco', 'weiß', 'branco'], R: ['rosé', 'rosé', 'rosado', 'rosato', 'rosé', 'rosé'], N: ['rouge', 'red', 'tinto', 'rosso', 'rot', 'tinto'],
  vide: ['Vide', 'Empty', 'Vacío', 'Vuoto', 'Leer', 'Vazio'], volume: ['Volume', 'Volume', 'Volumen', 'Volume', 'Volumen', 'Volume'],
  u: ['Origine des raisins', 'Origin of the grapes', 'Origen de las uvas', 'Origine delle uve', 'Herkunft der Trauben', 'Origem das uvas'], o: ['Dosage', 'Dosage', 'Dosificación', 'Dosaggio', 'Dosage', 'Dosagem'],
  hv: ['Vendange', 'Harvest', 'Vendimia', 'Vendemmia', 'Lese', 'Vindima'], hp: ['Pressurage', 'Pressing', 'Prensado', 'Pressatura', 'Pressung', 'Prensagem'], hr: ['Réception', 'Reception', 'Recepción', 'Ricevimento', 'Annahme', 'Receção'], ha: ['Assemblage', 'Blending', 'Ensamblaje', 'Assemblaggio', 'Verschnitt', 'Lotação'], ht: ['Tirage', 'Bottling for second fermentation', 'Tiraje', 'Tiraggio', 'Tirage', 'Tiragem'],
  hm: ['Mise en bouteille', 'Bottling', 'Embotellado', 'Imbottigliamento', 'Abfüllung', 'Engarrafamento'], hd: ['Dégorgement', 'Disgorgement', 'Degüelle', 'Sboccatura', 'Degorgieren', 'Degorgement'], he: ['Habillage', 'Labelling', 'Etiquetado', 'Etichettatura', 'Etikettierung', 'Rotulagem'],
  t: ['TAV', 'Alcohol by volume', 'Grado alcohólico', 'Titolo alcolometrico', 'Alkoholgehalt', 'Título alcoométrico'], x: ['Sucres', 'Sugars', 'Azúcares', 'Zuccheri', 'Zucker', 'Açúcares'], b: ['SO₂ total', 'Total SO₂', 'SO₂ total', 'SO₂ totale', 'Gesamt-SO₂', 'SO₂ total'], i: ['analysé le {d}', 'analysed on {d}', 'analizado el {d}', 'analizzato il {d}', 'analysiert am {d}', 'analisado em {d}'],
  j: ['Contient', 'Contains', 'Contiene', 'Contiene', 'Enthält', 'Contém'], aucun: ['Aucun allergène noté dans Œnotrack', 'No allergen recorded in Œnotrack', 'Ningún alérgeno anotado en Œnotrack', 'Nessun allergene annotato in Œnotrack', 'Kein Allergen in Œnotrack vermerkt', 'Nenhum alergénio anotado no Œnotrack'],
  oeuf: ['œuf', 'egg', 'huevo', 'uovo', 'Ei', 'ovo'], lait: ['lait', 'milk', 'leche', 'latte', 'Milch', 'leite'], gluten: ['gluten', 'gluten', 'gluten', 'glutine', 'Gluten', 'glúten'], sulfites: ['sulfites', 'sulphites', 'sulfitos', 'solfiti', 'Sulfite', 'sulfitos'], enzymes: ['enzymes', 'enzymes', 'enzimas', 'enzimi', 'Enzyme', 'enzimas'], poisson: ['poisson', 'fish', 'pescado', 'pesce', 'Fisch', 'peixe'], crustaces: ['crustacés', 'crustaceans', 'crustáceos', 'crostacei', 'Krebstiere', 'crustáceos'], soja: ['soja', 'soya', 'soja', 'soia', 'Soja', 'soja'], fruitsCoque: ['fruits à coque', 'nuts', 'frutos de cáscara', 'frutta a guscio', 'Schalenfrüchte', 'frutos de casca rija'],
  w: ['Usage', 'Purpose', 'Uso', 'Uso', 'Verwendung', 'Uso'], p: ['Dose ou concentration', 'Dose or concentration', 'Dosis o concentración', 'Dose o concentrazione', 'Dosis oder Konzentration', 'Dose ou concentração'], M: ['Mention', 'Signal word', 'Palabra de advertencia', 'Avvertenza', 'Signalwort', 'Palavra-sinal'], H: ['Mentions de danger', 'Hazard statements', 'Indicaciones de peligro', 'Indicazioni di pericolo', 'Gefahrenhinweise', 'Advertências de perigo'], P: ['Pictogrammes', 'Pictograms', 'Pictogramas', 'Pittogrammi', 'Piktogramme', 'Pictogramas'],
  MD: ['DANGER', 'DANGER', 'PELIGRO', 'PERICOLO', 'GEFAHR', 'PERIGO'], MA: ['ATTENTION', 'WARNING', 'ATENCIÓN', 'ATTENZIONE', 'ACHTUNG', 'ATENÇÃO'],
  P1: ['Explosif', 'Explosive', 'Explosivo', 'Esplosivo', 'Explosiv', 'Explosivo'], P2: ['Inflammable', 'Flammable', 'Inflamable', 'Infiammabile', 'Entzündbar', 'Inflamável'], P3: ['Comburant', 'Oxidising', 'Comburente', 'Comburente', 'Brandfördernd', 'Comburente'], P4: ['Gaz sous pression', 'Gas under pressure', 'Gas a presión', 'Gas sotto pressione', 'Gas unter Druck', 'Gás sob pressão'], P5: ['Corrosif', 'Corrosive', 'Corrosivo', 'Corrosivo', 'Ätzend', 'Corrosivo'],
  P6: ['Toxique', 'Toxic', 'Tóxico', 'Tossico', 'Giftig', 'Tóxico'], P7: ['Nocif, irritant', 'Harmful, irritant', 'Nocivo, irritante', 'Nocivo, irritante', 'Gesundheitsschädlich, reizend', 'Nocivo, irritante'], P8: ['Danger pour la santé', 'Health hazard', 'Peligro para la salud', 'Pericolo per la salute', 'Gesundheitsgefahr', 'Perigo para a saúde'], P9: ['Dangereux pour l’environnement', 'Hazardous to the environment', 'Peligroso para el medio ambiente', 'Pericoloso per l’ambiente', 'Umweltgefährlich', 'Perigoso para o ambiente'],
  E: ['Porter', 'Wear', 'Llevar', 'Indossare', 'Tragen', 'Usar'], C: ['Selon les cas', 'Depending on the case', 'Según el caso', 'Secondo i casi', 'Je nach Fall', 'Conforme o caso'], Eg: ['gants', 'gloves', 'guantes', 'guanti', 'Handschuhe', 'luvas'], El: ['lunettes', 'goggles', 'gafas', 'occhiali', 'Schutzbrille', 'óculos'], Ev: ['écran facial', 'face shield', 'pantalla facial', 'schermo facciale', 'Gesichtsschutz', 'viseira'], Em: ['protection respiratoire', 'respiratory protection', 'protección respiratoria', 'protezione respiratoria', 'Atemschutz', 'proteção respiratória'], Et: ['tablier, combinaison', 'apron, overalls', 'delantal, mono', 'grembiule, tuta', 'Schürze, Schutzanzug', 'avental, fato'], Eb: ['bottes', 'boots', 'botas', 'stivali', 'Stiefel', 'botas'],
  S: ['Premiers secours', 'First aid', 'Primeros auxilios', 'Primo soccorso', 'Erste Hilfe', 'Primeiros socorros'], U: ['Urgence', 'Emergency', 'Urgencia', 'Emergenza', 'Notfall', 'Urgência'], F: ['Ouvrir la fiche du fournisseur', 'Open the supplier’s sheet', 'Abrir la ficha del proveedor', 'Apri la scheda del fornitore', 'Blatt des Lieferanten öffnen', 'Abrir a ficha do fornecedor'],
  exterieur: ['site extérieur', 'external site', 'sitio externo', 'sito esterno', 'externe Website', 'site externo'],
  imprime: ['Fiche imprimée le {d}', 'Sheet printed on {d}', 'Ficha impresa el {d}', 'Scheda stampata il {d}', 'Blatt gedruckt am {d}', 'Ficha impressa em {d}'],
  contenuLe: ['Contenu au {d}', 'Contents on {d}', 'Contenido a {d}', 'Contenuto al {d}', 'Inhalt am {d}', 'Conteúdo em {d}'], contenuNote: ['Il a pu changer depuis l’impression.', 'It may have changed since printing.', 'Puede haber cambiado desde la impresión.', 'Può essere cambiato dopo la stampa.', 'Er kann sich seit dem Druck geändert haben.', 'Pode ter mudado desde a impressão.'],
};
const qfTx = (k, lg, d) => { const L = Object.prototype.hasOwnProperty.call(QF_TEXTES, k) ? QF_TEXTES[k] : null; const t = L ? L[Math.max(0, QF_LANGUES.indexOf(lg))] : ''; return d === undefined ? t : t.replace('{d}', () => d); };
const qfDateTexte = (iso, lg) => { const x = new Date(`${iso}T00:00:00Z`); return Number.isFinite(x.getTime()) ? x.toLocaleDateString(QF_LOCALES[lg] || 'fr-FR', { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' }) : ''; };
const qfNb = (s, lg, dec) => (/^\d{1,9}(\.\d{1,4})?$/.test(String(s || '')) ? Number(s).toLocaleString(QF_LOCALES[lg] || 'fr-FR', { maximumFractionDigits: dec == null ? 2 : dec }) : '');
const qfHL = (l, lg) => { const n = /^\d{1,9}(\.\d{1,4})?$/.test(String(l || '')) ? Number(l) : null; return n === null ? '' : `${(n / 100).toLocaleString(QF_LOCALES[lg] || 'fr-FR', { maximumFractionDigits: 2 })} hL`; };
// fiche → ce qui se lit, dans l'ordre : { titre, genre, date, groupes: [{ id, titre, note?, lignes: [{ k, label, texte, donnee (texte saisi, jamais traduit), pictos?, mention?, lien? }] }] }
// La page du site, l'aperçu avant impression et le lecteur d'Œnotrack affichent tous ceci : l'aperçu dit donc exactement ce qui sera lu.
function qfLecture(F, lg, domaine) {
  const v = F.v; const G = {}; const mettre = (g, k, label, texte, o) => { if (texte) (G[g] = G[g] || []).push({ k, label, texte, donnee: true, ...(o || {}) }); }; const T = (k) => qfTx(k, lg); const lib = (k) => mettre(QF_CLES[k][0], k, T(k), v[k]);
  const couleur = (c) => (['B', 'R', 'N'].includes(c) ? T(c) : ''); const mill = (y) => (y === 'NV' ? T('NV') : /^\d{4}(-\d{4})?$/.test(y || '') ? y : ''); const jour = (d) => { const x = qfDateLire(d); return x ? qfDateTexte(x, lg) : ''; };
  const lotEst = F.type === 'lot' || F.type === 'fini'; mettre('identite', 'n', T(lotEst ? 'code' : 'n'), v.n);
  ['g', 'k', 's', 'z', 'm'].forEach(lib); mettre('identite', 'v', T('v'), qfHL(v.v, lg)); if (/^\d{4}$/.test(v.a || '')) lib('a'); lib('r');
  mettre('identite', 'e', T('e'), v.e); mettre('identite', 'c', T('c'), couleur(v.c), { donnee: false }); mettre('identite', 'y', T('y'), mill(v.y)); lib('q');
  (v.l || []).forEach((x) => { if (!x[0]) mettre('contenu', 'l', '', T('vide'), { donnee: false }); else mettre('contenu', 'l', x[0], [qfHL(x[1], lg), x[4], couleur(x[2]), mill(x[3])].filter(Boolean).join(' · ') || '—'); });
  lib('u'); (v.h || []).forEach((x) => { const nom = T(`h${x[0]}`); const a = jour(x[1]); const b = jour(x[2]); if (nom && a) mettre('trace', 'h', nom, b && b !== a ? `${a} → ${b}` : a); }); const dose = qfNb(v.o, lg, 1); mettre('trace', 'o', T('o'), dose && `${dose} g/L`);
  let dA = ''; [['t', '% vol.', 2], ['x', 'g/L', 1], ['b', 'mg/L', 0]].forEach(([k, u, dec]) => { const [x, d] = String(v[k] || '').split('@'); const n = qfNb(x, lg, dec); if (d) dA = jour(d); mettre('analyses', k, T(k), n && `${n} ${u}${dA ? ` (${qfTx('i', lg, dA)})` : ''}`); });
  if (v.j) { const L = v.j === '-' ? [] : v.j.split(',').map((a) => (['oeuf', 'lait', 'gluten', 'sulfites', 'enzymes', 'poisson', 'crustaces', 'soja', 'fruitsCoque'].includes(a) ? T(a) : '')).filter(Boolean); if (v.j === '-') mettre('allergenes', 'j', '', T('aucun'), { donnee: false }); else mettre('allergenes', 'j', T('j'), L.join(', '), { donnee: false }); }
  lib('w'); lib('p'); if (v.M === 'D' || v.M === 'A') mettre('danger', 'M', T('M'), T(`M${v.M}`), { donnee: false, mention: v.M });
  const P = Array.from(new Set((v.P || '').split(''))).filter((x) => x >= '1' && x <= '9'); if (P.length) mettre('danger', 'P', T('P'), P.map((x) => T(`P${x}`)).join(' · '), { donnee: false, pictos: P.map((x) => [`SGH0${x}`, T(`P${x}`)]) }); lib('H');
  if (v.E) { const [c, ...plus] = v.E.split(';'); mettre('protections', 'E', T('E'), [...Array.from(new Set(c.split(''))).map((x) => T(`E${x}`)).filter(Boolean), ...plus].join(', ')); } lib('C'); lib('S'); lib('U');
  const A = v.F ? qfAdresseSure(v.F) : null; if (A) mettre('fds', 'F', T('fds'), T('F'), { donnee: false, lien: A });
  const groupes = QF_GROUPES[F.type].filter((g) => G[g]).map((g) => ({ id: g, titre: g === 'contenu' ? qfTx('contenuLe', lg, qfDateTexte(F.date, lg)) : T(g), ...(g === 'contenu' ? { note: T('contenuNote') } : {}), lignes: G[g] }));
  return { titre: v.n, genre: T(F.type === 'produit' ? { h: 'produitH', m: 'produitM', i: 'produitI' }[domaine] || 'produitH' : F.type), date: qfTx('imprime', lg, qfDateTexte(F.date, lg)), groupes };
}
/*QR-PAGE-FIN*/

/* ---------- écriture (Œnotrack seulement) ---------- */
function qfCompresser(texte) {
  const S = qfModele(); let a = 0; let b = 0xffffffff; const out = [];
  const coder = (y) => (p) => { const m = (a + Math.floor((b - a) / 4096) * p) >>> 0; if (y) b = m; else a = (m + 1) >>> 0; while (((a ^ b) & 0xff000000) === 0) { out.push(b >>> 24); a = (a << 8) >>> 0; b = ((b << 8) | 255) >>> 0; } return y; };
  [...new TextEncoder().encode(texte), 0].forEach((c) => { let k = 7; qfOctet(S, (p) => { const y = (c >> k) & 1; k -= 1; return coder(y)(p); }); qfContextes(S, c); });
  // fin : le plus court nombre d'octets compris entre a et b quand la suite est lue comme des zéros
  for (let n = 1; n <= 4; n += 1) { const pas = 2 ** (32 - 8 * n); const x = Math.ceil(a / pas) * pas; if (x <= b) { for (let k = 0; k < n; k += 1) out.push(Math.floor(x / 2 ** (24 - 8 * k)) & 255); break; } }
  while (out.length && out[out.length - 1] === 0) out.pop();
  return out;
}
const qfChiffresDOctets = (O) => { let s = ''; for (let i = 0; i < O.length; i += 2) s += i + 1 < O.length ? String(O[i] * 256 + O[i + 1]).padStart(5, '0') : String(O[i]).padStart(3, '0'); return s; };
// { type, date (ISO), v } → texte ; une valeur passe par les mêmes bornes qu'à la lecture
function qfEcrire(F) {
  const t = Object.keys(QF_TYPES).find((k) => QF_TYPES[k] === F.type); const L = [`${t}${String(F.date).slice(2).replace(/-/g, '')}`];
  Object.keys(QF_CLES).forEach((k) => { const D = QF_CLES[k]; const x = F.v[k]; if (x === undefined || x === null || x === '' || !QF_GROUPES[F.type].includes(D[0])) return;
    if (D[2]) x.slice(0, D[2]).forEach((l) => { const c = l.map((y) => qfPropre(String(y == null ? '' : y).replace(/[\t\n]+/g, ' '), 120)); while (c.length > 1 && !c[c.length - 1]) c.pop(); L.push(k + c.join('\t')); });
    else { const l = qfCouper(String(x), D[1]).split('\n').map((y) => qfPropre(y.replace(/\t/g, ' '), D[1])).filter(Boolean); if (l.length) L.push(k + l.join('\n\t')); } });
  return L.join('\n');
}
// texte trop long : coupé à un mot, avec « … »
function qfCouper(s, max) { const t = String(s).replace(/\r/g, '').trim(); if (Array.from(t).length <= max) return t; const c = Array.from(t).slice(0, max - 1).join(''); const i = Math.max(c.lastIndexOf(' '), c.lastIndexOf('\n')); return `${(i > max * 0.6 ? c.slice(0, i) : c).replace(/[\s,;:]+$/, '')}…`; }
const qfTropLong = (F, k) => { const x = F.v[k]; return typeof x === 'string' && Array.from(x.trim()).length > QF_CLES[k][1]; };
// lien : « cuve=ct12 » ; → « cuve=ct12&f=1… »
function qfFragment(lien, F) { const t = qfEcrire(F); const c = qfControle(`${lien}\n${t}`); return `${lien}&f=${QF_VERSION}${qfChiffresDOctets([c >> 16, (c >> 8) & 255, c & 255, ...qfCompresser(t)])}`; }
