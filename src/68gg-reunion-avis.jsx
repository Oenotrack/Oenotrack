/* ========== 1.0.0-beta.2 — avis après une réunion de deux appareils (moteur : 32h-reunion-operations.js) ==========
   1. Deux saisies ont pris le même vin : bandeau pour tous, avec les deux opérations à ouvrir, jusqu'à la correction.
   2. Lots remis à l'ouverture (leur opération était là, leur fiche manquait) : liste montrée une fois par appareil. */
const LOTS_REMIS_VU = 'oenotrack-lots-remis-vu';
const volumeManqueTexte = (M) => { const u = ['L', 'fl', 'cuve'].find((k) => suiteEcart(M, k) > 0); return u === 'L' ? `il manque ${fmtL(suiteEcart(M, u))}` : u === 'fl' ? `il manque ${fmt(suiteEcart(M, u))} flacon(s)` : 'sa cuve est vide à cette date'; };
function ReunionOpBtn({ op, nom, date }) {
  const { openOp } = useApp();
  return op ? <button type="button" className="linkish text-left" onClick={() => openOp(op.type, null, op.id)} data-reunion-ouvrir={op.id}>{opNom(op)}<span>{` · ${fmtDate(op.date)}${op.volL ? ` · ${fmtL(op.volL)}` : ''}`}</span></button> : <span>{nom}<span>{` · ${fmtDate(date)}`}</span></span>;
}
function ReunionAvis() {
  const { db } = useApp(); const R = getR(db); const V = useMemo(() => volumesAVoir(db, R), [db]); const L = useMemo(() => lotsRemisListe(db), [db]); const cle = L.length ? lotsRemisCle(L) : '';
  const [vu, setVu] = useState(() => { try { return window.localStorage.getItem(LOTS_REMIS_VU) || ''; } catch (e) { return ''; } });
  const compris = () => { try { window.localStorage.setItem(LOTS_REMIS_VU, cle); } catch (e) { /* ignoré */ } setVu(cle); };
  return (<>
    {V.length ? <div className="wrap pb-3 no-print" data-reunion-volumes={V.length}><Notice tone="bad" title={V.length === 1 ? 'Deux saisies ont pris le même vin' : 'Des saisies ont pris le même vin'}>
      <p>Elles ont été faites sur deux appareils, puis réunies. Il n’y a pas assez de vin pour toutes : ouvrez celle qui est à corriger.</p>
      <ul className="mt-1 space-y-1">{V.slice(0, 6).map(({ c, op, autre }) => { const v = c.volume || {}; return (<li key={c.id} className="flex flex-wrap items-baseline gap-x-2" data-reunion-volume={c.id}>
        <ReunionOpBtn op={op} /><span>{volumeManqueTexte(R.manques[c.id])}</span>
        {autre || v.autreNom ? <><span>{v.retiree ? 'après la suppression de' : 'même vin que'}</span><ReunionOpBtn op={autre} nom={v.autreNom} date={v.autreDate} /></> : null}</li>); })}</ul>
      {V.length > 6 ? <p className="text-xs">{`… et ${V.length - 6} autre(s) : Paramètres › Sauvegarde & Drive › Journal des conflits.`}</p> : null}</Notice></div> : null}
    {cle && vu !== cle ? <div className="wrap pb-3 no-print" data-lots-remis={L.length}><Notice tone="info" title={L.length === 1 ? 'Un lot a été remis dans votre base' : `${L.length} lots ont été remis dans votre base`}>
      <p>L’opération était là, mais la fiche du lot avait disparu. Œnotrack l’a refaite d’après l’opération. Vérifiez son nom et sa revendication.</p>
      <ul className="mt-1">{L.slice(0, 12).map((x) => <li key={x.id} data-lot-remis={x.id}>{x.fini ? <b translate="no">{x.code || x.id}</b> : <LotLink id={x.id} />}{x.op ? <span>{` · ${fmtDate(x.op.date)}`}</span> : null}</li>)}</ul>
      {L.length > 12 ? <p className="text-xs">{`… et ${L.length - 12} autre(s).`}</p> : null}
      <div className="mt-2"><Btn size="sm" onClick={compris} data-lots-remis-vu="">J’ai compris</Btn></div></Notice></div> : null}
  </>);
}
