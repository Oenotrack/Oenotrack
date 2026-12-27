/* ============ CONFORT DE SAISIE : INTERFACE (0.212.0-alpha.1) ============
   Règles : 34k-confort-saisie.js.
   - useSupprJour : « Supprimer » proposé pour cette saisie ? par le profil, ou parce que la personne l'a faite aujourd'hui (jamais montré pour être refusé) ;
   - CsDejaFait : « Déjà fait aujourd'hui sur cette cuve » dans les formulaires propres (mutage, encuvage, écoulage, cuve close, mise). */
function useSupprJour() { const { db, uid } = useApp(); return (k, x) => !!x && sjElPermis(db, k, x, uid).ok; }
// forme : mutage | encuvage | ecoulage | presse | cuve_close | mise ; sousType : une étape précise (cuve close) ; conts : cuves visées (vides ignorées)
function CsDejaFait({ forme, sousType, date, conts, sauf }) {
  const { db } = useApp(); const C = uniq((conts || []).filter(Boolean)); const S = [].concat(sauf || []).filter(Boolean); const cle = JSON.stringify([forme, sousType || '', date, C, S]);
  const L = useMemo(() => csDejaFait(db, getR(db), { forme, sousType, date, conts: C, sauf: S }), [db, cle]); // eslint-disable-line react-hooks/exhaustive-deps
  return <DejaFaitListe L={L} date={date} tone={sousType === 'suivi_cuve_close' ? 'info' : 'warn'} plusieurs={C.length > 1} />;
}
