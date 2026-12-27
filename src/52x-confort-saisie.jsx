/* ============ CONFORT DE SAISIE : INTERFACE (0.212.0-alpha.1) ============
   Règles : 34k-confort-saisie.js.
   - useSupprJour : « Supprimer » proposé pour cette saisie ? par le profil, ou parce que la personne l'a faite aujourd'hui (jamais montré pour être refusé) ;
   - useEtiqLots, EtiqCase : étiquettes de plusieurs lots (ou lots finis) à la fois, cochés dans leur liste ; ProduitEtiquette : celle d'un produit ;
   - CsDejaFait : « Déjà fait aujourd'hui sur cette cuve » dans les formulaires propres (mutage, encuvage, écoulage, cuve close, mise). */
function useSupprJour() { const { db, uid } = useApp(); return (k, x) => !!x && sjElPermis(db, k, x, uid).ok; }
// forme : mutage | encuvage | ecoulage | presse | cuve_close | mise ; sousType : une étape précise (cuve close) ; conts : cuves visées (vides ignorées)
function CsDejaFait({ forme, sousType, date, conts, sauf }) {
  const { db } = useApp(); const C = uniq((conts || []).filter(Boolean)); const S = [].concat(sauf || []).filter(Boolean); const cle = JSON.stringify([forme, sousType || '', date, C, S]);
  const L = useMemo(() => csDejaFait(db, getR(db), { forme, sousType, date, conts: C, sauf: S }), [db, cle]); // eslint-disable-line react-hooks/exhaustive-deps
  return <DejaFaitListe L={L} date={date} tone={sousType === 'suivi_cuve_close' ? 'info' : 'warn'} plusieurs={C.length > 1} />;
}
// type : 'lot' | 'fini' ; ids : éléments de la liste affichée → { cocher, coches(id), bouton, fenetre }
function useEtiqLots(type, ids) {
  const [sel, setSel] = useState([]); const [ouvert, setOuvert] = useState(null); const vus = new Set(ids); const S = sel.filter((x) => vus.has(x));
  return { coche: (id) => sel.includes(id), cocher: (id, v) => setSel((x) => (v ? [...x.filter((y) => y !== id), id] : x.filter((y) => y !== id))),
    bouton: S.length ? <span className="flex flex-wrap items-center gap-2" data-etiq-lots={S.length}><Btn size="sm" kind="primary" libre onClick={() => setOuvert(ids.filter((x) => S.includes(x)))} data-etiq-lots-ouvrir="">{`🏷 Étiquettes (${S.length})`}</Btn><Btn size="sm" kind="ghost" libre onClick={() => setSel(S.length < ids.length ? [...ids] : [])} data-etiq-lots-tout="">{S.length < ids.length ? `Tout cocher (${ids.length})` : 'Tout décocher'}</Btn></span> : null,
    fenetre: ouvert ? <EtiquettesSheet lots={ouvert.map((id) => ({ type, id }))} onClose={() => setOuvert(null)} /> : null };
}
// case à cocher devant le n° du lot : une vraie cible au doigt, sans ouvrir la fiche
const EtiqCase = ({ E, id, nom }) => <label className="no-print -my-2 mr-1 inline-flex h-10 w-10 items-center justify-center align-middle md:h-8 md:w-6" onClick={(e) => e.stopPropagation()}><input type="checkbox" className="h-4 w-4" style={{ accentColor: 'var(--accent)' }} checked={E.coche(id)} onChange={(e) => E.cocher(id, e.target.checked)} onKeyDown={(e) => e.stopPropagation()} aria-label={`Étiquette de ${nom || ''}`} data-etiq-choisir={id} /></label>;
// « 🏷 Étiquette QR » dans la fiche d'un produit (domaine : hygiene, maintenance, intrants)
function ProduitEtiquette({ domaine, id }) {
  const [ouvert, setOuvert] = useState(false); if (!id) return null;
  return <><Btn libre onClick={() => setOuvert(true)} data-produit-etiquette={id}>🏷 Étiquette QR</Btn>{ouvert ? <EtiquettesSheet produits={[{ type: 'produit', domaine, id }]} onClose={() => setOuvert(false)} /> : null}</>;
}
// formulaire posé dans la page (sans fiche) : un refus s'affiche sous son champ, comme dans une fiche ; dans une fiche, c'est elle qui l'affiche
function RefusZone({ children, ...p }) {
  const ref = useRef(null); const marque = useRef(null); const [err, setErr] = useState(null); const id = `rz${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  useEffect(() => { const dans = (k) => !!ficheChampTrouver(ref.current, k); const z = { contient: (k) => dans(k) || dans(String(k).split('.')[0]), erreur: (r) => setErr(r && r.champ && ref.current && ref.current.isConnected ? { msg: r.msg, champ: r.champ, n: Date.now() } : null) }; REFUS_ZONES.push(z); return () => { const i = REFUS_ZONES.indexOf(z); if (i >= 0) REFUS_ZONES.splice(i, 1); }; }, []);
  useErreurSousChamp(ref, marque, err, id);
  const saisie = (e) => { const m = marque.current; if (err && m && m.el.contains(e.target)) setErr(null); };
  return <div ref={ref} onInput={saisie} onChange={saisie} data-refus-zone="" {...p}>{children}</div>;
}
// f(champ) dès qu'un refus nomme un champ (avant l'affichage de son message)
function useChampRefuse(f) { const r = useRef(f); r.current = f; useEffect(() => { const k = (e) => r.current(String(e.detail || '')); window.addEventListener('oenotrack-champ-refuse', k); return () => window.removeEventListener('oenotrack-champ-refuse', k); }, []); }
// étiquette lue par le scanner, dont les lots ne sont plus ceux de la cuve : rappel discret sur sa fiche
function CuveEtiquettePerimee({ id, onImprimer }) {
  const { db, R } = useApp(); const d = csEtiquettePerimee(db, R, id); if (!d) return null;
  return <p className="mb-3 flex flex-wrap items-center gap-2 text-sm text-ink2 no-print" data-etiquette-perimee={d}><span>{`Contenu changé depuis l’étiquette du ${fmtDate(d)}.`}</span><button type="button" className="linkish" onClick={onImprimer}>Imprimer la nouvelle</button></p>;
}
