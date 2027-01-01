/* ============ PRESSOIR › SÉCHAGE : raisins mis à sécher (0.223 — vin de paille, passerillage) ============
   Moteur : 16wda-sechage.js. Page du Pressoir (seulement si le Vignoble donne des vins doux ou de paille), bloc du carnet de pressoir
   (kilos pressés d'un séchage) et rappel dans la composition d'un lot. */

const SECH_ETATS = { en_cours: ['Au séchage', 'info'], partiel: ['Pressé en partie', 'warn'], presse: ['Pressé', 'ok'] };
const SechNum = ({ s }) => <span translate="no" className="num font-semibold">{s.numero || '—'}</span>;
const sechPeseeTexte = (db, id) => { const o = opDe(db, id); return o ? `n° ${regNum(o) || '?'} · ${apportCepageTexte(db, o)}` : '—'; };

function SechageForm({ id, onClose }) {
  const { db, uid, defaultDate } = useApp(); const act = useActFiche(); const old = id ? sechDe(db, id) : null; const sites = (db.sites || []).filter((x) => x && x.id);
  const [f, setF] = useState(() => (old ? { numero: old.numero || '', date: old.date, lieu: old.lieu || '', siteId: old.siteId || '', support: old.support || '', nbSupports: hasNum(old.nbSupports) ? String(old.nbSupports) : '', charges: sechCharges(old).map((c) => ({ apportId: c.apportId, kg: String(c.kg) })), notes: old.notes || '' }
    : { numero: sechNumeroSuivant(db, defaultDate), date: defaultDate, lieu: (sechages(db).slice(-1)[0] || {}).lieu || '', siteId: '', support: 'claies', nbSupports: '', charges: [{ apportId: '', kg: '' }], notes: '' }));
  const set = (k, v) => setF((x) => ({ ...x, [k]: v })); const maj = (i, p) => set('charges', f.charges.map((c, k) => (k === i ? { ...c, ...p } : c)));
  const dispo = useMemo(() => (db.ops || []).filter((o) => o && o.type === 'apport' && !peseeRefusee(o) && o.date <= f.date && sechJours(o.date, f.date) <= 60).map((o) => ({ o, d: sechPeseeDispo(db, o.id, id || '') })).filter((x) => x.d > 0.5 || (old && sechCharges(old).some((c) => c.apportId === x.o.id))).sort((a, b) => byDate(b.o, a.o)), [db, f.date, id]);
  const opt = (i) => dispo.filter((x) => x.o.id === f.charges[i].apportId || !f.charges.some((c) => c.apportId === x.o.id)).map((x) => ({ value: x.o.id, label: peseeLibelle(db, x.o, x.d) }));
  const kg = sum(f.charges, (c) => c.kg); const save = () => { const r = act((d) => sechSave(d, f, id || null, uid), old ? 'Séchage mis à jour.' : 'Raisins mis à sécher.'); if (r && r.ok) onClose(r.id); };
  return (<FormSheet droit="pressoir" title={old ? 'Modifier le séchage' : 'Mettre des raisins à sécher'} sub="Les pesées ne changent pas : les kilos frais restent au registre." onClose={() => onClose(null)} onSave={save}>
    <div className="space-y-3" data-sechage-form="">
      <G><Field label="Date de mise à sécher" champ="date"><DI value={f.date} onChange={(v) => set('date', v)} aria-label="Date de mise à sécher" /></Field><Field label="N° du séchage" champ="numero"><TI value={f.numero} onChange={(v) => set('numero', v)} aria-label="N° du séchage" /></Field></G>
      <Group label={kg > 0 ? `Pesées mises à sécher : ${fmt(kg)} kg` : 'Pesées mises à sécher'} champ="charges"><div className="space-y-2">
        {f.charges.map((c, i) => <div key={i} className="grid items-end gap-2" style={{ gridTemplateColumns: 'minmax(0,3fr) minmax(90px,1fr) auto' }} data-sechage-charge={i}>
          <Field champ={`charges.${i}.apportId`}><SI value={c.apportId} onChange={(v) => maj(i, { apportId: v, kg: v ? String(sechPeseeDispo(db, v, id || '')) : '' })} options={opt(i)} placeholder="Choisir une pesée…" aria-label={`Pesée à sécher ${i + 1}`} /></Field>
          <Field champ={`charges.${i}.kg`}><NI value={c.kg} unite="kg" onChange={(v) => maj(i, { kg: v })} placeholder="kg" aria-label={`Kilos à sécher ${i + 1}`} /></Field>
          <Btn kind="danger" size="sm" aria-label="Retirer" onClick={() => set('charges', f.charges.filter((_, k) => k !== i))}>✕</Btn></div>)}
        <Btn size="sm" onClick={() => set('charges', [...f.charges, { apportId: '', kg: '' }])}>＋ Ajouter une pesée</Btn>
        {!dispo.length ? <p className="help">Aucune pesée disponible des 60 derniers jours à cette date : enregistrez d’abord les pesées.</p> : null}</div></Group>
      <G><Field label="Support" champ="support"><SI plain value={f.support} onChange={(v) => set('support', v)} options={[{ value: '', label: 'Non précisé' }, ...SECH_SUPPORTS.map(([value, label]) => ({ value, label }))]} aria-label="Support" /></Field><Field label="Nombre de claies ou de caisses" champ="nbSupports"><NI entier value={f.nbSupports} onChange={(v) => set('nbSupports', v)} aria-label="Nombre de claies ou de caisses" /></Field></G>
      <G><Field label="Lieu du séchage"><TI value={f.lieu} onChange={(v) => set('lieu', v)} placeholder="Grenier, local ventilé…" aria-label="Lieu du séchage" /></Field>{sites.length > 1 ? <Field label="Site"><SI plain value={f.siteId} onChange={(v) => set('siteId', v)} options={[{ value: '', label: 'Non précisé' }, ...sites.map((x) => ({ value: x.id, label: x.nom }))]} aria-label="Site" /></Field> : null}</G>
      <Field label="Notes"><TA value={f.notes} onChange={(v) => set('notes', v)} rows={2} /></Field>
    </div></FormSheet>);
}
function SechControleForm({ id, cid, onClose }) {
  const { db, uid } = useApp(); const act = useActFiche(); const s = sechDe(db, id); const old = cid ? sechControles(s).find((c) => c.id === cid) : null; const S_ = (v) => (hasNum(v) ? String(v) : '');
  const [f, setF] = useState(() => (old ? { date: old.date, kg: S_(old.kg), sucres: S_(old.sucres), triKg: S_(old.triKg), note: old.note || '' } : { date: todayISO(), kg: '', sucres: '', triKg: '', note: '' })); const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const save = () => { const r = act((d) => sechControleSave(d, id, f, cid || null, uid), 'Contrôle enregistré.'); if (r && r.ok) onClose(); };
  return (<FormSheet droit="pressoir" title={old ? 'Modifier le contrôle' : 'Contrôle du séchage'} sub={(s || {}).numero || ''} onClose={onClose} onSave={save}><div className="space-y-3" data-sechage-controle="">
    <G><Field label="Date du contrôle" champ="date"><DI value={f.date} onChange={(v) => set('date', v)} aria-label="Date du contrôle" /></Field><Field label="Poids total des raisins (kg)" champ="kg" help={`Au départ : ${fmt(sechKgDepart(s))} kg.`}><NI value={f.kg} onChange={(v) => set('kg', v)} aria-label="Poids total des raisins (kg)" /></Field></G>
    <G><Field label="Sucres (g/L)" champ="sucres" help="Sur quelques grappes pressées."><NI value={f.sucres} onChange={(v) => set('sucres', v)} aria-label="Sucres (g/L)" /></Field><Field label="Raisins retirés au tri (kg)" champ="triKg"><NI value={f.triKg} onChange={(v) => set('triKg', v)} aria-label="Raisins retirés au tri (kg)" /></Field></G>
    <Field label="Remarque"><TA value={f.note} onChange={(v) => set('note', v)} rows={2} aria-label="Remarque" /></Field></div></FormSheet>);
}
// règle du cahier des charges en une phrase
const SechRegle = ({ r }) => <div className="help" data-sechage-regle={r.appId}><span translate="no">{r.label}</span>{' : '}{r.joursMin ? <span>{`au moins ${fmt(r.joursMin)} jours de séchage`}</span> : null}{r.joursMin && r.sucresMin !== null ? ', ' : ''}{r.sucresMin !== null ? <span>{r.sucresMax !== null ? `${fmt(r.sucresMin)} à ${fmt(r.sucresMax)} g/L de sucre au pressurage` : r.strict ? `plus de ${fmt(r.sucresMin)} g/L de sucre au pressurage` : `au moins ${fmt(r.sucresMin)} g/L de sucre au pressurage`}</span> : null}{r.source ? <>{' · '}<LienCdc url={r.source} /></> : null}</div>;
const LienCdc = ({ url }) => { const u = lienNorm(url); return u ? <a className="underline" href={u} target="_blank" rel="noopener noreferrer">cahier des charges</a> : null; };

