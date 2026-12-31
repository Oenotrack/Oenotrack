/* ============ APPAREILS PRÊTS POUR LES ENVOIS ALLÉGÉS (0.224.0-alpha.1) ============
   Règles : 33l-envois-legers.js (comprAppareils, comprBascule). Simple information dans Sauvegarde & Drive : cette version écrit toujours l'ancienne
   forme. Les appareils d'une version très ancienne ont en plus leur avertissement (68ge). */
const COMPR_ETATS = { pret: ['prêt', 'ok'], attendre: ['à mettre à jour', 'warn'], absent: ['absent depuis plus de 30 jours', ''] };
function AppareilsPrets({ etat }) {
  const e = etat || {}; const moi = appareilInfo();
  const L = comprAppareils({ ...(e.versionsVues || {}), [moi.tag]: { nom: moi.nom, version: APP_VERSION, le: e.derniereSync || nowISO() } }, { moi: moi.tag });
  if (L.length < 2) return null; const n = L.filter((x) => x.etat !== 'pret').length;
  return (<details className="mt-1 text-sm" data-appareils-prets={L.length - n} data-appareils-pas-prets={n}>
    <summary>{n ? (n > 1 ? `Appareils de ce dossier : ${n} à mettre à jour` : 'Appareils de ce dossier : 1 à mettre à jour') : 'Appareils de ce dossier : tous à jour'}</summary>
    <ul className="mt-1 divide-y divide-line">{L.map((x) => (
      <li key={x.tag} className="flex flex-wrap items-center gap-x-2 gap-y-1 py-1" data-appareil-pret={x.etat}><b translate="no">{x.nom || '—'}</b>{x.moi ? <span className="text-xs text-ink2">cet appareil</span> : null}<span className="text-xs text-ink2">{`version ${x.version}`}</span>{!x.moi && x.le ? <span className="text-xs text-ink2">{fmtQuand(x.le)}</span> : null}<Chip tone={COMPR_ETATS[x.etat][1] || undefined}>{COMPR_ETATS[x.etat][0]}</Chip></li>))}</ul>
    <p className="help mt-1">Une prochaine version enverra des fichiers beaucoup plus légers, quand tous ces appareils sauront les lire. Pour mettre un appareil à jour : ouvrez-y Œnotrack avec une connexion, fermez-le, puis ouvrez-le de nouveau.</p>
    <p className="help">Sont listés les appareils dont une saisie est arrivée ici par ce dossier depuis 90 jours.</p>
  </details>);
}
