/* ============ APERÇUS À IMPRIMER AU TÉLÉPHONE (1.0.0-beta.4, choix de l'exploitation) ============
   Ticket de pesée, bons, rapports, fiches : au téléphone, la feuille est réduite pour se voir en entier dans sa largeur ; un toucher (ou le bouton
   au-dessus) la montre à sa taille réelle, avec défilement ; un second toucher la réduit de nouveau.
   Posé une seule fois, dans Sheet (40-ui) : tout aperçu ouvert dans une fiche suit, sans rien changer à son écran.
   L'impression, le PDF et les fichiers enregistrés ne changent pas : la réduction est un simple dessin (transform), posé par une règle de style sur
   l'élément qui CONTIENT la feuille (jamais sur elle : rien n'est copié dans la zone d'impression ni dans le fichier HTML) et levé pendant la
   fabrication du PDF (.pdf-mode). La feuille garde sa mise en page : textes, coupures et hauteurs sont ceux d'avant.
   Mise en page réglable (61da) et plan de cave (61c) réduisent déjà leur aperçu par « zoom » : ils le gardent ; agrandi, leur zoom passe à 1. */
const APERCU_FEUILLES = '.report,.planprint,.fiche-preview>.fiche';
const APERCU_BOITE = '.fiche-scroll,.overflow-x-auto,.etq-scroll';
const APERCU_ACTIFS = 'a,button,input,select,textarea,label,summary,[role=button],[role=menu],[role=menuitem],[tabindex],.no-print';
// échelle de l'aperçu réduit autour d'un élément (1 : taille réelle, ou PDF en cours) — pour qui mesure la feuille affichée (60qa : papier en rouleau)
function apercuEchelle(el) { const p = el && el.closest ? el.closest('[data-apercu-tel="reduit"]') : null; return p && !el.closest('.pdf-mode') ? Number(p.dataset.apercuZ) || 1 : 1; }
// feuille réduite par son propre « zoom » (mise en page réglée, plan de cave)
const apercuParZoom = (T) => T.classList.contains('planprint') || T.parentElement.classList.contains('imp-apercu');
function apercuRetirer(P) { if (P.dataset.apercuTel === undefined) return; delete P.dataset.apercuTel; delete P.dataset.apercuZ; ['--ap-z', '--ap-l', '--ap-b'].forEach((k) => P.style.removeProperty(k)); }
// pose l'état d'une feuille ; rend vrai si elle est plus large que l'écran (donc réduite, ou agrandie)
function apercuPoser(T, grand) {
  const P = T.parentElement;
  if (apercuParZoom(T)) {
    const avant = P.dataset.apercuTel; const z = Number(T.style.zoom) || 1; const large = avant === 'grand' || z < 0.995;
    if (!large) { apercuRetirer(P); return false; }
    const v = grand ? 'grand' : 'zoom'; if (avant !== v) { P.dataset.apercuTel = v; const B = T.closest(APERCU_BOITE); if (B && (avant || grand)) B.dispatchEvent(new Event('oenotrack-apercu')); }
    return true;
  }
  const h0 = P.style.minHeight; P.style.minHeight = `${P.offsetHeight}px`; // la page ne saute pas pendant la mesure
  try {
    apercuRetirer(P); const s = getComputedStyle(P); const A = P.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight); if (!(A > 40)) return false;
    const naturelle = () => Math.ceil(Math.max(T.offsetWidth, T.scrollWidth + T.offsetWidth - T.clientWidth)); let L = naturelle(); if (L <= A + 2) return false;
    if (grand) { P.dataset.apercuTel = 'grand'; return true; }
    P.dataset.apercuTel = 'reduit'; P.style.setProperty('--ap-z', '1');
    for (let i = 0; i < 4; i += 1) { P.style.setProperty('--ap-l', `${L}px`); const n = naturelle(); if (n <= L + 1) break; L = n; }
    const z = Math.floor((A / L) * 10000) / 10000; P.dataset.apercuZ = String(z); P.style.setProperty('--ap-z', String(z)); P.style.setProperty('--ap-b', `${-Math.floor(T.offsetHeight * (1 - z))}px`);
    return true;
  } finally { P.style.minHeight = h0; }
}
// garde sous le doigt l'endroit touché : x, y = point de l'écran ; fx, fy = ce même endroit, en part de la feuille
function apercuViser(T, p) {
  if (!p || !T.isConnected) return; const S = T.scrollWidth > T.clientWidth + 2 && /(auto|scroll)/.test(getComputedStyle(T).overflowX) ? T : T.closest(APERCU_BOITE);
  const r = T.getBoundingClientRect();
  if (S === T) T.scrollLeft = p.fx * T.scrollWidth - (p.x - r.left); else if (S) S.scrollLeft += r.left + p.fx * r.width - p.x;
  for (let e = T.parentElement; e; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) { e.scrollTop += r.top + p.fy * r.height - p.y; break; }
}
function ApercuTel({ racine }) {
  const [grand, setGrand] = useState(false); const [large, setLarge] = useState(false); const gr = useRef(false); const hote = useRef(null); if (!hote.current) { hote.current = document.createElement('div'); hote.current.className = 'apercu-tel-barre no-print'; }
  const feuilles = useRef([]); const maj = useRef(null); const tourne = useRef(false);
  const changer = (T, p) => { gr.current = !gr.current; if (maj.current) maj.current(); setGrand(gr.current); requestAnimationFrame(() => requestAnimationFrame(() => { if (T) apercuViser(T, p); })); };
  const changerRef = useRef(changer); changerRef.current = changer;
  useEffect(() => { // après le premier affichage : la fiche (racine) est alors connue
    const R = racine.current; if (!R || typeof MutationObserver !== 'function') return undefined; let fini = false; const H = hote.current;
    const clic = (e) => {
      const T = e.currentTarget; const P = T.parentElement; const et = P && P.dataset.apercuTel; if (!et) return; const a = e.target && e.target.closest ? e.target.closest(APERCU_ACTIFS) : null;
      if (et === 'grand') { if ((a && a !== T && T.contains(a)) || String(window.getSelection ? window.getSelection() : '')) return; }
      else { e.preventDefault(); e.stopPropagation(); } // réduit : la feuille est une image, tout toucher l'agrandit (ses menus reviennent à la taille réelle)
      const r = T.getBoundingClientRect(); const doigt = e.detail > 0 && r.width > 0 && r.height > 0; changerRef.current(T, doigt ? { x: e.clientX, y: e.clientY, fx: (T.scrollLeft + e.clientX - r.left) / Math.max(r.width, T.scrollLeft ? T.scrollWidth : 0), fy: (e.clientY - r.top) / r.height } : null);
    };
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => poser()) : null;
    const poser = () => {
      if (fini || tourne.current) return; tourne.current = true;
      try {
        // une feuille gardée hors de l'écran pour l'impression (fiche d'un matériel, 66e) n'est pas un aperçu
        const L = [...R.querySelectorAll(APERCU_FEUILLES)].filter((T) => T.closest('.overlay') === R && T.offsetWidth > 0 && !T.closest('[aria-hidden="true"]') && !T.parentElement.closest(APERCU_FEUILLES)); if (L.some((T) => T.closest('.pdf-mode'))) return; // PDF en cours : rien ne bouge
        feuilles.current.filter((T) => !L.includes(T)).forEach((T) => { T.removeEventListener('click', clic, true); if (ro) ro.unobserve(T); if (T.parentElement) apercuRetirer(T.parentElement); });
        L.filter((T) => !feuilles.current.includes(T)).forEach((T) => { T.addEventListener('click', clic, true); if (ro) { ro.observe(T); ro.observe(T.parentElement); } });
        feuilles.current = L; const n = L.map((T) => apercuPoser(T, gr.current)).filter(Boolean).length; if (!n) gr.current = false; setLarge(n > 0); setGrand(gr.current);
        const B = n ? L[0].closest(APERCU_BOITE) || L[0] : null; if (B && (H.nextSibling !== B || H.parentNode !== B.parentNode)) B.parentNode.insertBefore(H, B); else if (!B && H.parentNode) H.remove();
      } finally { tourne.current = false; }
    };
    maj.current = poser; poser(); const mo = new MutationObserver((M) => { const autre = (m) => { const N = [...m.addedNodes, ...m.removedNodes]; return !H.contains(m.target) && !(N.length && N.every((x) => x === H)); }; if (M.some(autre)) poser(); });
    mo.observe(R, { childList: true, subtree: true, characterData: true }); window.addEventListener('resize', poser); if (document.fonts && document.fonts.ready) document.fonts.ready.then(poser);
    return () => { fini = true; mo.disconnect(); if (ro) ro.disconnect(); window.removeEventListener('resize', poser); feuilles.current.forEach((T) => { T.removeEventListener('click', clic, true); if (T.parentElement) { const z = T.parentElement.dataset.apercuTel === 'grand' && apercuParZoom(T); apercuRetirer(T.parentElement); const B = z && T.closest(APERCU_BOITE); if (B) B.dispatchEvent(new Event('oenotrack-apercu')); } }); feuilles.current = []; H.remove(); };
  }, []);
  if (!large || typeof ReactDOM === 'undefined' || !ReactDOM.createPortal) return null;
  return ReactDOM.createPortal(<Btn size="sm" libre onClick={() => changer(null)} data-apercu-bouton={grand ? 'grand' : 'reduit'}>{grand ? 'Réduire l’aperçu' : '🔎 Agrandir l’aperçu'}</Btn>, hote.current);
}
