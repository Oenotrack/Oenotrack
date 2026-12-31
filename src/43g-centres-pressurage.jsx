/* ============ CENTRES DE PRESSURAGE TIERS : ÉCRANS (0.218.0-alpha.1) ============
   Moteur : 31j-centres-pressurage.js. Liste à part dans Paramètres › Partenaires, choix d'un centre (créé depuis le champ), centre habituel sur la
   fiche d'un récoltant, bloc replié « Pressés chez un tiers » de la réception de moûts (un par apporteur), avis bio, contrat relié. */
const CtNom = ({ id }) => { const { db } = useApp(); return <span translate="no">{ctNom(db, id)}</span>; };
const CtChez = ({ id }) => <><span>Pressurage chez</span>{' '}<CtNom id={id} /></>;
function CtPressurageDetail({ g }) {
  const { db } = useApp(); const T = ctPressurageTexte(g);
  return <>{g.pid ? <span translate="no">{apporteurName(db, g.pid)}</span> : null}{g.cas ? <>{' · '}<span>{(ctCasDef(g.cas) || {}).court}</span></> : null}{T ? <>{' · '}<span>{T}</span></> : null}{' · '}<span className="num">{fmtL(g.volL)}</span></>;
}

/* ---------- choisir, créer ---------- */
function CentreSelect({ value, onChange, ariaLabel, placeholder, nom }) {
  const { db } = useApp(); const ajout = useContext(DroitCtx).ecrit('params'); const [add, setAdd] = useState(null);
  const options = useMemo(() => sansArchives(ctCentres(db), value).map((c) => ({ value: c.id, label: archNom(c), sub: c.commune || '', keys: c.agrement || '' })), [db.centresPressurage, value]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex min-w-0 gap-1">
      <Combo value={value || ''} onChange={onChange} options={options} placeholder={placeholder || 'Centre de pressurage : commencez à écrire…'} aria-label={ariaLabel || 'Centre de pressurage'} onCreate={ajout ? (t) => setAdd({ nom: t }) : undefined} createLabel="Créer le centre" />
      {ajout ? <Btn size="sm" title="Ajouter un centre de pressurage" aria-label="Ajouter un centre de pressurage" onClick={() => setAdd({ nom: nom || '' })} data-centre-ajouter="">+</Btn> : null}
      {add ? <CentreForm preset={add} onClose={() => setAdd(null)} onSaved={(id) => onChange(id)} /> : null}
    </div>
  );
}
function CentreForm({ id, preset, onClose, onSaved }) {
  const { db, uid, openOp } = useApp(); const act = useActFiche(); const c = id ? ctCentre(db, id) : null; const p = preset || {}; const lect = useFdLecture(CT_DOMAINE); const lectP = useLectureSeule('params');
  const [f, set] = useDraft({ nom: c ? c.nom : p.nom || '', commune: c ? c.commune || '' : p.commune || '', cp: c ? c.cp || '' : '', adresse: c ? c.adresse || '' : '', siret: c ? siretTexte(c.siret) : '', agrement: c ? c.agrement || '' : '', contact: c ? c.contact || '' : '', notes: c ? c.notes || '' : '' });
  const save = () => { const r = act((d) => ctSave(d, f, id, uid), id ? 'Centre de pressurage modifié.' : 'Centre de pressurage ajouté.'); if (r.ok) { if (onSaved) onSaved(r.id); onClose(); } return r; }; const L = useMemo(() => (id ? ctReceptions(db, id) : []), [db, id]);
  const rec = id ? (db.apporteurs || []).filter((a) => a && Array.isArray(a.centresPressurage) && a.centresPressurage.includes(id)) : [];
  return (
    <FormSheet title={id ? `Modifier ${c.nom}` : 'Nouveau centre de pressurage'} sub="Société qui a pressé les raisins d’un de vos récoltants, sans être votre partenaire." onClose={onClose} onSave={save} droit="params">
      <div className="space-y-3" data-centre-form={id || 'nouveau'}>
        <Field label="Nom" champ="nom"><TI value={f.nom} onChange={(v) => set('nom', v)} autoFocus maxLength={120} aria-label="Nom du centre" /></Field>
        <ArchiveNomAvis domaine={CT_DOMAINE} nom={f.nom} id={id} onRemis={(x) => { if (id) return; if (onSaved) onSaved(x); onClose(); }} /><ArchiveBloc domaine={CT_DOMAINE} id={id} />
        <G n={3}><Field label="Adresse" champ="adresse" help="Lieu d’enlèvement proposé dans un titre de mouvement."><TI value={f.adresse} onChange={(v) => set('adresse', v)} maxLength={160} aria-label="Adresse du centre" /></Field><Field label="Code postal" champ="cp"><TI value={f.cp} onChange={(v) => set('cp', v)} inputMode="numeric" maxLength={5} aria-label="Code postal du centre" /></Field><Field label="Commune" champ="commune"><TI value={f.commune} onChange={(v) => set('commune', v)} maxLength={80} aria-label="Commune du centre" /></Field></G>
        <G n={3}><Field label="SIRET (facultatif)" champ="siret"><TI value={f.siret} onChange={(v) => set('siret', v)} inputMode="numeric" aria-label="SIRET du centre" /></Field><Field label="N° d’agrément (facultatif)" champ="agrement" help="N° du centre de pressurage agréé."><TI value={f.agrement} onChange={(v) => set('agrement', v)} maxLength={60} aria-label="N° d’agrément du centre" /></Field><Field label="Contact" champ="contact" help="À prévenir si un lot est rappelé."><TI value={f.contact} onChange={(v) => set('contact', v)} placeholder="Téléphone, e-mail…" maxLength={200} aria-label="Contact du centre" /></Field></G>
        <Field label="Notes"><TA value={f.notes} onChange={(v) => set('notes', v)} aria-label="Notes sur le centre" /></Field>
        {rec.length ? <div className="text-sm" data-centre-recoltants={rec.length}><span className="lbl">Centre habituel de</span> <span translate="no">{rec.map((a) => a.nom).join(', ')}</span></div> : null}
        {id ? <Sec title={`Moûts reçus de ce centre (${L.length})`}><div data-centre-receptions={L.length}><Tbl perso={false} rows={L.map((x) => ({ ...x, id: x.opId }))} empty="Aucun moût reçu de ce centre." onRow={(x) => { const o = (db.ops || []).find((y) => y.id === x.opId); if (o) openOp(o.type, null, o.id); }} cols={[{ h: 'Reçus le', r: (x) => fmtDate(x.date) }, { h: 'Récoltant', r: (x) => <span translate="no">{x.pids.map((y) => apporteurName(db, y)).join(', ') || '—'}</span> }, { h: 'Marcs', r: (x) => <span translate="no">{x.marcs.join(', ') || '—'}</span> }, { h: 'Kilos pressés', cls: 'r', r: (x) => <span className="num">{x.kg > 0 ? `${fmt(Math.round(x.kg))} kg` : '—'}</span> }, { h: 'Volume', cls: 'r', r: (x) => <span className="num">{fmtL(x.volL)}</span> }]} /></div></Sec> : null}
        {id ? <div className="space-y-4"><CertifBioBloc domaine={CT_DOMAINE} id={id} siret={f.siret} nom={f.nom} /><FdDocsBloc domaine={CT_DOMAINE} fid={id} lect={lect && lectP} cle="centre" titre="Certificats et attestations" vide="Aucun document : rangez ici le certificat bio du centre et ses autres attestations, avec leurs dates." /></div> : <p className="help">Son certificat bio et ses attestations se rangent sur sa fiche, une fois enregistrée.</p>}
      </div>
    </FormSheet>
  );
}

