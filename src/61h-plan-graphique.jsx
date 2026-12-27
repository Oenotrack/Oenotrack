/* ============ PLAN DE VINIFICATION — VUE GRAPHIQUE, DOSES PAR CASE, PLAN PAR TYPE DE VIN, PRÉREMPLISSAGE (0.51.0-alpha.1) ============
   Vue « 🎨 Graphique » : en-têtes groupés (cépages › revendications › fractions), une couleur par famille d'intrant, cases identiques
   voisines réunies, filtre « parcours d'une qualité » (les autres colonnes s'effacent), cases hors règles surlignées avec leur motif.
   Un clic sur une case ouvre ses doses (produit, dose, unité) ; « ＋ Plan pour un type de vin » crée un plan depuis le Vignoble.
   Formulaire d'opération : encadré « 📋 Plan de vinification » (doses du plan pour la cuve, écart signalé). Moteur : 16sa-plans-doses.js. */
const planvFond = (h, fort) => (h == null ? undefined : `hsl(${h} 70% 50% / ${fort ? 0.22 : 0.1})`);
function PlanVinifGraphique({ plan, lect }) {
  const { db } = useApp(); const [focus, setFocus] = useState(''); const [ed, setEd] = useState(null); const [props, setProps] = useState(false); const lg = useLangue();
  const cols = planVinifColonnes(plan); const G = planVinifListe(plan.groupes); const Rv = planVinifListe(plan.revendications); const F = planVinifListe(plan.fractions);
  const alertes = useMemo(() => planVinifAlertes(db, plan), [db, plan]); const nA = Object.keys(alertes).length;
  const fams = useMemo(() => uniq((plan.lignes || []).filter((l) => l.type === 'etape').map((l) => planVinifFamille(db, l)).filter((f) => planVinifTeinte(f) != null)), [db, plan]);
  const n = cols.length + 1;
  /* 0.208.0-alpha.1 : cases vides qu'une règle déjà dans l'application exclut, à confirmer */
  const P = useMemo(() => (lect ? [] : planVinifExclusProposes(db, plan)), [db, plan, lect]); const nP = sum(P, (x) => x.cles.length); const propose = (l, c) => P.some((x) => x.ligneId === l.id && x.cles.includes(c.key));
  const texteDe = (l, c) => planVinifExcluTexte(planVinifExclu(l, c.key)) || c.valeur;
  // cases d'une ligne : celles de même texte côte à côte sont réunies (une seule saisie pour toutes)
  const cases = (l) => { const out = []; planVinifCellules(plan, l).forEach((c) => { const last = out[out.length - 1]; if (last && c.valeur && texteDe(l, last) === texteDe(l, c) && !alertes[`${l.id}|${c.key}`] === !alertes[`${l.id}|${last.cles[0].key}`]) { last.span += c.span; last.cles.push(c); } else out.push({ ...c, cles: [c] }); }); return out; };
  const dansFocus = (l, c) => !focus || c.cles.some((x) => cols.some((k) => k.key === focus && planVinifCle(l.etendue, k) === x.key));
  return (
    <div data-planv-graphique="">
      <div className="mb-2 flex flex-wrap items-center gap-2 no-print">
        <label className="text-sm" htmlFor="planv-focus">Parcours d’une qualité :</label>
        <ListeSelect id="planv-focus" className="inp" style={{ width: 'auto', maxWidth: 380 }} value={focus} onChange={(e) => setFocus(e.target.value)} data-planv-focus=""><option value="">Toutes les colonnes</option>{cols.map((c) => <option key={c.key} value={c.key}>{`${c.g.label} · ${c.r.label} · ${c.f.label}`}</option>)}</ListeSelect>
        {nA ? <Chip tone="warn" data-planv-nb-alertes="">{`${nA} case(s) hors règles`}</Chip> : null}
        {fams.length ? <span className="flex flex-wrap items-center gap-1 text-xs" data-planv-legende="">{fams.map((f) => <span key={f} className="planv-leg" style={{ background: planvFond(planVinifTeinte(f), true) }}>{famLabel(f) || f}</span>)}</span> : null}
        {nP ? <Btn size="sm" onClick={() => setProps(true)} data-planv-propositions-ouvrir={nP}>{`∅ ${nP} case(s) vide(s) que vos règles excluent…`}</Btn> : null}
      </div>
      <table className="planv planv-graph" data-planv-tableau="">
        <thead>
          <tr><th rowSpan={3} className="planv-coin">{plan.sousTitre ? <span className="planv-st">{plan.sousTitre}</span> : null}</th>{G.map((g) => <th key={g.id} colSpan={Rv.length * F.length} className="planv-g" translate="no">{g.label}</th>)}</tr>
          <tr>{G.map((g) => Rv.map((r) => <th key={`${g.id}|${r.id}`} colSpan={F.length} className="planv-r" translate="no">{r.label}</th>))}</tr>
          <tr>{cols.map((c) => <th key={c.key} className={cx('planv-f', focus === c.key && 'planv-lot')} translate="no">{c.f.label}</th>)}</tr>
        </thead>
        <tbody>
          {(plan.lignes || []).map((l) => (l.type !== 'etape' ? <tr key={l.id} className={l.type === 'section' ? 'planv-section' : 'planv-note'}><td colSpan={n}>{l.etape}</td></tr> : (() => {
            const h = planVinifTeinte(planVinifFamille(db, l));
            return (<tr key={l.id} data-planv-ligne={l.id}>
              <td className="planv-e" style={{ background: planvFond(h, true) }}>{l.etape}{l.produit ? <div className="planv-st" translate="no">{l.produit}</div> : null}</td>
              {cases(l).map((c) => { const A = c.cles.flatMap((x) => alertes[`${l.id}|${x.key}`] || []); const ex = planVinifExclu(l, c.key); const doses = ex ? [] : planVinifDosesDe(l, c.key); const pr = !c.valeur && !lect && propose(l, c);
                return (<td key={c.key} colSpan={c.span} {...planvExcluAttrs(ex)} className={cx(!c.valeur && 'planv-vide', planvExcluCls(ex), A.length && 'planv-alerte', !dansFocus(l, c) && 'planv-efface', !lect && 'planv-clic')} style={{ background: c.valeur && !ex ? planvFond(h) : undefined }}
                  title={A.length ? A.map((a) => a.msg).join('\n') : undefined} data-planv-case={`${l.id}|${c.key}`} data-planv-span={c.span}
                  onClick={lect ? undefined : () => setEd({ ligne: l, cles: c.cles })} onKeyDown={lect ? undefined : (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setEd({ ligne: l, cles: c.cles }); } }} tabIndex={lect ? undefined : 0} role={lect ? undefined : 'button'} aria-label={lect ? undefined : `${l.etape} — ${c.cles.map((x) => planVinifCaseLabel(plan, l, x)).join(', ')}${ex ? ` : ${traduire(ex.label, lg)}${ex.motif ? ` (${ex.motif})` : ''}` : ''}`}>
                  {A.length ? <span className="planv-ic" aria-hidden="true">⚠ </span> : null}
                  {doses.length ? doses.map((x, i) => <div key={i} className="planv-dose"><span translate="no">{(planVinifProd(db, x.produitId) || {}).nom || '?'}</span> <b className="num">{`${planVinifNb(x.dose)} ${x.unite}`}</b></div>) : ex ? <PlanExclu ex={ex} /> : pr ? <span className="planv-ex-prop no-print" data-planv-propose=""><span aria-hidden="true">∅</span> Non autorisé ?</span> : c.valeur}
                </td>); })}
            </tr>);
          })()))}
        </tbody>
      </table>
      <PlanExclusLegende plan={plan} />
      {!lect ? <p className="help no-print mt-1">Cliquez sur une case pour choisir les intrants et leur dose, ou pour dire que l’étape est « Non autorisé » ou « Non souhaité » ; les cases identiques côte à côte sont modifiées ensemble.</p> : null}
      {ed ? <PlanDosesSheet plan={plan} ligne={ed.ligne} cles={ed.cles} onClose={() => setEd(null)} /> : null}
      {props ? <PlanExclusProposerSheet plan={plan} onClose={() => setProps(false)} /> : null}
    </div>
  );
}
const planVinifCaseLabel = (plan, l, c) => { const p = c.key.split('|'); const g = planVinifListe(plan.groupes).find((x) => x.id === p[0]); const r = planVinifListe(plan.revendications).find((x) => x.id === p[1]); const f = planVinifListe(plan.fractions).find((x) => x.id === p[2]); return [g && g.label, r && r.label, f && f.label].filter(Boolean).join(' · '); };
// doses d'une case (ou de plusieurs cases réunies)
function PlanDosesSheet({ plan, ligne, cles, onClose }) {
  const { db, act, uid } = useApp(); const [items, setItems] = useState(() => { const d = planVinifDosesDe(ligne, cles[0].key); return d.length ? d.map((x) => ({ ...x, dose: String(x.dose).replace('.', ',') })) : [{ produitId: '', dose: '', unite: 'g/hL' }]; });
  const [choix, setChoix] = useState(() => cles.map((c) => c.key));
  /* 0.208.0-alpha.1 : contenu de la case — doses, « Non autorisé » ou « Non souhaité » (motif, cases visées d'un geste) */
  const ex0 = planVinifExclu(ligne, cles[0].key); const [mode, setMode] = useState(ex0 ? ex0.type : 'doses'); const [motif, setMotif] = useState(ex0 ? ex0.motif : ''); const [portee, setPortee] = useState('cases'); const mention = mode !== 'doses';
  const visees = !mention || portee === 'cases' ? choix : planVinifClesDe(plan, ligne, portee === 'ligne' ? '' : portee.slice(4));
  const vide = cles.every((c) => !c.valeur && !planVinifDosesDe(ligne, c.key).length); const revs = ligne.etendue === 'groupe' ? [] : uniq(cles.map((c) => c.col.r.id)); const avis = vide && revs.length === 1 ? planVinifExclusAvis(db, ligne, revs[0]) : null;
  const prop = avis && avis.statut === 'non' ? planVinifExclusProposes(db, plan).find((x) => x.ligneId === ligne.id && x.revId === revs[0]) || null : null;
  const poser = (L, x, msg) => { const r = act((d) => planVinifExcluSet(d, plan.id, ligne.id, L, x, uid), msg); if (r && r.ok) onClose(); return r; };
  const prods = db.produits.filter((p) => p.actif !== false && ['oeno', 'aux'].includes(p.categorie)).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  const uniteDe = (pid) => { const p = planVinifProd(db, pid); return p && (p.unite === 'mL' || p.unite === 'L' || p.unite === 'cL') ? 'mL' : 'g'; };
  const upd = (i, patch) => setItems(items.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const interdits = useMemo(() => planVinifCdcInterdits(db, plan.typeVin), [db, plan.typeVin]);
  const A = []; items.filter((x) => x.produitId && num(x.dose) > 0).forEach((x) => cles.filter((c) => choix.includes(c.key)).forEach((c) => planVinifAlertesItem(db, plan, ligne.etendue === 'groupe' ? { ...c.col, r: null } : c.col, { ...x, dose: num(x.dose) }, interdits).forEach((a) => { if (!A.some((y) => y.msg === a.msg)) A.push(a); })));
  const enregistrer = () => (mention ? act((d) => planVinifExcluSet(d, plan.id, ligne.id, visees, { type: mode, motif, source: ex0 && ex0.type === mode && ex0.motif === motif ? ex0.source : '' }, uid), mode === 'non_autorise' ? 'Mention « Non autorisé » enregistrée.' : 'Mention « Non souhaité » enregistrée.') : act((d) => {
    // 0.212.0-alpha.1 : une dose sans intrant n'est plus perdue en silence, une case au moins est exigée, et chaque refus vise sa ligne
    const sans = items.findIndex((x) => !x.produitId && String(x.dose || '').trim()); if (sans >= 0) return fail('Choisissez l’intrant de cette dose, ou retirez la ligne.', { champ: `produit.${sans}` });
    if (!choix.length) return fail('Choisissez au moins une case.', { champ: 'cases' }); const V = items.map((x, i) => ({ x, i })).filter(({ x }) => x.produitId);
    for (const k of choix) { const r = planVinifDosesSet(d, plan.id, ligne.id, k, V.map(({ x }) => ({ ...x, dose: num(x.dose) })), uid); if (!r.ok) return V[r.rang] ? { ...r, champ: `${r.champ}.${V[r.rang].i}` } : r; }
    return okr(); }, 'Doses du plan enregistrées.'));
  return (
    <Sheet title="Contenu de la case" onClose={onClose} footer={<>{ex0 ? <Btn className="mr-auto" onClick={() => poser(visees, null, 'Mention retirée.')} data-planv-exclu-retirer="">Retirer la mention</Btn> : null}<Btn onClick={onClose}>Annuler</Btn><Btn kind="primary" onClick={() => { const r = enregistrer(); if (r && r.ok) onClose(); }} data-planv-doses-ok="">Enregistrer</Btn></>}>
      <div className="space-y-3" data-planv-doses="">
        {/* 0.58.0-alpha.2 : étape et case visée sous le titre (le sous-titre est replié au téléphone) ; lignes sur deux rangs sous 500 px */}
        <p className="text-sm" data-planv-doses-case=""><b translate="no">{ligne.etape}</b>{' · '}<span translate="no">{cles.length > 1 ? '' : planVinifCaseLabel(plan, ligne, cles[0])}</span>{cles.length > 1 ? <span>{`${cles.length} cases réunies`}</span> : null}</p>
        <PlanCaseChoix value={mode} onChange={setMode} />
        {avis && mode === 'doses' ? <Notice tone="info" title={prop ? 'Vos règles excluent cet intrant' : 'Admis sous condition'}><div className="space-y-2" data-planv-avis={avis.statut}><PlanExcluSource avis={avis} />{prop ? <Btn size="sm" onClick={() => poser(prop.cles, { type: 'non_autorise', motif: avis.motif, source: avis.source }, 'Mention « Non autorisé » posée.')} data-planv-avis-confirmer="">{`Confirmer « Non autorisé » (${prop.cles.length} case(s))`}</Btn> : null}</div></Notice> : null}
        {mention ? <PlanExcluChamps plan={plan} ligne={ligne} cles={cles} type={mode} motif={motif} setMotif={setMotif} portee={portee} setPortee={setPortee} cases={visees} /> : null}
        {mention ? null : items.map((x, i) => (<div key={i} className="planv-doses-ligne grid items-end gap-2">
          <Field label={i ? '' : 'Intrant'} champ={`produit.${i}`}><SI value={x.produitId} onChange={(v) => { const b = uniteDe(v); const u = planVinifUnite(x.unite); upd(i, { produitId: v, unite: u && u[1] === b ? x.unite : b === 'mL' ? 'mL/hL' : 'g/hL' }); }} options={prods.map((p) => ({ value: p.id, label: `${p.nom} (${p.unite})` }))} placeholder="Produit…" aria-label={`Intrant ${i + 1}`} /></Field>
          <Field label={i ? '' : 'Dose'} champ={`dose.${i}`}><NI value={x.dose} unite={x.unite} onChange={(v) => upd(i, { dose: v })} aria-label={`Dose ${i + 1}`} /></Field>
          <Field label={i ? '' : 'Unité'} champ={`unite.${i}`}><ListeSelect className="inp" value={x.unite} onChange={(e) => upd(i, { unite: e.target.value })} aria-label={`Unité ${i + 1}`}>{PLANV_UNITES.filter((u) => !x.produitId || u[1] === uniteDe(x.produitId)).map((u) => <option key={u[0]} value={u[0]}>{u[0]}</option>)}</ListeSelect></Field>
          <Btn size="sm" kind="ghost" className="planv-doses-retirer" onClick={() => setItems(items.filter((_, k) => k !== i))} aria-label={`Retirer l’intrant ${i + 1}`} title="Retirer cet intrant">✕</Btn>
        </div>))}
        {mention ? null : <Btn size="sm" onClick={() => setItems([...items, { produitId: '', dose: '', unite: 'g/hL' }])} data-planv-doses-ajouter="">＋ Intrant</Btn>}
        {cles.length > 1 && (!mention || portee === 'cases') ? <div className="space-y-1" data-champ="cases"><div className="lbl">Cases concernées</div>{cles.map((c) => <div key={c.key}><Check checked={choix.includes(c.key)} onChange={(v) => setChoix(v ? [...choix, c.key] : choix.filter((k) => k !== c.key))} label={planVinifCaseLabel(plan, ligne, c)} /></div>)}</div> : null}
        {A.length && !mention ? <Notice tone="warn" title="Hors règles (enregistrement possible)"><ul className="list-disc pl-5" data-planv-doses-alertes="">{A.map((a, i) => <li key={i}>{a.msg}</li>)}</ul></Notice> : null}
        {mention ? null : <p className="help">Ces doses préremplissent les opérations saisies sur les lots de cette colonne (quantité = dose × volume de la cuve), toujours modifiables ; les règles des labels, de l’UE et des cahiers des charges restent contrôlées à la saisie.</p>}
      </div>
    </Sheet>
  );
}
// nouveau plan pour un type de vin, colonnes reprises du Vignoble
function PlanNouveauType({ onClose, onCree }) {
  const { db, act, uid } = useApp(); const types = (((db.settings || {}).profilViticole || {}).types || []).filter((t) => PROFIL_TYPES.some((x) => x[0] === t));
  const [t, setT] = useState(types[0] || 'effervescent'); const [nom, setNom] = useState('');
  const ax = useMemo(() => planVinifAxesVignoble(db, t), [db, t]);
  return (
    <Sheet title="Plan pour un type de vin" onClose={onClose} footer={<><Btn onClick={onClose}>Annuler</Btn><Btn kind="primary" onClick={() => { const r = act((d) => planVinifCreerVignoble(d, { typeVin: t, nom }, uid), 'Plan créé : choisissez les intrants et les doses dans les cases.'); if (r && r.ok) { onCree(r.id); onClose(); } }} data-planv-type-creer="">Créer</Btn></>}>
      <div className="space-y-3" data-planv-type-form="">
        <Field label="Type de vin" champ="typeVin"><ListeSelect className="inp" value={t} onChange={(e) => setT(e.target.value)} aria-label="Type de vin" data-planv-type="">{PROFIL_TYPES.map(([id, l]) => <option key={id} value={id}>{`${l}${types.includes(id) ? '' : ' (non produit)'}`}</option>)}</ListeSelect></Field>
        <Field label="Nom du plan" champ="nom"><TI value={nom} onChange={setNom} placeholder={`Plan — ${planVinifTypeLabel(t)}`} /></Field>
        <div className="card space-y-1 p-3 text-sm" data-planv-axes=""><div className="lbl mb-0">Colonnes reprises du Vignoble</div>
          <div><span className="text-ink2">Cépages : </span><span translate="no">{ax.groupes.map((g) => g.label).join(', ')}</span></div>
          <div><span className="text-ink2">Fractions : </span><span translate="no">{ax.fractions.map((g) => g.label).join(', ')}</span></div>
          <div><span className="text-ink2">Revendications : </span><span translate="no">{ax.revendications.map((g) => g.label).join(', ')}</span></div></div>
        <p className="help">Les étapes usuelles de ce type de vin sont ajoutées sans dose. Regroupez des cépages, ajoutez un itinéraire (macération courte ou longue, élevage…) ou une variante depuis « ⚙ Colonnes & propriétés ».</p>
      </div>
    </Sheet>
  );
}
// formulaire d'opération : doses du plan pour la cuve choisie
function PlanPrefillNotice({ catId, f, onApply }) {
  const { db, defaultDate } = useApp(); const pre = useMemo(() => planVinifPrefill(db, catId, f.portionId, f.date || defaultDate), [db, catId, f.portionId, f.date, defaultDate]);
  if (!pre) return null; const ec = planVinifEcarts(pre, f.lignes); const nom = (id) => (planVinifProd(db, id) || {}).nom || '?';
  const applique = !ec.length;
  return (<div className="mb-3" data-plan-prefill={applique ? 'applique' : 'ecart'}><Notice tone={applique ? 'info' : 'warn'} title="📋 Plan de vinification">
    <div><span translate="no">{pre.planNom}</span><span>{` — ${pre.etape} · `}</span><span translate="no">{pre.colonne}</span><span>{` : ${pre.items.map((x) => `${nom(x.produitId)} ${planVinifNb(x.dose)} ${x.unite}`).join(', ')} pour ${fmtL(pre.volL)}.`}</span></div>
    {applique ? <div className="text-xs">Quantités préremplies d’après le plan, modifiables.</div> : <div className="mt-1 flex flex-wrap items-center gap-2"><span className="text-xs">{ec.map((e) => (e.manque ? `${nom(e.produitId)} absent` : `${nom(e.produitId)} : ${fmt(e.saisi, 2)} au lieu de ${fmt(e.prevu, 2)}`)).join(' · ')}</span><Btn size="sm" onClick={() => onApply(pre.lignes)} data-plan-prefill-appliquer="">Appliquer les doses du plan</Btn></div>}
  </Notice></div>);
}
