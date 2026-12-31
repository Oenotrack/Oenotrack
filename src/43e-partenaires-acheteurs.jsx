/* ============ FICHE D'UN PARTENAIRE : ACHETEUR, CAF INDIVIDUELLE (0.216.0-alpha.1) ============
   Moteur : 31g-partenaires-acheteurs.js, 31h-partenaires-cafi.js. Rôles d'acheteur (moûts, vins clairs, flacons), autres noms écrits dans les
   expéditions, CAF individuelle et ses livraisons, ce que l'acheteur a reçu. Aucun prix. */
function AchatsChamps({ f, set }) {
  const regler = (k, v) => set('achats', v ? uniq([...(f.achats || []), k]) : (f.achats || []).filter((x) => x !== k));
  return (<div className="mt-2 flex flex-wrap gap-x-6 gap-y-1" data-partenaire-achats="">{ACHATS_ROLES.map(([k, l]) => <span key={k} data-partenaire-achat={k}><Check checked={(f.achats || []).includes(k)} onChange={(v) => regler(k, v)} label={l} /></span>)}</div>);
}
// autres noms écrits à la main dans les expéditions et qui désignent ce partenaire
function NomsEcritsChamps({ id, f, set }) {
  const { db } = useApp(); const [t, setT] = useState(''); const L = f.nomsEcrits || []; const sans = useMemo(() => acheteurNomsSansFiche(db), [db.ops, db.habillages, db.apporteurs]);
  const vus = new Set([f.nom, ...L].map(nomPlie)); const P = sans.filter((x) => !vus.has(nomPlie(x.nom)) && ((id && x.propose === id) || (nomProche(f.nom) && nomProche(x.nom) === nomProche(f.nom))));
  const ajouter = (n) => { const x = String(n || '').replace(/\s+/g, ' ').trim(); if (x && !vus.has(nomPlie(x))) set('nomsEcrits', [...L, x]); setT(''); };
  if (!(f.achats || []).length && !L.length && !P.length) return null;
  return (<Group label="Autres noms écrits (facultatif)" champ="nomsEcrits" help="Écrits à la main dans les sorties, les mises en carton et les expéditions : ils désignent ce partenaire. Les saisies ne sont pas modifiées."><div className="space-y-2" data-noms-ecrits={L.length}>
    {L.length ? <div className="flex flex-wrap gap-1.5">{L.map((n) => <span key={n} className="chip" style={{ gap: 6 }}><span translate="no">{n}</span><button type="button" className="linkish" aria-label={`Retirer ${n}`} onClick={() => set('nomsEcrits', L.filter((x) => x !== n))}>✕</button></span>)}</div> : null}
    <div className="flex gap-1"><TI value={t} onChange={setT} aria-label="Autre nom écrit" maxLength={200} placeholder="ex. Caves Dupont Reims" data-nom-ecrit="" onKeyDown={(e) => { if (e.key === 'Enter' && t.trim()) { e.preventDefault(); ajouter(t); } }} /><Btn size="sm" disabled={!t.trim()} onClick={() => ajouter(t)} data-nom-ecrit-ajouter="">Ajouter</Btn></div>
    {P.length ? <div className="flex flex-wrap items-center gap-1.5 text-sm" data-noms-proposes={P.length}><span className="text-ink2">Noms proches déjà écrits :</span>{P.map((x) => <button key={x.nom} type="button" className="chip" onClick={() => ajouter(x.nom)} title="Relier ce nom à ce partenaire"><span>＋</span> <span translate="no">{x.nom}</span></button>)}</div> : null}
  </div></Group>);
}
// CAF individuelle : années, compte de propriété proposé (jamais imposé), livraisons et lots
function CafiChamps({ id, f, set }) {
  const { db } = useApp(); const [voir, setVoir] = useState(false); const a = id ? (db.apporteurs || []).find((x) => x && x.id === id) : null; const c = f.cafi || {};
  if (!profilAChampagne(db) && !c.actif && !(a && a.cafi)) return null; const maj = (p) => set('cafi', { ...c, ...p }); const client = !!(f.compte && f.compte.client);
  return (<Group label="CAF individuelle (CAFI)" champ="cafi" help={c.actif ? CAFI_VERIFIER : CAFI_AIDE}><div className="space-y-2" data-cafi-champs={c.actif ? 'oui' : 'non'}>
    <Check checked={!!c.actif} onChange={(v) => maj(v ? { actif: true, depuis: c.depuis || caCampagneDe(todayISO()) } : { actif: false })} label={<span data-cafi-coche="">Livre ses raisins en CAF individuelle</span>} />
    {c.actif ? <><p className="help">{CAFI_AIDE}</p>
      <G><Field label="Depuis les vendanges" champ="cafi.depuis" help="Les vendanges d’avant ne changent pas."><TI value={c.depuis == null ? '' : String(c.depuis)} onChange={(v) => maj({ depuis: v })} inputMode="numeric" maxLength={4} aria-label="Depuis les vendanges" data-cafi-depuis="" /></Field>
        <Field label="Jusqu’aux vendanges (facultatif)" champ="cafi.jusqua"><TI value={c.jusqua == null ? '' : String(c.jusqua)} onChange={(v) => maj({ jusqua: v })} inputMode="numeric" maxLength={4} aria-label="Jusqu’aux vendanges" data-cafi-jusqua="" /></Field></G>
      {client ? null : pcActif(db) ? <div className="flex flex-wrap items-center gap-2 text-sm" data-cafi-compte="proposer"><span>Ses vins restent à lui : vous pouvez en tenir le compte.</span><Btn size="sm" onClick={() => set('compte', { ...(f.compte || {}), client: true, relation: (f.compte && f.compte.relation) || 'facon' })} data-cafi-compte-ouvrir="">Tenir son compte de propriété</Btn></div>
        : <p className="help" data-cafi-compte="option">Ses vins restent à lui : pour en tenir le compte, activez les comptes de propriété dans Paramètres › Partenaires.</p>}
    </> : null}
    {id && cafiDe(a) ? <Btn size="sm" onClick={() => setVoir(true)} data-cafi-voir="">Ses livraisons et ses lots…</Btn> : null}
    {voir ? <CafiSheet pid={id} onClose={() => setVoir(false)} /> : null}
  </div></Group>);
}
// ce que ce partenaire a reçu (résumé de la fiche) : même droit de lecture que la traçabilité
function AcheteurResume({ pid }) {
  const { db, R, uid, setTab } = useApp(); const lisible = unLisible(db, uid, ACHETEURS_DROITS); const T = useMemo(() => (lisible ? acheteurTotaux(acheteurLivraisons(db, R, { pid })) : { n: 0 }), [db, R, pid, lisible]);
  if (!T.n) return null;
  return (<div className="rounded-md border border-line p-2 text-sm" data-acheteur-resume={T.n}><div className="lbl">Ce qu’il a reçu</div>
    <div className="flex flex-wrap gap-x-4"><span>{`${fmt(T.n)} livraison(s)`}</span>{T.volL ? <span className="num">{fmtL(T.volL)}</span> : null}{T.nb ? <span className="num">{`${fmt(T.nb)} flacon(s)`}</span> : null}{T.cartons ? <span className="num">{`${fmt(T.cartons)} carton(s)`}</span> : null}<span>{`dernière le ${fmtDate(T.derniere)}`}</span></div>
    {unLisible(db, uid, ['trace']) ? <button type="button" className="linkish mt-1" onClick={() => setTab('trace', 'acheteur', pid)} data-acheteur-voir="">Voir ses lots et ses livraisons ›</button> : null}</div>);
}
