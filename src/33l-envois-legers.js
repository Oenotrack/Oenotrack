/* ============ ENVOIS PLUS LÉGERS, FICHIERS TROP RÉCENTS (0.224.0-beta.1, docs/grosses-bases/PROPOSITION.md, étapes 0 et 1) ============
   Première version sur deux (0.224) : Œnotrack SAIT LIRE une base compressée et continue d'écrire l'ancienne forme.
   Seconde version (0.225) : les fonctions d'écriture d'ici servent à l'envoi vers le dossier relié quand comprBascule le permet (33m).
   Deux formes, toutes deux des textes JSON (les services, la garde des importations et les versions antérieures n'attendent que cela) :
   1. en clair : { format: 'oenotrack-compresse', formatVersion: 1, versionMin, appVersion, alg: 'gzip', octets, sha256, donnees (base64) }
      octets et sha256 : longueur et empreinte du texte d'origine, en UTF-8 ;
   2. chiffrée : même enveloppe « oenotrack-chiffre » que 33b, formatVersion: 2. Le contenu chiffré est un paquet binaire « OENGZ1 » +
      longueur de l'en-tête (2 octets) + en-tête JSON { octets, sha256 } + gzip : l'empreinte n'est donc jamais lisible sans la clé. Le n° de
      format entre dans les données authentifiées : un fichier de forme 2 présenté comme une forme 1, ou l'inverse, est refusé.
   Lecture : rien n'est rendu tant que tout n'est pas prouvé — taille annoncée bornée (COMPR_MAX, COMPR_RATIO), décompression arrêtée au premier
   octet de trop, longueur exacte, somme de contrôle du gzip, empreinte SHA-256, UTF-8 valide. Au moindre écart : une erreur qui le dit, jamais un
   texte tronqué ni une base vide. Navigateur sans DecompressionStream : décompression écrite ici (comprDeflate), plus lente, même contrôle.
   Écriture : chaque texte compressé est relu et comparé à l'original avant d'être rendu ; au moindre doute (navigateur sans CompressionStream,
   empreinte impossible, relecture différente, aucun gain), c'est l'ancienne forme qui est rendue.

   FICHIER TROP RÉCENT — versionMin = la plus ancienne version d'Œnotrack qui a le droit d'ouvrir ce fichier. Lue dans l'en-tête du fichier (juste
   après formatVersion) et dans la base elle-même (db.meta.versionMin). Écrite dans l'en-tête des fichiers compressés (COMPR_LIT_DEPUIS). Un fichier qui demande plus que cette
   version, ou dont le n° de format est inconnu ici, n'est ni ouvert, ni réuni, ni remplacé. Une version plus récente qui n'ajoute que des champs
   ne pose ni l'un ni l'autre : son fichier reste lu par toutes, comme depuis toujours.
   Devant ces fichiers, les versions antérieures (essayées jusqu'à la 0.223) :
   - chiffré, formatVersion 2 : refusé avec « mettez à jour cet appareil » depuis la 0.29 ; rien n'est écrit ;
   - compressé en clair : refusé (« ne ressemble pas à une sauvegarde Œnotrack »), sans dire de mettre à jour ; rien n'est écrit ;
   - en clair avec versionMin et une base ordinaire : OUVERT, elles ne connaissent pas ce champ. D'où ce garde-fou posé dès maintenant. */
