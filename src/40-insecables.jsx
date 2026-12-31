/* ============ ESPACES INSÉCABLES À L'AFFICHAGE (0.219.0-alpha.1, audit I-21) ============
   En français, « ? », « ! », « : », « ; » et « » » suivent une espace : à l'écran et sur le papier, ce signe pouvait se retrouver seul au
   début d'une ligne. L'espace devient insécable au moment où le texte est posé dans la page (React.createElement, comme les icônes : 40-icones),
   jamais ailleurs : ni la base, ni les textes du code, ni les tables de traduction, ni les attributs, ni les champs, ni les fichiers exportés
   ne changent. Les autres langues n'ont pas cet usage : rien n'y est posé, et le traducteur (40c) relit une espace ordinaire.
   Les textes lus dans les cellules des tableaux (filtre, tri : 40e) aussi. Tests d'interface : sans cet effet, sauf window.__insecables. */
const INSEC_RE = / (?=[?!:;»](?:$|[\s).,…»]))/g;
const INSEC_VITE = /[?!:;«»]/;
const INSEC_OTER = /\u00a0(?=[?!:;»])/g;
const INSEC_HOTES = new Set(['option', 'optgroup', 'textarea', 'title', 'style', 'script', 'pre', 'code', 'kbd', 'svg', 'g', 'text', 'tspan']);
const INSEC_ACTIF = !(typeof window !== 'undefined' && window.__oenotrackTests && !window.__insecables);
const insecPoser = (s) => (INSEC_VITE.test(s) ? s.replace(INSEC_RE, '\u00a0').replace(/« /g, '«\u00a0') : s);
const insecOter = (s) => (typeof s === 'string' && s.includes('\u00a0') ? s.replace(INSEC_OTER, ' ').replace(/«\u00a0/g, '« ') : s);
const _ceIcones = React.createElement;
function insecCreerElement(type) {
  const n = arguments.length;
  if (INSEC_ACTIF && n > 2 && typeof type === 'string' && LANGUE === 'fr' && !INSEC_HOTES.has(type)) {
    let A = null;
    for (let i = 2; i < n; i += 1) { const x = arguments[i]; if (typeof x !== 'string') continue; const y = insecPoser(x); if (y !== x) { A = A || Array.prototype.slice.call(arguments); A[i] = y; } }
    if (A) return _ceIcones.apply(React, A);
  }
  return _ceIcones.apply(React, arguments);
}
React.createElement = insecCreerElement;
