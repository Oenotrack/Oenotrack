/* ============ RECONNAÎTRE LE VRAI ŒNOTRACK : rappel sous les demandes de mot de passe et à l'installation (0.205.0-alpha.1) ============
   Moteur : 18b-vrai-site.js. Sans contexte de l'application (le coffre s'affiche avant elle). equipe : mot de passe de l'équipe
   (autre adresse que l'officielle : avertissement ; à la connexion, une simple phrase — l'exploitation qui a sa propre adresse la lit chaque jour). */
const vsLieuIci = () => { try { return vsLieu({ protocole: window.location.protocol, hote: window.location.hostname, installee: estInstallee() }); } catch (e) { return vsLieu(null); } };
function VsRappel({ equipe, className }) {
  const l = vsLieuIci(); const phrase = vsPhrase(l);
  return (
    <div className={cx('vs-rappel', className)} data-vrai-site={l.type}>
      {phrase ? (l.type === 'autre' && equipe ? <Notice tone="warn" title="Autre adresse que l’adresse officielle">{phrase}</Notice> : <p>{phrase}</p>) : null}
      {equipe ? <p data-vrai-site-equipe="">{VS_EQUIPE}</p> : null}
      <details className="login-aide" data-vrai-site-conseils=""><summary className="linkish">Reconnaître le vrai Œnotrack</summary><ul className="ml-5 list-disc space-y-1">{VS_CONSEILS.map((t) => <li key={t}>{t}</li>)}</ul></details>
    </div>
  );
}
