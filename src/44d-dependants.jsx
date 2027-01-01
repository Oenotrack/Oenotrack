/* ============ DÉPENDANCES : CONFIRMATION AVANT DE MODIFIER OU DE SUPPRIMER (0.58.0-alpha.2, audit lot B) ============
   Choix validé « dépendances = confirmation » : une modification qui rend introuvable une portion, une préparation, un apport ou un lot dont
   d'autres opérations ont besoin, ou la suppression d'une opération dont les lots portent des analyses, documents, opérations à réaliser ou
   sont sources de cuvées prévues, est refusée par le moteur sauf confirmation (opts.forcer). Ici : le dialogue (danger) qui les liste, puis
   l'enregistrement avec confirmation. Après une suppression confirmée, rien d'autre n'est effacé (analyses et documents restent rattachés
   à l'ancien lot) ; un jaugeage de recalage lié ne se supprime jamais seul (le moteur l'explique). */
function DependantsListe({ intro, items }) {
  const L = items || [];
  return (
    <div data-dependants="">
      {intro ? <p>{intro}</p> : null}
      <ul className="list-disc pl-5 mt-2 space-y-1">{L.slice(0, 12).map((x, i) => <li key={i} data-dependant="">{x}</li>)}{L.length > 12 ? <li>… (+{L.length - 12})</li> : null}</ul>
    </div>
  );
}
// une ligne par opération ou élément, en morceaux traduits séparément (nom de l'opération, date, avertissement ; codes de lot non traduits)
const depOpTexte = (x) => <><span>{x.nom}</span> · {fmtDate(x.date)}{x.msg ? <> — <span>{x.msg}</span></> : null}</>;
const depLienTexte = (x) => <><span>{OP_LIEN_NOMS[x.type] || x.type}</span>{x.nom ? <> · <span translate="no">{x.nom}</span></> : null}{x.lot ? <> · <span>Lot</span> <span translate="no">{x.lot}</span></> : null}{x.date ? ` · ${fmtDate(x.date)}` : null}</>;
// dialogue d'une modification qui casse des opérations dépendantes (dependants : [{ nom, date, msg }]) → true si confirmée
// 1.0.0-beta.2 : il manquerait du vin à une opération déjà enregistrée (x.manque, 21b) ; les opérations acceptées ne sont pas redemandées par act
let SUITE_ACCORD = null; const SUITE_ACCORD_MS = 120000;
const suiteAccordIds = () => (SUITE_ACCORD && Date.now() < SUITE_ACCORD.jusqua ? SUITE_ACCORD.ids : []);
async function depConfirmerModif(confirm, dependants) {
  const vol = dependants.every((x) => x.manque); const L = dependants.map(depOpTexte);
  const ok = await confirm(vol ? { title: 'Enregistrer quand même ?', danger: true, ok: 'Enregistrer quand même', cancel: 'Revenir à la saisie',
    body: <div data-suite-manques={dependants.length}><DependantsListe intro="Une opération déjà enregistrée à une date suivante n’aurait plus assez de vin :" items={L} /><p className="mt-2">Rien n’est encore enregistré. Si vous continuez, corrigez ensuite cette opération : le stock et la DRM en dépendent.</p></div> }
    : { title: 'Modifier quand même ?', danger: true, ok: 'Enregistrer quand même',
      body: <DependantsListe intro="Cette modification touche des opérations enregistrées ensuite, qui en dépendent : elles ne retrouveront plus leur cuve, leur lot ou leur préparation. Vérifiez-les après l’enregistrement." items={L} /> });
  if (ok) SUITE_ACCORD = { ids: [...suiteAccordIds(), ...dependants.map((x) => x.id)], jusqua: Date.now() + SUITE_ACCORD_MS };
  return ok;
}
// appelée par act (90-app) juste avant d'enregistrer, pour toute saisie, sur son état final : null, ou refus provisoire — la question est
// posée, puis le bouton de validation est actionné de nouveau (même façon de faire que pour un lot bloqué, 69g) ; sans fenêtre de saisie
// ouverte (suppression depuis une liste), l'action elle-même est refaite
function suiteIntercepter(avant, apres, confirm, toast, relancer) {
  let r = null; try { r = suiteControle(avant, apres, suiteAccordIds()); } catch (e) { console.error(e); return null; }
  if (!r) { SUITE_ACCORD = null; return null; }
  const clic = BLOC_CLIC_LE && Date.now() - BLOC_CLIC_LE < 5000;
  depConfirmerModif(confirm, r.dependants).then((ok) => { if (!ok) return;
    setTimeout(() => { const b = clic ? SUITE_BOUTON : null; if (b && b.isConnected && !b.disabled) b.click(); else if (!document.querySelector('.overlay')) relancer(); else toast('Confirmation prise en compte : validez de nouveau la saisie.'); }, 80); });
  return r;
}
// enregistrement par act avec confirmation des dépendances : fn(d, opts) ; essai à blanc sur une copie (modification seulement)
function useActDependants() {
  const { db, confirm } = useApp(); const act = useActFiche();
  return useCallback(async (fn, msg, edition) => {
    if (edition) {
      let r0 = null; try { r0 = fn(clone(db), {}); } catch (e) { r0 = null; }
      if (r0 && r0.ok === false && r0.confirmer && Array.isArray(r0.dependants) && r0.dependants.length) {
        let D = r0.dependants; try { const d2 = clone(db); const r2 = fn(d2, { forcer: true }); if (r2 && r2.ok !== false) { const S = suiteManques(db, d2); D = [...D, ...S.filter((x) => !D.some((y) => y.id === x.id))].sort(byDate); } } catch (e) { /* première liste gardée */ }
        if (!(await depConfirmerModif(confirm, D))) return r0;
        return act((d) => fn(d, { forcer: true }), msg);
      }
    }
    return act((d) => fn(d, {}), msg);
  }, [db, confirm, act]);
}
// suppression d'une opération : une seule confirmation (danger), qui liste ce qui reste rattaché à ses lots ; fn(d, opts) supprime
async function opSupprimerDemander({ db, confirm, act }, op, o) {
  const x = o || {}; const fn = x.fn || ((d, opts) => opDelete(d, op.id, opts));
  if ((db.ops || []).some((y) => y && y.recalageId === op.id)) return act((d) => fn(d, {}), x.msg); // jaugeage de recalage lié : refus expliqué par le moteur
  const liens = opSupprimerLiens(db, op);
  // 1.0.0-beta.2 : opérations enregistrées ensuite qui n'auraient plus assez de vin une fois celle-ci retirée — dites dans la même fenêtre
  let suite = []; try { const d2 = clone(db); const r2 = fn(d2, { forcer: true }); if (r2 && r2.ok !== false) suite = suiteManques(db, d2); } catch (e) { suite = []; } finally { syncConfig(db); }
  const ok = await confirm({ title: x.titre || 'Supprimer cette opération ?', danger: true, ok: liens.length || suite.length ? 'Supprimer quand même' : (x.ok || 'Supprimer'),
    body: liens.length || suite.length ? <div className="space-y-2">{x.corps ? <p>{x.corps}</p> : null}{suite.length ? <div data-suite-manques={suite.length}><DependantsListe intro="Une opération déjà enregistrée à une date suivante n’aurait plus assez de vin :" items={suite.map(depOpTexte)} /></div> : null}{liens.length ? <DependantsListe intro="Éléments rattachés aux lots de cette opération : ils restent dans la base, rattachés à l’ancien lot." items={liens.map(depLienTexte)} /> : null}</div> : x.corps });
  if (!ok) return null; if (suite.length) SUITE_ACCORD = { ids: suite.map((y) => y.id), jusqua: Date.now() + SUITE_ACCORD_MS };
  return act((d) => fn(d, liens.length ? { forcer: true } : {}), x.msg || 'Opération supprimée.');
}
