/* ============ MODÈLES DE FICHES : EXPORTER, IMPORTER (0.219.0-alpha.1, audit L6b-18) ============
   À réaliser & fiches › Modèles de fiches. Le fichier déposé est revu ligne par ligne (à ajouter, à remplacer, identique) ; rien n'est
   changé avant « Importer ». Moteur : 16jpa-modeles-fiches-echange.js (revue et enregistrement de 16jp). */
function ModelesFichesEchange() {
  const { db, toast } = useApp(); const lect = useLectureSeule('technique'); const verifier = useGarde(); const ref = useRef(null); const [revue, setRevue] = useState(null); const n = (db.modelesFiches || []).filter((t) => t && t.id && t.titre).length;
  const exporter = async () => { const x = modelesFichesExporter(db); if (!x.ok) { toast(x.msg, 'warn'); return; } const nom = `modeles-de-fiches-${todayISO()}.json`; const r = await saveFile(nom, new Blob([JSON.stringify(x.data, null, 2)], { type: 'application/json' }), 'application/json'); if (r && r.ok) toast(`Modèles exportés : ${nom}.`); };
  const onFile = async (e) => { const f0 = e.target.files && e.target.files[0]; e.target.value = ''; if (!f0) return; const [f] = await verifier([f0], 'codification'); if (!f) return;
    let t = ''; try { t = await lectureFichier(f); } catch (er) { toast('Ce fichier ne contient pas de modèles de fiches d’Œnotrack.', 'bad'); return; }
    const r = modelesFichesLire(db, t); if (!r.ok) { toast(r.msg, 'bad'); return; } setRevue({ ...r, nom: f.name }); };
  return (<div className="mb-3 flex flex-wrap items-center gap-2" data-modeles-echange={n}>
    <Btn size="sm" onClick={exporter} disabled={!n} title={n ? 'Vos modèles personnalisés, à reprendre dans une autre exploitation' : 'Aucun modèle personnalisé pour l’instant'} data-modeles-exporter="">⬇ Exporter mes modèles</Btn>
    {lect ? null : <><Btn size="sm" onClick={() => ref.current && ref.current.click()} data-modeles-importer="">⬆ Importer des modèles…</Btn><input ref={ref} type="file" accept=".json,application/json" className="hidden" onChange={onFile} aria-label="Fichier des modèles de fiches à importer" data-modeles-fichier="" /></>}
    <PorteeReglage p="equipe" />
    {revue ? <ModelesFichesRevue r={revue} onClose={() => setRevue(null)} /> : null}
  </div>);
}
function ModelesFichesRevue({ r, onClose }) {
  const { db, toast } = useApp(); const act = useActFiche(); const L = useMemo(() => catalogueAnalyser(db, r.data).filter((l) => l.kind === 'fiche'), [db, r]);
  const [coches, setCoches] = useState(() => new Set(L.filter((l) => l.coche).map((l) => l.cle))); const basc = (cle) => setCoches((x) => { const y = new Set(x); if (y.has(cle)) y.delete(cle); else y.add(cle); return y; });
  const actif = (l) => l.action === 'ajout' || l.action === 'remplacement'; const n = L.filter((l) => actif(l) && coches.has(l.cle)).length; const T = { ajout: ['à ajouter', 'ok'], remplacement: ['remplace le vôtre', 'warn'], identique: ['identique', undefined] };
  const importer = () => { const x = act((d) => catalogueImporter(d, r.data, [...coches]), null); if (x && x.ok) { toast(`Modèles de fiches importés : ${x.fiches}.`); onClose(); } return x; };
  return (<FormSheet wide title="Importer des modèles de fiches" sub={`Fichier « ${r.nom} » : cochez ce qui doit être ajouté ou remplacé. Rien n’est changé avant « Importer ».`} onClose={onClose} onSave={importer} saveLabel={`Importer (${n})`} disabled={!n}>
    <div data-modeles-revue={L.length}>{L.map((l) => (<div key={l.cle} className="flex flex-wrap items-center gap-2 py-1" data-modeles-ligne={l.id} data-modeles-action={l.action}>
      <Check checked={actif(l) && coches.has(l.cle)} disabled={!actif(l)} onChange={() => basc(l.cle)} label={<span translate="no">{l.label}</span>} />{T[l.action] ? <Chip tone={T[l.action][1]}>{T[l.action][0]}</Chip> : null}
      {r.sansOp[l.id] ? <span className="text-sm text-ink2" data-modeles-sans-op=""><span>Opération absente d’ici : le modèle arrive sans ce lien.</span> <span translate="no">{r.sansOp[l.id].join(', ')}</span></span> : null}</div>))}
      {r.ecartes ? <p className="help" data-modeles-ecartes={r.ecartes}>{`${r.ecartes} modèle(s) illisible(s) laissé(s) de côté.`}</p> : null}</div>
  </FormSheet>);
}
