/* ============ CHIFFRES JUSTES ET CAVE, SUITES (0.225) ============
   Moteur : 16nda-suites-225.js. SousLotChamp : une partie du lot change de catégorie (mutage, gazéification, désalcoolisation, édulcoration) ;
   EtiquetteMentionNotice : termes d'étiquetage rappelés à l'habillage et à la mise en carton (0.226) ; DrmRegimeProposeCell, DrmRegimesProposes : régime d'un carton d'après
   son titre ; VciSec, VciMouvForm : ce que devient le VCI ; EncuvageSechageAvis : pesées encore au séchage. Rien n'est jamais refusé ni rempli
   à la place de la personne. */

// p : sousLotPropose ou sousLotProposeMulti (0.226 : plusieurs cuves, p.multi) ; f.sousLot (case, décochée au départ), f.sousLotCode ('' : n° proposé)
function SousLotChamp({ p, f, upd }) {
  if (!p) return null; const on = f.sousLot === true; const noms = p.autres;
  return (<div className="rounded-md border border-line p-3" data-champ="sousLot" data-sous-lot={on ? 'oui' : 'non'} data-sous-lot-n={p.multi ? p.n : 1}>
    <p className="text-sm"><span>{p.multi ? `Le lot ${p.lot} est aussi dans ${noms.length} autre(s) contenant(s) : cette opération ne change que les cuves choisies.` : `Le lot ${p.lot} est aussi dans ${noms.length} autre(s) contenant(s) : cette opération ne change que cette cuve.`}</span> <span className="text-ink2" translate="no">{`(${noms.slice(0, 3).join(', ')}${noms.length > 3 ? '…' : ''})`}</span></p>
    <Check checked={on} onChange={(v) => upd({ sousLot: v })} label={p.multi ? 'Donner son propre n° de lot au vin de chaque cuve choisie' : 'Donner son propre n° de lot au vin de cette cuve'} />
    {on ? <><Field label={p.multi ? 'N° du premier nouveau lot' : 'N° du nouveau lot'} champ="sousLotCode" help={p.multi ? `${p.n} nouveaux lots, un par cuve. Laissez vide pour garder les n° proposés ; sinon les suivants reprennent ce n° avec -2, -3…` : 'Laissez vide pour garder le n° proposé.'}><TI value={f.sousLotCode || ''} onChange={(v) => upd({ sousLotCode: v })} placeholder={p.code} aria-label="N° du nouveau lot" /></Field>
      {p.suivantes > 0 ? <p className="help" data-sous-lot-suivantes={p.suivantes}>{`${p.suivantes} opération(s) enregistrée(s) ensuite sur cette cuve suivront le nouveau n°, comme les analyses faites depuis.`}</p> : null}</>
      : <p className="help">Sans nouveau n°, les deux vins restent confondus sous le même n° dans vos registres.</p>}</div>);
}

function EtiquetteMentionNotice({ source, type }) {
  const { db, R } = useApp(); const e = useMemo(() => etqRappel(db, R, source, type), [db, R, source && source.type, source && source.id, type]); if (!e) return null;
  return (<div data-etiquette-mentions={e.mentions.map((m) => m.id).join(' ')}><Notice tone="info" title="Étiquetage : termes à vérifier">
    <ul className="list-disc pl-5">{e.mentions.map((m) => <li key={m.id} data-etiquette-mention={m.id}>« <b translate="no">{m.terme}</b> » <span className="text-ink2">— <span>{m.texte}</span></span></li>)}</ul>
    {e.part < 0.995 ? <div>{`${fmt(e.part * 100, 0)} % du lot seulement est de cette catégorie.`}</div> : null}
    <div className="text-sm text-ink2">D’après les opérations de ce vin. Votre appellation ou votre cahier des charges peut demander d’autres termes : à vérifier avant d’imprimer l’étiquette. Rien n’est écrit à votre place.</div></Notice></div>);
}