const COMPR_FORMAT = 'oenotrack-compresse'; const COMPR_VERSION = 1; const COMPR_CHIFFRE_VERSION = 2;
const COMPR_MAGIC = [0x4f, 0x45, 0x4e, 0x47, 0x5a, 0x31]; // « OENGZ1 »
const COMPR_MAX = 500 * 1024 * 1024; // un texte plus long ne tient pas dans une chaîne du navigateur
const COMPR_RATIO = 200; const COMPR_LIBRE = 16 * 1024 * 1024; // au-delà de 16 Mo, au plus 200 fois la taille compressée (une base : 5 à 30 fois)
const COMPR_LIT_DEPUIS = '0.224.0-beta.1'; // première version qui lit ces deux formes
// n° de format le plus élevé que cette version sait ouvrir
const FICHIER_FORMATS = { 'oenotrack-sauvegarde': 1, 'oenotrack-chiffre': COMPR_CHIFFRE_VERSION, [COMPR_FORMAT]: COMPR_VERSION };
const COMPR_TEXTES = {
  recent: 'Ce fichier vient d’une version plus récente d’Œnotrack. Mettez cet appareil à jour pour l’ouvrir : fermez Œnotrack, puis ouvrez-le de nouveau avec une connexion. Rien n’a été modifié.',
  recentFichier: 'Ce fichier vient d’une version plus récente d’Œnotrack. Mettez cet appareil à jour pour l’ouvrir : remplacez votre fichier Œnotrack par le plus récent. Rien n’a été modifié.',
  abime: 'Ce fichier est coupé ou abîmé : il n’a pas été ouvert et rien n’a été modifié. Reprenez-en une autre copie.',
  gros: 'Ce fichier annonce une taille démesurée : il n’a pas été ouvert et rien n’a été modifié.',
};
// 0.225.0-alpha.1 : Œnotrack ouvert depuis un fichier (cuverie.html) — le rouvrir ne le met pas à jour, il faut reprendre le fichier
const comprFichierSeul = () => typeof document !== 'undefined' && !!document.querySelector && !bibLocal();
// k : recent | abime | gros → erreur avec tropRecent ou abime (jamais « chiffre » : aucun mot de passe n'est à demander)
const comprErreur = (k) => Object.assign(new Error(COMPR_TEXTES[k === 'recent' && comprFichierSeul() ? 'recentFichier' : k]), k === 'recent' ? { tropRecent: true } : { abime: true });

/* ---------- fichier trop récent ---------- */
const versionTropRecente = (v) => { if (v === undefined || v === null || v === '') return false; const n = versionNum(v); return !n || n > APP_NUM; }; // illisible : écrite par une version à venir
// en-tête (objet déjà lu) d'un fichier Œnotrack
const enteteTropRecent = (j) => !!j && typeof j === 'object' && ((Object.prototype.hasOwnProperty.call(FICHIER_FORMATS, j.format) && num(j.formatVersion) > FICHIER_FORMATS[j.format]) || versionTropRecente(j.versionMin));
// base (objet) qui demande une version plus récente
const baseTropRecente = (d) => !!d && typeof d === 'object' && (versionTropRecente(d.versionMin) || (!!d.meta && typeof d.meta === 'object' && versionTropRecente(d.meta.versionMin)));
// début d'un texte, sans le lire en entier : format et n° en tête, versionMin avant la base ou les données (jamais dans un texte saisi : ses
// guillemets y sont précédés d'une barre oblique)
const FICHIER_TETE_RE = /^\uFEFF?\s*\{\s*"format"\s*:\s*"(oenotrack-[a-z]+)"/;
function texteTeteTropRecent(texte) {
  const t = typeof texte === 'string' ? texte.slice(0, 2000) : ''; const m = FICHIER_TETE_RE.exec(t); if (!m) return false;
  const fin = t.search(/"(?:db|donnees)"\s*:/); const tete = fin < 0 ? t : t.slice(0, fin); const f = /"formatVersion"\s*:\s*(\d{1,9})/.exec(tete); const v = /"versionMin"\s*:\s*"([^"\\]{0,60})"/.exec(tete);
  return enteteTropRecent({ format: m[1], formatVersion: f ? Number(f[1]) : 0, versionMin: v ? v[1] : '' });
}
// texte en clair lu en entier (compressé ou non), avant de proposer de le remplacer → true s'il est trop récent
async function texteTropRecent(texte) {
  let t = texte; try { t = await baseTexteOuvrir(texte); } catch (e) { return !!(e && e.tropRecent); }
  let j = null; try { j = JSON.parse(String(t || '').replace(/^\uFEFF/, '')); } catch (e) { return false; }
  return enteteTropRecent(j) || baseTropRecente(j) || baseTropRecente(j && j.db);
}

