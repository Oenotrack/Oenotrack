/* ============ TABLEAU PLUS LARGE QUE L'ÉCRAN : DIT À L'ÉCRAN (0.219.0-alpha.1, audit de navigation S11) ============
   Rien n'indiquait qu'un tableau continue à droite. Une ligne fine, au-dessus de ses titres, le dit (« Le tableau continue à droite › ») et
   suit le défilement ; le bord qui cache des colonnes est estompé. Écrit par la feuille de style (.tblwrap[data-suite]) : rien n'entre dans
   les textes lus par la recherche, l'impression ou les exports. Un seul observateur pour toute l'application, après l'affichage. */
const TAB_SUITE = { d: 'Le tableau continue à droite ›', gd: '‹ Le tableau continue des deux côtés ›', g: '‹ Le début du tableau est à gauche' };
function tabSuiteDe(el) {
  const reste = el.scrollWidth - el.clientWidth; if (reste <= 6 || el.closest('.report,.fiche') || getComputedStyle(el).overflowX === 'visible') return '';
  const g = el.scrollLeft > 4; const d = el.scrollLeft < reste - 4; return g && d ? 'gd' : d ? 'd' : 'g';
}
function tabSuitePoser(el) {
  const k = tabSuiteDe(el); if (!k) { if (el.hasAttribute('data-suite')) { el.removeAttribute('data-suite'); el.removeAttribute('data-suite-texte'); } return; }
  const t = traduire(TAB_SUITE[k], LANGUE); if (el.getAttribute('data-suite') !== k) el.setAttribute('data-suite', k); if (el.getAttribute('data-suite-texte') !== t) el.setAttribute('data-suite-texte', t);
}
function useTableauxSuite() {
  useEffect(() => {
    let h = 0; const tout = () => { h = 0; document.querySelectorAll('.tblwrap').forEach(tabSuitePoser); }; const planifier = () => { if (!h) h = setTimeout(tout, 180); };
    const defil = (e) => { const el = e.target; if (el && el.classList && el.classList.contains('tblwrap')) tabSuitePoser(el); };
    planifier(); const obs = typeof MutationObserver === 'undefined' ? null : new MutationObserver(planifier); if (obs) obs.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('scroll', defil, true); window.addEventListener('resize', planifier);
    return () => { clearTimeout(h); if (obs) obs.disconnect(); document.removeEventListener('scroll', defil, true); window.removeEventListener('resize', planifier); };
  }, []);
}
