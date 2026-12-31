/* ============ BULLETIN D'EAU ET ATTESTATION PHOTOGRAPHIÉS OU SCANNÉS (0.224, chantier b) — préfixe hsl, suite de 17am ============
   Même lecture que 17am, à partir du texte rendu par la reconnaissance de caractères de l'appareil (57-jauge, 66wb). Une photo se lit moins
   bien qu'un PDF : aucune mesure du laboratoire n'est alors cochée d'office, en plus du résultat, qui ne l'est jamais. */
// confusions courantes dans les unités et les dates, colonnes ramenées à une espace ; une lettre lue à la place d'un chiffre n'est corrigée que là
// où seul un chiffre est possible (« <l » → « <1 ») ; une virgule perdue ne se devine pas : la personne compare au document
function hslOcrPropre(texte) {
  return String(texte || '').split('\n').map((x) => x.replace(/[|¦[\]{}]/g, ' ').replace(/\s+/g, ' ')
    .replace(/\/ ?[1lI][0Oo]{2} ?m ?[lI1](?![a-z0-9])/g, '/100 mL').replace(/\/ ?1 ?m ?[lI1](?![a-z0-9])/g, '/mL').replace(/\bU ?F ?C\b/g, 'UFC').replace(/\bm[aq]?[gq] ?\/ ?[LlI1](?![a-z0-9])/g, 'mg/L').replace(/(^|[ \d])[uµpH]S ?\/ ?[ce]m(?![a-z])/g, '$1µS/cm')
    .replace(/< ?[iIl](?= |$)/g, '<1').replace(/(\d) ?([/.-]) ?(\d{1,2}) ?([/.-]) ?(\d{4}|\d{2})(?!\d)/g, (m, a, s1, b, s2, c) => (s1 === s2 ? `${a}${s1}${b}${s2}${c}` : m))
    .replace(/\bn ?[®"] ?(?=[:A-Z0-9])/gi, 'n° ').trim()).join('\n');
}
// mesures d'une image : un pH hors de 0 à 14 est mal lu (virgule perdue), il n'est pas proposé
const hslOcrMesures = (P) => (P || []).filter((x) => !HSL_PH.test(plier(x.nom)) || (num(x.valeur) >= 0 && num(x.valeur) <= 14));
const hslOcrLisible = (texte) => (String(texte || '').match(/[A-Za-zÀ-ÿ]{3,}/g) || []).length >= 6; // moins de six mots : photo illisible
// texte → valeurs lues ; ocr : texte d'une photo ou d'un scan
function hslLireTexte(db, sujet, texte, ocr) { const lu = sujet === 'eau' ? hslEau(db, texte) : hslFormation(db, texte); if (!ocr) return lu; return { ...lu, ...(lu.parametres ? { parametres: hslOcrMesures(lu.parametres) } : {}), ocr: true }; }

/* ---------- photo ou scan tourné (0.225, chantier c) ----------
   Un téléphone tenu en travers, une feuille scannée de côté : les lignes de texte sont verticales et rien ne se lit. Le sens se cherche sur
   l'encre de l'image, avant la lecture : vu de côté, un texte laisse des bandes blanches entre ses lignes dans l'autre direction. Deux quarts
   de tour sont possibles, l'encre ne dit pas lequel : le premier essai qui se lit est gardé, sinon le meilleur des deux ; une page à l'endroit
   qui ne se lit pas est essayée tête en bas. L'image elle-même n'est jamais modifiée ni enregistrée. */
// encre : 1 = trait, 0 = papier (W × H) → > 1 : lignes de texte horizontales, < 1 : verticales ; 1 : on ne sait pas (page vide)
function hslSensLignes(encre, W, H) {
  const pas = Math.max(1, Math.round(Math.max(W, H) / 700)); const w = Math.floor(W / pas); const h = Math.floor(H / pas); if (w < 40 || h < 40) return 1;
  const P = new Float32Array(w * h); for (let y = 0; y < h * pas; y += 1) { const o = y * W; const b = Math.floor(y / pas) * w; for (let x = 0; x < w * pas; x += 1) if (encre[o + x]) P[b + Math.floor(x / pas)] += 1; }
  const s = Math.max(8, Math.round(Math.min(w, h) / 10)); // bandes étroites : une photo un peu penchée garde ses blancs entre les lignes
  const energie = (n, m, val) => { let e = 0; for (let b = 0; b + s <= n; b += s) { let av = 0; for (let j = 0; j < m; j += 1) { let t = 0; for (let i = b; i < b + s; i += 1) t += val(i, j); if (j) e += (t - av) * (t - av); av = t; } } return e; };
  const eh = energie(w, h, (i, j) => P[j * w + i]); const ev = energie(h, w, (i, j) => P[i * w + j]); return eh > 0 && ev > 0 ? eh / ev : 1;
}
const HSL_SENS_COUCHE = 0.8; // en dessous : lignes verticales
// mots attendus dans un document lu : dit si une lecture a un sens, quel que soit le sujet
const HSL_MOTS = /^(?:de|du|des|la|le|les|et|en|au|aux|par|pour|sur|un|une|dans|est|sont|date|numero|analyse|analyses|rapport|laboratoire|eau|prelevement|resultat|resultats|parametre|parametres|unite|conforme|conclusion|methode|limite|valeur|attestation|formation|certificat|organisme|suivi|valable|jusqu|duree|heures|stagiaire|nom|prenom|adresse|page|total)$/;
const hslOcrNote = (texte) => (plier(texte).match(/[a-z]{2,}/g) || []).filter((m) => HSL_MOTS.test(m)).length;
const HSL_NOTE_SURE = 8; const HSL_NOTE_FAIBLE = 2;
/** lire(quarts) → texte de la page tournée de 0, 1, 2 ou 3 quarts de tour vers la droite ; sens : hslSensLignes → { texte, quarts } */
async function hslLireRedresse(lire, sens) {
  const couche = sens < HSL_SENS_COUCHE; const ordre = couche ? [1, 3, 0] : sens < 1 / HSL_SENS_COUCHE ? [0, 1, 3, 2] : [0, 2]; let mieux = null;
  for (const q of ordre) {
    if (mieux && mieux.note > HSL_NOTE_FAIBLE && !(couche && q === 3 && mieux.note < HSL_NOTE_SURE)) break;
    const texte = await lire(q); const note = hslOcrNote(texte); if (!mieux || note > mieux.note) mieux = { texte, note, quarts: q };
  }
  return { texte: mieux.texte, quarts: mieux.quarts };
}