/* ---------- décompression ---------- */
// taille annoncée admise pour un gzip de n octets
const comprTailleOk = (octets, n) => Number.isSafeInteger(octets) && octets > 0 && octets <= COMPR_MAX && (octets <= COMPR_LIBRE || octets <= n * COMPR_RATIO);
const COMPR_CRC = { t: null };
function comprCrc32(u8) {
  if (!COMPR_CRC.t) { const T = new Uint32Array(256); for (let i = 0; i < 256; i += 1) { let c = i; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[i] = c >>> 0; } COMPR_CRC.t = T; }
  const T = COMPR_CRC.t; let c = 0xffffffff; for (let i = 0; i < u8.length; i += 1) c = T[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0;
}
// place des données dans un gzip (RFC 1952) → { debut, fin, crc, taille } ; lève si l'en-tête ne va pas
function comprGzipLire(u) {
  if (u.length < 18 || u[0] !== 0x1f || u[1] !== 0x8b || u[2] !== 8 || (u[3] & 0xe0)) throw comprErreur('abime');
  const f = u[3]; let p = 10; const chaine = () => { while (p < u.length && u[p]) p += 1; p += 1; };
  if (f & 4) p += 2 + (u[p] | (u[p + 1] << 8)); if (f & 8) chaine(); if (f & 16) chaine(); if (f & 2) p += 2;
  const fin = u.length - 8; if (!(p < fin)) throw comprErreur('abime'); const v = new DataView(u.buffer, u.byteOffset + fin, 8);
  return { debut: p, fin, crc: v.getUint32(0, true), taille: v.getUint32(4, true) };
}
// codes de Huffman (RFC 1951, 3.2.2) : nombre de codes par longueur, puis symboles rangés ; lève si l'ensemble est impossible
function comprCodes(L, seul) {
  const nb = new Uint16Array(16); for (let i = 0; i < L.length; i += 1) nb[L[i]] += 1; nb[0] = 0;
  let reste = 1; let total = 0; for (let n = 1; n < 16; n += 1) { reste = reste * 2 - nb[n]; total += nb[n]; if (reste < 0) throw comprErreur('abime'); }
  if (reste > 0 && !(seul && total <= 1)) throw comprErreur('abime'); // incomplet : admis seulement pour un unique code de distance, ou aucun
  const place = new Uint16Array(16); for (let n = 1; n < 15; n += 1) place[n + 1] = place[n] + nb[n];
  const sym = new Uint16Array(total); for (let i = 0; i < L.length; i += 1) if (L[i]) { sym[place[L[i]]] = i; place[L[i]] += 1; }
  // lecture directe des codes de 10 bits ou moins : table[bits lus] = longueur << 12 | symbole
  const T = new Uint16Array(1024); let code = 0; let k = 0;
  for (let n = 1; n <= 10; n += 1) { for (let i = 0; i < nb[n]; i += 1) { let r = 0; for (let b = 0; b < n; b += 1) if (code & (1 << b)) r |= 1 << (n - 1 - b); for (let x = r; x < 1024; x += 1 << n) T[x] = (n << 12) | sym[k]; code += 1; k += 1; } code <<= 1; }
  return { nb, sym, T };
}
const COMPR_LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258]; const COMPR_LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const COMPR_DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577]; const COMPR_DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const COMPR_ORDRE = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
/* données « deflate » (RFC 1951) de u, entre a et b, vers exactement « octets » octets : pour un navigateur sans DecompressionStream. Lève au
   premier octet de trop, sur une fin prématurée, un code impossible, une distance hors du texte déjà lu */
