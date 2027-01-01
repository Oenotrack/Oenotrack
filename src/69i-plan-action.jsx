/* ============ PLAN D'ACTION APRÈS UN CONTRÔLE OU UN AUDIT : ÉCRANS (0.223, chantier b) ============
   Moteur : 34n-plan-action.js. Repris par le mode audit (69c), la page Contrôles (69e) et « Ma journée » (89b). */
Object.assign(DOC_CATS, { [PA_DOC]: [['preuve', 'Preuve de réalisation'], ['photo', 'Photo'], ['autre', 'Autre document']] });
const PaEtatChip = ({ etat }) => <Chip tone={PA_ETATS[etat][1]}>{PA_ETATS[etat][0]}</Chip>;
const paEffacer = (r) => (r && r.docs ? r.docs : []).forEach((k) => docDel(k).catch(() => { /* déjà absent */ }));
function PlanActionForm({ auditId, id, preset, onClose }) {
  const { db, uid } = useApp(); const lg = useLangue(); const p = id ? paDe(db, id) : null; const a = p ? p.a : paAudit(db, auditId); const m = a ? ctrlModele(db, a) : null; const lect = useLectureSeule('trace'); const suppr = useSupprimer();
  const [f, set] = useDraft(() => ({ pointId: '', ecart: '', action: '', responsable: '', echeance: '', faitLe: '', notes: '', ...(preset || {}), ...(p ? p.x : {}) }));
  const F = useHsvForm((d) => paSave(d, a.id, f, id, uid), PA_DOC, id ? 'Action modifiée.' : 'Action ajoutée au plan.', onClose); if (!a) return null;
  const noms = uniq([...(db.operateurs || []).filter((o) => o && o.actif !== false).map((o) => operateurNom(db, o.id)), ...paToutes(db).map(({ x }) => x.responsable)].filter(Boolean));
  const retirer = () => suppr('Supprimer cette action ?', (d) => paDelete(d, id), 'Action supprimée.', { corps: 'Ses preuves jointes partent avec elle.', apres: (r) => { paEffacer(r); onClose(); } });
  return (<FormSheet title={id ? 'Modifier l’action' : 'Nouvelle action'} sub={<><span>{a.nom}</span>{' · '}<span className="num">{fmtDate(a.date)}</span></>} onClose={onClose} onSave={F.save} droit="trace" extraFooter={id && !lect ? <Btn kind="danger" className="mr-auto" onClick={retirer} data-pa-supprimer="">Supprimer</Btn> : null}>
    <div className="space-y-3" data-pa-form={id || 'nouveau'}>
      {m && m.points.length ? <Field label="Point de contrôle (facultatif)"><SI plain value={f.pointId || ''} onChange={(v) => set('pointId', v)} placeholder="Aucun" options={m.points.map((x, i) => ({ value: x.id, label: `${i + 1}. ${traduire(x.texte, lg)}` }))} aria-label="Point de contrôle" /></Field> : null}
      <Field label="Écart constaté" champ="ecart"><TA value={f.ecart} onChange={(v) => set('ecart', v)} rows={2} aria-label="Écart constaté" data-pa-ecart="" /></Field>
      <Field label="Action à mener" champ="action"><TA value={f.action} onChange={(v) => set('action', v)} rows={2} aria-label="Action à mener" data-pa-action="" /></Field>
      <G n={3}><Field label="Responsable" champ="responsable"><ComboLibre value={f.responsable} onChange={(v) => set('responsable', v)} options={noms} placeholder="Choisir ou saisir…" aria-label="Responsable" /></Field><Field label="Échéance" champ="echeance" help="Rappelée dans « Ma journée » sept jours avant."><DI value={f.echeance} onChange={(v) => set('echeance', v)} aria-label="Échéance" /></Field><Field label="Fait le" champ="faitLe"><DI value={f.faitLe} onChange={(v) => set('faitLe', v)} aria-label="Fait le" /></Field></G>
      <Field label="Notes"><TA value={f.notes} onChange={(v) => set('notes', v)} rows={2} aria-label="Notes sur l’action" /></Field>
      <Group label="Preuve (photo, facture, attestation…)"><HsvDocs kind={PA_DOC} id={id} {...F} /></Group>
    </div>
  </FormSheet>);
}
// lignes d'un plan ; audit : montre de quel contrôle vient l'action
function PaListe({ L, audit, lect, ouvrir }) {
  const { act, uid, db } = useApp();
  return <Tbl perso={false} rows={L.map(({ a, x, etat }) => ({ ...x, a, etat }))} rowProps={(x) => ({ 'data-pa': x.id, 'data-pa-etat': x.etat })} onRow={(x) => ouvrir({ id: x.id })} cols={[
    { h: 'Écart', r: (x) => <><span translate="no">{x.ecart}</span>{audit ? <span className="block text-xs text-ink2"><span>{x.a.nom}</span>{' · '}<span className="num">{fmtDate(x.a.date)}</span></span> : paPoint(db, x.a, x) && !paPoint(db, x.a, x).includes(x.ecart) ? <span className="block text-xs text-ink2">{paPoint(db, x.a, x)}</span> : null}</> },
    { h: 'Action', r: (x) => <span translate="no">{x.action}</span> }, { h: 'Responsable', r: (x) => (x.responsable ? <span translate="no">{x.responsable}</span> : '—') },
    { h: 'Échéance', r: (x) => <span className="inline-flex flex-wrap items-center gap-1">{x.echeance ? <span className="num">{fmtDate(x.echeance)}</span> : null}<PaEtatChip etat={x.etat} /></span> }, { h: 'Fait le', r: (x) => (x.faitLe ? <span className="num">{fmtDate(x.faitLe)}</span> : '—') },
    { h: 'Preuve', r: (x) => { const n = paDocs(db, x.id).length; return n ? <Chip tone="ok">{`📎 ${n}`}</Chip> : '—'; } },
    { h: '', r: (x) => (lect || x.faitLe ? null : <Btn size="sm" onClick={(e) => { e.stopPropagation(); act((d) => paFaite(d, x.id, todayISO(), uid), 'Action notée comme faite.'); }} data-pa-faite={x.id}>✓ Fait</Btn>) }]} />;
}
// dans le mode audit : le plan de cet audit, aussi après sa clôture
function PlanActionSec({ a }) {
  const lect = useLectureSeule('trace'); const [f, setF] = useState(null); const j = todayISO(); const L = paRangees(a, j).map((x) => ({ a, x, etat: paEtat(x, j) })); const r = paResume(a, j);
  return (<Sec title={`Plan d’action (${L.length})`} right={lect ? null : <Btn onClick={() => setF({})} data-pa-nouvelle="">＋ Action</Btn>}><div data-pa-plan={L.length} data-pa-ouvertes={r.ouvertes}>
    {L.length ? <PaListe L={L} lect={lect} ouvrir={setF} /> : <p className="help">Pour chaque écart : l’action, qui la mène, son échéance, puis la date et la preuve quand elle est faite. Le plan reste modifiable après la clôture et s’imprime avec l’audit.</p>}
    {f ? <PlanActionForm auditId={a.id} id={f.id} preset={f.preset} onClose={() => setF(null)} /> : null}</div></Sec>);
}
// depuis un point de contrôle qui montre un écart : le texte du point et la note sont repris
function PaPointBtn({ a, p, r }) {
  const lect = useLectureSeule('trace'); const [f, setF] = useState(false); const n = paListe(a).filter((x) => x.pointId === p.id).length; if ((lect && !n) || (r.etat !== 'nc' && r.etat !== 'obs' && !n)) return null;
  return (<div className="mt-2 flex flex-wrap items-center gap-2">{n ? <Chip tone="info">{`${n} action(s) prévue(s)`}</Chip> : null}{lect ? null : <Btn size="sm" onClick={() => setF(true)} data-pa-point={p.id}>＋ Action</Btn>}{f ? <PlanActionForm auditId={a.id} preset={{ pointId: p.id, ecart: r.note || p.texte }} onClose={() => setF(false)} /> : null}</div>);
}
// page Contrôles : tout ce qui reste à faire, tous contrôles et audits
function PlanActionsToutes() {
  const { db } = useApp(); const lect = useLectureSeule('trace'); const [f, setF] = useState(null); const [tout, setTout] = useState(false); const T = useMemo(() => paToutes(db), [db]); if (!T.length) return null; const O = T.filter((y) => y.etat !== 'fait'); const L = tout ? T : O;
  const imprimer = () => [{ titre: '', head: ['Contrôle ou audit', ...PA_ENTETES], rows: L.map(({ a, x }) => [`${a.nom} · ${fmtDate(a.date)}`, ...paLignes(db, [x])[0]]), vide: 'Aucune action.' }];
  return (<Sec title={`Plan d’action : reste à faire (${O.length})`} right={<ImprimerListe nom="plan-action" titre="Plan d’action" sections={imprimer} />}><div className="space-y-2" data-pa-toutes={O.length}>
    {T.length > O.length ? <Check checked={tout} onChange={setTout} label={`Montrer aussi les actions faites (${T.length - O.length})`} /> : null}{L.length ? <PaListe L={L} audit lect={lect} ouvrir={setF} /> : <p className="help">Toutes les actions sont faites.</p>}
    {f ? <PlanActionForm id={f.id} onClose={() => setF(null)} /> : null}</div></Sec>);
}
const PaImprime = ({ a }) => { const { db } = useApp(); const L = paRangees(a); return L.length ? <div className="rpt-section" data-pa-imprime={L.length}><h3>Plan d’action</h3><RTable head={PA_ENTETES} rows={paLignes(db, L)} /></div> : null; };
