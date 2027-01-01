/* ============ PLAN DE VINIFICATION, SIMPLE REPÈRE : INTERFACE (0.217.0-alpha.1) ============
   Trois endroits où le plan se lit, sans jamais créer d'opération : ligne « Prévu au plan » du formulaire (PlanRepLigne), rubrique repliée des
   fiches d'un lot et d'une cuve (PlanRepBloc, PlanRepCont), une ligne par lot dans « Ma journée » (89b). Message affiché une seule fois pour les
   opérations à réaliser que les versions d'avant avaient créées (PlanAnciennesBandeau). Moteur : 16sd-plan-repere.js. */
const planRepQte = (q) => (q.qty == null ? '' : `${fmt(q.qty, q.qty < 10 ? 2 : q.qty % 1 ? 1 : 0)} ${q.unite}`);
const planRepVoir = (db) => moduleActif(db, 'plan');
const planRepDoseLigne = (l) => (!l.produit || (l.valeur || '').includes(l.produit) ? l.valeur : `${l.produit} : ${l.valeur}`);

/* ---------- formulaire d'une opération : une ligne discrète, « Reprendre » met le produit et la quantité ---------- */
function PlanRepLigne({ catId, f, Rd, onReprendre }) {
  const { db, defaultDate } = useApp(); const vol = planRepVolume(f); const p = useMemo(() => (planRepVoir(db) ? planRepForme(db, catId, f.portionId, f.date || defaultDate, Rd, vol) : null), [db, catId, f.portionId, f.date, defaultDate, Rd, vol]);
  if (!p) return null; const avecLignes = Array.isArray(f.lignes) && p.lignes.length > 0; const repris = avecLignes && planRepRepris(f.lignes, p.lignes);
  return (<><PlanRepTexte p={p} catId={catId} etat={!avecLignes ? 'texte' : repris ? 'repris' : 'a-reprendre'} onReprendre={() => onReprendre(planRepReprendre(f.lignes, p.lignes))} />
    {Array.isArray(f.lignes) ? <PlanRepProduits p={p} R={Rd} lignes={f.lignes} onReprendre={onReprendre} /> : null}</>);
}
// 0.222 : le texte seul, partagé avec les formulaires propres et les autres contenants (61hc) ; etat : texte | a-reprendre | repris
function PlanRepTexte({ p, catId, etat, onReprendre, avant, aide }) {
  const une = p.etapes.length === 1;
  return (<div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm" data-plan-prevu={etat} title={`${p.planNom} · ${p.colonne}`}>
    {avant || <span className="text-ink2">Prévu au plan :</span>}
    <span className="min-w-0">{p.etapes.map((e, i) => { const Q = e.quantites.filter((q) => q.qty != null); return (<Fragment key={e.cle}>{i ? ' ; ' : ''}<span translate="no" data-plan-prevu-dose="">{une && norm(e.etape) === norm(OP_LABELS[catId] || '') ? '' : i ? '' : <b>{e.etape} — </b>}{e.quantites.some((q) => q.nom && e.valeur.includes(q.nom)) || !e.produit ? '' : `${e.produit} : `}{e.valeur}</span>{Q.length ? <span className="num" data-plan-prevu-qte="">{` (${Q.map(planRepQte).join(' + ')})`}</span> : null}</Fragment>); })}{p.etapes.some((e) => e.quantites.some((q) => q.qty != null)) ? <span className="text-ink2">{` pour ${fmtL(p.volL)}`}</span> : null}</span>
    {p.fait ? <span className="text-ink2" data-plan-prevu-fait="">{`déjà relevé le ${fmtDate(p.fait.date)}`}</span> : p.nb > 1 ? <span className="text-ink2">{`passage ${p.rang} sur ${p.nb}`}</span> : null}
    {etat === 'texte' ? null : etat === 'repris' ? <span className="text-ok" data-plan-prevu-repris="">✓ repris</span> : <Btn size="sm" onClick={onReprendre} title={aide || 'Met le produit et la quantité du plan dans les intrants, à modifier si besoin'} data-plan-reprendre="">Reprendre</Btn>}
  </div>);
}

