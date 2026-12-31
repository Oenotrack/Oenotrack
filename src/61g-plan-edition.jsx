/* ============ PLAN DE VINIFICATION : MODIFICATION DIRECTE, VARIANTES (0.43.0-alpha.2) ============
   - le tableau se modifie case par case sur la page (enregistrement en quittant la case ou par Entrée ; Échap annule) ;
   - variantes : copie du plan avec des conditions (partenaires, crus, échelle des crus, revendications, cépages, fractions, état sanitaire) ;
     la plus précise qui correspond au lot l'emporte, sinon le plan général ;
   - 0.217.0-alpha.1 : plus aucune opération proposée ni créée à la création d'un lot (le plan se lit : 16sd, 61hb). */

// garder (0.216.0-alpha.1) : choix d'une condition, sans les partenaires archivés sauf ceux déjà cochés ; absent : tous (texte des conditions)
const planCritereItems = (db, cle, garder) => {
  if (cle === 'apporteurs') return (garder ? sansArchives(db.apporteurs, garder) : (db.apporteurs || []).filter(Boolean)).filter((a) => a.id).map((a) => ({ id: a.id, label: archNom(a) || a.id }));
  if (cle === 'crus') return (db.crus || []).filter((c) => c && c.id).map((c) => ({ id: c.id, label: c.nom || c.id }));
  if (cle === 'echelles') return echList(db).map((e) => ({ id: e.id, label: e.label }));
  if (cle === 'revendications') return qualifList(db).map((q) => ({ id: q.id, label: qLabel(q.id) }));
  if (cle === 'cepages') return ((db.lists && db.lists.cepages) || []).map((c) => ({ id: c.id, label: c.label }));
  if (cle === 'fractions') return fracList(db).map((f) => ({ id: f.id, label: f.label }));
  if (cle === 'etats') return SCHEMA_ETATS.map((e) => ({ id: e.id, label: e.label }));
  return [];
};
// résumé lisible des conditions : « Partenaires : X · Échelle des crus : Grands Crus » ou « plan général »
function planConditionsTexte(db, p) {
  const c = planVinifConditions(p); const L = PLANV_CRITERES.filter(([k]) => (c[k] || []).length).map(([k, lib]) => { const it = planCritereItems(db, k); return `${lib} : ${c[k].map((id) => (it.find((x) => x.id === id) || { label: id }).label).join(', ')}`; });
  return L.length ? L.join(' · ') : '';
}

// case modifiable : valeur locale, enregistrée en quittant la case (une seule modification de la base par case)
function PlanCellule({ valeur, onCommit, lect, label, className, multi, exclu }) {
  const [v, setV] = useState(valeur || ''); const ed = useRef(false); const [refus, setRefus] = useState(''); // 0.212.0-alpha.1 : case refusée — le message reste sous elle, la valeur d'avant revient
  useEffect(() => { if (!ed.current) setV(valeur || ''); }, [valeur]);
  if (lect) return <span className={className}>{valeur}</span>;
  const P = { className: cx('planv-inp', multi && 'planv-multi', className), value: v, 'aria-label': label, 'aria-invalid': refus ? 'true' : undefined, onFocus: () => { ed.current = true; }, onChange: (e) => { setV(e.target.value); setRefus(''); },
    onBlur: () => { ed.current = false; if (v.trim() !== String(valeur || '').trim()) { const r = onCommit(v); const non = !!r && r.ok === false; setRefus(non ? r.msg : ''); if (non || (exclu && planVinifExcluTape(v))) setV(valeur || ''); } },
    onKeyDown: (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.currentTarget.blur(); } else if (e.key === 'Escape') { setV(valeur || ''); ed.current = false; setTimeout(() => e.target.blur(), 0); } } };
  return <>{multi ? <textarea rows={2} {...P} /> : <input {...P} />}{refus ? <span className="champ-erreur no-print" style={{ textTransform: 'none' }} role="alert" data-planv-refus="">{refus}</span> : null}</>;
}

