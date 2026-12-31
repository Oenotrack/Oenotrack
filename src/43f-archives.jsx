/* ============ ARCHIVER UN PARTENAIRE OU UN FOURNISSEUR : ÉCRANS (0.216.0-alpha.1) ============
   Moteur : 31i-archives-fiches.js. Une seule fenêtre pour toute l'application (ArchiveHote, dans App) : ouverte par « Archiver… » (menu d'une
   ligne, fiche), par une suppression refusée, ou par une saisie qui cite un fournisseur archivé (« Remettre » puis la saisie reprend). */
let ARCHIVE_OUVRIR = null;
const archiveOuvrir = (x) => { if (!ARCHIVE_OUVRIR || !x) return false; ARCHIVE_OUVRIR(x); return true; };
// refus d'une modification (act) qui propose une suite : vrai si la fenêtre s'ouvre (le refus y est écrit), faux sinon (message ordinaire)
const archiveProposer = (r, reprendre) => { const a = r && r.archive; if (!a || (a.quoi === 'remettre' && !a.suite)) return false; return archiveOuvrir({ ...a, refus: r.msg, reprendre }); };
const useArchiveEcrit = (d) => { const D = useContext(DroitCtx); const p = d === 'partenaires' || d === CT_DOMAINE; const f = useFdLecture(p ? 'intrants' : d); return p ? D.ecrit('params') : !f; };
const archiveMots = (d) => (d === CT_DOMAINE ? { fait: 'Centre archivé.', remis: 'Centre remis dans les listes.' } : d === 'partenaires' ? { fait: 'Partenaire archivé.', remis: 'Partenaire remis dans les listes.' } : { fait: 'Fournisseur archivé.', remis: 'Fournisseur remis dans les listes.' });
function useArchiveRemettre() { const { act, uid } = useApp(); return (d, id) => act((x) => archiveRemettre(x, d, id, { uid }), archiveMots(d).remis); }

function ArchiveHote() {
  const [x, setX] = useState(null); useEffect(() => { ARCHIVE_OUVRIR = setX; return () => { ARCHIVE_OUVRIR = null; }; }, []); const fermer = () => setX(null);
  return !x ? null : x.quoi === 'remettre' ? <ArchiveRemettreSheet key={`r${x.id}`} {...x} onClose={fermer} /> : <ArchiverSheet key={`a${x.id}`} {...x} onClose={fermer} />;
}
function ArchiverSheet({ domaine, id, refus, onClose }) {
  const { db, uid } = useApp(); const act = useActFiche(); const [motif, setMotif] = useState(''); const f = archiveFiche(db, domaine, id); const L = useMemo(() => archiveEnCours(db, domaine, id), [db, domaine, id]); if (!f) return null; const n = archiveFiches(db, domaine, id).length;
  const ok = () => { const r = act((d) => archiver(d, domaine, id, { motif, uid }), archiveMots(domaine).fait); if (r && r.ok) onClose(); };
  return (<Sheet title={`Archiver « ${f.nom} » ?`} onClose={onClose} footer={<><Btn onClick={onClose} data-archiver-non="">Annuler</Btn><Btn kind="primary" onClick={ok} data-archiver-ok="">Archiver</Btn></>}>
    <div className="space-y-3" data-archiver={id} data-archiver-encours={L.length}>
      {refus ? <div data-archiver-refus=""><Notice tone="warn" title="Cette fiche ne peut pas être supprimée"><div>{refus}</div><div>Vous pouvez l’archiver.</div></Notice></div> : null}
      <p className="text-sm">Cette fiche ne sera plus proposée dans les saisies ni montrée dans la liste. Son historique, les registres et les rapports ne changent pas. Vous pourrez la remettre à tout moment.</p>
      {n > 1 ? <p className="text-sm" data-archiver-commune={n}>Marque commune : elle est archivée dans toutes vos listes.</p> : null}
      {L.length ? <Notice tone="warn" title="Encore en cours"><ul className="list-disc pl-5">{L.map((x) => <li key={`${x.domaine || ''}${x.k}`} data-archiver-cours={x.k}><span>{x.texte}</span>{x.detail ? <span translate="no">{` : ${x.detail}`}</span> : null}{x.domaine ? <span className="text-ink2">{' · '}<span>{(fdDomaineDef(x.domaine) || [])[1]}</span></span> : null}</li>)}</ul><div className="mt-1">Rien n’est arrêté : tout cela continue.</div></Notice> : <p className="text-sm text-ink2" data-archiver-rien="">Rien n’est en cours avec cette fiche.</p>}
      <p className="help">Les rappels de certificat à renouveler et de certification bio à revérifier s’arrêtent tant que la fiche est archivée.</p>
      <Field label="Motif (facultatif)" champ="motif"><TI value={motif} onChange={setMotif} maxLength={ARCHIVE_MOTIF_MAX} placeholder="ex. a cessé son activité" aria-label="Motif de l’archivage" data-archiver-motif="" /></Field>
    </div>
  </Sheet>);
}
function ArchiveRemettreSheet({ domaine, id, refus, reprendre, onClose }) {
  const { db } = useApp(); const remettre = useArchiveRemettre(); const f = archiveFiche(db, domaine, id); if (!f) return null;
  const ok = () => { const r = remettre(domaine, id); if (r && r.ok) { onClose(); if (reprendre) reprendre(); } };
  return (<Sheet title={`Remettre « ${f.nom} » ?`} onClose={onClose} footer={<><Btn onClick={onClose}>Annuler</Btn><Btn kind="primary" onClick={ok} data-archive-remettre-ok="">Remettre la fiche</Btn></>}><div className="space-y-2" data-archive-remettre-fiche={id}>{refus ? <p>{refus}</p> : null}{reprendre ? <p className="help">Votre saisie reprendra ensuite.</p> : null}</div></Sheet>);
}

