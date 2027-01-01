/* ============ PLAN DE VINIFICATION : NOMS RETENUS (0.224) ============
   Moteur : 16sf-plan-noms.js. Retenir un produit pour un nom du plan se demande, se voit et se retire ; droit d'écriture du plan. */
function PlanNomRetenirBtn({ planId, texte, produitId }) {
  const { act, uid } = useApp(); const D = useContext(DroitCtx); if (!planId || !D.ecrit('plan')) return null;
  return <Btn size="sm" kind="ghost" onClick={() => act((d) => planNomRetenir(d, planId, texte, produitId, uid), 'Produit retenu pour ce nom du plan.')} title="La prochaine fois, le plan proposera directement ce produit pour ce nom" data-plan-nom-retenir="">Retenir pour ce nom</Btn>;
}
// dans un formulaire : le produit vient d'un nom retenu
function PlanNomRetenuLigne({ n }) {
  const { act } = useApp(); const D = useContext(DroitCtx);
  return (<div className="mb-3 flex flex-wrap items-center gap-2 text-sm" data-plan-nom-retenu={n.produitId}><span className="text-ink2"><span>Produit retenu pour</span>{' « '}<span translate="no">{n.texte}</span>{' » : '}<b translate="no">{n.nom}</b></span>
    {D.ecrit('plan') ? <Btn size="sm" kind="ghost" onClick={() => act((d) => planNomOublier(d, n.texte), 'Nom du plan plus relié à ce produit.')} data-plan-nom-oublier="">Ne plus le retenir</Btn> : null}</div>);
}
// page du plan : noms reliés à un produit de la cave
function PlanNomsRetenus({ plan, lect }) {
  const { db, act } = useApp(); const L = useMemo(() => planNomsListe(db, plan), [db, plan]); if (!L.length) return null;
  return (<details className="cp-replies mb-3" data-plan-noms={L.length}><summary><span>Noms du plan reliés à vos produits</span> <span className="num text-ink2">{`(${L.length})`}</span></summary>
    <ul className="mt-2 space-y-1 text-sm">{L.map((x) => (<li key={x.nom} className="flex flex-wrap items-center gap-2" data-plan-nom={x.nom}><span><span translate="no">{x.nom}</span>{' → '}{x.produit ? <b translate="no">{x.produit}</b> : <i>produit retiré</i>}</span>{x.valable || !x.produit ? null : <Chip tone="warn">produit archivé</Chip>}
      {lect ? null : <Btn size="sm" kind="ghost" onClick={() => act((d) => planNomOublier(d, x.nom), 'Nom du plan plus relié à ce produit.')} data-plan-nom-oublier="">Ne plus le retenir</Btn>}</li>))}</ul>
    <p className="help mt-2">Le texte du plan ne change pas : ces produits sont proposés à sa place, jamais mis d’office.</p></details>);
}
