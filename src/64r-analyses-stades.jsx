/* ============ PARAMÈTRES D'ANALYSE DE CHAQUE STADE (0.217.0-alpha.1) ============
   Règles : 16fg-analyses-stades.js. Analyses › ⚙ Réglages (un stade par ligne, cartes au téléphone), fiche d'un stade ouverte aussi par
   « ⚙ Régler » depuis les formulaires, choix « Selon le stade » de la fiche d'une analyse, rappel des paramètres attendus. */
// « ⚙ Régler » : seulement pour qui a le droit « Réglages techniques »
function AnaStadeRegler({ stade, texte }) {
  const { db } = useApp(); const [o, setO] = useState(false); if (!stade || !anaStExiste(db, stade)) return null;
  return <><Btn size="sm" kind="ghost" droit="technique" onClick={() => setO(true)} title={`Choisir les paramètres d’analyse : ${anaStNom(db, stade)}`} data-ana-regler={stade}>{texte || '⚙ Régler ce stade'}</Btn>{o ? <AnaStadeSheet stade={stade} onClose={() => setO(false)} /> : null}</>;
}

// liste d'un stade : pour chaque paramètre, pas affiché, affiché ou attendu
const ANA_ST_ETATS = [['non', 'Non affiché'], ['affiche', 'Affiché'], ['attendu', 'Attendu']];
function AnaStadeSheet({ stade, onClose }) {
  const { db, uid, confirm } = useApp(); const act = useActFiche(); const regle = anaStReglage(db, stade); const E = anaStEtapes(db);
  const enEtats = (P) => Object.fromEntries(P.map((p) => [p.id, p.attendu ? 'attendu' : 'affiche']));
  const [v, setV] = useState(() => enEtats(anaStDepart(db, stade))); const [aussi, setAussi] = useState([]); const [cree, setCree] = useState(false);
  const plusDe = (s) => { const x = anaVinReglage(db, s); return { ordre: x.ordre, cas: x.cas.map((c, i) => ({ ...c, cle: `${s}-${c.id}-${i}` })) }; }; const [plus, setPlus] = useState(() => plusDe(stade)); // 0.222 : ordre du stade, listes selon le vin
  const params = () => (db.analysesParams || []).filter((p) => v[p.id] && v[p.id] !== 'non').map((p) => ({ id: p.id, attendu: v[p.id] === 'attendu' })); const n = params().length; const nA = params().filter((p) => p.attendu).length; const ranges = anaVinRanger(params(), plus.ordre).map((p) => p.id);
  const save = () => { const r = act((d) => anaStSet(d, [stade, ...aussi], params(), uid, undefined, { ordre: plus.ordre.length ? ranges : [], cas: plus.cas.map(({ cle, ...c }) => c) }), aussi.length ? `Paramètres d’analyse réglés pour ${aussi.length + 1} stades.` : 'Paramètres d’analyse du stade enregistrés.'); if (r && r.ok) onClose(); };
  const origine = async () => { const ok = await confirm({ title: 'Revenir aux valeurs d’origine ?', body: stade === ANA_ST_RECEPTION ? 'La réception reprend les paramètres du modèle « Moût ». Aucune analyse n’est modifiée.' : 'Le stade n’a plus de liste à lui : le modèle se choisit à la saisie, comme avant. Aucune analyse n’est modifiée.', ok: 'Revenir à l’origine' }); if (!ok) return;
    const r = act((d) => anaStSet(d, stade, null, uid), 'Valeurs d’origine rétablies.'); if (r && r.ok) onClose(); };
  const nom = anaStNom(db, stade);
  return (
    <FormSheet droit="technique" title="Paramètres d’analyse du stade" sub={nom} onClose={onClose} onSave={save} extraFooter={regle ? <Btn className="mr-auto" onClick={origine} data-ana-origine="">↺ Valeurs d’origine</Btn> : null}>
      <div data-ana-fiche={stade} className="space-y-3">
        <p className="help">« Affiché » : proposé à la saisie. « Attendu » : proposé, et rappelé sur la fiche du lot et de la cuve tant qu’il manque ; rien n’est jamais bloqué.</p>
        {regle ? null : <p className="help" data-ana-depart="">Ce stade n’est pas encore réglé. Liste de départ reprise de vos modèles de fiches ; elle s’applique quand vous enregistrez.</p>}
        <div className="flex flex-wrap items-end gap-2"><Field label="Copier la liste d’un autre stade" className="min-w-0 flex-1"><SI plain value="" onChange={(s) => { if (s) { setV(enEtats(anaStDepart(db, s))); setPlus(plusDe(s)); } }} placeholder="Choisir un stade…" options={E.filter((s) => s.id !== stade).map((s) => ({ value: s.id, label: s.label }))} aria-label="Copier la liste d’un autre stade" /></Field>
          <Btn size="sm" className="mb-1" onClick={() => setCree(true)} data-ana-param-nouveau="">＋ Nouveau paramètre</Btn></div>
        <Group label="Paramètres proposés" champ="params"><div className="space-y-1" data-ana-params={n}>
          {(db.analysesParams || []).map((p) => { const e = v[p.id] || 'non'; return (
            <div key={p.id} className="ana-st-ligne flex flex-wrap items-center justify-between gap-2 border-b border-line py-1.5" data-ana-param={p.id} data-ana-etat={e}>
              <span className={cx('min-w-0 text-sm', e === 'non' ? 'text-ink2' : 'font-medium')}>{`${p.nom}${p.unite ? ` (${p.unite})` : ''}`}</span>
              <span className="flex flex-wrap gap-1" role="group" aria-label={p.nom}>{ANA_ST_ETATS.map(([k, l]) => <Btn key={k} size="sm" libre kind={e === k && k !== 'non' ? 'primary' : undefined} style={e === k && k === 'non' ? { background: 'var(--surface2)', borderColor: 'var(--ink2)' } : undefined} aria-pressed={e === k} onClick={() => setV((x) => ({ ...x, [p.id]: k }))} data-ana-choix={k}>{l}</Btn>)}</span>
            </div>); })}</div></Group>
        <p className="text-sm" data-ana-compte="">{`${n} paramètre(s) affiché(s), dont ${nA} attendu(s).`}</p>
        {n > 1 ? <AnaVinOrdre ids={ranges} propre={plus.ordre.length > 0} onChange={(ordre) => setPlus((x) => ({ ...x, ordre }))} onHabituel={() => setPlus((x) => ({ ...x, ordre: [] }))} /> : null}
        <AnaVinCas cas={plus.cas} setCas={(cas) => setPlus((x) => ({ ...x, cas }))} base={params().map((p) => p.id)} />
        <details data-ana-aussi={aussi.length}><summary className="cursor-pointer text-sm font-medium">{aussi.length ? `Aussi pour ${aussi.length} autre(s) stade(s)` : 'Donner la même liste à d’autres stades…'}</summary>
          <div className="mt-2 grid gap-x-4 gap-y-2" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(210px,1fr))' }}>{E.filter((s) => s.id !== stade).map((s) => <Check key={s.id} checked={aussi.includes(s.id)} label={s.label} onChange={(c) => setAussi(c ? [...aussi, s.id] : aussi.filter((x) => x !== s.id))} />)}</div></details>
      </div>
      {cree ? <ParamForm onClose={() => setCree(false)} onCree={(pid) => setV((x) => ({ ...x, [pid]: 'affiche' }))} /> : null}
    </FormSheet>
  );
}

