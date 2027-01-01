/* ============ PARTENAIRES, LES SUITES : ÉCRANS (0.222) ============
   Moteur : 31k-partenaires-suites.js. CAF individuelle sur les tickets et les relevés, avertissement de mélange, case du compte de vins confiés
   d'un pressurage, bon de pressoir d'un marc pressé ailleurs, plusieurs fiches archivées à la fois, fiche reconnue du destinataire. */

/* ---------- papiers remis à l'apporteur ---------- */
function CafiTicketMention({ o }) { const { db } = useApp(); return cafiPesee(db, o) ? <p className="bon-ligne" data-ticket-cafi=""><b>{CAFI_TICKET}</b></p> : null; }
const CafiCourt = () => <>{' · '}<span data-cafi-court="">CAF individuelle</span></>;
const CafiChargeMention = ({ a }) => { const { db } = useApp(); return cafiPesee(db, a) ? <CafiCourt /> : null; };
// relevé d'apports : ce qui est en CAF individuelle, dit à part
function CafiReleveNote({ c }) {
  if (!c.ids.size) return null; const Q = [c.kg > 0 ? `${fmt(c.kg, 0)} kg` : '', c.volL > 0 ? fmtL(c.volL) : ''].filter(Boolean).join(' · ');
  return (<div data-ca-releve-cafi={c.ids.size}><p><b><span>Dont en CAF individuelle :</span>{' '}<span className="num">{Q}</span></b></p><p className="muted">Ces raisins et ces moûts ne sont pas vendus : ils restent à l’apporteur.</p></div>);
}

/* ---------- mélange avec du vin d'un autre propriétaire : un avertissement, jamais un refus ---------- */
function CafiMelangeAvis({ specs, R }) {
  const { db } = useApp(); const L = useMemo(() => { try { return cafiMelanges(db, R, specs); } catch (e) { return []; } }, [db, R, ...(specs || [])]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!L.length) return null; const Codes = ({ L: C }) => <b translate="no">{C.slice(0, 6).map((k) => (/^(pesée n° .+|ce marc|cette vendange|ce vin|moût n° \d+)$/.test(k) ? hygTr(k) : k)).join(', ')}{C.length > 6 ? '…' : ''}</b>;
  return (<div data-cafi-melange={L.length}><Notice tone="warn" title="CAF individuelle : mélange avec du vin d’un autre propriétaire">
    <ul className="list-disc pl-5">{L.map((g) => <li key={`${g.quoi}${g.cid}`} data-cafi-melange-quoi={g.quoi}>{g.quoi === 'cuve' ? <><b translate="no">{contName(db, g.cid)}</b>{' : '}</> : g.quoi === 'marc' ? <><span>Dans ce marc</span>{' : '}</> : g.quoi === 'vendange' ? <><span>Dans cette vendange</span>{' : '}</> : null}
      {g.clients.map((c, i) => <React.Fragment key={c.pid}>{i ? ' ; ' : ''}<span>ce qui appartient à</span> <b translate="no">{c.nom}</b>{c.siens.length ? <>{' ('}<Codes L={c.siens} />{')'}</> : null}</React.Fragment>)}{g.clients.length < 2 && g.autres.length ? <> <span>rejoint</span> <Codes L={g.autres} /></> : null}</li>)}</ul>
    <div className="mt-1">Ces vins ne pourront plus être séparés. Assurez-vous de son accord, et notez ce qui revient à chacun (Registres › Vins de vos clients).</div>
    <div className="help">L’enregistrement reste possible.</div></Notice></div>);
}
// carnet de pressoir : état des cuves à la date du marc, sans lui
function CafiMarcAvis({ spec, date, id }) { const { db } = useApp(); const Rd = useRd(db, date, id); return spec ? <CafiMelangeAvis specs={[spec]} R={Rd} /> : null; }

