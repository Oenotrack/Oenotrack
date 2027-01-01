/* ============ APPAREILS QUI ÉCRIVENT DANS LE DOSSIER COMMUN AVEC UNE VERSION TRÈS ANCIENNE (0.219.0-alpha.1, contrôle L2-13) ============
   Règles et mémoire : 32g-dates-fiches.js (appareilsVersionsNoter, versionTresAncienne). Jamais un refus : la synchronisation continue. */
function AppareilsAnciens({ liste }) {
  const L = appareilsAnciens(liste); if (!L.length) return null;
  return (<div className="mt-1" data-appareils-anciens={L.length}><Notice>
    <div className="font-semibold">{L.length > 1 ? 'Des appareils écrivent dans ce dossier avec une version très ancienne d’Œnotrack' : 'Un appareil écrit dans ce dossier avec une version très ancienne d’Œnotrack'}</div>
    {L.map((x, i) => <div key={i} data-appareil-ancien={x.version}><b translate="no">{x.nom || '—'}</b>{' · '}<span>{`version ${x.version}`}</span>{x.le ? <>{' · '}<span>{fmtQuand(x.le)}</span></> : null}</div>)}
    <div>Ouvrez Œnotrack sur cet appareil avec une connexion, puis fermez-le et ouvrez-le de nouveau : il se met à jour. S’il ouvre Œnotrack depuis un fichier, remplacez ce fichier par le plus récent. D’ici là, ses corrections peuvent mal se départager avec les vôtres.</div>
  </Notice></div>);
}
// dit une fois par ouverture, quand une synchronisation vient d'en voir un
const appareilAncienDit = { fait: false };
function appareilAncienDire(liste, toast) { const x = appareilsAnciens(liste)[0]; if (!x || appareilAncienDit.fait) return; appareilAncienDit.fait = true; toast(`L’appareil « ${x.nom || '—'} » utilise une version très ancienne d’Œnotrack (${x.version}) : mettez-le à jour.`, 'warn'); }