function SechagesView({ annee }) {
  const { db, camp } = useApp(); const lect = useLectureSeule('pressoir') || camp.figee; const suppr = useSupprimer(); const sit = useSites(); const [form, setForm] = useState(null); const [ctl, setCtl] = useState(null); const [marc, setMarc] = useState(null); const [ouvert, setOuvert] = useState('');
  const L = useMemo(() => sechages(db).filter((s) => vendangeAn(s.date) === annee || sechMarcs(db, s.id).some((m) => vendangeAn(m.op.date) === annee)).filter((s) => !sechCharges(s).length || sechCharges(s).some((c) => { const o = opDe(db, c.apportId); return !o || sit.vu('pesee', o); })).map((s) => ({ s, e: sechEtat(db, s) })).sort((a, b) => (a.s.date < b.s.date ? 1 : -1)), [db, annee, sit]);
  const presser = (s) => setMarc({ date: todayISO(), charges: sechChargesReste(db, s.id), sechages: [{ id: s.id, kgPresses: '' }] }); const V = L.find((x) => x.s.id === ouvert);
  const pct = (e) => (e.pertePct !== null ? `${fmt(e.pertePct, 1)} %` : '—');
  return (<div className="space-y-4" data-sechages={L.length}>
    <Aide id="sechage" resume="Raisins mis à sécher avant le pressurage (vin de paille)."><span>Mettez à sécher des pesées déjà enregistrées, notez les contrôles (poids, sucres, tri), puis pressez : le carnet de pressoir demande les kilos pressés. Les kilos frais restent ceux du registre et du rendement ; la durée et les sucres du cahier des charges sont rappelés (alerte seulement).</span></Aide>
    <div className="flex flex-wrap justify-end gap-2">{L.length ? <ImprimerListe nom="sechages" titre="Raisins mis à sécher" sub={`Vendanges ${annee}`} sections={() => [{ titre: '', head: ['Séchage', 'Mis à sécher le', 'Lieu', 'Support', 'Pesées', 'Kilos frais', 'Durée (jours)', 'Sucres (g/L)', 'Kilos pressés'], rows: L.map(({ s, e }) => [s.numero || '', fmtDate(s.date), s.lieu || '', [sechSupport(s.support), hasNum(s.nbSupports) ? `× ${fmt(s.nbSupports)}` : ''].filter(Boolean).join(' '), sechCharges(s).map((c) => sechPeseeTexte(db, c.apportId)).join(', '), fmt(e.kg), fmt(e.jours), e.sucres ? fmt(e.sucres.v) : '', e.kgPresses ? fmt(e.kgPresses) : '']) }]} /> : null}{lect ? null : <Btn kind="primary" onClick={() => setForm({ id: null })} data-sechage-nouveau="">＋ Mettre à sécher</Btn>}</div>
    {!L.length ? <VideAction titre="Aucun raisin mis à sécher" texte="Pour un vin de paille : choisissez les pesées, le lieu et les claies, puis suivez le poids et les sucres jusqu’au pressurage." data="sechages" /> : <Tbl id="sechages" perso={false} rows={L.map((x) => ({ ...x, id: x.s.id }))} onRow={(x) => setOuvert(x.s.id)} rowProps={(x) => ({ 'data-sechage': x.s.numero || x.s.id })} cols={[
      { h: 'Séchage', r: ({ s }) => <SechNum s={s} /> }, { h: 'Mis à sécher le', r: ({ s }) => fmtDate(s.date) }, { h: 'Pesées', r: ({ s }) => <span translate="no">{sechCharges(s).map((c) => sechPeseeTexte(db, c.apportId)).join(', ')}</span> },
      { h: 'Kilos frais', cls: 'r', r: ({ e }) => <span className="num">{fmt(e.kg)}</span> }, { h: 'Durée', cls: 'r', r: ({ e }) => <span>{`${fmt(e.jours)} jour(s)`}</span> }, { h: 'Perte de poids', cls: 'r', r: ({ e }) => <span className="num">{pct(e)}</span> }, { h: 'Sucres (g/L)', cls: 'r', r: ({ e }) => <span className="num">{e.sucres ? fmt(e.sucres.v) : '—'}</span> },
      { h: 'État', r: ({ e }) => <Chip tone={SECH_ETATS[e.etat][1]}>{SECH_ETATS[e.etat][0]}</Chip> },
      { h: '', r: ({ s, e }) => (lect ? null : <LigneActions titre={s.numero || 'Séchage'} onModifier={() => setForm({ id: s.id })} onSupprimer={() => suppr('Supprimer ce séchage ?', (d) => sechDelete(d, s.id), 'Séchage supprimé.')} avant={<>{e.etat !== 'presse' ? <><Btn size="sm" onClick={() => setCtl({ id: s.id })} data-sechage-controler="">＋ Contrôle</Btn><Btn size="sm" kind="primary" onClick={() => presser(s)} data-sechage-presser="">Presser</Btn></> : null}</>} />) }]} />}
    {V ? <SechageSheet x={V} lect={lect} onClose={() => setOuvert('')} onControle={(cid) => setCtl({ id: V.s.id, cid })} /> : null}
    {form ? <SechageForm id={form.id} onClose={() => setForm(null)} /> : null}{ctl ? <SechControleForm id={ctl.id} cid={ctl.cid} onClose={() => setCtl(null)} /> : null}{marc ? <MarcForm preset={marc} onClose={() => setMarc(null)} /> : null}
  </div>);
}
function SechageSheet({ x: { s, e }, lect, onClose, onControle }) {
  const { db } = useApp(); const suppr = useSupprimer(); const A = sechAlertes(db, s, e.fin || todayISO()); const C = sechControles(s); const dure = (a) => a.type === 'duree' && e.etat !== 'presse'; const noms = db.sites || [];
  return (<Sheet title={`Séchage ${s.numero || ''}`} sub={`Mis à sécher le ${fmtDate(s.date)}`} onClose={onClose} footer={<Btn onClick={onClose}>Fermer</Btn>}><div className="space-y-4" data-sechage-fiche={s.id}>
    <div className="flex flex-wrap gap-2"><Chip tone={SECH_ETATS[e.etat][1]}>{SECH_ETATS[e.etat][0]}</Chip><Chip>{`${fmt(e.jours)} jour(s)`}</Chip><Chip>{`${fmt(e.kg)} kg frais`}</Chip>{e.kgPresses ? <Chip>{`${fmt(e.kgPresses)} kg pressés`}</Chip> : null}{e.pertePct !== null ? <Chip>{`perte de poids ${fmt(e.pertePct, 1)} %`}</Chip> : null}{e.triKg ? <Chip>{`${fmt(e.triKg)} kg retirés au tri`}</Chip> : null}</div>
    <div className="text-sm">{s.lieu ? <><span translate="no">{s.lieu}</span>{' · '}</> : null}{s.siteId && noms.length > 1 ? <><span translate="no">{(noms.find((y) => y.id === s.siteId) || {}).nom || ''}</span>{' · '}</> : null}<span>{sechSupport(s.support) || 'Support non précisé'}</span>{hasNum(s.nbSupports) ? ` × ${fmt(s.nbSupports)}` : ''}</div>
    {sechRegles(db, s).map((r) => <SechRegle key={r.appId} r={r} />)}
    {A.map((a, i) => <div key={i} data-sechage-alerte={a.type}><Notice tone={dure(a) ? 'info' : 'warn'}>{a.msg}</Notice></div>)}
    <Sec title="Pesées"><Tbl perso={false} rows={sechCharges(s).map((c) => ({ ...c, id: c.apportId }))} cols={[{ h: 'Pesée', r: (c) => <span translate="no">{sechPeseeTexte(db, c.apportId)}</span> }, { h: 'Date', r: (c) => fmtDate((opDe(db, c.apportId) || {}).date) }, { h: 'Kilos mis à sécher', cls: 'r', r: (c) => <span className="num">{fmt(c.kg)}</span> }]} /></Sec>
    <Sec title="Contrôles" right={lect || e.etat === 'presse' ? null : <Btn size="sm" onClick={() => onControle(null)}>＋ Contrôle</Btn>}><Tbl perso={false} rows={C} empty="Aucun contrôle enregistré." cols={[{ h: 'Date', r: (c) => fmtDate(c.date) }, { h: 'Poids (kg)', cls: 'r', r: (c) => (hasNum(c.kg) ? fmt(c.kg) : '—') }, { h: 'Sucres (g/L)', cls: 'r', r: (c) => (hasNum(c.sucres) ? fmt(c.sucres) : '—') }, { h: 'Retirés (kg)', cls: 'r', r: (c) => (hasNum(c.triKg) ? fmt(c.triKg) : '—') }, { h: 'Remarque', r: (c) => <span translate="no">{c.note || ''}</span> }, { h: '', r: (c) => (lect ? null : <LigneActions titre="Contrôle" onModifier={() => onControle(c.id)} onSupprimer={() => suppr('Supprimer ce contrôle ?', (d) => sechControleDelete(d, s.id, c.id), 'Contrôle supprimé.')} />) }]} /></Sec>
    {e.marcs.length ? <Sec title="Pressurages"><Tbl perso={false} rows={e.marcs.map((m) => ({ ...m, id: m.op.id }))} cols={[{ h: 'Marc', r: (m) => <b className="num">{`n° ${regNum(m.op) || '—'}`}</b> }, { h: 'Date', r: (m) => fmtDate(m.op.date) }, { h: 'Kilos frais', cls: 'r', r: (m) => fmt(sechFraisMarc(m.x)) }, { h: 'Kilos pressés', cls: 'r', r: (m) => fmt(m.x.kgPresses) }]} /></Sec> : null}
    {s.notes ? <p className="text-sm" translate="no">{s.notes}</p> : null}
  </div></Sheet>);
}

