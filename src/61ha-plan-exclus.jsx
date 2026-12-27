/* ============ PLAN DE VINIFICATION — CASES « NON AUTORISÉ » ET « NON SOUHAITÉ » : INTERFACE (0.208.0-alpha.1) ============
   Case grise hachurée avec son signe et son mot (jamais la couleur seule), légende imprimée, choix dans la fiche d'une case, propositions
   d'après les règles déjà dans l'application, rappel à la saisie d'une opération. Moteur : 16sc-plans-exclus.js. */
/* attributs de la cellule : data-hachures est lu par le PDF (49-pdf), qui dessine les traits */
const planvExcluAttrs = (ex) => (ex ? { 'data-planv-exclu': ex.type, 'data-hachures': ex.type === 'non_autorise' ? '1' : '2' } : {});
const planvExcluCls = (ex) => (ex ? `planv-exclu planv-exclu-${ex.type === 'non_autorise' ? 'a' : 's'}` : '');
/* signe, mot et motif */
function PlanExclu({ ex }) {
  return <><span className="planv-ex-mot"><span className="planv-ex-ic" aria-hidden="true">{ex.icone}</span> <b>{ex.label}</b></span>{ex.motif ? <span className="planv-ex-m" translate="no" data-planv-exclu-motif="">{ex.motif}</span> : null}</>;
}
/* légende sous le tableau (écran et papier) : seulement les mentions présentes dans le plan */
function PlanExclusLegende({ plan }) {
  const T = uniq((plan.lignes || []).filter((l) => l && l.type === 'etape').flatMap((l) => Object.keys(l.valeurs || {}).map((k) => (planVinifExclu(l, k) || {}).type)).filter(Boolean)); if (!T.length) return null;
  return <div className="planv-ex-leg" data-planv-exclus-legende="">{PLANV_EXCLUS.filter((x) => T.includes(x.id)).map((x) => <span key={x.id}><span className={cx('planv-ex-puce', planvExcluCls({ type: x.id }))} {...planvExcluAttrs({ type: x.id })}>{x.icone}</span> <b>{x.label}</b> <span>{x.aide}</span></span>)}</div>;
}
/* règle qui refuse l'intrant : revendication, texte et sa source */
function PlanExcluSource({ avis }) {
  return (<div className="text-sm" data-planv-exclu-source={avis.origine || 'condition'}>
    {avis.origine === 'exploitation' ? <div><span>Règle de votre exploitation (produits et règles par revendication)</span>{avis.intrant ? <> : <span translate="no">{avis.intrant}</span></> : null}</div> : null}
    {avis.origine === 'referentiel' ? <div><b translate="no">{avis.labelNom}</b>{avis.regle ? <> — <span>{avis.regle}</span></> : null}</div> : null}
    {(avis.conditions || []).map((c, i) => <div key={i}><b translate="no">{c.labelNom}</b> — <span>{c.regle}</span>{c.source ? <div className="text-xs text-ink2">{c.source}</div> : null}</div>)}
    {avis.source ? <div className="text-xs text-ink2">{avis.source}</div> : null}
    {avis.aVerifier ? <Chip tone="warn">à vérifier</Chip> : null}
  </div>);
}
/* propositions : une ligne par étape et par revendication, chacune confirmée d'un geste */
function PlanExclusProposerSheet({ plan, onClose }) {
  const { db, act, uid } = useApp(); const L = useMemo(() => planVinifExclusProposes(db, plan), [db, plan]);
  const poser = (x) => act((d) => planVinifExcluSet(d, plan.id, x.ligneId, x.cles, { type: 'non_autorise', motif: x.avis.motif, source: x.avis.source }, uid), 'Mention « Non autorisé » posée.');
  return (<Sheet title="Cases vides que vos règles excluent" onClose={onClose} footer={<Btn kind="primary" onClick={onClose}>Fermer</Btn>}>
    <div className="space-y-2" data-planv-propositions={L.length}>
      <p className="help">D’après le référentiel et les règles de votre exploitation. Rien n’est posé sans vous : confirmez chaque proposition, ou laissez la case vide.</p>
      {!L.length ? <Empty>Plus aucune proposition.</Empty> : L.map((x) => (<div key={`${x.ligneId}|${x.revId}`} className="card space-y-1 p-3" data-planv-proposition={`${x.ligneId}|${x.revId}`}>
        <div><b translate="no">{x.etape}</b>{x.produit ? <span className="text-ink2" translate="no">{` · ${x.produit}`}</span> : null}{' · '}<b translate="no">{x.revLabel}</b>{' '}<span className="text-sm text-ink2">{`${x.cles.length} case(s)`}</span></div>
        <PlanExcluSource avis={x.avis} />
        <Btn onClick={() => poser(x)} data-planv-proposition-ok="">Confirmer « Non autorisé »</Btn>
      </div>))}
    </div>
  </Sheet>);
}
/* choix en tête de la fiche d'une case */
function PlanCaseChoix({ value, onChange }) {
  return (<div role="radiogroup" aria-label="Contenu de la case" className="planv-choix">
    {[{ id: 'doses', label: 'Produits et doses', aide: '' }, ...PLANV_EXCLUS].map((x) => <button key={x.id} type="button" role="radio" aria-checked={value === x.id} tabIndex={value === x.id ? 0 : -1} className={cx('btn', value === x.id && 'btn-primary')} onClick={() => onChange(x.id)}
      onKeyDown={(e) => { const L = ['doses', ...PLANV_EXCLUS.map((y) => y.id)]; const d = ['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 0; if (!d) return; e.preventDefault(); const n = L[(L.indexOf(value) + d + L.length) % L.length]; onChange(n); const b = e.currentTarget.parentElement.querySelector(`[data-planv-choix="${n}"]`); if (b) b.focus(); }}
      data-planv-choix={x.id}>{x.icone ? `${x.icone} ` : ''}{x.label}</button>)}
  </div>);
}
/* mention d'une ou de plusieurs cases : motif et cases visées */
function PlanExcluChamps({ plan, ligne, cles, type, motif, setMotif, portee, setPortee, cases }) {
  const revs = ligne.etendue === 'groupe' ? [] : planVinifListe(plan.revendications).filter((r) => cles.some((c) => c.col.r.id === r.id)); const toute = planVinifClesDe(plan, ligne);
  const P = [{ id: 'cases', label: cles.length > 1 ? 'Les cases choisies' : 'Cette case' }, ...revs.map((r) => ({ id: `rev:${r.id}`, label: `Toutes les colonnes « ${r.label} »`, n: planVinifClesDe(plan, ligne, r.id).length })), { id: 'ligne', label: 'Toute la ligne', n: toute.length }].filter((x) => x.id === 'cases' || x.n > cles.length);
  const pleines = cases.filter((k) => { const v = (ligne.valeurs || {})[k]; return (v || planVinifDosesDe(ligne, k).length) && !planVinifExclu(ligne, k); }).length;
  return (<div className="space-y-3" data-planv-exclu-champs={type}>
    <p className="help">{type === 'non_autorise' ? 'Une règle, un cahier des charges ou un label ne permet pas cette étape pour ces colonnes.' : 'La maison choisit de ne pas faire cette étape pour ces colonnes.'}</p>
    <Field label="Motif (facultatif)"><TI value={motif} onChange={setMotif} maxLength={PLANV_EXCLU_MOTIF_MAX} placeholder={type === 'non_autorise' ? 'ex. cahier des charges du label' : 'ex. levures indigènes'} aria-label="Motif (facultatif)" data-planv-exclu-motif-champ="" /></Field>
    {P.length > 1 ? <div className="space-y-1"><div className="lbl">Où ?</div><div className="flex flex-wrap gap-2" role="group" aria-label="Où ?">{P.map((x) => <Btn key={x.id} size="sm" kind={portee === x.id ? 'primary' : undefined} aria-pressed={portee === x.id} onClick={() => setPortee(x.id)} data-planv-portee={x.id}>{x.n ? `${x.label} (${x.n})` : x.label}</Btn>)}</div></div> : null}
    {pleines ? <Notice tone="warn" title="Doses remplacées"><span data-planv-exclu-remplace={pleines}>{`${pleines} case(s) déjà remplie(s) : leur contenu sera remplacé.`}</span></Notice> : null}
    <p className="help">L’étape ne sera ni proposée à la création d’un lot de ces colonnes, ni préremplie ; un rappel s’affiche si quelqu’un saisit l’opération, sans la bloquer.</p>
  </div>);
}
/* formulaire d'une opération : lignes du plan qui l'excluent pour les lots choisis */
function PlanExclusNotice({ exclus }) {
  if (!exclus || !exclus.length) return null; const fort = exclus.some((x) => !x.ailleurs);
  return (<div className="mb-3" data-plan-exclus={exclus.length}><Notice tone={fort ? 'warn' : 'info'} title="📋 Plan de vinification">
    {exclus.map((x) => (<div key={`${x.planId}|${x.ligneId}|${x.colonne}`} className="mb-1" data-plan-exclu={x.type}>
      <div><b>{x.icone} {x.label}</b> — <span translate="no">{[x.etape, x.produit].filter(Boolean).join(' · ')}</span></div>
      <div className="text-sm" translate="no">{`${x.planNom} · ${x.colonne} · ${x.lots.join(', ')}`}</div>
      {x.motif ? <div className="text-sm"><span>Motif :</span> <span translate="no" data-plan-exclu-motif="">{x.motif}</span></div> : null}
      {x.intrants.length ? <div className="text-sm"><span>Intrant concerné :</span> <span translate="no">{x.intrants.join(', ')}</span></div> : null}
      {x.ailleurs ? <div className="text-xs" data-plan-exclu-ailleurs="">Une autre ligne du plan la prévoit pour ce lot.</div> : null}
    </div>))}
    <div className="text-xs">L’opération peut être enregistrée.</div>
  </Notice></div>);
}
/* étapes exclues de la colonne d'un lot, à sa création */
function PlanExclusColonne({ plan, col }) {
  const L = planVinifExclusColonne(plan, col); if (!L.length) return null;
  return <div className="mt-2 text-sm" data-plan-exclus-colonne={L.length}><span>Le plan exclut pour cette colonne :</span> {L.map((x, i) => <span key={x.ligne.id}>{i ? ' ; ' : ''}<b translate="no">{[x.ligne.etape, x.ligne.produit].filter(Boolean).join(' · ')}</b>{' '}<span>{x.exclu.icone} {x.exclu.label}</span>{x.exclu.motif ? <span translate="no">{` (${x.exclu.motif})`}</span> : null}</span>)}</div>;
}