/* ---------- compte de vins confiés : pressurage d'un partenaire en CAF individuelle ---------- */
// partenaires en CAF individuelle dont le compte n'est pas ouvert : dit, jamais ouvert d'office
function CafiSansCompte({ L }) {
  if (!L.length) return null;
  return <p className="help" data-cafi-sans-compte={L.length}><span translate="no">{L.map((x) => x.nom).join(', ')}</span> : <span>en CAF individuelle, sans compte de vins confiés. Pour le tenir, ouvrez-le depuis sa fiche (Paramètres › Partenaires).</span></p>;
}
function CafiCompteCase({ type, f, upd, old, lecture, encuvage }) {
  const { db } = useApp(); const P = useMemo(() => (pcActif(db) ? cafiPartenairesSaisie(db, type, f, type === 'entree_mout' ? moutOnglets(f) : []) : []), [db, type, f.charges, f.pressages, f.partenaires, f.apporteurId, f.date]); // eslint-disable-line react-hooks/exhaustive-deps
  const sans = P.filter((x) => !x.client); const C = P.filter((x) => x.client); if (type !== 'pressurage') return <CafiSansCompte L={sans} />; if (!P.length) return null;
  const coche = pcCaseCochee(f, old); const AC = old && !old.compte ? pcApresMouvs(db, 'op', old.id) : []; if (AC.length) return null; // relié après coup : dit par PcCompteCase
  return (<>{C.length ? <div className="rounded-md border border-line p-2" data-champ="compte" data-pc-op-compte={coche ? 'oui' : 'non'}>
    <Check checked={coche} disabled={!!lecture} onChange={(v) => upd({ compte: { actif: v } })} label={<span data-pc-op-compte-case=""><span>Mettre au compte de</span> <b translate="no">{C.map((p) => p.nom).join(', ')}</b></span>} />
    {encuvage ? <span className="help block" data-pc-encuvage="">Sa vendange entre à son compte (« Confié ») au volume estimé de la cuve, d’après les kilos mis en cuve. Après l’écoulage et le pressurage des marcs, le report au vin de goutte et de presse vous est proposé dans Registres › Vins de vos clients ; un écart avec le volume estimé s’y corrige par un ajustement.</span> : <span className="help block">Ses moûts de cuvée et de taille entrent à son compte (« Confié »), d’après les kilos chargés ; rebêches, lies et bourbes n’y entrent pas. Le mouvement suit ce marc : corrigé ou retiré avec lui.</span>}
  </div> : null}<CafiSansCompte L={sans} /></>);
}

/* ---------- pressé chez un tiers : bon de pressoir d'un marc ---------- */
// docs : { cible, locked, vus, pieces, setPieces } de la réception de moûts
function CtMarcDocs({ docs, tab, marc, rang }) {
  if (!docs || !docs.setPieces) return null; const filtre = (d) => d.marcId === marc.id && d.partId === tab; const extra = { partId: tab, marcId: marc.id }; const n = ctMarcDocs(docs.vus, tab, marc.id).length; const nom = `Bon de pressoir du marc ${rang}`;
  return (<details className="text-sm" data-marc-docs={marc.id} data-marc-docs-n={n}><summary className="cursor-pointer"><span>📎</span> <span>Bon de pressoir de ce marc</span> <span className="text-ink2">({n})</span></summary><div className="mt-2">
    {docs.cible ? <DocsPanel cible={docs.cible} kind="op" locked={docs.locked} filtre={filtre} extra={extra} inputLabel={nom} catDefaut="pressoir" /> : <DocsAttente items={docs.pieces} onChange={docs.setPieces} filtre={filtre} extra={extra} inputLabel={nom} catDefaut="pressoir" />}</div></details>);
}