// tableau modifiable (écran) ; l'impression garde PlanVinifRapport
function PlanVinifTableauEdit({ plan, lect }) {
  const { db, act, uid } = useApp(); const [outils, setOutils] = useState(null); const lg = useLangue();
  const cols = planVinifColonnes(plan); const G = planVinifListe(plan.groupes); const Rv = planVinifListe(plan.revendications); const F = planVinifListe(plan.fractions);
  const n = cols.length + 2; const id = plan.id;
  const cel = (ligneId, cle, v) => act((d) => planVinifCellule(d, id, ligneId, cle, v, uid));
  const ent = (liste, eid, v) => act((d) => planVinifEntete(d, id, liste, eid, v, uid));
  return (<>
    <table className="planv planv-edit" data-planv-edit={id}>
      <thead>
        <tr><th rowSpan={3} className="planv-outil no-print" /><th rowSpan={3} colSpan={2} className="planv-coin">{plan.sousTitre ? <span className="planv-st">{plan.sousTitre}</span> : null}</th>{G.map((g) => <th key={g.id} colSpan={Rv.length * F.length} className="planv-g"><PlanCellule valeur={g.label} lect={lect} label={`En-tête du groupe : ${g.label}`} onCommit={(v) => ent('groupes', g.id, v)} /></th>)}</tr>
        <tr>{G.map((g) => Rv.map((r) => <th key={`${g.id}|${r.id}`} colSpan={F.length} className="planv-r"><PlanCellule valeur={r.label} lect={lect} label={`En-tête de la revendication : ${r.label}`} onCommit={(v) => ent('revendications', r.id, v)} /></th>))}</tr>
        <tr>{cols.map((c) => <th key={c.key} className="planv-f"><PlanCellule valeur={c.f.label} lect={lect} label={`En-tête de la fraction : ${c.f.label}`} onCommit={(v) => ent('fractions', c.f.id, v)} /></th>)}</tr>
      </thead>
      <tbody>
        {(plan.lignes || []).map((l) => {
          const outil = <td className="planv-outil no-print">{lect ? null : <button type="button" className="btn btn-sm btn-ghost" onClick={() => setOutils(l.id)} aria-label={`Outils de la ligne ${l.etape || ''}`} data-planv-outils={l.id}>⋮</button>}</td>;
          if (l.type !== 'etape') return <tr key={l.id} className={l.type === 'section' ? 'planv-section' : 'planv-note'} data-planv-ligne={l.id}>{outil}<td colSpan={n}><PlanCellule valeur={l.etape} lect={lect} label={l.type === 'section' ? 'Titre de section' : 'Note'} onCommit={(v) => cel(l.id, 'etape', v)} /></td></tr>;
          const op = planVinifOpDe(db, l); const def = op ? opDef(db, op) : null;
          return (<tr key={l.id} data-planv-ligne={l.id}>{outil}
            <td className="planv-e"><PlanCellule multi valeur={l.etape} lect={lect} label={`Libellé de l’étape : ${l.etape || ''}`} onCommit={(v) => cel(l.id, 'etape', v)} /><div className="planv-op no-print">{def ? <span>{`→ ${def.label}`}</span> : <span className="text-ink2">sans opération</span>}</div></td>
            <td className="planv-p"><PlanCellule multi valeur={l.produit} lect={lect} label={`Produit de l’étape : ${l.etape || ''}`} onCommit={(v) => cel(l.id, 'produit', v)} /></td>
            {planVinifCellules(plan, l).map((c) => ({ ...c, ex: planVinifExclu(l, c.key) })).map((c) => <td key={c.key} colSpan={c.span} {...planvExcluAttrs(c.ex)} className={cx(!c.valeur && 'planv-vide', planvExcluCls(c.ex))} data-planv-case={`${l.id}|${c.key}`}><PlanCellule exclu multi={!!c.ex} valeur={c.ex ? traduire(c.ex.label, lg) : c.valeur} lect={lect} label={`${l.etape || 'Étape'} · ${c.col.g.label} · ${c.col.r.label}${c.span === 1 ? ` · ${c.col.f.label}` : ''}`} onCommit={(v) => cel(l.id, c.key, v)} />{c.ex ? <span className="planv-ex-m"><span aria-hidden="true">{c.ex.icone}</span>{c.ex.motif ? <span translate="no">{` ${c.ex.motif}`}</span> : null}</span> : null}</td>)}
          </tr>);
        })}
      </tbody>
    </table>
    <PlanExclusLegende plan={plan} />
    {lect ? null : <p className="help no-print mt-1" data-planv-exclu-aide="">Tapez « non autorisé » ou « non souhaité » dans une case (avec un motif après deux-points si vous voulez) pour dire que l’étape ne se fait pas dans cette colonne.</p>}
    {lect ? null : <div className="mt-2 flex flex-wrap gap-2 no-print"><Btn size="sm" onClick={() => act((d) => planVinifLigne(d, id, '', 'inserer', 'etape', uid))}>＋ Étape</Btn><Btn size="sm" onClick={() => act((d) => planVinifLigne(d, id, '', 'inserer', 'section', uid))}>＋ Titre de section</Btn><Btn size="sm" onClick={() => act((d) => planVinifLigne(d, id, '', 'inserer', 'note', uid))}>＋ Note</Btn></div>}
    {outils ? <PlanLigneOutils plan={plan} ligneId={outils} onClose={() => setOutils(null)} /> : null}
  </>);
}
// outils d'une ligne : type, étendue des doses, opération du catalogue que l'étape décrit, déplacer, insérer, retirer
function PlanLigneOutils({ plan, ligneId, onClose }) {
  const { db, act, uid } = useApp(); const l = (plan.lignes || []).find((x) => x.id === ligneId); if (!l) return null;
  const go = (action, val, msg) => act((d) => planVinifLigne(d, plan.id, ligneId, action, val, uid), msg);
  const devine = planVinifOpDevine(db, l.etape); const ops = opList(db).filter((o) => !['apport', 'pressurage', 'entree_mout', 'reprise', 'tirage', 'degorgement', 'preparation', 'alimentation', 'declassement', 'assemblage', 'regroupement'].includes(o.id) && !PLANV_OPS_PROPRES.includes(o.id)).concat(PLANV_OPS_PROPRES.map((id) => opDef(db, id)).filter(Boolean)); /* 0.222 : aussi celles qui ont leur formulaire propre */
  return (<Sheet title={<span>Ligne du plan — <span translate="no">{l.etape || '…'}</span></span>} onClose={onClose} footer={<Btn onClick={onClose}>Fermer</Btn>}>
    <div className="grid gap-3" data-planv-ligne-outils={ligneId}>
      <G><Field label="Type de ligne"><SI plain value={l.type} onChange={(v) => go('type', v)} options={Object.keys(PLANV_TYPES_LIB).map((k) => ({ value: k, label: PLANV_TYPES_LIB[k] }))} aria-label="Type de ligne" /></Field>
        {l.type === 'etape' ? <Field label="Doses"><SI plain value={l.etendue} onChange={(v) => go('etendue', v)} options={Object.keys(PLANV_ETENDUES_LIB).map((k) => ({ value: k, label: PLANV_ETENDUES_LIB[k] }))} aria-label="Étendue des doses" /></Field> : <div />}</G>
      {l.type === 'etape' ? <Field label="Opération que cette étape décrit" help={devine && !l.opId ? `Devinée d’après l’étape : ${(opDef(db, devine) || {}).label}.` : 'Sans opération : l’étape reste un simple rappel, elle ne se coche pas toute seule.'}>
        <SI plain value={l.opId || ''} onChange={(v) => go('operation', v, 'Opération liée.')} options={[{ value: '', label: devine ? `Automatique (${(opDef(db, devine) || {}).label})` : 'Aucune' }, ...ops.map((o) => ({ value: o.id, label: o.label }))]} aria-label="Opération liée" /></Field> : null}
      <div className="flex flex-wrap gap-2"><Btn onClick={() => go('monter')}>↑ Monter</Btn><Btn onClick={() => go('descendre')}>↓ Descendre</Btn>
        <Btn onClick={() => go('inserer', 'etape')}>＋ Étape après</Btn><Btn onClick={() => go('inserer', 'section')}>＋ Section après</Btn><Btn onClick={() => go('inserer', 'note')}>＋ Note après</Btn>
        <Btn kind="danger" onClick={() => { const r = go('retirer', null, 'Ligne retirée.'); if (r && r.ok) onClose(); }}>Retirer la ligne</Btn></div>
    </div>
  </Sheet>);
}

