/* ============ REGISTRES ET CONTRÔLES : SUITES, ÉCRANS (0.226) ============
   Moteur : 25fa-registres-226.js et 27d-suites-226.js. */

/* ---------- heure proposée pour un assemblage, un tirage ou une mise en flacons ----------
   Seulement pour une nouvelle saisie datée d'aujourd'hui, tant que l'heure est vide : rien n'est écrit sans ce geste, et une opération
   déjà enregistrée n'en reçoit jamais d'office (les registres « Coupages » et « Conditionnement » ont une colonne « Heure »). */
const HEURE_PROPOSEE_TYPES = ['assemblage', 'tirage', 'mise'];
function HeureProposee({ type, f, upd, old, lecture }) {
  if (!HEURE_PROPOSEE_TYPES.includes(type) || old || lecture || f.heure || f.date !== todayISO()) return null;
  return (<div className="mb-2 text-sm" data-heure-proposee=""><span className="text-ink2">Heure proposée pour les registres :</span> <Btn size="sm" onClick={() => upd({ heure: heureNow() })} title="Écrit l’heure de maintenant ; vous pouvez la changer ou la retirer." data-heure-prendre="">{`Noter ${heureNow()}`}</Btn></div>);
}