// carnet de pressoir : séchages pressés dans ce marc ; choisir un séchage charge ses pesées (kilos frais)
function MarcSechageChamps({ f, setF, setCh, id, lecture }) {
  const { db } = useApp(); const F = Array.isArray(f.sechages) ? f.sechages : []; const P = useMemo(() => sechProposes(db, f.date, F.map((x) => x.id), id), [db, f.date, F.map((x) => x.id).join(' '), id]); const oubli = useMemo(() => sechOublies(db, f, id), [db, f, id]); if (!P.length && !F.length) return null;
  const frais = (x) => { const s = sechDe(db, x.id); return s ? sum(sechChargesReste(db, x.id, id), (c) => Math.min(c.kg, sum((f.charges || []).filter((y) => y.apportId === c.apportId), (y) => y.kg))) : 0; };
  const ajouter = (sid) => { if (!sid) return; const L = sechChargesReste(db, sid, id); const ids = L.map((c) => c.apportId); setF((x) => ({ ...x, sechages: [...(x.sechages || []), { id: sid, kgPresses: '' }] })); setCh([...(f.charges || []).filter((c) => c.apportId && !ids.includes(c.apportId)), ...L.map((c) => ({ apportId: c.apportId, kg: String(c.kg) }))]); };
  const retirer = (i) => { const s = sechDe(db, F[i].id); const ids = sechCharges(s).map((c) => c.apportId); setF((x) => ({ ...x, sechages: F.filter((_, k) => k !== i), charges: (x.charges || []).filter((c) => !ids.includes(c.apportId)) })); };
  const maj = (i, v) => setF((x) => ({ ...x, sechages: F.map((y, k) => (k === i ? { ...y, kgPresses: v } : y)) })); const reste = P.filter((s) => !F.some((x) => x.id === s.id));
  return (<Group label="Raisins séchés (vin de paille)" champ="sechages" help="Les pesées gardent leurs kilos frais ; indiquez les kilos mis dans le pressoir après séchage."><div className="space-y-2" data-marc-sechages={F.length}>
    {F.map((x, i) => { const s = sechDe(db, x.id); const pp = s ? sechPoidsPropose(db, s, frais(x)) : null; return (<div key={x.id} className="grid items-start gap-2" style={{ gridTemplateColumns: 'minmax(0,3fr) minmax(110px,1.2fr) auto' }} data-marc-sechage={i}>
      <Field label="Séchage" champ={`sechages.${i}.id`}><div className="py-2 text-sm"><SechNum s={s || {}} />{s ? <span>{` · ${fmt(frais(x))} kg frais · ${fmt(Math.max(0, sechJours(s.date, f.date) || 0))} jour(s)`}</span> : null}</div></Field>
      <Field label="Kilos pressés" champ={`sechages.${i}.kgPresses`} help={pp ? <span>{`d’après le dernier contrôle : ${fmt(pp)} kg`}</span> : null}><NI value={x.kgPresses} unite="kg" onChange={(v) => maj(i, v)} disabled={lecture} placeholder={pp ? fmt(pp) : 'kg'} aria-label={`Kilos pressés ${i + 1}`} /></Field>
      {lecture ? <span /> : <Btn kind="danger" size="sm" className="mt-7" aria-label="Retirer ce séchage" onClick={() => retirer(i)}>✕</Btn>}</div>); })}
    {lecture || !reste.length ? null : <SI value="" onChange={ajouter} placeholder="＋ Presser des raisins séchés…" options={reste.map((s) => ({ value: s.id, label: `${s.numero || ''} · ${fmtDate(s.date)} · ${sechCharges(s).map((c) => sechPeseeTexte(db, c.apportId)).join(', ')}` }))} aria-label="Presser des raisins séchés" />}
    {oubli.length ? <div data-marc-sechage-oubli=""><Notice tone="warn">Une pesée chargée est encore au séchage : choisissez son séchage pour noter les kilos pressés.</Notice></div> : null}</div></Group>);
}
// composition d'un lot : séchages dont il vient
function SechLotTexte({ id }) {
  const { db, R } = useApp(); const L = useMemo(() => sechDuLot(db, R, id), [db, R, id]); if (!L.length) return null;
  return <div className="mt-3 grid gap-1 text-sm" data-lot-sechages={L.length}>{L.map((l, i) => <div key={i} className="flex flex-wrap items-center gap-2"><Chip tone="info">Raisins séchés</Chip><SechNum s={l.s} /><span>{`${fmt(l.frais)} kg frais → ${fmt(l.presses)} kg pressés`}</span>{l.jours !== null ? <span className="text-ink2">{`${fmt(l.jours)} jour(s) de séchage`}</span> : null}<span className="text-ink2">{`pressé le ${fmtDate(l.op.date)}`}</span></div>)}</div>;
}