function comprDeflate(u, a, b, octets) {
  const out = new Uint8Array(octets); let o = 0; let p = a; let acc = 0; let na = 0; const non = () => { throw comprErreur('abime'); };
  const bits = (n) => { while (na < n) { if (p >= b) non(); acc |= u[p] << na; p += 1; na += 8; } const v = acc & ((1 << n) - 1); acc >>>= n; na -= n; return v; };
  const lire = (H) => {
    while (na < 10 && p < b) { acc |= u[p] << na; p += 1; na += 8; }
    const e = H.T[acc & 1023]; const n0 = e >> 12; if (n0) { if (n0 > na) non(); acc >>>= n0; na -= n0; return e & 4095; }
    let code = 0; let prem = 0; let rang = 0; for (let n = 1; n < 16; n += 1) { code |= bits(1); const c = H.nb[n]; if (code - prem < c) return H.sym[rang + code - prem]; rang += c; prem = (prem + c) << 1; code <<= 1; } return non();
  };
  let fixe = null; let dernier = 0;
  while (!dernier) {
    dernier = bits(1); const type = bits(2);
    if (type === 0) {
      p -= na >> 3; acc = 0; na = 0; // octets lus d'avance rendus : la suite commence à l'octet suivant
      if (p + 4 > b) non(); const n = u[p] | (u[p + 1] << 8); if (n !== ((~(u[p + 2] | (u[p + 3] << 8))) & 0xffff)) non(); p += 4;
      if (p + n > b || o + n > octets) non(); out.set(u.subarray(p, p + n), o); o += n; p += n; continue;
    }
    if (type === 3) non(); let hl; let hd;
    if (type === 1) { if (!fixe) { const L = new Uint8Array(288); L.fill(8, 0, 144); L.fill(9, 144, 256); L.fill(7, 256, 280); L.fill(8, 280, 288); fixe = [comprCodes(L), comprCodes(new Uint8Array(32).fill(5))]; } [hl, hd] = fixe; }
    else {
      const nl = bits(5) + 257; const nd = bits(5) + 1; const nc = bits(4) + 4; if (nl > 286 || nd > 30) non();
      const C = new Uint8Array(19); for (let i = 0; i < nc; i += 1) C[COMPR_ORDRE[i]] = bits(3); const hc = comprCodes(C); const L = new Uint8Array(nl + nd); let i = 0;
      while (i < nl + nd) { const s = lire(hc); if (s < 16) { L[i] = s; i += 1; continue; } if (s === 16 && !i) non(); const v = s === 16 ? L[i - 1] : 0; const n = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); if (i + n > nl + nd) non(); L.fill(v, i, i + n); i += n; }
      if (!L[256]) non(); hl = comprCodes(L.subarray(0, nl), true); hd = comprCodes(L.subarray(nl), true);
    }
    for (;;) {
      const s = lire(hl); if (s === 256) break; if (s < 256) { if (o >= octets) non(); out[o] = s; o += 1; continue; }
      if (s > 285) non(); const n = COMPR_LB[s - 257] + bits(COMPR_LX[s - 257]); const ds = lire(hd); if (ds > 29) non(); const d = COMPR_DB[ds] + bits(COMPR_DX[ds]);
      if (d > o || o + n > octets) non(); for (let i = 0; i < n; i += 1) { out[o] = out[o - d]; o += 1; }
    }
  }
  p -= na >> 3; if (o !== octets || p !== b) non(); return out;
}
// gzip u8 → exactement « octets » octets, sinon erreur ; lent : sans DecompressionStream (essais)
async function comprGonfler(u8, octets, lent) {
  if (!comprTailleOk(octets, u8.length)) throw comprErreur('gros'); const g = comprGzipLire(u8); if (g.taille !== octets) throw comprErreur('abime');
  if (lent || typeof DecompressionStream !== 'function') { const r = comprDeflate(u8, g.debut, g.fin, octets); if (comprCrc32(r) !== g.crc) throw comprErreur('abime'); return r; }
  const out = new Uint8Array(octets); let o = 0; // le navigateur contrôle lui-même la somme et la fin du gzip
  try {
    const ds = new DecompressionStream('gzip'); const w = ds.writable.getWriter(); w.write(u8).catch(() => null); w.close().catch(() => null); const r = ds.readable.getReader();
    for (;;) { const x = await r.read(); if (x.done) break; if (o + x.value.length > octets) { r.cancel().catch(() => null); throw comprErreur('abime'); } out.set(x.value, o); o += x.value.length; }
  } catch (e) { throw comprErreur('abime'); }
  if (o !== octets) throw comprErreur('abime'); return out;
}
const comprSha = (s) => typeof s === 'string' && /^[0-9a-f]{64}$/.test(s);
// h : { octets, sha256 } annoncés ; → octets du texte d'origine, contrôlés
async function comprOuvrir(h, gz, lent) {
  if (!h || !comprSha(h.sha256)) throw comprErreur('abime'); const u = await comprGonfler(gz, h.octets, lent);
  const e = await sauvEmpreinte(u); if (e && e !== h.sha256) throw comprErreur('abime'); return u; // '' : page sans https — restent la longueur et la somme du gzip
}
const comprTexteDe = (u8) => { try { return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(u8); } catch (e) { throw comprErreur('abime'); } };
const comprDeB64 = (s) => { try { return chDeB64(s); } catch (e) { throw comprErreur('abime'); } };
// paquet binaire (contenu d'un fichier chiffré de forme 2) → octets du texte d'origine
async function comprPaquetOuvrir(u8, lent) {
  const n0 = COMPR_MAGIC.length; if (!u8 || u8.length < n0 + 20 || !COMPR_MAGIC.every((b, i) => u8[i] === b)) throw comprErreur('abime');
  const n = (u8[n0] << 8) | u8[n0 + 1]; const p = n0 + 2 + n; if (p >= u8.length) throw comprErreur('abime');
  let h = null; try { h = JSON.parse(new TextDecoder().decode(u8.subarray(n0 + 2, p))); } catch (e) { throw comprErreur('abime'); } return comprOuvrir(h, u8.subarray(p), lent);
}
const comprEstCompresse = (texte) => { const m = typeof texte === 'string' ? FICHIER_TETE_RE.exec(texte.slice(0, 400)) : null; return !!m && m[1] === COMPR_FORMAT; };
/**
 * Texte d'un fichier de base, une fois déchiffré : compressé → texte d'origine, contrôlé ; sinon rendu tel quel. Trop récent, coupé ou abîmé :
 * lève (tropRecent | abime). Appelé partout où une base entre : dossier relié et ses copies, fichier de synchronisation, sauvegarde importée,
 * point de restauration.
 */
