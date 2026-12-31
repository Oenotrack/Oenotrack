/* ============ ÉTAPE DE LA VERSION : BÊTA OUVERTE (0.220.0-beta.1) ============
   L'étiquette du numéro de version (X.Y.Z-étiquette.N, 10-core.js) dit l'étape : alpha, beta, rc, ou rien (version finale). Tout ce que
   l'application affiche de la bêta en dépend : la pastille près du logo et les textes disparaissent d'eux-mêmes à la version finale. */
const VERSION_ETAPES = ['alpha', 'beta', 'rc'];
const versionEtape = (v) => { const m = /^\d+\.\d+\.\d+-([a-z]+)\.\d+$/.exec(String(v == null ? '' : v).trim()); return m && VERSION_ETAPES.includes(m[1]) ? m[1] : ''; };
// essais d'interface seulement (window.__oenotrackTests posé par le harnais) : window.__versionEtape montre une autre étape
const versionEtapeIci = () => { try { if (window.__oenotrackTests && typeof window.__versionEtape === 'string') return window.__versionEtape; } catch (e) { /* hors page */ } return versionEtape(APP_VERSION); };
const betaOuverte = () => versionEtapeIci() === 'beta';
// mot placé devant le numéro au bas de la présentation ('' : version finale)
const versionEtapeTexte = () => ({ alpha: 'version de test', beta: 'bêta ouverte', rc: 'version candidate' }[versionEtapeIci()] || 'version');
const BETA_TEXTES = [
  'Œnotrack est complet et utilisable dès aujourd’hui, mais encore à l’essai : des erreurs peuvent subsister et des écrans peuvent changer.',
  'Gardez vos registres habituels en parallèle et enregistrez souvent une copie de vos données : Paramètres › Sauvegarde & Drive.',
];
