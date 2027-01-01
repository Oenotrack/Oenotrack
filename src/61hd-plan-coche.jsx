/* ============ ÉTAPE DU PLAN NOTÉE FAITE À LA MAIN : INTERFACE (0.226, chantier a) ============
   Rubrique « Plan de vinification » des fiches d'un lot et d'une cuve : « ✓ Fait » ouvre la date et la personne, « Décocher » revient en
   arrière. Moteur : 16sg-plan-coche.js. */
function PlanCocheForm({ lotId, e, onFin }) {
  const { db, act, uid, moi } = useApp(); const hs = useSites().raison('lot', lotId); const [f, setF] = useState({ date: todayISO(), opr: moi || '' }); const [err, setErr] = useState('');
  const noter = () => { const r = act((d) => planEtapeCocher(d, lotId, e.cle, f, uid), 'Étape notée faite.'); if (r && r.ok) onFin(); else if (r && r.msg) setErr(r.msg); };
  return (<div className="mt-1 flex flex-wrap items-end gap-2" data-plan-coche-form={e.cle}>
    <Field label="Faite le" champ="date"><DI value={f.date} max={todayISO()} onChange={(v) => { setErr(''); setF({ ...f, date: v }); }} aria-label="Étape faite le" /></Field>
    <Field label="Par (facultatif)"><SI plain value={f.opr} onChange={(v) => setF({ ...f, opr: v })} options={[{ value: '', label: '—' }, ...operateursTries(db, false).map((o) => ({ value: o.id, label: oprTitre(o), donnee: true }))]} aria-label="Étape faite par" /></Field>
    <Btn droit="cuverie" site={hs} size="sm" kind="primary" onClick={noter} data-plan-coche-ok="">Noter faite</Btn><Btn size="sm" kind="ghost" onClick={onFin}>Annuler</Btn>
    {err ? <p className="champ-erreur w-full" role="alert" data-plan-coche-erreur="">{err}</p> : null}
  </div>);
}
// étape pas encore faite : bouton, puis date et personne
function PlanCocheBtn({ lotId, e }) {
  const { camp } = useApp(); const hs = useSites().raison('lot', lotId); const [ouv, setOuv] = useState(false); if (camp.figee) return null;
  return ouv ? <PlanCocheForm lotId={lotId} e={e} onFin={() => setOuv(false)} /> : <Btn droit="cuverie" site={hs} size="sm" kind="ghost" onClick={() => setOuv(true)} aria-label={`Noter l’étape faite : ${e.etape}`} title="Noter l’étape faite, avec la date et la personne : aucune opération n’est créée" data-plan-cocher={e.cle}>✓ Fait…</Btn>;
}
function PlanCocheFait({ e, lotId }) {
  const { db, R, act, camp } = useApp(); const hs = useSites().raison('lot', lotId); const x = e.fait; const nom = planCochePersonne(db, x); const lot = x.lotId !== lotId ? R.lots[x.lotId] : null;
  return (<span className="inline-flex flex-wrap items-center gap-1" data-plan-fait={e.cle} data-plan-coche={x.lotId}><span className="text-ok" aria-hidden="true">✓</span><span className="num">{fmtDate(x.date)}</span>{nom ? <span translate="no">{nom}</span> : null}<Chip title="Notée faite à la main : aucune opération enregistrée">à la main</Chip>{lot ? <LotLink id={lot.id} />
    : camp.figee ? null : <Btn droit="cuverie" site={hs} size="sm" kind="ghost" onClick={() => act((d) => planEtapeDecocher(d, lotId, e.cle), 'Étape décochée.')} aria-label={`Décocher l’étape : ${e.etape}`} data-plan-decocher={e.cle}>Décocher</Btn>}</span>);
}