// Analyses › ⚙ Réglages : un stade par ligne
function AnaStadesReglages() {
  const { db } = useApp(); const [ouvert, setOuvert] = useState(''); const E = anaStEtapes(db); const nR = E.filter((s) => anaStReglage(db, s.id)).length; const recu = (id) => id === ANA_ST_RECEPTION;
  const chips = (P) => <div className="flex flex-wrap gap-1">{P.map((p) => <Chip key={p.id} tone={p.attendu ? 'info' : undefined} title={p.attendu ? 'Attendu à ce stade' : undefined} data-ana-chip={p.id}><span>{anaStParam(db, p.id).nom}</span>{p.attendu ? <span className="whitespace-nowrap">{' · '}<b>attendu</b></span> : null}</Chip>)}</div>;
  return (
    <Sec title="Paramètres d’analyse à chaque stade" data-ana-stades={nR}>
      <Aide id="analyses-stades" resume="Choisissez ce qui est proposé à la saisie, stade par stade.">Un paramètre « attendu » est rappelé sur la fiche du lot et de la cuve tant qu’aucune analyse ne l’a donné depuis l’entrée du lot dans le stade. Rien n’est bloqué. Un stade sans réglage reste comme avant : le modèle se choisit à la saisie. Une valeur déjà saisie et un bulletin importé restent toujours visibles en entier.{' '}<span>La liste d’un stade peut s’allonger selon la couleur, le type de vin et la revendication, et avoir son propre ordre. Les analyses attendues qui manquent sont aussi rappelées dans « Ma journée » (réglable dans les seuils).</span></Aide>
      <Tbl id="analyses-stades" perso={false} rows={E} cols={[
        { h: 'Stade', r: (s) => (recu(s.id) ? <b>{s.label}</b> : <span className="inline-flex flex-wrap items-center gap-1"><StadeChip id={s.id} />{s.masque ? <Chip>masqué</Chip> : null}</span>) },
        { h: 'Paramètres proposés', cls: 'tc-large', r: (s) => { const x = anaStReglage(db, s.id); return <div data-ana-ligne={s.id} data-ana-regle={x ? 'oui' : 'non'}>{x ? <>{chips(x.params)}<AnaVinResume stade={s.id} /></> : recu(s.id) ? chips(anaStOrigine(db, s.id).params) : <span className="text-sm text-ink2">Modèle choisi à la saisie</span>}</div>; } },
        { h: 'Réglage', r: (s) => (anaStReglage(db, s.id) ? <Chip tone="ok">réglé</Chip> : <Chip>d’origine</Chip>) },
        { h: '', r: (s) => <Btn size="sm" onClick={() => setOuvert(s.id)} aria-label={`Régler : ${s.label}`} data-ana-ouvrir={s.id}>Modifier</Btn> }]} />
      {ouvert ? <AnaStadeSheet stade={ouvert} onClose={() => setOuvert('')} /> : null}
    </Sec>
  );
}

