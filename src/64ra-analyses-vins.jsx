/* ============ ANALYSES D'UN STADE : ORDRE À LA SAISIE, LISTES SELON LE VIN (0.222) ============
   Règles : 16fh-analyses-vins.js. Deux blocs repliés de la fiche d'un stade (AnaStadeSheet, 64r). */
// ordre propre au stade : paramètres montrés, montés ou descendus ; ids = ordre affiché
function AnaVinOrdre({ ids, propre, onChange, onHabituel }) {
  const { db } = useApp(); const nom = (id) => anaStParam(db, id).nom; const refs = useRef({});
  const bouger = (id, d) => { const i = ids.indexOf(id); const j = i + d; if (j < 0 || j >= ids.length) return; const L = ids.slice(); [L[i], L[j]] = [L[j], L[i]]; onChange(L); setTimeout(() => { const b = refs.current[`${id}|${d}`]; const c = b && !b.disabled ? b : refs.current[`${id}|${-d}`]; if (c) c.focus(); }, 0); };
  return (<details data-ana-ordre={propre ? 'propre' : 'habituel'}><summary className="cursor-pointer text-sm font-medium"><span>Ordre à la saisie</span>{' — '}<span className="text-ink2">{propre ? 'propre à ce stade' : 'celui de la liste des paramètres'}</span></summary>
    <ol className="mt-2 grid gap-1">{ids.map((id, i) => (<li key={id} className="flex min-w-0 items-center gap-2 border-b border-line py-1" data-ana-ordre-param={id}><span className="num w-6 text-ink2">{i + 1}</span><span className="min-w-0 flex-1 text-sm">{nom(id)}</span>
      {[[-1, '↑', 'Monter'], [1, '↓', 'Descendre']].map(([d, s, t]) => <span key={d} ref={(x) => { refs.current[`${id}|${d}`] = x ? x.querySelector('button') : null; }}><Btn size="sm" kind="ghost" disabled={d < 0 ? i === 0 : i === ids.length - 1} onClick={() => bouger(id, d)} aria-label={`${t} : ${nom(id)}`} data-ana-ordre-bouger={`${id}:${d < 0 ? 'haut' : 'bas'}`}>{s}</Btn></span>)}</li>))}</ol>
    {propre ? <div className="mt-2"><Btn size="sm" kind="ghost" onClick={onHabituel} data-ana-ordre-habituel="">↺ Ordre habituel</Btn></div> : null}
  </details>);
}
// critères d'une liste, en clair ; plusieurs valeurs d'un même critère = l'une ou l'autre
function AnaVinQui({ c }) {
  const { db } = useApp(); const G = [c.couleurs.map((id) => ({ id: `c${id}`, texte: couleurLabel(db, id) })), c.types.map((id) => ({ id: `t${id}`, texte: (ANA_VIN_TYPES.find((t) => t[0] === id) || [id, id])[1] })), c.qualifs.map((id) => ({ id: `q${id}`, texte: qLabel(id), donnee: true }))].filter((L) => L.length);
  return <>{G.map((L, i) => <Fragment key={i}>{i ? <span aria-hidden="true">{' · '}</span> : null}{L.map((x, k) => <Fragment key={x.id}>{k ? <>{' '}<span>ou</span>{' '}</> : null}<b translate={x.donnee ? 'no' : undefined}>{x.texte}</b></Fragment>)}</Fragment>)}</>;
}
function AnaVinCas({ cas, setCas, base }) {
  const { db } = useApp(); const maj = (i, p) => setCas(cas.map((c, k) => (k === i ? { ...c, ...p } : c))); const bascule = (L, id) => (L.includes(id) ? L.filter((x) => x !== id) : [...L, id]);
  const Q = (keep) => ((db.lists && db.lists.qualifs) || []).filter((q) => q && (!q.masque || keep.includes(q.id))).map((q) => [q.id, qLabel(q.id), true]);
  const perdus = (L, connus) => L.filter((id) => !connus.some((x) => x[0] === id)).map((id) => [id, id, true]);
  const choix = (i, k, titre, options) => { const O = [...options, ...perdus(cas[i][k], options)]; return (<div className="flex flex-wrap items-center gap-1" role="group" aria-label={titre}><span className="w-28 text-sm text-ink2">{titre}</span>{O.map(([id, l, donnee]) => { const on = cas[i][k].includes(id); return <Btn key={id} size="sm" libre kind={on ? 'primary' : undefined} aria-pressed={on} onClick={() => maj(i, { [k]: bascule(cas[i][k], id) })} data-ana-vin-critere={`${k}:${id}`}><span translate={donnee ? 'no' : undefined}>{l}</span></Btn>; })}</div>); };
  return (<details open={cas.length > 0 || undefined} data-ana-vin={cas.length}><summary className="cursor-pointer text-sm font-medium">{cas.length ? `Selon le vin : ${cas.length} liste(s) en plus` : 'Des paramètres en plus pour certains vins…'}</summary>
    <p className="help mt-1">Une liste s’ajoute à celle du stade pour les vins qu’elle vise : couleur, type de vin, revendication. Si plusieurs conviennent, la plus précise s’ajoute seule.</p>
    <div className="mt-2 space-y-3">{cas.map((c, i) => { const pris = c.params.map((p) => p.id); return (
      <Group key={c.cle} label={`Liste ${i + 1}`} champ={`cas.${i}`}><div className="card space-y-2 p-3" data-ana-vin-cas={i}>
        <div className="flex flex-wrap items-center gap-2 text-sm">{anaVinPrecision(c) ? <span data-ana-vin-qui=""><AnaVinQui c={c} /></span> : <span className="text-ink2">Pour quels vins ? Sans choix sur une ligne : tous.</span>}<Btn size="sm" kind="ghost" className="ml-auto" onClick={() => setCas(cas.filter((_, k) => k !== i))} aria-label={`Retirer la liste ${i + 1}`} data-ana-vin-retirer={i}>✕ Retirer</Btn></div>
        {choix(i, 'couleurs', 'Couleur', couleurList(db).filter((x) => !x.masque || c.couleurs.includes(x.id)).map((x) => [x.id, x.label]))}
        {choix(i, 'types', 'Type de vin', ANA_VIN_TYPES)}
        {choix(i, 'qualifs', 'Revendication', Q(c.qualifs))}
        {c.params.map((p) => (<div key={p.id} className="flex flex-wrap items-center gap-2 border-t border-line pt-2" data-ana-vin-param={p.id} data-ana-vin-attendu={p.attendu ? 'oui' : 'non'}><span className="min-w-0 flex-1 text-sm">{anaStParam(db, p.id).nom}{base.includes(p.id) ? <>{' '}<span className="text-xs text-ink2">déjà proposé à ce stade</span></> : null}</span>
          <span className="flex gap-1" role="group" aria-label={anaStParam(db, p.id).nom}>{[[false, 'Affiché'], [true, 'Attendu']].map(([v, l]) => <Btn key={l} size="sm" libre kind={p.attendu === v ? 'primary' : undefined} aria-pressed={p.attendu === v} onClick={() => maj(i, { params: c.params.map((y) => (y.id === p.id ? { ...y, attendu: v } : y)) })} data-ana-vin-choix={v ? 'attendu' : 'affiche'}>{l}</Btn>)}<Btn size="sm" kind="ghost" onClick={() => maj(i, { params: c.params.filter((y) => y.id !== p.id) })} aria-label={`Retirer ${anaStParam(db, p.id).nom}`} data-ana-vin-param-retirer={p.id}>✕</Btn></span></div>))}
        <div className="border-t border-line pt-2" data-ana-vin-ajouter={i}><SI value="" onChange={(id) => { if (id && !pris.includes(id)) maj(i, { params: [...c.params, { id, attendu: true }] }); }} placeholder="＋ Ajouter un paramètre…" options={(db.analysesParams || []).filter((p) => !pris.includes(p.id)).map((p) => ({ value: p.id, label: p.nom }))} aria-label={`Ajouter un paramètre à la liste ${i + 1}`} /></div>
      </div></Group>); })}
      {cas.length < ANA_VIN_MAX ? <Btn size="sm" onClick={() => setCas([...cas, { cle: `n${Date.now()}${cas.length}`, id: '', couleurs: [], types: [], qualifs: [], params: [] }])} data-ana-vin-nouvelle="">＋ Liste pour certains vins</Btn> : null}</div>
  </details>);
}
// réglages : ce qui s'ajoute, sous les paramètres du stade
function AnaVinResume({ stade }) {
  const { db } = useApp(); const r = anaVinReglage(db, stade); if (!r.cas.length) return null;
  return <ul className="mt-1 space-y-0.5 text-xs" data-ana-vin-resume={r.cas.length}>{r.cas.map((c) => <li key={c.id}><AnaVinQui c={c} />{' : '}<span className="text-ink2">＋ </span>{c.params.map((p, i) => <Fragment key={p.id}>{i ? ', ' : ''}<span>{anaStParam(db, p.id).nom}</span>{p.attendu ? <>{' '}<span className="text-ink2">(attendu)</span></> : null}</Fragment>)}</li>)}</ul>;
}
