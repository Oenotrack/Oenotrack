/* ============ « COMMENT FAIRE ? » : IMAGES DES ÉTAPES ET LIEN VERS UN GUIDE (0.220.0-alpha.1) ============
   Une petite image de l'écran par étape, prise du jeu d'exemple par tools/images-guides.mjs (données fictives). Les fichiers sont à part, dans
   guides/ à côté de la page : jamais téléchargés d'office, demandés à l'ouverture du guide, gardés ensuite par le navigateur pour le hors-ligne.
   Fichier seul (sans site) ou image absente : le guide se lit sans elle. Le nom d'un fichier porte son empreinte : une image changée a un autre nom.
   Une seule série, écran en français : dit tel quel dans les autres langues (GUIDE_IMAGES_FR). */
const GUIDE_IMAGES_DOSSIER = 'guides/';
const GUIDE_IMAGES_FR = 'Les images montrent l’écran en français, avec des données d’exemple.';
function guideImage(id, n) {
  const v = (GUIDES_IMAGES[id] || {})[n]; if (!v) return null; const [fichier, l, h] = String(v).split('|');
  return /^[a-z0-9-]+\.webp$/.test(fichier) ? { fichier, adresse: `${GUIDE_IMAGES_DOSSIER}${fichier}`, l: Number(l) || 0, h: Number(h) || 0 } : null;
}
const guideAImages = (id) => Object.keys(GUIDES_IMAGES[id] || {}).length > 0;
// description lue par un lecteur d'écran : le nom de l'étape dit ce que l'image montre
const guideImageAlt = (titre) => `Écran de l’étape « ${titre} »`;
// adresse d'un guide (QR d'une fiche affichée au chai) : …#guide=operation
const lienGuide = (base, id) => `${String(base || '').trim().replace(/#.*$/, '')}#guide=${encodeURIComponent(id)}`;
function lienGuideLire(hash) {
  const m = /(?:^|&)guide=([^&]+)/.exec(String(hash || '').replace(/^#/, '')); if (!m) return ''; let id = ''; try { id = decodeURIComponent(m[1]); } catch (e) { return ''; }
  const g = guideDe(id); return g ? g.id : '';
}
// fiches à imprimer : les guides choisis, dans l'ordre des thèmes puis de la bibliothèque ; taille du texte selon le nombre d'étapes (une page A4)
const GUIDE_FICHE_TAILLES = [[4, 'g'], [6, 'm'], [9, 'p'], [99, 't']];
const guideFicheTaille = (n) => (GUIDE_FICHE_TAILLES.find(([max]) => n <= max) || [0, 't'])[1];
