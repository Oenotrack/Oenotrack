/* ============ DOCUMENTS D'UN HABILLAGE ET « CITÉ PAR » : ÉCRANS (0.224, chantier b) ============
   Moteur : 34p-documents-suites.js. HabDocsChamp : rubrique « Documents joints » du formulaire d'habillage et de mise en carton (63b).
   CiteParBloc : fiche d'une cuve (60) et d'un intrant (65), seulement s'ils sont cités par un champ ajouté. */
Object.assign(DOC_CATS, { [HAB_DOC]: [['bon', 'Bon de livraison'], ['etiquette', 'Étiquette ou contre-étiquette'], ['controle', 'Fiche de contrôle'], ['photo', 'Photo'], ['autre', 'Autre document']] });
// fichiers choisis avant que l'habillage existe : joints dans le même geste ; formulaire fermé sans enregistrer → effacés de l'appareil
function useHabPieces() {
  const [pieces, setPieces] = useState([]); const ref = useRef(pieces); ref.current = pieces; const garde = useRef(false);
  useEffect(() => () => { if (!garde.current) ref.current.forEach((x) => { docDel(x.id).catch(() => { /* déjà absent */ }); }); }, []);
  return { pieces, setPieces, joindre: (d, id) => { if (ref.current.length) docsJoindre(d, ref.current, { type: HAB_DOC, id }); }, enregistre: () => { garde.current = true; } };
}
function HabDocsChamp({ old, P }) {
  const { db } = useApp();
  return (<Group label="Documents joints" help={old ? null : 'Rattachés à la saisie dès son enregistrement ; formulaire fermé sans enregistrer : ils sont retirés.'}><div data-hab-docs={old ? habDocs(db, old.id).length : P.pieces.length}>
    {old ? <DocsPanel cible={{ type: HAB_DOC, id: old.id }} kind={HAB_DOC} locked={isLocked(db, old.date)} /> : <DocsAttente items={P.pieces} onChange={P.setPieces} kind={HAB_DOC} />}</div></Group>);
}
// « 📎 n » d'une ligne : en lecture, seulement s'il y a des documents
function HabDocsBouton({ h, lecture }) { const { db } = useApp(); return lecture && !habDocs(db, h.id).length ? null : <DocsButton cible={{ type: HAB_DOC, id: h.id }} kind={HAB_DOC} title={h.code} />; }

const CITE_VUES = 8;
function CiteParBloc({ type, id }) {
  const { db, R, uid, openOp, setTab } = useApp(); const lit = useLit(); const sit = useSites(); const [tout, setTout] = useState(false); const [hab, setHab] = useState(null);
  const L = useMemo(() => citePar(db, { type, id }).filter((x) => (x.kind === 'op' ? sit.vu('op', (db.ops || []).find((o) => o.id === x.id)) : x.kind === 'hab' ? lit('degorgement', 'mise') && sit.vu('habillage', x.id) : lit('previsions') && sit.vu('prevision', (db.previsions || []).find((p) => p.id === x.id)))), [db, R, type, id, uid]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!L.length) return null; const V = tout ? L : L.slice(0, CITE_VUES);
  const ouvrir = (x) => { if (x.kind === 'hab') setHab(habDe(db, x.id)); else if (x.kind === 'prev') setTab('previsions'); else { const o = db.ops.find((y) => y.id === x.id); if (o) openOp(o.type, null, o.id); } };
  return (<Sec title={`Cité par (${L.length})`} className="mb-5"><div data-cite-par={L.length} data-cite-type={type}>
    <Tbl perso={false} rows={V.map((x, i) => ({ ...x, cle: x.id, id: `${x.id}:${i}` }))} onRow={(x) => ouvrir({ ...x, id: x.cle })} rowProps={(x) => ({ 'data-cite': x.cle, 'data-cite-kind': x.kind })} cols={[{ h: 'Date', r: (x) => <span className="num">{x.date ? fmtDate(x.date) : '—'}</span> },
      { h: 'Saisie', r: (x) => <span className="inline-flex flex-wrap items-center gap-1"><span>{x.titre}</span>{x.kind === 'prev' ? <Chip>à réaliser</Chip> : null}</span> }, { h: 'Champ', r: (x) => <span translate="no">{x.champ}</span> }, { h: 'Nom inscrit', r: (x) => <span translate="no">{x.nom}</span> }]} />
    {L.length > V.length ? <Btn size="sm" className="mt-2" onClick={() => setTout(true)} data-cite-tout="">{`Tout voir (${L.length})`}</Btn> : null}
    <p className="help mt-1">{type === 'intrant' ? 'Champs « intrant » de vos formulaires : une simple mention, sans décompte de stock.' : 'Champs « contenant » de vos formulaires : une simple mention, sans mouvement de vin.'}</p>
    {hab ? <HabillageForm editId={hab.id} type={hab.type} onClose={() => setHab(null)} /> : null}</div></Sec>);
}