/* ---------- Paramètres › Partenaires : la liste ---------- */
function CentresSec() {
  const { db } = useApp(); const [form, setForm] = useState(null); const [arch, setArch] = useState(false); const suppr = useSupprimer(); const lectP = useLectureSeule('params'); const lect = useFdLecture(CT_DOMAINE); const L = ctCentres(db); const today = todayISO();
  const A = useMemo(() => fdATraiter(db, CT_DOMAINE, today), [db, today]); const n = useMemo(() => Object.fromEntries(L.map((c) => [c.id, ctUsage(db, c.id)])), [db]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Sec title={`Centres de pressurage (${L.filter((c) => !estArchive(c)).length})`} right={lectP ? null : <><ImportNombreBtn sorte="centres" /><Btn onClick={() => setForm({})} data-centre-nouveau="">＋ Centre de pressurage</Btn></>}>
      <div className="space-y-3" data-centres={L.length}>
        <p className="help">Sociétés qui pressent les raisins de vos récoltants sans être vos partenaires : choisies seulement dans la réception de moûts, jamais proposées comme apporteur, vendeur, client ou destinataire.</p>
        {A.length ? <Notice tone="warn" title={`Certificats des centres à renouveler (${A.length})`}><ul className="list-disc pl-5">{A.map(({ x }) => <li key={x.id}><button type="button" className="linkish" onClick={() => setForm({ id: x.fournisseurId })}><span translate="no">{ctNom(db, x.fournisseurId)}</span></button>{' · '}<span>{fdTypeNom(x.type)}</span>{' '}<FdEtatChip x={x} date={today} /></li>)}</ul></Notice> : null}
        <CtRelierNotice />
        <div className="flex flex-wrap gap-2"><ArchivesBascule domaine={CT_DOMAINE} voir={arch} setVoir={setArch} />{L.length ? <CbToutBouton domaines={[CT_DOMAINE]} lect={lect && lectP} /> : null}</div>
        {L.length ? <Tbl perso={false} rows={archivesRangees(L, arch)} onRow={(c) => setForm({ id: c.id })} rowProps={(c) => ({ 'data-centre': c.id })} cols={[
          { h: 'Centre', r: (c) => <><b translate="no">{c.nom}</b><ArchiveChip f={c} /></> }, { h: 'Commune', r: (c) => <span translate="no">{c.commune || '—'}</span> }, { h: 'N° d’agrément', cls: 'hm', r: (c) => <span translate="no">{c.agrement || '—'}</span> }, { h: 'Bio', r: (c) => <><CbListeChip f={c} />{fdDocs(db, CT_DOMAINE, c.id).some((x) => fdTypeCertificatBio(x.type) && fdValideLe(x, today)) ? <Chip tone="ok">certificat valable</Chip> : null}</> },
          { h: 'Réceptions', cls: 'r', r: (c) => <span className="num">{fmt(n[c.id].ops)}</span> }, { h: 'Récoltants', cls: 'r', r: (c) => <span className="num">{fmt(n[c.id].recoltants)}</span> },
          { h: '', r: (c) => (lectP ? null : <LigneActions titre={c.nom} onModifier={() => setForm({ id: c.id })} onSupprimer={() => suppr(`Supprimer « ${c.nom} » ?`, (d) => ctDelete(d, c.id), 'Centre de pressurage supprimé.')}>{(fermer) => <ArchiveMenuItem domaine={CT_DOMAINE} f={c} fermer={fermer} />}</LigneActions>) }]} /> : null}
        {form ? <CentreForm id={form.id} onClose={() => setForm(null)} /> : null}
      </div>
    </Sec>
  );
}
// contrats qui citent un centre en texte libre : proposés, jamais reliés d'office
function CtRelierNotice() {
  const { db, act, uid } = useApp(); const [add, setAdd] = useState(null); const lect = useLectureSeule('pressoir'); const params = useContext(DroitCtx).ecrit('params'); const L = caActif(db) ? ctContratsARelier(db) : []; if (!L.length || lect) return null;
  const relier = (x, cid) => act((d) => ctContratRelier(d, x.id, cid, uid), 'Contrat relié au centre de pressurage.');
  return (<div data-centres-relier={L.length}><Notice tone="info" title="Contrats qui citent un centre de pressurage"><ul className="list-disc pl-5">{L.slice(0, 8).map((x) => <li key={x.id}><span translate="no">{`${x.numero} · ${x.texte}`}</span>{' '}{x.centreId ? <Btn size="sm" onClick={() => relier(x, x.centreId)} data-centre-relier={x.id}>Relier</Btn> : params ? <Btn size="sm" onClick={() => setAdd(x)} data-centre-relier-creer={x.id}>Créer le centre et relier</Btn> : null}</li>)}</ul></Notice>
    {add ? <CentreForm preset={{ nom: add.texte }} onClose={() => setAdd(null)} onSaved={(id) => relier(add, id)} /> : null}</div>);
}

