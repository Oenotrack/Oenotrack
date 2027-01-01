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