/* ---------- choix du plan et de la colonne d'un lot ---------- */
function PlanRepChoix({ lotId, x, onFin }) {
  const { db, act, uid } = useApp(); const hs = useSites().raison('lot', lotId); const P = planRepActifs(db); const p0 = x.plan || x.propose || P[0] || null; const id = (v) => (v ? v.id : '');
  const [f, setF] = useState(() => ({ planId: id(p0), g: id(x.col ? x.col.g : x.groupe), r: id(x.col ? x.col.r : x.revendication), f: id(x.col ? x.col.f : x.fraction) })); const p = P.find((y) => y.id === f.planId) || null;
  if (!P.length) return <p className="help">Aucun plan de vinification actif.</p>;
  const ch = (k, liste, lib) => <Field key={k} label={lib}><SI plain value={planVinifListe(p[liste]).some((y) => y.id === f[k]) ? f[k] : ''} onChange={(v) => setF({ ...f, [k]: v })} options={[{ value: '', label: '— à choisir —' }, ...planVinifListe(p[liste]).map((y) => ({ value: y.id, label: y.label, donnee: true }))]} aria-label={lib} data-plan-choix={k} /></Field>;
  return (<div className="card mb-2 grid gap-2 p-3" data-plan-choix-form={lotId}>
    <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))' }}>
      <Field label="Plan"><SI plain value={f.planId} onChange={(v) => setF({ ...f, planId: v })} options={P.map((y) => ({ value: y.id, label: y.nom, donnee: true }))} aria-label="Plan" data-plan-choix="planId" /></Field>
      {p ? [ch('g', 'groupes', 'Groupe de cépages'), ch('r', 'revendications', 'Revendication'), ch('f', 'fractions', 'Fraction')] : null}
    </div>
    <div className="flex flex-wrap gap-2"><Btn droit="cuverie" site={hs} size="sm" kind="primary" onClick={() => { const r = act((d) => planRepChoisir(d, lotId, f, uid), 'Plan du lot enregistré.'); if (r && r.ok) onFin(); }} data-plan-choix-ok="">Enregistrer le choix</Btn>
      {x.choisi ? <Btn droit="cuverie" site={hs} size="sm" onClick={() => { const r = act((d) => planRepChoisir(d, lotId, null, uid), 'Le plan du lot est de nouveau automatique.'); if (r && r.ok) onFin(); }} data-plan-choix-auto="">↺ Automatique</Btn> : null}
      <Btn size="sm" kind="ghost" onClick={onFin}>Annuler</Btn></div>
  </div>);
}

/* ---------- ce qui a été fait pour une étape : date, dose réelle, écart à la dose prévue (dit sans jugement) ---------- */
function PlanRepFait({ e, lotId }) {
  const { R } = useApp(); const x = e.fait; const lot = x.lotId !== lotId ? R.lots[x.lotId] : null;
  return (<span data-plan-fait={e.cle}><span className="text-ok" aria-hidden="true">✓ </span><span className="num">{fmtDate(x.date)}</span>{lot ? <>{' '}<span className="text-ink2">sur</span>{' '}<LotLink id={lot.id} /></> : null}{x.autreOp ? <span className="text-ink2">{` (pendant « ${x.autreOp} »)`}</span> : null}
    {x.lignes.map((l) => (<span key={l.produitId} className="block text-xs" data-plan-reel=""><span translate="no">{l.nom}</span>{l.dose != null ? <span className="num">{` ${doseTexte(l.dose, l.unite)}`}</span> : <span className="num">{` ${fmt(l.qty, 2)} ${l.unite}`}</span>}
      {l.unitePrevue === 'so2' ? <span className="num">{` (${fmt(l.reel, 1)} g/hL de SO₂)`}</span> : null}{l.ecart ? <span className="text-ink2 num" data-plan-ecart={l.ecart}>{` · écart ${l.ecart > 0 ? '+' : '−'}${Math.abs(l.ecart)} %`}</span> : null}{l.autre ? <span className="text-ink2"> · autre produit que celui du plan</span> : null}</span>))}</span>);
}