/* ---------- fiche d'une analyse ---------- */
// f.choix : '' = d'office (liste du stade si elle est réglée), ANA_ST_CHOIX, 'modele' (modèle choisi ou libre) ; f.plus = paramètres ajoutés à cette analyse
const anaStChoixInit = (a) => (!a ? '' : a.listeStade && !a.modeleId ? ANA_ST_CHOIX : 'modele');
function anaStFicheForm(db, Rd, f, o) {
  const x = anaStFiche(db, Rd, { stade: o.stade && isoOK(f.date) && (!o.depuis || f.date >= o.depuis) ? o.stade : '', lotId: o.lotId, choix: f.choix }); const model = x.actif ? null : db.analysesModeles.find((m) => m.id === f.modeleId);
  const base = x.actif ? [...x.params, ...(o.demandes ? anaStDemandesLues(db, o.demandes) : [])] : model ? model.paramIds : db.analysesParams.map((p) => p.id);
  const ids = uniq([...base, ...(f.plus || []), ...Object.keys(f.valeurs).filter((k) => f.valeurs[k] !== '')]);
  return { ...x, shown: ids.map((pid) => db.analysesParams.find((p) => p.id === pid)).filter(Boolean), attendu: (id) => x.attendus.includes(id), save: x.actif ? { modeleId: '', listeStade: x.st } : { modeleId: f.modeleId, listeStade: '' } };
}
function AnaModeleChoix({ x, f, setF }) {
  const { db } = useApp();
  return (<Field label="Modèle de fiche"><SI value={x.actif ? ANA_ST_CHOIX : f.modeleId} onChange={(v) => setF((y) => (v === ANA_ST_CHOIX ? { ...y, choix: ANA_ST_CHOIX } : { ...y, choix: 'modele', modeleId: v }))} placeholder="Libre (tous les paramètres)"
    options={[...(x.reglee ? [{ value: ANA_ST_CHOIX, label: `Selon le stade · ${anaStNom(db, x.st)}` }] : []), ...db.analysesModeles.map((m) => ({ value: m.id, label: `${m.nom}${m.etape ? ' · ' + m.etape : ''}` }))]} /></Field>);
}
function AnaFicheOutils({ x, setF }) {
  return (<div className="flex flex-wrap items-center gap-2" data-ana-form={x.actif ? x.st : ''}><ParametreAjout exclus={x.shown.map((p) => p.id)} onAjout={(pid) => setF((y) => ({ ...y, plus: uniq([...(y.plus || []), pid]) }))} />{x.st ? <span className="mt-2"><AnaStadeRegler stade={x.st} /></span> : null}</div>);
}