async function baseTexteOuvrir(texte, lent) {
  if (texteTeteTropRecent(texte)) throw comprErreur('recent'); if (!comprEstCompresse(texte)) return texte;
  let j = null; try { j = JSON.parse(texte.replace(/^\uFEFF/, '')); } catch (e) { throw comprErreur('abime'); }
  if (enteteTropRecent(j)) throw comprErreur('recent'); if (j.alg !== 'gzip' || typeof j.donnees !== 'string') throw comprErreur('abime');
  const t = comprTexteDe(await comprOuvrir(j, comprDeB64(j.donnees), lent)); if (texteTeteTropRecent(t)) throw comprErreur('recent'); if (comprEstCompresse(t)) throw comprErreur('abime'); return t;
}
// fichier choisi (Blob) : même contrôle ; un fichier ordinaire est rendu tel quel, sans être chargé
async function baseBlobOuvrir(blob) {
  const t = await blob.slice(0, 2000).text(); if (texteTeteTropRecent(t)) throw comprErreur('recent'); if (!comprEstCompresse(t)) return blob;
  return new Blob([await baseTexteOuvrir(await blob.text())], { type: 'application/json' });
}

/* ---------- écriture : appelée pour le dossier relié seulement (sauvTexteSortie, 68n ; décision : 33m) ---------- */
const comprPossible = () => typeof CompressionStream === 'function';
// texte → { gz, octets, sha256 }, relu et comparé ; null : garder l'ancienne forme
async function comprCompresser(texte) {
  try {
    if (!comprPossible()) return null; const u = new TextEncoder().encode(String(texte)); const sha256 = await sauvEmpreinte(u); if (!comprSha(sha256)) return null;
    const gz = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    if (gz.length >= u.length || comprTexteDe(await comprOuvrir({ octets: u.length, sha256 }, gz)) !== String(texte)) return null; return { gz, octets: u.length, sha256 };
  } catch (e) { return null; }
}
const comprMemes = (a, b) => { if (!a || !b || a.length !== b.length) return false; for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return false; return true; };
// texte en clair d'une base → fichier compressé en clair, ou le texte tel quel. Le fichier fini est relu : mêmes octets compressés que ceux déjà contrôlés
async function compresserTexte(texte) {
  const c = await comprCompresser(texte); if (!c) return texte;
  try {
    const f = JSON.stringify({ format: COMPR_FORMAT, formatVersion: COMPR_VERSION, versionMin: COMPR_LIT_DEPUIS, appVersion: APP_VERSION, alg: 'gzip', octets: c.octets, sha256: c.sha256, donnees: chB64(c.gz) });
    const j = JSON.parse(f); return !texteTeteTropRecent(f) && comprEstCompresse(f) && j.octets === c.octets && j.sha256 === c.sha256 && comprMemes(chDeB64(j.donnees), c.gz) ? f : texte;
  } catch (e) { return texte; }
}
// … → fichier compressé puis chiffré par la clé de l'équipe, ou chiffré comme avant (33b). Le fichier fini est déchiffré et comparé
async function chiffrerTexteCompresse(k, texte) {
  const c = await comprCompresser(texte); if (!c) return chiffrerTexte(k, texte);
  try {
    const h = new TextEncoder().encode(JSON.stringify({ octets: c.octets, sha256: c.sha256 })); const n0 = COMPR_MAGIC.length; const p = new Uint8Array(n0 + 2 + h.length + c.gz.length);
    p.set(COMPR_MAGIC, 0); p[n0] = h.length >> 8; p[n0 + 1] = h.length & 0xff; p.set(h, n0 + 2); p.set(c.gz, n0 + 2 + h.length);
    const iv = chAleatoire(12); const d = await chAes(k.cle, iv, p, 'chiffrer', chAad(k.cleId, COMPR_CHIFFRE_VERSION));
    const f = JSON.stringify({ format: CHIFFRE_FORMAT, formatVersion: COMPR_CHIFFRE_VERSION, versionMin: COMPR_LIT_DEPUIS, appVersion: APP_VERSION, chiffrement: { alg: 'AES-GCM', kdf: 'PBKDF2-SHA256', iter: k.iter, sel: k.sel, cleId: k.cleId }, iv: chB64(iv), donnees: chB64(d) });
    const j = enveloppeChiffree(f); if (j && !texteTeteTropRecent(f) && comprMemes(await chAes(k.cle, chDeB64(j.iv), chDeB64(j.donnees), 'dechiffrer', chAad(j.chiffrement.cleId, num(j.formatVersion))), p)) return f;
  } catch (e) { /* ancienne forme */ }
  return chiffrerTexte(k, texte);
}