/* ---------- fiche d'un récoltant : centres habituels ---------- */
function CtHabituelsChamps({ f, set }) {
  const { db } = useApp(); const L = f.centresPressurage || []; if (f.apporteur === false && !L.length) return null;
  return (<Group label="Pressure habituellement chez (facultatif)" champ="centresPressurage" help="Centre de pressurage qui n’est pas votre partenaire : repris à la réception de ses moûts, modifiable à chaque saisie."><div className="space-y-2" data-centres-habituels={L.length}>
    {L.length ? <div className="flex flex-wrap gap-1.5">{L.map((c, i) => <span key={c} className="chip" style={{ gap: 6 }}>{i === 0 && L.length > 1 ? '★ ' : ''}<CtNom id={c} /><button type="button" className="linkish" aria-label={`Retirer ${ctNom(db, c)}`} onClick={() => set('centresPressurage', L.filter((x) => x !== c))}>✕</button></span>)}</div> : null}
    <CentreSelect value="" ariaLabel="Ajouter un centre habituel" placeholder="Ajouter un centre habituel…" onChange={(v) => { if (v && !L.includes(v)) set('centresPressurage', [...L, v]); }} />
  </div></Group>);
}

/* ---------- réception de moûts : « Pressés chez un tiers », replié, un bloc par apporteur ---------- */
function CtBioNotice({ f, tabs }) {
  const { db } = useApp(); const X = f.pressages || {}; const vus = new Set(); const E = [];
  (tabs || []).forEach((p) => { const x = X[p.id]; if (!x || !x.centreId || vus.has(x.centreId) || !(f.entrees || []).some((e) => moutOngletDe(tabs, e) === p.id && vbQualifBio(db, e.qualifId))) return; vus.add(x.centreId); const D = (x.marcs || []).map((m) => m.date).filter(isoOK).sort(); const e = ctBioEtat(db, x.centreId, D[0] || f.date); if (e && !e.ok) E.push(e); });
  if (!E.length) return null;
  return <div data-centre-bio={E.length}><Notice tone="warn" title="Certificat bio du centre de pressurage">{E.map((e) => <div key={e.centre.id}>{e.msg}</div>)}<div className="help">Réception enregistrable : ce n’est qu’un rappel.</div></Notice></div>;
}
function CtMarcProduit({ x, i, j, maj, retirer, champ }) {
  const { db } = useApp(); const options = useMemo(() => [...CT_PRODUITS_USUELS.map((v) => ({ value: v, label: v })), ...(db.produits || []).filter((p) => p && p.categorie !== 'sec' && !p.archive && p.actif !== false).map((p) => ({ value: p.nom, label: p.nom, sub: 'dans votre liste' }))], [db.produits]);
  const nommer = (v) => { const p = (db.produits || []).find((y) => y && y.nom === v); const so2 = /^so₂|sulfit|so2/i.test(v); const b = p && CT_UNITE_BASE[p.unite]; maj({ nom: v, produitId: p ? p.id : '', ...(so2 ? { unite: 'mgSO2/L' } : b && !ctUniteOk(p.unite, x.unite) ? { unite: b[0] === 'v' ? 'mL/hL' : 'g/hL' } : x.unite === 'mgSO2/L' ? { unite: 'g/hL' } : {}) }); };
  return (<div className="grid items-end gap-2" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,130px),1fr))' }} data-marc-produit={j}>
    <Field label="Produit" champ={`${champ}.nom`}><ComboLibre value={x.nom} onChange={nommer} options={options} placeholder="ex. SO₂ (sulfitage)" aria-label={`Produit ${j + 1} du marc ${i + 1}`} /></Field>
    <Field label="Dose ou quantité" champ={`${champ}.qty`}><NI value={x.qty} onChange={(v) => maj({ qty: v })} aria-label={`Dose ou quantité du produit ${j + 1} du marc ${i + 1}`} /></Field>
    <Field label="Unité" champ={`${champ}.unite`}><SI plain value={x.unite} onChange={(v) => maj({ unite: v })} options={CT_UNITES} aria-label={`Unité du produit ${j + 1} du marc ${i + 1}`} /></Field>
    <Field label="N° de lot (facultatif)"><span className="flex gap-1"><TI value={x.numLot} onChange={(v) => maj({ numLot: v })} maxLength={60} aria-label={`N° de lot du produit ${j + 1} du marc ${i + 1}`} /><Btn size="sm" onClick={retirer} aria-label={`Retirer le produit ${j + 1} du marc ${i + 1}`}>✕</Btn></span></Field>
  </div>);
}
// tab : onglet ; pid : son apporteur ; lignes : [{ e, i }] de l'onglet ; sauf : opération corrigée
function CtPresseBloc({ f, setF, tab, pid, lignes, sauf, docs }) {
  const { db } = useApp(); const X = (f.pressages || {})[tab]; const x = X || { centreId: '', cas: '', dou: '', le: '', marcs: [] }; const ch = `pressages.${tab}`; const M = x.marcs || []; const propre = !!pid && drEstPropre(db, pid);
  const poser = (patch) => setF((y) => { const X0 = y.pressages || {}; const c = X0[tab] || { centreId: '', cas: '', dou: '', le: '', marcs: [] }; return { ...y, pressages: { ...X0, [tab]: { ...c, ...(typeof patch === 'function' ? patch(c) : patch), auto: false } } }; });
  const vider = () => setF((y) => { const Y = { ...(y.pressages || {}) }; delete Y[tab]; return { ...y, pressages: Y, entrees: y.entrees.map((e) => (lignes.some((l) => y.entrees[l.i] === e) && e.marcs ? { ...e, marcs: undefined } : e)) }; });
  const centre = (v) => { if (!v) { poser({ centreId: '' }); return; } const p = ctPropose(db, pid, f.date, sauf ? sauf.id : undefined); poser((c) => ({ centreId: v, nomLu: undefined, ...(c.cas || propre ? {} : { cas: p.cas, dou: p.dou, le: p.le }) })); };
  const marc = (k, patch) => poser((c) => ({ marcs: c.marcs.map((m, i) => (i === k ? { ...m, ...patch } : m)) })); const H = ctHabituels(db, pid).filter((c) => !estArchive(ctCentre(db, c)));
  const lier = (l, id, oui) => setF((y) => ({ ...y, entrees: y.entrees.map((e, i) => { if (i !== l.i) return e; const tous = M.map((m) => m.id); const av = Array.isArray(e.marcs) ? e.marcs.filter((m) => tous.includes(m)) : tous; const nv = oui ? uniq([...av, id]) : av.filter((m) => m !== id); return { ...e, marcs: nv.length && nv.length < tous.length ? nv : undefined }; }) }));
  const vol = sum(lignes.filter((l) => fracRole(db, l.e.fractionId) !== 'rebeche'), (l) => sum(l.e.dests || [], (d) => d.volL)); const kg = sum(M, (m) => num(m.kg)); const manque = x.cas === 'raisins' && x.centreId && (!M.length || M.some((m) => !(num(m.kg) > 0))); const est = ctKgEstime(vol); const plein = !!x.centreId || M.length > 0;
  const ref = useRef(null); useEffect(() => { if (X && (X.nomLu || (X.auto && !X.cas && !propre)) && ref.current) ref.current.open = true; }, [X && X.nomLu, X && X.auto]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <details ref={ref} className="rounded-md border border-line px-2 py-1.5" data-presse-ailleurs={x.centreId || ''} data-presse-cas={x.cas || ''}>
      <summary className="cursor-pointer text-sm"><b>🗜 Raisins pressés chez un tiers</b>{' '}{x.centreId ? <span className="text-ink2"><CtNom id={x.centreId} />{x.cas ? <>{' · '}<span>{(ctCasDef(x.cas) || {}).court}</span></> : null}{kg > 0 ? <span className="num">{` · ${fmt(kg)} kg`}</span> : null}</span> : <span className="text-ink2">(facultatif)</span>}</summary>
      <div className="mt-2 space-y-3">
        <p className="help">Quand le récoltant a fait presser dans une société qui n’est pas votre partenaire. Les raisins viennent de lui ; le centre n’est noté que pour la traçabilité.</p>
        <Field label="Centre de pressurage" champ={`${ch}.centreId`}><CentreSelect value={x.centreId} onChange={centre} nom={x.nomLu} ariaLabel="Centre de pressurage" /></Field>
        {x.nomLu && !x.centreId ? <p className="text-sm text-warn" data-centre-lu=""><span>Nom lu sur le document :</span>{' '}<b translate="no">{x.nomLu}</b></p> : null}
        {!x.centreId && H.length ? <div className="flex flex-wrap items-center gap-1.5 text-sm" data-centre-habituel=""><span className="text-ink2">Habituellement :</span>{H.map((c) => <button key={c} type="button" className="chip" style={{ cursor: 'pointer' }} onClick={() => centre(c)}><CtNom id={c} /></button>)}</div> : null}
        {x.auto && x.centreId ? <p className="help" data-centre-repris="">Son centre habituel, repris de sa fiche : changez-le si besoin.</p> : null}
        {plein && !propre ? <Group label="Ce que vous recevez" champ={`${ch}.cas`}><div className="grid gap-1.5" role="radiogroup" aria-label="Ce que vous recevez">{CT_CAS.map((c) => <label key={c.id} className="flex items-start gap-2 text-sm"><input type="radio" name={`cas-${tab}`} className="mt-1" checked={x.cas === c.id} onChange={() => poser({ cas: c.id, dou: '' })} data-presse-choix={c.id} /><span><b>{c.label}</b><span className="block text-xs text-ink2">{c.aide}</span></span></label>)}</div>
          {x.cas && x.dou === 'dernier' ? <p className="help mt-1" data-presse-repris="dernier">{`Repris de sa livraison du ${fmtDate(x.le)} : vérifiez.`}</p> : x.cas && x.dou === 'cafi' ? <p className="help mt-1" data-presse-repris="cafi">Repris de sa fiche (en CAF individuelle cette campagne) : vérifiez.</p> : null}
          {x.cas ? <p className="help mt-1">{CT_VERIFIER}</p> : null}</Group> : plein && propre ? <p className="help" data-presse-propre="">Cet apporteur est votre propre exploitation : ces raisins comptent dans votre récolte.</p> : null}
        {M.map((m, k) => (
          <div key={m.id} className="space-y-2 rounded-md border border-line p-2" data-marc-tiers={k}>
            <div className="flex items-center justify-between gap-2"><b className="text-sm">{`Marc ${k + 1}`}</b><Btn size="sm" onClick={() => poser((c) => ({ marcs: c.marcs.filter((_, i) => i !== k) }))} aria-label={`Retirer le marc ${k + 1}`}>✕</Btn></div>
            <G n={4}><Field label="Pressé le" champ={`${ch}.marcs.${k}.date`}><DI value={m.date} onChange={(v) => marc(k, { date: v })} aria-label={`Date du pressurage du marc ${k + 1}`} /></Field><Field label="N° de marc"><TI value={m.num} onChange={(v) => marc(k, { num: v })} maxLength={40} aria-label={`N° du marc ${k + 1}`} /></Field><Field label="Kilos pressés" champ={`${ch}.marcs.${k}.kg`} help={m.estime ? 'Estimés d’après le volume : à remplacer par les kilos du bon.' : ''}><NI value={m.kg} onChange={(v) => marc(k, { kg: v, estime: undefined })} aria-label={`Kilos pressés du marc ${k + 1}`} /></Field><Field label="dont taille (kg)" champ={`${ch}.marcs.${k}.kgTaille`} help={num(m.kgTaille) > 0 && !lignes.some((l) => fracRole(db, l.e.fractionId) === 'taille') ? 'Aucun moût de taille reçu : ces kilos ne sont pas comptés.' : 'Facultatif : kilos de la taille, compris dans les kilos pressés.'}><NI value={m.kgTaille || ''} onChange={(v) => marc(k, { kgTaille: v })} aria-label={`Kilos de taille du marc ${k + 1}`} /></Field></G>
            {M.length > 1 && lignes.length > 1 ? <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" data-marc-mouts={k}><span className="text-ink2">Moûts issus de ce marc :</span>{lignes.map((l, n) => <Check key={l.i} checked={!Array.isArray(l.e.marcs) || l.e.marcs.includes(m.id)} onChange={(v) => lier(l, m.id, v)} label={<span>{`Moût ${n + 1}`}{l.e.fractionId ? <span translate="no">{` (${fracLabel(db, l.e.fractionId)})`}</span> : null}</span>} />)}</div> : null}
            {(m.produits || []).map((y, j) => <CtMarcProduit key={j} x={y} i={k} j={j} champ={`${ch}.marcs.${k}.produits.${j}`} maj={(p) => marc(k, { produits: m.produits.map((z, i) => (i === j ? { ...z, ...p } : z)) })} retirer={() => marc(k, { produits: m.produits.filter((_, i) => i !== j) })} />)}
            <div className="flex flex-wrap items-center gap-2"><Btn size="sm" onClick={() => marc(k, { produits: [...(m.produits || []), ctProduitNeuf()] })} data-marc-produit-ajouter={k}>＋ Produit ajouté au pressoir</Btn>{(m.produits || []).length ? <span className="help">Compté dans la traçabilité et le SO₂ du lot, jamais décompté de votre stock.</span> : null}</div>
            <CtMarcDocs docs={docs} tab={tab} marc={m} rang={k + 1} />{/* 0.222 */}
          </div>))}
        {manque ? <Notice tone="warn" title="Kilos pressés à noter"><div>Vous achetez des raisins : sans les kilos pressés, cette livraison ne compte pas dans le contrat.</div>{vol > 0 ? <div className="mt-1 flex flex-wrap items-center gap-2"><span>{`Environ ${fmt(est)} kg d’après le volume (4 000 kg pour 25,50 hL).`}</span>{M.length < 2 ? <Btn size="sm" onClick={() => poser((c) => ({ marcs: c.marcs.length ? c.marcs.map((m) => ({ ...m, kg: String(est), estime: true })) : [ctMarcNeuf([], { kg: String(est), estime: true })] }))} data-kg-estimer="">Noter ces kilos (estimés)</Btn> : null}</div> : null}</Notice> : null}
        <div className="flex flex-wrap gap-2"><Btn size="sm" onClick={() => poser((c) => ({ marcs: [...c.marcs, ctMarcNeuf(c.marcs)] }))} data-marc-ajouter="">＋ Marc</Btn>{plein ? <Btn size="sm" onClick={vider} data-presse-vider="">Retirer ce pressurage</Btn> : null}</div>
        {docs ? <p className="help">Bon de pressoir : joignez-le à son marc, ou dans les documents de cet apporteur, juste en dessous ; « Lire le bon » peut remplir ces champs.</p> : null}
      </div>
    </details>
  );
}
// livraison achetée en raisins et pressée ailleurs, dans les écrans des contrats
function CtLivraison({ r }) {
  return <><span>Pressé chez</span>{' '}<CtNom id={r.tiers.centreId} />{r.tiers.marcs.length ? <span translate="no">{` · ${r.tiers.marcs.join(', ')}`}</span> : null}{r.tiers.sansKg ? <Chip tone="warn" className="ml-1" data-ct-sans-kg="">kilos à noter</Chip> : r.tiers.estime ? <Chip className="ml-1" data-ct-estime="">estimé</Chip> : null}</>;
}
// contrat : centre choisi dans la liste, l'ancien texte libre reste montré
function CtContratCentre({ f, set }) {
  const { db } = useApp(); const p = !f.centreId && f.centrePressurage ? ctDeNom(db, f.centrePressurage) : null;
  return (<Field label="Centre de pressurage (facultatif)" champ="centreId" help="Société qui presse, si ce n’est pas vous."><div className="space-y-1" data-contrat-centre={f.centreId || ''}><CentreSelect value={f.centreId || ''} onChange={(v) => set('centreId', v)} nom={f.centreId ? '' : f.centrePressurage} ariaLabel="Centre de pressurage du contrat" />
    {!f.centreId && f.centrePressurage ? <p className="text-sm"><span className="text-ink2">Noté avant :</span>{' '}<span translate="no">{f.centrePressurage}</span>{p ? <Btn size="sm" className="ml-2" onClick={() => set('centreId', p.id)} data-contrat-centre-relier="">Relier à cette fiche</Btn> : null}</p> : null}</div></Field>);
}
