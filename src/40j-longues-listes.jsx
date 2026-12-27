/* ============ TRÈS LONGUES LISTES : LA SUITE ARRIVE EN DESCENDANT (0.213.0-alpha.1) ============
   Sur une grosse cave, des centaines de cuves ou de lots dessinés d'un coup retenaient l'écran plusieurs secondes sur un téléphone.
   useFil : une liste montre ses premières lignes, la suite s'ajoute seule quand on approche du bas (ou par « Tout afficher ») ; à l'impression
   et dans un navigateur sans observateur, tout est dessiné. useParMorceaux : un dessin (plan de cave) se complète par morceaux pendant les temps
   morts : ce qui est en haut d'abord, l'écran répond entre deux morceaux. Recherche, filtres, tri et comptes portent toujours sur tout. */
function useFil(total, pas, cle) {
  const libre = typeof window !== 'undefined' && typeof window.IntersectionObserver === 'function'; const [etat, setEtat] = useState({ cle, n: pas });
  const n = !pas || !libre ? total : etat.cle === cle ? etat.n : pas; const io = useRef(null); const plus = useCallback(() => setEtat((e) => ({ cle, n: (e.cle === cle ? e.n : pas) + pas })), [cle, pas]); const tout = useCallback(() => setEtat({ cle, n: Infinity }), [cle]);
  // un repère par longueur (clé n) : chaque nouveau repère est observé, donc relu aussitôt s'il est encore à l'écran
  const repere = useCallback((el) => { if (io.current) { io.current.disconnect(); io.current = null; } if (!el) return; io.current = new window.IntersectionObserver((L) => { if (L.some((x) => x.isIntersecting)) plus(); }, { rootMargin: '900px 0px' }); io.current.observe(el); }, [plus]);
  const reste = n < total;
  useEffect(() => { if (!reste) return undefined; const f = () => { if (typeof ReactDOM !== 'undefined' && ReactDOM.flushSync) ReactDOM.flushSync(tout); else tout(); }; window.addEventListener('beforeprint', f); return () => window.removeEventListener('beforeprint', f); }, [reste, tout]);
  return { n: Math.min(n, total), reste, repere, tout };
}
// repère de fin de liste : combien sont montrés, et « Tout afficher » (clavier, recherche du navigateur)
function FilSuite({ fil, total, texte }) {
  if (!fil.reste) return null;
  return (<div key={fil.n} ref={fil.repere} className="mt-3 flex flex-wrap items-center justify-center gap-2 no-print" data-fil-suite={`${fil.n}/${total}`}><span className="text-sm text-ink2">{texte || `${fmt(fil.n)} lignes affichées sur ${fmt(total)}`}</span><Btn kind="ghost" onClick={fil.tout}>Tout afficher</Btn></div>);
}
// → nombre d'éléments à dessiner maintenant : tete d'abord, puis pas de plus à chaque temps mort, jusqu'à total (jamais moins ensuite)
function useParMorceaux(total, tete, pas) {
  const [n, setN] = useState(tete);
  useEffect(() => {
    if (n >= total) return undefined; const ric = window.requestIdleCallback; let h = null; const faire = () => setN((x) => x + pas); const a = requestAnimationFrame(() => { h = ric ? ric(faire, { timeout: 300 }) : setTimeout(faire, 20); }); const secours = setTimeout(faire, 900);
    const f = () => { if (typeof ReactDOM !== 'undefined' && ReactDOM.flushSync) ReactDOM.flushSync(() => setN(total)); else setN(total); }; window.addEventListener('beforeprint', f);
    return () => { window.removeEventListener('beforeprint', f); cancelAnimationFrame(a); clearTimeout(secours); if (h !== null) { if (ric && window.cancelIdleCallback) window.cancelIdleCallback(h); else clearTimeout(h); } };
  }, [n, total, pas]);
  return Math.min(n, total);
}
