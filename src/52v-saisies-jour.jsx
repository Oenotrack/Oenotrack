/* ============ DÉJÀ FAIT AUJOURD'HUI SUR CETTE CUVE (0.206.0-alpha.1, audit L6a-03) ============
   Moteur : 34i-saisies-jour.js (sjDejaFait). Une ligne par saisie du même jour sur la même cuve — même opération, ou même produit — avec la
   personne et l'heure. Une information, jamais un refus ; la saisie corrigée et celles de son groupe ne se comptent pas elles-mêmes. */
const DEJA_MAX = 3;
function DejaFaitNotice({ db, Rd, type, catId, f, autres, sauf }) {
  const G = [f, ...(autres || [])]; const cuve = (g) => { const p = ((Rd && Rd.pinfo) || {})[g && g.portionId]; return p ? p.contenantId : ''; };
  const prods = uniq(G.flatMap((g) => ((g && g.lignes) || []).map((l) => l && l.produitId).filter(Boolean)));
  const cle = JSON.stringify([type, catId, f.date, G.map(cuve), SJ_MOUVEMENTS.includes(type) ? f.destId : '', prods, (sauf || []).filter(Boolean)]);
  const L = useMemo(() => sjDejaFait(db, getR(db), { type, catId, date: f.date, conts: G.map(cuve), destId: f.destId, produits: prods, sauf: (sauf || []).filter(Boolean) }), [db, cle]); // eslint-disable-line react-hooks/exhaustive-deps
  return <DejaFaitListe L={L} date={f.date} tone={['suivi', 'jaugeage'].includes(type) ? 'info' : 'warn'} plusieurs={G.length > 1} />;
}
// lignes de l'avis (0.212.0-alpha.1 : aussi pour les formulaires propres, 52x)
function DejaFaitListe({ L, date, tone, plusieurs }) {
  if (!L.length) return null; const auj = date === todayISO();
  return (
    <div data-deja-fait={L.length}><Notice tone={tone} title={auj ? 'Déjà fait aujourd’hui sur cette cuve' : 'Déjà fait ce jour-là sur cette cuve'}>
      <ul className="space-y-0.5">{L.slice(0, DEJA_MAX).map((x) => (
        <li key={x.op.id} data-deja-fait-op={x.op.id}><b>{x.nom}</b>{plusieurs ? <> · <span translate="no">{x.cuve}</span></> : null}
          {x.produits.map((p, i) => <Fragment key={i}> · <span translate="no">{p.nom}</span>{p.qty ? ` ${fmt(p.qty, 2)} ${p.unite}` : ''}</Fragment>)}
          {!x.produits.length && x.densite !== null ? ` · ${fmt(x.densite, 3)}` : ''}{!x.produits.length && x.tempC !== null ? ` · ${fmt(x.tempC, 1)} °C` : ''}{!x.produits.length && x.volL > 0 ? ` · ${fmtL(x.volL)}` : ''}
          {x.qui ? <> · <span>par</span> <span translate="no">{x.qui}</span></> : null}{x.heure ? <> · <span>{x.heure}</span></> : null}</li>))}</ul>
      {L.length > DEJA_MAX ? <div>{`… et ${L.length - DEJA_MAX} autre(s) saisie(s)`}</div> : null}
      <div className="mt-1">Vérifiez que ce n’est pas la même. Vous pouvez continuer.</div>
    </Notice></div>
  );
}
