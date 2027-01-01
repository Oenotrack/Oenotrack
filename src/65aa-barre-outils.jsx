/* ============ BARRE D'OUTILS D'UNE LISTE (0.227.0-beta.1, audit d'ergonomie) ============ */
// Bureau : recherche et filtres à gauche, actions à droite, l'action principale en dernier ; quand la place manque, les actions passent ensemble à
// la ligne. Téléphone : l'action principale d'abord, puis la recherche, puis « Filtres et outils » repliés — la liste se voit sans défiler.
// filtresActifs : nombre de filtres en service, écrit dans le titre replié (un filtre oublié se voit).
function BarreOutils({ chercher, filtres, outils, principal, filtresActifs = 0, className, ...p }) {
  const tel = useTel();
  if (tel) return (<div className={cx('mb-3 barre-outils-tel', className)} {...p}>{principal}{chercher}{filtres || outils ? <RepliTel titre={`Filtres et outils${filtresActifs ? ` (${filtresActifs})` : ''}`} data-outils-tel="">{filtres}{outils}</RepliTel> : null}</div>);
  return (<div className={cx('mb-3 barre-outils', className)} {...p}><div className="barre-outils-g">{chercher}{filtres}</div>{outils || principal ? <div className="barre-outils-d">{outils}{principal}</div> : null}</div>);
}
