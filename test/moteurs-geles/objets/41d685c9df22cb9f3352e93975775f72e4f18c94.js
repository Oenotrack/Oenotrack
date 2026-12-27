/* ============ DROITS : RAPPORTS SELON LE PROFIL, RETOUR EN ARRIÈRE SANS RENDRE D'ACCÈS (0.211.0-alpha.1) ============
   Restes de l'audit général (0.205) ; choix validé par l'exploitation (27/12/2026) : « rubriques retirées et dites ».
   - rapport de traçabilité : une rubrique que le profil ne permet pas de lire est retirée, et le papier l'écrit (« Rubriques non incluses ») ;
     un rapport déjà préparé pour un audit reste complet : il a été composé par une personne qui pouvait le lire.
   - retour à un point de restauration : les données reviennent, jamais les accès — comptes, profils, mots de passe, clés d'accès, sécurité et
     chiffrement de l'équipe restent ceux d'aujourd'hui (un compte retiré depuis ne redevient pas actif) ;
   - import d'une sauvegarde par un administrateur : tout vient du fichier, sauf qu'un compte désactivé ici depuis reste désactivé ;
   - reprise d'un dossier, import ou retour par une personne non administrateur : un seuil de conformité assoupli attend un administrateur.
   Rien de nouveau n'est écrit dans la base. */
const RT_BLOCS_DROITS = {
  essentiel: ['intrants'], cumul: ['intrants'], raisins: ['pressoir', 'ops'], operations: ['ops'], analyses: ['analyses'], conformite: ['intrants', 'analyses'], hygiene: ['hygiene'], contenants: ['cuverie'], documents: ['intrants', 'ops', 'analyses'],
};
const rtBlocLisible = (db, uid, id) => { const M = RT_BLOCS_DROITS[id]; return !M || !securiteActive(db) || !uid || unLisible(db, uid, M); };
// → { blocs [lisibles], retires [{ id, label }] }
function rtBlocsSelonDroits(db, uid, blocs) {
  const L = rtBlocsNorm(blocs); const blocsOk = L.filter((id) => rtBlocLisible(db, uid, id));
  return { blocs: blocsOk, retires: L.filter((id) => !blocsOk.includes(id)).map((id) => ({ id, label: rtBloc(id).court })) };
}
const RT_DROITS_VIDE = 'Votre profil ne permet de lire aucune des rubriques choisies.';
const RT_DROITS_INTRANT = 'Votre profil ne permet pas de consulter les intrants : choisissez un autre point de départ.';
const rtNonInclusTexte = (rap) => (rap && Array.isArray(rap.nonInclus) && rap.nonInclus.length ? rap.nonInclus.map((x) => x.label).join(', ') : '');

/* ---------- retour à un point de restauration ---------- */
const RETOUR_CLES_GARDEES = ['utilisateurs', 'profils', 'settings.securite', 'settings.chiffrement'];
/* ---------- import d'une sauvegarde par un administrateur : comptes désactivés ici depuis ---------- */
// av : base de l'appareil, g : base importée (modifiée) → noms des comptes gardés désactivés ; un administrateur au moins reste actif
function accesInactifsGarder(av, g, le) {
  if (!securiteActive(av) || !securiteActive(g)) return []; const noms = [];
  const A = new Map((av.utilisateurs || []).filter((u) => u && u.id).map((u) => [u.id, u]));
  const vise = (g.utilisateurs || []).filter((u) => { const a = u && A.get(u.id); return a && accesActif(u) && !accesActif(a) && a.identifiant === u.identifiant; });
  if (!vise.length) return []; const ids = new Set(vise.map((u) => u.id));
  const essai = { ...g, utilisateurs: g.utilisateurs.map((u) => (u && ids.has(u.id) ? { ...u, actif: false, retireLe: (A.get(u.id) || {}).retireLe || le || new Date().toISOString() } : u)) };
  if (!adminsActifs(essai).length) return []; g.utilisateurs = essai.utilisateurs; vise.forEach((u) => noms.push(u.nom || u.identifiant || u.id)); return noms;
}