const DRM_REGIMES_COURTS = { suspendus: 'Droits suspendus', acquittes: 'Droits acquittés' };
// sous la liste « Régime » d'une expédition sans choix
function DrmRegimeProposeCell({ x, onPoser, lect }) {
  const p = x.propose; if (!p || x.regime || x.deposee) return null;
  return (<span className="mt-1 flex flex-wrap items-center gap-1 text-xs" data-drm-carton-propose={p.regime} data-drm-carton-propose-de={p.de}><span>Proposé :</span> <b>{DRM_REGIMES_COURTS[p.regime]}</b> <span className="text-ink2"><span>{p.de === 'titre' ? 'd’après le titre' : 'd’après la référence'}</span> <span translate="no">{p.texte}</span></span>
    {lect ? null : <Btn size="sm" onClick={() => onPoser([x.id], p.regime)} data-drm-carton-prendre={x.id}>Prendre</Btn>}</span>);
}
// au-dessus du tableau : tous les régimes proposés d'un geste, un bouton par régime
function DrmRegimesProposes({ lignes, onPoser, lect }) {
  const P = drmRegimesProposes(lignes); const K = Object.keys(P); if (lect || !K.length || K.reduce((n, k) => n + P[k].length, 0) < 2) return null;
  return (<div className="mb-2 flex flex-wrap items-center gap-2 text-sm" data-drm-regimes-proposes={K.join(' ')}><span>D’après leurs titres ou références :</span>{K.map((k) => <Btn key={k} size="sm" onClick={() => onPoser(P[k], k)} data-drm-regimes-prendre={k}>{k === 'suspendus' ? `Droits suspendus pour ${P[k].length} expédition(s)` : `Droits acquittés pour ${P[k].length} expédition(s)`}</Btn>)}</div>);
}

