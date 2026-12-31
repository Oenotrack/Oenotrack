/* ============ CAVE ET PLAN, LES SUITES (0.224) ============
   Moteurs : 16web-elevage-suites.js (durée d'élevage à l'expédition, sur la fiche du lot), 16wl-cave-suites.js (volume à 20 °C à l'inventaire
   et à la réception, pasteurisation de plusieurs lots finis). Alertes et aides à la saisie seulement. */

const ELV_NOTE_VRAC = 'En vrac, l’élevage peut se poursuivre chez l’acheteur : à voir avec lui et votre organisme de contrôle. Rappel seulement.';
const ELV_NOTE_FLACONS = 'Rappel seulement : à vérifier auprès de votre organisme de contrôle.';
// L : lignes d'elvSortieVrac ou d'elvFlacons ; doux : simple information (cartons gardés en stock)
function ElevageExpNotice({ L, note, doux }) {
  return L.map((x) => (<div key={`${x.appId}|${x.lotId}`} data-elevage-exp={x.statut}><Notice tone={x.statut === 'avant' && !doux ? 'warn' : 'info'} title={x.marche ? 'Mise en marché du cahier des charges' : 'Durée d’élevage du cahier des charges'}>
    <div>{x.msg}</div>{x.texte ? <div className="text-sm">« <span translate="no">{x.texte}</span> »{x.source ? <>{' '}<LienCdc url={x.source} /></> : null}</div> : x.source ? <div className="text-sm"><LienCdc url={x.source} /></div> : null}
    {x.statut === 'rappel' ? <div className="text-sm">Un autre vin de ce cahier n’a pas de durée d’élevage : à vérifier selon le vin expédié.</div> : null}
    {x.autres.map((a, i) => <div key={i} className="text-sm"><span translate="no">{a.pour || x.appellation}</span>{' : '}<span>{`jusqu’au ${fmtDate(a.fin)}`}</span></div>)}
    {!x.marche && x.vente && x.reste ? <div className="text-sm">{`Mise en marché à partir du ${fmtDate(x.vente)}.`}</div> : null}
    <div className="text-sm text-ink2">{note}</div></Notice></div>));
}
function ElevageSortieNotice({ Rd, catId, f }) {
  const { db } = useApp(); const L = useMemo(() => elvSortieVrac(db, Rd, catId, f.portionId, f.date), [db, Rd, catId, f.portionId, f.date]); return L.length ? <ElevageExpNotice L={L} note={ELV_NOTE_VRAC} /> : null;
}
// mise en carton (source) ou expédition de cartons (fini) ; sans destinataire : simple information
function ElevageCartonNotice({ source, fini, date, expedie }) {
  const { db, R } = useApp(); const k = source ? `${source.type}:${source.id}` : (fini || {}).id || ''; const L = useMemo(() => elvFlacons(db, R, fini || elvFiniDeSource(db, source), date), [db, R, k, date]); return L.length ? <ElevageExpNotice L={L} note={ELV_NOTE_FLACONS} doux={!expedie} /> : null;
}
// fiche d'un lot en cuve : date de mise en flacons possible
function ElevageLotTexte({ id }) {
  const { db, R } = useApp(); const L = useMemo(() => elvLot(db, R, id), [db, R, id]); if (!L.length) return null; const j = todayISO();
  return <div className="mb-5 grid gap-1 text-sm" data-lot-elevage={L.length}>{L.map((x) => (<div key={x.appId} data-lot-elevage-statut={x.statut}>
    {x.mise ? <b>{x.mise > j ? `Mise en flacons possible à partir du ${fmtDate(x.mise)}` : `Mise en flacons possible depuis le ${fmtDate(x.mise)}`}</b> : <b>Durée d’élevage à vérifier avant la mise en flacons</b>}
    <span className="text-ink2">{' · '}<span translate="no">{x.appellation}</span>{' : « '}<span translate="no">{x.texte}</span>{' » '}{x.source ? <LienCdc url={x.source} /> : null}</span>
    {x.partiel ? <span className="block text-ink2">Un autre vin de ce cahier n’a pas de durée d’élevage : à vérifier selon le vin mis en flacons.</span> : null}
    {x.autres.map((a, i) => <span key={i} className="block text-ink2"><span translate="no">{a.pour || x.appellation}</span>{' : '}<span>{`à partir du ${fmtDate(a.fin)}`}</span></span>)}
    {x.vente ? <span className="block text-ink2">{`Mise en marché à partir du ${fmtDate(x.vente)}.`}</span> : null}</div>))}</div>;
}

// inventaire de cave : volumes mesurés ramenés à 20 °C (case décochée au départ) ; une température pour tous, corrigeable par contenant
function InventaireTemp({ temps, setTemps }) {
  const { db } = useApp(); return (<div className="space-y-2" data-jauge-20={temps.actif ? 'oui' : 'non'}><Check checked={temps.actif} onChange={(x) => setTemps((t) => ({ ...t, actif: x }))} label="Ramener les volumes à 20 °C" />
    {temps.actif ? <G><Field label="Température du vin, pour tous (°C)" champ="temps.tempC" help={<span>{`Dilatation du vin : ${coefTexte(jaugeCoef(db), '%')} par degré — ordre de grandeur, à vérifier (réglable dans Paramètres › Calculs œnologiques).`}</span>}><NI value={temps.tempC} onChange={(x) => setTemps((t) => ({ ...t, tempC: x }))} aria-label="Température du vin, pour tous (°C)" /></Field>
      <p className="self-center text-sm text-ink2">Une cuve à une autre température : écrivez-la sur sa ligne. L’écart compare le volume corrigé au volume attendu ; mesure et volume corrigé sont gardés.</p></G> : null}</div>);
}

// pasteurisation : autre lot fini de la même saisie (stock à la date, format quand il en a plusieurs)
function PasteurFiniLigne({ fini, m, date, maj, lecture, code }) {
  const { db } = useApp(); const F = (fini.formats || []).filter((y) => y && y.format);
  return (<><span className="text-xs text-ink2" data-pasteur-fini={fini.id}>{`${fmt(Math.round(finiStockTotal(db, fini, date)))} flacons finis à cette date`}</span>
    {F.length > 1 ? <SI plain value={m.format || ''} onChange={(v) => maj({ format: v })} options={[{ value: '', label: 'Tous les formats' }, ...F.map((y) => ({ value: y.format, label: (tirageFormat(y.format) || {}).label || y.format }))]} disabled={lecture} aria-label={`Format, ${code}`} /> : null}</>);
}
