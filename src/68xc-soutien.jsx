/* Œnotrack — soutenir le projet (0.226.0-beta.1 ; demande de l’exploitation : « plus visuel et visible, sans imposer » ; choix validés :
   « carte douce », bas de page + présentation + Paramètres et « Comment faire ? », « jamais de rappel »). Rien n’est affiché tant qu’aucune
   adresse n’est écrite dans config.json › soutien. Rien ne s’ouvre ni ne s’affiche tout seul ; aucun montant, aucun objectif ; jamais imprimé. */
function useSoutien() { const lire = () => soutienDe(CLOUD_CONFIG_FICHIER); const [s, setS] = useState(lire); useEffect(() => { const h = () => setS(lire()); h(); window.addEventListener('oenotrack-config', h); return () => window.removeEventListener('oenotrack-config', h); }, []); return s; } // eslint-disable-line react-hooks/exhaustive-deps
// pied de page : petit bouton arrondi
function SoutienLien() {
  const s = useSoutien(); if (!s) return null;
  return <span data-soutien="lien"><a className="soutien-pied" href={s.adresse} target="_blank" rel="noopener noreferrer" title={s.hote}><span aria-hidden="true">🥂</span><span>Soutenir le projet</span></a></span>;
}
// présentation, Paramètres, « Comment faire ? » : la carte
function SoutienCarte({ className }) {
  const s = useSoutien(); if (!s) return null;
  return <aside className={`soutien-carte no-print ${className || ''}`} data-soutien="carte" aria-label="Soutenir le projet">
    <span className="soutien-rond" aria-hidden="true">🥂</span>
    <div className="soutien-mots"><b>Œnotrack est gratuit et le reste.</b><span>Si l’outil vous aide, vous pouvez offrir un verre au projet.</span><small><span>Don libre, sans droit ni fonction de plus, chez</span> <b translate="no">{s.nom}</b></small></div>
    <a className="btn soutien-btn" href={s.adresse} target="_blank" rel="noopener noreferrer" title={s.hote}>Soutenir le projet</a>
  </aside>;
}