/* ---------- archiver plusieurs fiches ---------- */
function ArchiverPlusieursBtn({ domaine }) {
  const { db } = useApp(); const ecrit = useArchiveEcrit(domaine); const [ouvert, setOuvert] = useState(false); const n = archiveListe(db, domaine).filter((x) => !estArchive(x)).length; if (!ecrit || (n < 2 && !ouvert)) return null;
  return <><Btn size="sm" onClick={() => setOuvert(true)} data-archiver-plusieurs="">📦 Archiver plusieurs fiches…</Btn>{ouvert ? <ArchiverPlusieursSheet domaine={domaine} onClose={() => setOuvert(false)} /> : null}</>;
}
function ArchiverPlusieursSheet({ domaine, onClose }) {
  const { db, uid } = useApp(); const act = useActFiche(); const [S, setS] = useState([]); const [q, setQ] = useState(''); const [motif, setMotif] = useState(''); const [cours, setCours] = useState({});
  const L = useMemo(() => archiveListe(db, domaine).filter((x) => !estArchive(x)).sort((a, b) => frCompareNum(a.nom || '', b.nom || '')), [db, domaine]); const D = useMemo(() => archiveDernieres(db, domaine), [db, domaine]);
  const vus = L.filter((x) => !q.trim() || norm(x.nom).includes(norm(q.trim()))); const montres = vus.slice(0, 200); const choisies = L.filter((x) => S.includes(x.id));
  // ce qui est en cours n'est cherché que pour les fiches cochées
  const cocher = (id, oui) => { setS((s) => (oui ? uniq([...s, id]) : s.filter((y) => y !== id))); if (oui && !cours[id]) setCours((c) => ({ ...c, [id]: archiveEnCours(db, domaine, id) })); };
  const encours = choisies.filter((x) => (cours[x.id] || []).length);
  const ok = () => { const r = act((d) => archiverPlusieurs(d, domaine, S, { motif, uid }), 'Fiches archivées.'); if (r && r.ok) onClose(); };
  return (<Sheet title="Archiver plusieurs fiches" onClose={onClose} footer={<><Btn onClick={onClose}>Annuler</Btn><Btn kind="primary" onClick={ok} disabled={!S.length} data-archiver-plusieurs-ok="">{`Archiver (${S.length})`}</Btn></>}>
    <div className="space-y-3" data-archiver-plusieurs-choix={S.length}>
      <p className="text-sm">Ces fiches ne seront plus proposées dans les saisies ni montrées dans la liste. Leur historique, les registres et les rapports ne changent pas. Vous pourrez les remettre une par une.</p>
      <TI value={q} onChange={setQ} placeholder="Rechercher un nom…" aria-label="Rechercher une fiche à archiver" data-archiver-recherche="" />
      <Group label="Fiches" champ="fiches"><div className="max-h-72 divide-y divide-[var(--line)] overflow-y-auto rounded-md border border-line" data-archiver-fiches={vus.length}>{montres.map((x) => (
        <div key={x.id} className="px-2 py-1.5 text-sm" data-archiver-fiche={x.id}><Check checked={S.includes(x.id)} onChange={(v) => cocher(x.id, v)} label={<><b translate="no">{x.nom}</b> <span className="text-xs text-ink2">{D[x.id] ? `dernière saisie le ${fmtDate(D[x.id])}` : domaine === 'hygiene' || domaine === 'maintenance' ? '' : 'jamais cité dans une saisie'}</span></>} />
          {S.includes(x.id) && (cours[x.id] || []).length ? <ul className="ml-7 list-disc pl-4 text-xs text-warn" data-archiver-fiche-cours={cours[x.id].length}>{cours[x.id].map((c) => <li key={`${c.domaine || ''}${c.k}`}><span>{c.texte}</span>{c.detail ? <span translate="no">{` : ${c.detail}`}</span> : null}</li>)}</ul> : null}</div>))}
        {vus.length > montres.length ? <p className="help p-2">{`${vus.length - montres.length} autre(s) fiche(s) : précisez la recherche.`}</p> : null}{!vus.length ? <p className="help p-2">Aucune fiche ne correspond.</p> : null}</div></Group>
      {encours.length ? <Notice tone="warn" title="Encore en cours"><span>{`${encours.length} fiche(s) cochée(s) servent encore. Rien n’est arrêté : tout cela continue.`}</span></Notice> : null}
      <Field label="Motif (facultatif)" champ="motif" help="Le même pour toutes les fiches cochées."><TI value={motif} onChange={setMotif} maxLength={ARCHIVE_MOTIF_MAX} placeholder="ex. a cessé son activité" aria-label="Motif de l’archivage" /></Field>
    </div>
  </Sheet>);
}

/* ---------- destinataire d'une expédition : la fiche reconnue ---------- */
function DestFicheNote({ texte, garde }) {
  const { db } = useApp(); const t = String(texte || '').trim(); const p = useMemo(() => (t ? destFiche(db, { destinataire: t, destRef: garde }) : null), [db.apporteurs, t, garde]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!p) return null; const I = destIdentite(p);
  return <p className="help" data-dest-fiche={p.id}><span>Fiche du partenaire reconnue :</span> <b translate="no">{archNom(p)}</b>{I ? <span translate="no">{` · ${I}`}</span> : null}</p>;
}
