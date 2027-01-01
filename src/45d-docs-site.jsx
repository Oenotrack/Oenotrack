/* ============ DOCUMENTS JOINTS À UN ÉLÉMENT D'UN AUTRE SITE (1.0.0-beta.2) ============
   Une personne limitée à certains sites lit ces documents sans pouvoir en joindre, en renommer ni en retirer ; la raison est écrite. */
function useDocsSite(cible) {
  const { db, uid } = useApp(); const type = cible && cible.type; const id = cible && cible.id;
  return useMemo(() => (type && id && sitesLimite(db, uid) ? siteCitesRaison(db, uid, 'doc', { cible: { type, id } }) : ''), [db, uid, type, id]);
}
const DocsSiteRaison = ({ raison }) => (raison ? <p className="help" data-docs-site="">{raison}</p> : null);