// choix multiple avec recherche (crus, partenaires…)
function ChoixMultiple({ items, value, onChange, label, recherche }) {
  const [q, setQ] = useState(''); const V = value || []; const L = items.filter((x) => V.includes(x.id) || !q || norm(x.label).includes(norm(q))).slice(0, recherche ? 40 : 400);
  return (<div className="grid gap-1" data-choix-multiple={label}>
    {recherche ? <TI value={q} onChange={setQ} placeholder="Rechercher…" aria-label={`Rechercher : ${label}`} style={{ maxWidth: 260 }} /> : null}
    <div className="flex flex-wrap gap-x-4 gap-y-1">{L.map((x) => <Check key={x.id} checked={V.includes(x.id)} onChange={(c) => onChange(c ? uniq([...V, x.id]) : V.filter((y) => y !== x.id))} label={<span translate="no">{x.label}</span>} />)}</div>
  </div>);
}
// conditions d'une variante
function PlanConditionsForm({ plan, onClose }) {
  const { db, act, uid } = useApp(); const [c, setC] = useState(() => JSON.parse(JSON.stringify(planVinifConditions(plan))));
  const save = () => { const r = act((d) => planVinifConditionsSet(d, plan.id, c, uid), 'Conditions du plan enregistrées.'); if (r && r.ok) onClose(); };
  return (<FormSheet wide title={<span>Conditions d’application — <span translate="no">{plan.nom}</span></span>} sub="Sans condition : plan général (tous les lots). Avec des conditions : variante, retenue pour les lots qui les remplissent toutes ; la plus précise l’emporte." onClose={onClose} onSave={save}>
    <div className="grid gap-3" data-planv-conditions="">
      {PLANV_CRITERES.map(([k, lib]) => <Group key={k} label={lib}><ChoixMultiple items={planCritereItems(db, k, c[k] || [])} value={c[k] || []} onChange={(v) => setC((x) => ({ ...x, [k]: v }))} label={lib} recherche={k === 'crus' || k === 'apporteurs'} /></Group>)}
    </div>
  </FormSheet>);
}
