/* ============ PARAMÈTRE D'ANALYSE AJOUTÉ DEPUIS UN FORMULAIRE (0.216.0-alpha.1) ============
   « ＋ Paramètre » : choisit un paramètre de la liste de l'exploitation (ou en crée un, avec le droit de régler les paramètres).
   exclus : paramètres déjà affichés ; onAjout(id). Réception de moûts : op.analysesPlus = [ids], affichés pour tous les moûts de la réception. */
function ParametreAjout({ exclus, onAjout }) {
  const { db, secu, niveau } = useApp(); const [ouvert, setOuvert] = useState(false); const [cree, setCree] = useState(false);
  const peutCreer = !secu || niveau('params') === 'ecriture'; const deja = new Set(exclus || []);
  const L = (db.analysesParams || []).filter((p) => p && !deja.has(p.id)).sort((a, b) => frCompareNum(a.nom, b.nom));
  const choisir = (id) => { if (!id) return; onAjout(id); setOuvert(false); };
  return (<div className="mt-2" data-param-ajout={ouvert ? 'ouvert' : 'ferme'}>
    {!ouvert ? <Btn size="sm" onClick={() => setOuvert(true)} data-param-ajouter="">＋ Paramètre</Btn>
      : <div className="flex flex-wrap items-center gap-2"><div style={{ flex: '1 1 220px', maxWidth: 360 }} data-param-choix=""><SI search value="" onChange={choisir} placeholder="Choisir un paramètre…" aria-label="Paramètre à ajouter" options={L.map((p) => ({ value: p.id, label: `${p.nom}${p.unite ? ` (${p.unite})` : ''}` }))} /></div>
        {peutCreer ? <Btn size="sm" onClick={() => setCree(true)} data-param-creer="">Nouveau paramètre…</Btn> : null}
        <button type="button" className="linkish text-sm" onClick={() => setOuvert(false)}>Annuler</button></div>}
    {cree ? <ParamForm onClose={() => setCree(false)} onCree={choisir} /> : null}
  </div>);
}