/* ---------- appareils de l'équipe prêts à lire un fichier compressé, et règle de bascule de la version suivante ----------
   Ce qu'un appareil sait des autres : à chaque fichier reçu, le nom, la version et l'heure de celui qui l'a écrit (e.versionsVues, 32g ; 90 jours,
   20 appareils) ; depuis la 0.225, aussi ce que cet auteur sait des autres (sync.appareils, 33m). Il ne sait donc rien d'un appareil d'avant la 0.225
   qui n'a jamais rien enregistré dans le dossier. Rien ne dépend de cette liste pour la sûreté : un appareil resté en arrière refuse le fichier compressé et n'écrit rien par-dessus.
   e.versionsDepuis : depuis quand cet appareil suit ce dossier (état de l'appareil, jamais dans le dossier). */
const COMPR_ABSENT_JOURS = 30; const COMPR_SUIVI_JOURS = 14; const COMPR_LIT_NUM = versionNum(COMPR_LIT_DEPUIS);
// deux listes réunies : pour chaque appareil, ce qui a été vu en dernier
function appareilsVersionsReunir(a, b) {
  const out = {}; [a, b].forEach((L) => { if (syncEstObj(L)) Object.keys(L).forEach((k) => { const x = L[k]; if (SYNC_CLES_PIEGE.includes(k) || !syncEstObj(x) || !versionNum(x.version)) return; if (!out[k] || (Date.parse(x.le) || 0) > (Date.parse(out[k].le) || 0)) out[k] = { nom: String(x.nom || ''), version: String(x.version), le: String(x.le || '') }; }); }); return out;
}
/** → [{ tag, nom, version, le, etat: 'pret' | 'attendre' | 'absent', moi }], à mettre à jour d'abord ; o : { moi, maintenant (ms) } */
function comprAppareils(vues, o) {
  const t = Number(o && o.maintenant) || Date.now(); const V = appareilsVersionsReunir(vues, null); const rang = { attendre: 0, absent: 1, pret: 2 };
  return Object.keys(V).map((tag) => { const x = V[tag]; const moi = !!(o && o.moi) && tag === o.moi; const le = Date.parse(x.le);
    // date illisible ou dans le futur (horloge fausse) : tenu pour présent
    const etat = moi || versionNum(x.version) >= COMPR_LIT_NUM ? 'pret' : t - le > COMPR_ABSENT_JOURS * 86400000 ? 'absent' : 'attendre'; return { tag, ...x, version: moi ? APP_VERSION : x.version, etat, moi }; })
    .sort((x, y) => rang[x.etat] - rang[y.etat] || (Date.parse(y.le) || 0) - (Date.parse(x.le) || 0) || (x.tag < y.tag ? -1 : 1));
}
/**
 * Règle de la 0.225, calculée à chaque envoi vers le dossier relié : écrire compressé seulement si
 * - ce navigateur sait compresser ;
 * - cet appareil suit le dossier depuis COMPR_SUIVI_JOURS jours (le temps d'y voir passer les autres), ou le fichier du dossier est déjà compressé
 *   (deja) : un autre appareil a attendu ce temps ;
 * - aucun appareil d'avant COMPR_LIT_DEPUIS n'y a écrit depuis COMPR_ABSENT_JOURS jours. Un appareil absent depuis plus longtemps ne bloque pas
 *   l'équipe : à son retour il est invité à se mettre à jour, garde ses saisies et les envoie ensuite. S'il écrit quand même (dossier recréé),
 *   il redevient présent et l'ancienne forme revient d'elle-même : les deux formes sont lues par toutes les versions prêtes.
 * Synchronisation par fichier et sauvegardes : ancienne forme (la version de l'autre appareil n'y est pas connue).
 * o : { vues (e.versionsVues), recues (liste portée par le fichier reçu, à partir de la 0.225), moi (marque de l'appareil), depuis (ISO), deja, maintenant
 * (ms), possible } → { compresser, raison: '' | 'navigateur' | 'suivi' | 'appareils', attendre, absents, le (ISO : fin du suivi) }
 */
function comprBascule(o) {
  const x = o || {}; const t = Number(x.maintenant) || Date.now(); const L = comprAppareils(appareilsVersionsReunir(x.vues, x.recues), { moi: x.moi, maintenant: t });
  const attendre = L.filter((y) => y.etat === 'attendre'); const absents = L.filter((y) => y.etat === 'absent'); const d = Date.parse(x.depuis || ''); const fin = d + COMPR_SUIVI_JOURS * 86400000;
  const possible = x.possible === undefined ? comprPossible() : !!x.possible; const suivi = !!x.deja || (d <= t && t >= fin); // date absente, illisible ou future : pas encore
  const raison = !possible ? 'navigateur' : attendre.length ? 'appareils' : !suivi ? 'suivi' : ''; return { compresser: !raison, raison, attendre, absents, le: raison === 'suivi' && fin ? new Date(fin).toISOString() : '' };
}
