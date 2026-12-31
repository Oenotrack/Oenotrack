/* ============ CACHER UNE PAGE OÙ UN TRAVAIL ATTEND : CONFIRMATION (0.219.0-alpha.1, audit L6b-07) ============
   useActCacher() remplace act() pour un réglage qui peut cacher des pages (Structure & affichage, Modules, Vignoble › Adaptations, « Pour
   moi ») : le changement est d'abord joué sur une base d'essai ; si une page cachée porte un travail, il est dit (combien, quoi) et la
   personne décide. Rien de caché avec un travail : le changement est fait aussitôt, comme avant. Moteur : 16oqa-travail-attente.js. */
const taNom = (cle) => { const p = String(cle).split(':'); if (p[0] === 'module') return moduleNom(p[1]); const e = structureElement(cle); return e ? e.label : cle; };
function TravailAttenteCorps({ L }) {
  return (<div className="space-y-2" data-travail-attente={L.length}>
    <p>Un travail attend dans ce que vous cachez :</p>
    <ul className="list-disc space-y-1 pl-5">{L.map((x) => (<li key={x.cle} data-travail-attente-page={x.cle}><b><span>{taNom(x.cle)}</span>{x.cle.startsWith('sub:') ? <span className="font-normal">{' ('}<span>{moduleNom(x.cle.split(':')[1])}</span>{')'}</span> : null}</b>
      <ul>{x.travail.map((w) => <li key={w.quoi} data-travail={w.quoi} data-travail-n={w.n}>{taTexte(w)}</li>)}</ul></li>))}</ul>
    <p>Rien n’est supprimé : ce travail reste dans la base et revient dès que la page est réaffichée.</p>
  </div>);
}
function useActCacher() {
  const { db, R, act, confirm } = useApp();
  return async (fn, msg, pour) => {
    const essai = taSimuler(db, fn); const L = essai ? taCaches(db, essai, pour || '', R) : [];
    if (L.length && !(await confirm({ title: 'Cacher quand même ?', body: <TravailAttenteCorps L={L} />, ok: 'Cacher quand même' }))) return { ok: false, msg: '' };
    return act(fn, msg);
  };
}