/* ---------- rubrique repliée « Plan de vinification » d'un lot (et d'une cuve : contId) ---------- */
function PlanRepBloc({ lotId, contId, avecLot }) {
  const { db, R, openOp, camp, setTab, uid } = useApp(); const x = useMemo(() => planRepLot(db, lotId, R), [db, R, lotId]); const [choix, setChoix] = useState(false); const [imp, setImp] = useState(false); const hs = useSites().raison('lot', lotId);
  if (!x || !planRepVoir(db)) return null; const l = R.lots[lotId]; const vol = contId ? sum(contParts(R, contId).filter((p) => p.lotId === lotId), (p) => p.vol) : R.lotVol[lotId] || 0; const ouv = (e) => planRepOuvrir(db, R, e, lotId, contId);
  const etat = x.col ? 'ok' : x.propose ? 'colonne' : 'aucun'; const Q = (e) => planRepQuantites(e, vol).filter((q) => q.qty != null).map((q) => `${q.nom && !e.valeur.includes(q.nom) ? `${q.nom} ` : ''}${planRepQte(q)}`).join(' + ');
  const lignesImp = x.etapes.map((e) => ({ jour: e.rang, date: '', label: e.etape, produit: e.produit, dose: e.valeur, qte: vol > 0.5 ? Q(e) : '', note: e.fait && e.fait.main ? planCochePersonne(db, e.fait) : e.fait ? e.fait.lignes.map((y) => `${y.nom} ${y.dose != null ? doseTexte(y.dose, y.unite) : `${fmt(y.qty, 2)} ${y.unite}`}`).join(', ') : '', statut: e.fait ? `fait le ${fmtDate(e.fait.date)}` : '' }));
  return (<details className="cp-replies mb-3" data-plan-repere={lotId} data-plan-repere-etat={etat}>
    <summary><span>🗂 Plan de vinification</span>{avecLot ? <span translate="no">{` · ${l.code}`}</span> : null}{x.col ? <span className="text-ink2" data-plan-repere-compte={`${x.faites}/${x.n}`}>{` — ${x.faites} sur ${x.n} étapes faites`}</span> : <span className="text-ink2">{etat === 'colonne' ? ' — colonne à choisir' : ' — aucun plan pour ce lot'}</span>}{x.prochaine ? <span className="text-ink2">{' · '}<span>prochaine :</span>{' '}<b translate="no">{x.prochaine.etape}</b></span> : null}</summary>
    <div className="mt-2 text-sm">
      {x.col ? <div className="mb-2 flex flex-wrap items-center gap-2"><b translate="no">{x.plan.nom}</b><span className="text-ink2" translate="no" data-plan-repere-colonne="">{x.colonne}</span>{x.choisi ? <Chip>choix à la main</Chip> : null}{x.plan.aVerifier ? <Chip tone="warn">à vérifier</Chip> : null}
        <span className="ml-auto flex flex-wrap gap-1"><Btn size="sm" kind="ghost" onClick={() => setChoix(!choix)} aria-expanded={choix} data-plan-changer="">✎ Changer</Btn><Btn size="sm" kind="ghost" onClick={() => setImp(true)} data-plan-repere-imprimer="">🖨 Imprimer…</Btn></span></div>
        : <div className="mb-2 flex flex-wrap items-center gap-2"><span>{etat === 'colonne' ? 'Le lot ne correspond à aucune colonne du plan : choisissez le groupe de cépages, la revendication et la fraction.' : 'Aucun plan de votre cave ne correspond à ce lot.'}</span>{choix ? null : <Btn size="sm" onClick={() => setChoix(true)} data-plan-changer="">Choisir le plan et la colonne…</Btn>}{moduleAutorise(db, uid, 'plan') ? <button type="button" className="linkish" onClick={() => setTab('plan')}>Ouvrir le plan</button> : null}</div>}
      {choix ? <PlanRepChoix lotId={lotId} x={x} onFin={() => setChoix(false)} /> : null}
      {x.col ? <Tbl perso={false} rows={x.etapes.map((e, i) => ({ ...e, id: e.cle, titre: e.section && e.section !== (x.etapes[i - 1] || {}).section ? e.section : '' }))} empty="Aucune étape renseignée dans cette colonne." rowProps={(e) => ({ 'data-plan-etape': e.cle, 'data-plan-etape-etat': e.fait && e.fait.main ? 'fait-main' : !e.def ? 'repere' : e.fait ? 'fait' : e === x.prochaine || (x.prochaine && e.cle === x.prochaine.cle) ? 'prochaine' : e.sautee ? 'sautee' : 'prevue' })} cols={[
        { h: 'Étape', r: (e) => <span translate="no"><b>{e.etape}</b>{e.titre ? <span className="block text-xs text-ink2">{e.titre}</span> : null}</span> },
        { h: 'Prévu', r: (e) => <span><span translate="no">{e.produit && !e.items.some((i) => !i.texte && e.valeur.includes(i.nom)) ? `${e.produit} : ` : ''}{e.valeur}</span>{!e.fait && e.def && vol > 0.5 && Q(e) ? <span className="block text-xs text-ink2 num">{`${Q(e)} pour ${fmtL(vol)}`}</span> : null}</span> },
        { h: 'Fait', r: (e) => (e.fait && e.fait.main ? <PlanCocheFait e={e} lotId={lotId} /> : e.fait ? <PlanRepFait e={e} lotId={lotId} /> : !e.def ? <span className="flex flex-wrap items-center gap-1"><span className="text-xs text-ink2">repère</span><PlanCocheBtn lotId={lotId} e={e} /></span> : <span className="flex flex-wrap items-center gap-1">{x.prochaine && e.cle === x.prochaine.cle ? <Chip tone="info">prochaine</Chip> : <span className="text-xs text-ink2">{e.sautee ? 'non relevée' : 'à venir'}</span>}{ouv(e) && !camp.figee ? <Btn droit={OPS_SAISIE_MODULES} site={hs} size="sm" kind={x.prochaine && e.cle === x.prochaine.cle ? undefined : 'ghost'} onClick={() => { const o = ouv(e); openOp(o.type, o.preset); }} data-plan-saisir={e.cle}>Saisir</Btn> : null}<PlanCocheBtn lotId={lotId} e={e} /></span>) },
      ]} /> : null}
      {x.col ? <PlanExclusColonne plan={x.plan} col={x.col} /> : null}
      <p className="help mt-2">Un repère : les étapes se cochent d’après les opérations du lot et de ses lots d’origine, ou à la main (« ✓ Fait… ») avec la date et la personne. Le plan ne crée aucune opération.</p>
      {contId ? null : <SchemaLotBloc lotId={lotId} />}
    </div>
    {imp ? <ImpressionVisuelle cle="schema-lot" plan="schemas" titre={`${x.plan.nom} — ${l.code || ''}`} sous={x.colonne} nomFichier={`plan-${l.code || 'lot'}`} rendu={(fo) => schemaRendu(lignesImp, fo, { avecDates: true, titreCol: l.code, etapes: true })} onClose={() => setImp(false)} /> : null}
  </details>);
}
function PlanRepCont({ contId }) {
  const { db, R } = useApp(); const L = contParts(R, contId).filter((p) => p.vol > 0.5); if (!L.length || !planRepVoir(db)) return null; const utile = L.filter((p) => { const x = planRepLot(db, p.lotId, R); return x && (x.col || x.propose); }); if (!utile.length) return null;
  return <div className="mb-5">{uniq(utile.map((p) => p.lotId)).map((id) => <PlanRepBloc key={id} lotId={id} contId={contId} avecLot={L.length > 1} />)}</div>;
}