/* ---------- volume complémentaire individuel ---------- */
function VciMouvForm({ id, preset, onClose }) {
  const { db, R, uid, defaultDate } = useApp(); const act = useActFiche(); const old = id ? vciMouvements(db).find((m) => m.id === id) : null; const P = useMemo(() => vciProduits(db, R), [db, R]);
  const [f, set] = useDraft(old ? { ...old, volL: String(old.volL), campagne: String(old.campagne) } : { date: defaultDate, type: 'emploi', campagne: String(caCampagneDe(defaultDate) - 1), cle: P.length === 1 ? P[0].value : '', volL: '', ref: '', notes: '', ...(preset || {}) });
  const b = vciBilan(db, R).find((x) => String(x.campagne) === String(f.campagne) && x.cle === f.cle); const t = vciType(f.type);
  const save = () => { const r = act((d) => vciMouvSave(d, f, id, uid), old ? 'Mouvement de VCI modifié.' : 'Mouvement de VCI noté.'); if (r && r.ok) onClose(); };
  return (<FormSheet title={old ? 'Modifier — mouvement de VCI' : 'Noter un mouvement de VCI'} sub="Pour votre suivi : aucun volume de cave n’en est changé, ni la DRM." onClose={onClose} onSave={save}><div className="space-y-3" data-vci-form="">
    <G><Field label="Date" champ="date"><DI value={f.date} onChange={(v) => set('date', v)} aria-label="Date" /></Field>
      <Field label="Récolte qui a donné ce VCI" champ="campagne"><NI entier value={f.campagne} onChange={(v) => set('campagne', v)} aria-label="Récolte qui a donné ce VCI" /></Field></G>
    <Field label="Produit" champ="cle"><SI value={f.cle} onChange={(v) => set('cle', v)} options={P.map((x) => ({ ...x, donnee: true }))} placeholder="Choisir le produit…" aria-label="Produit" /></Field>
    <Field label="Ce que devient ce VCI" champ="type" help={t ? <span>{t.aide}</span> : undefined}><SI plain value={f.type} onChange={(v) => set('type', v)} options={VCI_TYPES.map((x) => ({ value: x.id, label: x.label }))} aria-label="Ce que devient ce VCI" /></Field>
    <G><Field label="Volume (hL)" champ="volL" help={b ? <span data-vci-reste="">{`Reste d’après vos saisies : ${fmtL(b.resteL)}.`}</span> : undefined}><VI value={f.volL} onChange={(v) => set('volL', v)} aria-label="Volume (hL)" /></Field>
      <Field label="Référence (déclaration, attestation…)" champ="ref"><TI value={f.ref} onChange={(v) => set('ref', v)} aria-label="Référence" /></Field></G>
    {b && t && t.sens < 0 && !old && num(f.volL) > b.resteL + 0.5 ? <div data-vci-trop=""><Notice tone="warn">{`C’est plus que ce qui reste de ce VCI d’après vos saisies (${fmtL(b.resteL)}) : à vérifier.`}</Notice></div> : null}
    <Field label="Notes" champ="notes"><TA value={f.notes} onChange={(v) => set('notes', v)} rows={2} aria-label="Notes" /></Field>
    <p className="help">La destruction du vin se saisit aussi dans les opérations, pour que le stock et la DRM la suivent. Si votre compte CIEL tient le VCI à part, décrivez-le comme un produit dans les réglages de la DRM.</p></div></FormSheet>);
}
// vue : 'recolte' (page de la déclaration de récolte) ou 'registre'
function VciSec({ vue }) {
  const { db, R, act } = useApp(); const lect = useLectureSeule('registres'); const suppr = useSupprimer(); const [form, setForm] = useState(null); const B = useMemo(() => vciBilan(db, R), [db, R]); const M = vciMouvements(db).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  if (!B.length && (lect || vue === 'registre')) return null; const nom = (m) => { const p = drCleDecoupe(m.cle); return drLibelle(db, p.appellationId, p.couleur); };
  return (<Sec title="Volume complémentaire individuel (VCI)" className="mt-5" data-vci={B.length} right={lect ? null : <Btn onClick={() => setForm({})} data-vci-noter="">＋ Noter un mouvement</Btn>}>
    <p className="help mb-2">Ce que devient le VCI de chaque récolte : employé, remplacé ou détruit. Les volumes et les délais permis dépendent de votre appellation : à vérifier avec votre organisme de gestion.</p>
    {B.length ? <Tbl perso={false} rows={B} cols={[{ h: 'Récolte', r: (x) => <b className="num">{String(x.campagne)}</b> }, { h: 'Produit', r: (x) => <span translate="no">{x.libelle}</span> }, { h: 'Constitué', cls: 'r', r: (x) => <span className="num">{fmtL(x.constitueL)}</span> }, { h: 'Employé', cls: 'r', r: (x) => <span className="num">{x.emploiL ? fmtL(x.emploiL) : '—'}</span> },
      { h: 'Remplacé', cls: 'r', r: (x) => <span className="num">{x.remplacementL ? fmtL(x.remplacementL) : '—'}</span> }, { h: 'Détruit', cls: 'r', r: (x) => <span className="num">{x.destructionL ? fmtL(x.destructionL) : '—'}</span> },
      { h: 'Reste', cls: 'r', r: (x) => <span className={cx('num', x.resteL < -0.5 && 'text-bad')} data-vci-bilan={`${x.campagne}|${x.cle}`}>{fmtL(x.resteL)}</span> }]} /> : null}
    {B.some((x) => x.resteL < -0.5) ? <div className="mt-2" data-vci-negatif=""><Notice tone="warn">Plus de VCI employé, remplacé ou détruit que constitué : vérifiez la ligne T de la déclaration, ou notez le VCI déjà constitué avant Œnotrack.</Notice></div> : null}
    {M.length ? <div className="mt-3"><Tbl perso={false} rows={M} cols={[{ h: 'Date', r: (m) => fmtDate(m.date) }, { h: 'Mouvement', r: (m) => <span>{(vciType(m.type) || {}).label || ''}</span> }, { h: 'Récolte', r: (m) => <span className="num">{String(m.campagne)}</span> }, { h: 'Produit', r: (m) => <span translate="no">{nom(m)}</span> }, { h: 'Volume', cls: 'r', r: (m) => <span className="num">{fmtL(m.volL)}</span> },
      { h: 'Référence', r: (m) => <span className="text-sm" translate="no">{[m.ref, m.notes].filter(Boolean).join(' · ')}</span> }, { h: '', r: (m) => (lect ? null : <LigneActions titre={fmtDate(m.date)} onModifier={() => setForm({ id: m.id })} onSupprimer={() => suppr('Supprimer ce mouvement de VCI ?', (d) => vciMouvDelete(d, m.id), 'Mouvement de VCI supprimé.')} />) }]} /></div> : null}
    {form ? <VciMouvForm id={form.id} preset={form.preset} onClose={() => setForm(null)} /> : null}</Sec>);
}

/* ---------- encuvage : pesées encore au séchage ---------- */
function EncuvageSechageAvis({ R, charges }) {
  const { db } = useApp(); const L = useMemo(() => encuvageAuSechage(db, R, charges), [db, R, JSON.stringify(charges)]); if (!L.length) return null; // eslint-disable-line react-hooks/exhaustive-deps
  return (<div data-encuvage-sechage={L.length}><Notice tone="warn" title="Raisins encore au séchage">{L.map((x) => <div key={x.apportId}>{`Pesée n° ${x.num || '?'} : ${fmt(x.kg)} kg sont notés au séchage ${x.sechages.join(', ')}.`}</div>)}
    <div className="text-sm">Raisins séchés mis en cuve : l’encuvage prend leurs kilos frais, et le volume estimé sera trop haut. Sinon, retirez cette pesée du séchage.</div></Notice></div>);
}
