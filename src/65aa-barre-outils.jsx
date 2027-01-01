/* ============ BARRE D'OUTILS D'UNE LISTE (0.227.0-beta.1, audit d'ergonomie) ============ */
// Bureau : recherche et filtres à gauche, actions à droite, l'action principale en dernier ; quand la place manque, les actions passent ensemble à
// la ligne. Téléphone : l'action principale d'abord, puis la recherche, puis « Filtres et outils » repliés — la liste se voit sans défiler.
// filtresActifs : nombre de filtres en service, écrit dans le titre replié (un filtre oublié se voit).
function BarreOutils({ chercher, filtres, outils, principal, filtresActifs = 0, className, ...p }) {
  const tel = useTel();
  if (tel) return (<div className={cx('mb-3 barre-outils-tel', className)} {...p}>{principal}{chercher}{filtres || outils ? <RepliTel titre={`Filtres et outils${filtresActifs ? ` (${filtresActifs})` : ''}`} data-outils-tel="">{filtres}{outils}</RepliTel> : null}</div>);
  return (<div className={cx('mb-3 barre-outils', className)} {...p}><div className="barre-outils-g">{chercher}{filtres}</div>{outils || principal ? <div className="barre-outils-d">{outils}{principal}</div> : null}</div>);
}
// pastilles sur une ligne qui défile au téléphone : celle en service reste à l'écran (page ouverte depuis ailleurs, écran tourné), et le bord
// s'estompe du côté où il en reste. Au bureau la rangée passe simplement à la ligne.
function FiltresLigne({ actif, className, children, ...p }) {
  const ref = useRef(null);
  const bords = useCallback(() => { const el = ref.current; if (!el) return; const d = el.scrollWidth - el.clientWidth; el.dataset.bords = d > 4 ? `${el.scrollLeft > 4 ? 'g' : ''}${el.scrollLeft < d - 4 ? 'd' : ''}` : ''; }, []);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const caler = () => { const b = el.querySelector('[aria-selected="true"],[aria-pressed="true"]'); if (b && el.scrollWidth > el.clientWidth) { const r = el.getBoundingClientRect(); const x = b.getBoundingClientRect(); el.scrollLeft += x.left - r.left - (r.width - x.width) / 2; } bords(); };
    caler(); if (typeof ResizeObserver !== 'function') return undefined; const o = new ResizeObserver(caler); o.observe(el); return () => o.disconnect();
  }, [actif, bords]);
  return (<div ref={ref} className={cx('trace-filtres trace-filtres-ligne filtres-bords', className)} onScroll={bords} {...p}>{children}</div>);
}