/* ---------- opérations à réaliser créées par les versions d'avant : demandé une seule fois à l'équipe ---------- */
function PlanAnciennesBandeau({ voir }) {
  const { db, act, confirm, uid } = useApp(); const D = useContext(DroitCtx); const x = useMemo(() => (voir ? planRepAnciennes(db) : null), [db, voir]);
  if (!x || !D.suppr || !D.ecrit('previsions')) return null;
  const retirer = async () => { if (!(await confirm({ title: 'Retirer ces opérations à réaliser ?', body: `${x.n} opération(s) à réaliser créée(s) par le plan de vinification seront supprimées. Les opérations déjà validées, annulées, datées ou modifiées restent.`, ok: 'Tout retirer', danger: true }))) return; act((d) => planRepAnciennesDecider(d, true, uid), `${x.n} opération(s) à réaliser retirée(s).`); };
  return (<div className="wrap pb-3 no-print" data-plan-anciennes={x.n}><Notice tone="info" title={`${x.n} opération(s) à réaliser viennent du plan de vinification`}>
    <span>Le plan ne crée plus d’opérations : il se lit dans le formulaire, sur la fiche du lot et dans « Ma journée ».</span>{x.gardees ? <>{' '}<span>{`${x.gardees} autre(s), modifiée(s) ou datée(s), restent dans tous les cas.`}</span></> : null}
    <span className="mt-2 flex flex-wrap gap-2"><Btn size="sm" onClick={retirer} data-plan-anciennes-retirer="">Tout retirer…</Btn><Btn size="sm" onClick={() => act((d) => planRepAnciennesDecider(d, false, uid), 'Ces opérations restent dans « À réaliser ».')} data-plan-anciennes-garder="">Garder</Btn></span>
  </Notice></div>);
}
