/* ============ AVIS AU-DESSUS DE « VALIDER » : LA CAPACITÉ D'ABORD (0.219.0-alpha.1, audit L6a-12) ============
   20 hL dans un fût de 228 L : le détail disait « Capacité dépassée », mais la ligne au-dessus de « Valider » montrait un autre avis et
   « (+ 1) ». Un contenant trop petit passe toujours en premier, avec ses volumes, y compris pour un autre mouvement de la même saisie ou une
   opération liée (destination d'une filtration, cuve d'une répartition). Jamais un refus. */
const AVIS_CAPACITE = 'Capacité dépassée';
const avisEstCapacite = (x) => String(x || '').startsWith(AVIS_CAPACITE);
// capacité dépassée d'abord, puis l'ordre d'origine ; un même avis n'est dit qu'une fois
function avisOrdonner(L) { const U = uniq((L || []).filter(Boolean).map(String)); return [...U.filter(avisEstCapacite), ...U.filter((x) => !avisEstCapacite(x))]; }
// capacités dépassées par les opérations liées à celle qu'on saisit (elles s'enregistrent avec elle)
function avisCapaciteLies(db, R, opId) { return typeof liesDe === 'function' ? uniq(liesDe(db, opId).flatMap((x) => ((R && R.warn) || {})[x.id] || []).filter(avisEstCapacite)) : []; }
// exclus : motifs du plan de vinification ; pv : aperçu du premier (previewOp) ; sim : aperçu de toute la saisie (opsGroupeSimuler) ou null
function avisSaisie(exclus, pv, sim) {
  const autres = sim && sim.ok ? (sim.avert || []).flatMap((x) => x.messages || []).filter(avisEstCapacite) : [];
  return avisOrdonner([...(exclus || []), ...((pv && pv.alerts) || []).map((a) => a.motif), ...((pv && pv.warnings) || []), ...autres]);
}
