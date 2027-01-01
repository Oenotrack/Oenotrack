/* ============ DROITS : RAPPORTS SELON LE PROFIL, RETOUR EN ARRIÈRE SANS RENDRE D'ACCÈS (0.211.0-alpha.1) ============
   Restes de l'audit général (0.205) ; choix validé par l'exploitation (27/12/2026) : « rubriques retirées et dites ».
   - rapport de traçabilité : une rubrique que le profil ne permet pas de lire est retirée, et le papier l'écrit (« Rubriques non incluses ») ;
     un rapport déjà préparé pour un audit reste complet : il a été composé par une personne qui pouvait le lire.
   - retour à un point de restauration : les données reviennent, jamais les accès — comptes, profils, mots de passe, clés d'accès, sécurité et
     chiffrement de l'équipe restent ceux d'aujourd'hui (un compte retiré depuis ne redevient pas actif) ;
   - import d'une sauvegarde par un administrateur : tout vient du fichier, sauf les accès retirés ici depuis (34ka, 0.225) ;
   - reprise d'un dossier, import ou retour par une personne non administrateur : un seuil de conformité assoupli attend un administrateur.
   Rien de nouveau n'est écrit dans la base. */
const RT_BLOCS_DROITS = {
  essentiel: ['intrants'], cumul: ['intrants'], raisins: ['pressoir', 'ops'], operations: ['ops'], analyses: ['analyses'], conformite: ['intrants', 'analyses'], hygiene: ['hygiene'], contenants: ['cuverie'], documents: ['intrants', 'ops', 'analyses'],
  // 0.225 : mêmes règles que les rubriques de la fiche d'un lot (34h) ; sorties : comme la recherche d'un habillage
  lots: ['trace', 'ops'], composition: ['ops', 'trace', 'analyses', 'degustation'], reserves: ['ops', 'trace', 'registres'], sorties: ['degorgement', 'mise', 'trace', 'registres'],
};
// réserve de propriété des vendeurs : elle suit le droit « Contrats d'achat », dans le bloc comme dans les fiches
const rtProprieteLisible = (db, uid) => !securiteActive(db) || !uid || unLisible(db, uid, ['contrats']);
const rtBlocLisible = (db, uid, id) => { const M = RT_BLOCS_DROITS[id]; return !M || !securiteActive(db) || !uid || unLisible(db, uid, M); };
// → { blocs [lisibles], retires [{ id, label }] }
function rtBlocsSelonDroits(db, uid, blocs) {
  const L = rtBlocsNorm(blocs); const blocsOk = L.filter((id) => rtBlocLisible(db, uid, id));
  const retires = L.filter((id) => !blocsOk.includes(id)).map((id) => ({ id, label: rtBloc(id).court }));
  if (blocsOk.includes('reserves') && rpActif(db) && !rtProprieteLisible(db, uid)) retires.push({ id: 'propriete', label: 'Réserve de propriété des vendeurs' }); // 0.225
  return { blocs: blocsOk, retires };
}
const RT_DROITS_VIDE = 'Votre profil ne permet de lire aucune des rubriques choisies.';
const RT_DROITS_INTRANT = 'Votre profil ne permet pas de consulter les intrants : choisissez un autre point de départ.';
const rtNonInclusTexte = (rap) => (rap && Array.isArray(rap.nonInclus) && rap.nonInclus.length ? rap.nonInclus.map((x) => x.label).join(', ') : '');

/* ---------- retour à un point de restauration ---------- */
const RETOUR_CLES_GARDEES = ['utilisateurs', 'profils', 'settings.securite', 'settings.chiffrement'];
