/* ============ PARAMÈTRES EN CONSULTATION (0.226) ============
   Un profil qui consulte les paramètres sans pouvoir les changer voyait encore des champs et des boutons, refusés à l'enregistrement.
   <ParamsZone droit="technique"> : sans ce droit, les champs de la zone se lisent sans se modifier et les boutons de la règle commune (40h)
   ne sont pas montrés ; <SiEcrit> (40h) retire le reste (flèches, suppressions, lignes d'ajout). Recherche, filtres et choix d'affichage
   permis à tous restent utilisables : data-consultation-libre. Le contrôle à l'enregistrement (gardeDroits, 34) reste la règle qui fait foi.
   Les zones s'emboîtent : chacune suit son propre droit (communes et parcelles, listes de l'hygiène…). */
const PARAMS_LIBRES = '[data-consultation-libre],[data-tab-barre],[data-tab-menu],[role="tablist"]';
function paramsFiger(z) {
  if (!z) return; z.querySelectorAll('input:not([type="hidden"]),select,textarea').forEach((e) => { if (!e.disabled && e.closest('[data-params-zone]') === z && !e.closest(PARAMS_LIBRES)) { e.disabled = true; e.setAttribute('data-consultation-fige', ''); } });
}
function ParamsZoneCorps({ children }) {
  const D = useContext(DroitCtx); const ref = useRef(null); const lect = !!D.lect;
  useLayoutEffect(() => { if (lect) paramsFiger(ref.current); });
  useEffect(() => { if (!lect || !ref.current || typeof MutationObserver === 'undefined') return undefined; const o = new MutationObserver(() => paramsFiger(ref.current)); o.observe(ref.current, { childList: true, subtree: true }); return () => o.disconnect(); }, [lect]);
  return <div ref={ref} key={lect ? 'lecture' : 'saisie'} data-params-zone={lect ? 'lecture' : 'saisie'}>{children}</div>;
}
// droit : un droit suffit (« hygiene technique ») ; si : permission particulière (campagnes), à la place d'un droit de module
function ParamsZone({ droit, si, children }) {
  const { db, uid, secu } = useApp(); const corps = <ParamsZoneCorps>{children}</ParamsZoneCorps>;
  const v = useMemo(() => ({ lect: !!secu && si === false, ecrit: (d) => droitEcrit(db, uid, d), suppr: peut(db, uid, 'supprimer'), profil: profilNom(db, uid) }), [db, uid, secu, si]);
  return si === undefined ? <ModuleDroits droit={droit}>{corps}</ModuleDroits> : <DroitCtx.Provider value={v}>{corps}</DroitCtx.Provider>;
}
// droit des rubriques dont toute la page suit le même droit (les autres ont leurs propres zones)
const PARAMS_ZONES = { entreprise: 'params', contenants: 'technique', calculs: 'technique', modules: 'technique' };
function ParamsRubrique({ id, children }) { const { db, uid } = useApp(); return id === 'campagnes' ? <ParamsZone si={peut(db, uid, 'campagnes')}>{children}</ParamsZone> : PARAMS_ZONES[id] ? <ParamsZone droit={PARAMS_ZONES[id]}>{children}</ParamsZone> : children; }