/* ---------- rappel des paramètres attendus ---------- */
function AnaRappel({ lotId, contId, stade, depuis, nomLot, className }) {
  const { db, R, camp, openAnalyse } = useApp(); const lect = useLectureSeule('analyses') || camp.figee;
  const x = useMemo(() => anaStRappel(db, R, lotId, { contId, stade, depuis }), [db, R, lotId, contId, stade, depuis]); if (!x || !x.manquants.length) return null;
  const cont = contId || (() => { const C = uniq(Object.values(R.portions).filter((p) => p.lotId === lotId && p.vol > VOL_TOLERANCE_L).map((p) => p.contenantId)); return C.length === 1 ? C[0] : ''; })(); const avant = x.manquants.filter((m) => m.avant); const mouts = x.manquants.filter((m) => m.mouts.length);
  return (
    <div className={cx('rounded-md border border-line px-3 py-2 text-sm', className || 'mb-4')} style={{ background: 'var(--surface2)' }} data-ana-rappel={x.manquants.map((m) => m.id).join(' ')} data-ana-rappel-lot={lotId}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1"><b>🔬 Attendu à ce stade :</b><span className="font-medium">{x.manquants.map((m) => m.nom).join(', ')}</span>{nomLot ? <span className="text-ink2" translate="no">{nomLot}</span> : null}
        {lect ? null : <Btn size="sm" droit="analyses" onClick={() => openAnalyse({ lotId, contenantId: cont, ...(stade ? { stade, depuis } : {}) })} data-ana-saisir="">Saisir</Btn>}<AnaStadeRegler stade={x.st} texte="⚙ Régler" /></div>
      <p className="help mt-1" data-ana-rappel-aide=""><span>{x.depuis ? `Seules comptent les analyses faites depuis l’entrée dans ce stade, le ${fmtDate(x.depuis)}.` : 'Aucune analyse ne donne encore ces paramètres.'}</span>{x.cuve ? <>{' '}<span>Ce lot est dans plusieurs cuves : seules comptent celles faites dans cette cuve.</span></> : null}
        {avant.length ? <>{' '}<span>Dernières mesures, avant ce stade :</span>{' '}<span>{avant.map((m) => `${m.nom} ${fmtDate(m.avant)}`).join(', ')}</span></> : null}{mouts.length ? <>{' '}<span>Moûts reçus sans cette analyse :</span>{' '}<span translate="no">{uniq(mouts.flatMap((m) => m.mouts)).join(', ')}</span></> : null}</p>
    </div>
  );
}
// fiche d'une cuve : un rappel par lot présent
function AnaRappelCuve({ contId }) {
  const { db, R } = useApp(); const P = contParts(R, contId).filter((p) => p.vol > VOL_TOLERANCE_L); return <>{P.map((p) => <AnaRappel key={p.lotId} lotId={p.lotId} contId={contId} nomLot={P.length > 1 ? (R.lots[p.lotId] || {}).code || '' : ''} />)}</>;
}
// réception de moûts en cours de saisie : attendus sans valeur, sous la moyenne de chaque cuve
function AnaReceptionManque({ parts }) {
  const { db } = useApp(); const M = anaStReceptionManque(db, parts); if (!M.length) return null;
  return <div className="mt-1 text-xs text-ink2" data-ana-reception={M.length}><span>Attendu à la réception, pas encore saisi :</span> <span>{M.join(', ')}</span></div>;
}