/* ---------- morceaux posés dans les écrans ---------- */
const ArchiveChip = ({ f }) => (estArchive(f) ? <Chip className="ml-1" data-archive-chip={f.id}>archivé</Chip> : null);
// menu « ⋯ » d'une ligne
function ArchiveMenuItem({ domaine, f, fermer }) {
  const remettre = useArchiveRemettre(); if (!f) return null;
  return estArchive(f) ? <MenuItem ic="↺" onClick={() => { fermer(); remettre(domaine, f.id); }} data-archive-remettre={f.id}>Remettre</MenuItem> : <MenuItem ic="📦" onClick={() => { fermer(); archiveOuvrir({ quoi: 'archiver', domaine, id: f.id }); }} data-archive-archiver={f.id}>Archiver…</MenuItem>;
}
// haut d'une fiche : état et geste ; geste={false} : l'état seulement
function ArchiveBloc({ domaine, id, geste = true }) {
  const { db } = useApp(); const remettre = useArchiveRemettre(); const ecrit = useArchiveEcrit(domaine); const f = id ? archiveFiche(db, domaine, id) : null; if (!f) return null; const a = f.archive;
  if (!estArchive(f)) return geste && ecrit ? <div data-archive-bloc="non"><Btn size="sm" onClick={() => archiveOuvrir({ quoi: 'archiver', domaine, id })} data-archive-fiche-archiver={id}>📦 Archiver…</Btn></div> : null; const qui = a.par ? utilisateurNom(db, a.par) : '';
  return (<div data-archive-bloc="oui"><Notice tone="info" title="Fiche archivée"><div><span>{`Archivée le ${fmtDate(ecrJour(a.le))}.`}</span>{qui ? <span translate="no">{` ${qui}`}</span> : null}{a.motif ? <span>{' '}<span>Motif :</span> <span translate="no">{a.motif}</span></span> : null}</div><div>Elle n’est plus proposée dans les saisies ; ses rappels sont arrêtés.</div>
    {ecrit ? <Btn size="sm" kind="primary" className="mt-2" onClick={() => remettre(domaine, id)} data-archive-fiche-remettre={id}>↺ Remettre la fiche</Btn> : null}</Notice></div>);
}
// nom tapé qui est celui d'une fiche archivée : proposer de la remettre au lieu d'en créer une autre
function ArchiveNomAvis({ domaine, nom, id, archiveId, onRemis }) {
  const { db } = useApp(); const remettre = useArchiveRemettre(); const ecrit = useArchiveEcrit(domaine); const f = archiveId ? archiveFiche(db, domaine, archiveId) : archiveDeNom(db, domaine, nom, id); if (!f || !estArchive(f)) return null;
  return (<div className="mt-1 rounded-md border border-line p-2 text-sm" role="status" data-archive-nom={f.id}><span translate="no">{f.nom}</span>{' '}<span>: cette fiche est archivée.</span>{ecrit ? <Btn size="sm" className="ml-2" onClick={() => { const r = remettre(domaine, f.id); if (r && r.ok && onRemis) onRemis(f.id); }} data-archive-nom-remettre={f.id}>↺ La remettre</Btn> : null}</div>);
}
function ArchivesBascule({ domaine, voir, setVoir }) {
  const { db } = useApp(); const n = archivesNb(db, domaine);
  return <span className="inline-flex flex-wrap gap-2">{n ? <Btn size="sm" onClick={() => setVoir(!voir)} aria-pressed={voir ? 'true' : 'false'} data-archives-voir={n}>{voir ? `Masquer les archivés (${n})` : `Voir les archivés (${n})`}</Btn> : null}<ArchiverPlusieursBtn domaine={domaine} />{/* 0.222 */}</span>;
}
