/* ============ ENVOIS LÉGERS ET APPAREILS DU DOSSIER (0.224.0-beta.1, 0.225.0-alpha.1) ============
   Règles : 33l-envois-legers.js (comprAppareils, comprBascule), 33m-envois-legers-ecriture.js (comprEtat). Simple information dans Sauvegarde & Drive :
   où en sont les envois légers, qui on attend et jusqu'à quand, quels appareils sont à mettre à jour. Rien à régler, rien à forcer. Les appareils d'une
   version très ancienne ont en plus leur avertissement (68ge). */
const COMPR_ETATS = { pret: ['prêt', 'ok'], attendre: ['à mettre à jour', 'warn'], absent: ['absent depuis plus de 30 jours', ''] };
const comprPlusieurs = (L) => L.map((x, i) => <Fragment key={x.tag}>{i ? ', ' : ''}<b translate="no">{x.nom || '—'}</b></Fragment>);
// fichier : synchronisation par fichier (mêmes appareils, sans envois légers)
function AppareilsPrets({ etat, fichier }) {
  const e = etat || {}; const moi = appareilInfo();
  const L = comprAppareils({ ...(e.versionsVues || {}), [moi.tag]: { nom: moi.nom, version: APP_VERSION, le: e.derniereSync || nowISO() } }, { moi: moi.tag });
  if (L.length < 2) return null; const n = L.filter((x) => x.etat !== 'pret').length;
  return (<details className="mt-1 text-sm" data-appareils-prets={L.length - n} data-appareils-pas-prets={n}>
    <summary>{fichier ? (n ? (n > 1 ? `Appareils de ce fichier : ${n} à mettre à jour` : 'Appareils de ce fichier : 1 à mettre à jour') : 'Appareils de ce fichier : tous à jour') : n ? (n > 1 ? `Appareils de ce dossier : ${n} à mettre à jour` : 'Appareils de ce dossier : 1 à mettre à jour') : 'Appareils de ce dossier : tous à jour'}</summary>
    <ul className="mt-1 divide-y divide-line">{L.map((x) => (
      <li key={x.tag} className="flex flex-wrap items-center gap-x-2 gap-y-1 py-1" data-appareil-pret={x.etat}><b translate="no">{x.nom || '—'}</b>{x.moi ? <span className="text-xs text-ink2">cet appareil</span> : null}<span className="text-xs text-ink2">{`version ${x.version}`}</span>{!x.moi && x.le ? <span className="text-xs text-ink2">{fmtQuand(x.le)}</span> : null}<Chip tone={COMPR_ETATS[x.etat][1] || undefined}>{COMPR_ETATS[x.etat][0]}</Chip></li>))}</ul>
    <p className="help mt-1">Pour mettre un appareil à jour : ouvrez-y Œnotrack avec une connexion, fermez-le, puis ouvrez-le de nouveau. S’il ouvre Œnotrack depuis un fichier, remplacez ce fichier par le plus récent.</p>
    <p className="help">Sont listés les appareils vus depuis 90 jours.</p>
  </details>);
}
function EnvoisLegers({ etat }) {
  const e = etat || {}; if (!e.dossier || e.suspendu || !e.derniereSync) return null; const E = comprEtat(e, { moi: appareilInfo().tag, maintenant: cloudServiceMaintenant({ maintenant: nowISO, ecart: cloudHorlogeEcart }) });
  const jour = E.le ? fmtDate(E.le.slice(0, 10)) : ''; const un = E.attendre.length === 1; const abs = E.absents.length === 1;
  return (<div className="mt-1 text-sm" data-envois-legers={E.cle}>
    {E.cle === 'actifs' ? <div><b>Envois légers : actifs.</b>{' '}<span>Les fichiers envoyés sont beaucoup plus petits.</span></div>
      : E.cle === 'navigateur' ? <div><b>Envois légers : pas avec ce navigateur.</b>{' '}<span>Mettez-le à jour pour des envois plus petits. Tout le reste fonctionne.</span></div>
        : E.cle === 'appareils' ? <div><b>Envois légers : en attente.</b>{' '}<span>{un ? 'Appareil à mettre à jour d’abord :' : 'Appareils à mettre à jour d’abord :'}</span>{' '}{comprPlusieurs(E.attendre)}.{jour ? <>{' '}<span>{un ? `S’il ne sert plus, les envois légers commencent seuls le ${jour}.` : `S’ils ne servent plus, les envois légers commencent seuls le ${jour}.`}</span></> : null}</div>
          : <div><b>{jour ? `Envois légers : à partir du ${jour}.` : 'Envois légers : bientôt.'}</b>{' '}<span>D’ici là, Œnotrack repère les appareils qui utilisent ce dossier.</span></div>}
    {E.absents.length && E.cle !== 'navigateur' ? <div className="text-xs text-ink2" data-envois-absents={E.absents.length}><span>{abs ? 'Absent depuis plus de 30 jours :' : 'Absents depuis plus de 30 jours :'}</span>{' '}{comprPlusieurs(E.absents)}.{' '}<span>{abs ? 'À son retour, mettez-le à jour : ses saisies restent dessus et partent ensuite.' : 'À leur retour, mettez-les à jour : leurs saisies restent dessus et partent ensuite.'}</span></div> : null}
  </div>);
}
