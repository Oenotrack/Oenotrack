/* ============ CE QU'UN PARTENAIRE VEND : VINS EN VRAC, VINS EN FLACONS (0.206.0-alpha.1) ============
   Demande de l'exploitation (26/12/2026) : « ajoute en rôle les vendeurs de vins mis en bouteille (vin tranquille, vin sur lattes, dégorgé…) ».
   apporteurs[].vendeur reste « vend du vin », en vrac ou en flacons : c'est le seul champ que lit une version antérieure.
   apporteurs[].ventes = ['vrac'?, 'flacons', états…] précise la forme, seulement quand il vend des flacons ; absent = vendeur de vins, comme avant
   (vrac). États facultatifs, les mêmes que ceux d'une réception de flacons (RECEPTION_ETATS, 16jh). */
const VENTES_FLACONS = [['mis', 'Vins tranquilles ou doux mis en flacons', 'vendeur de vins tranquilles en flacons'], ['lattes', 'Flacons sur lattes', 'vendeur de flacons sur lattes'], ['pointes', 'Flacons sur pointes (remués)', 'vendeur de flacons sur pointes'], ['degorges', 'Flacons dégorgés', 'vendeur de flacons dégorgés']];
const partenaireVentes = (a) => (a && a.vendeur ? (Array.isArray(a.ventes) && a.ventes.includes('flacons') ? a.ventes : ['vrac']) : []);
const partenaireVrac = (a) => partenaireVentes(a).includes('vrac');
const partenaireFlacons = (a) => partenaireVentes(a).includes('flacons');
const partenaireFlaconsEtats = (a) => (partenaireFlacons(a) ? VENTES_FLACONS.map((x) => x[0]).filter((k) => partenaireVentes(a).includes(k)) : []);
// liste enregistrée : null = rien à préciser (vrac seul, ou ne vend pas de vin) ; un état choisi vaut « flacons »
function partenaireVentesNorm(L) {
  const S = new Set(Array.isArray(L) ? L : []); const E = VENTES_FLACONS.map((x) => x[0]).filter((k) => S.has(k)); const flacons = S.has('flacons') || E.length > 0;
  return { vendeur: S.has('vrac') || flacons, ventes: flacons ? [...(S.has('vrac') ? ['vrac'] : []), 'flacons', ...E] : null };
}
// rôles de vendeur affichés, un par état choisi
const partenaireVentesRoles = (a) => [partenaireVrac(a) ? 'vendeur de vins' : null, ...(partenaireFlacons(a) ? (partenaireFlaconsEtats(a).length ? VENTES_FLACONS.filter((x) => partenaireFlaconsEtats(a).includes(x[0])).map((x) => x[2]) : ['vendeur de flacons']) : [])].filter(Boolean);
