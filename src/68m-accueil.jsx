/* ============ PAGE D'ACCUEIL (0.23.0-alpha.1 ; textes mis à jour en 0.47.0-alpha.3 et 0.55.0-alpha.2 ; 0.66.0-alpha.1 : installation sur chaque système) : présentation publique d'Œnotrack ============
   Nom exact, ce que fait l'application, comment elle fonctionne, ce qu'elle fait de vos données, liens vers les informations légales.
   Affichée à la toute première ouverture sur un appareil (accueilDecision, 18-mentions.js) jusqu'au clic sur « Ouvrir Œnotrack », puis
   seulement depuis le lien « Présentation » du pied de page. Sert aussi de page d'accueil publique pour les écrans de connexion
   Google, Microsoft et Dropbox (même site que la politique de confidentialité : …/#confidentialite). */
function AccueilPage({ revoir, onOuvrir, onLegal }) {
  const tel = useTel(); // 1.0.0-beta.1 (audit d'ergonomie) : au téléphone, une ligne par fonction, le détail au toucher
  let hote = ''; try { hote = window.location.hostname; } catch (e) { /* ignoré */ }
  const ouvrir = (cls) => <Btn kind="primary" className={cls} onClick={onOuvrir} data-accueil-ouvrir="">{revoir ? 'Revenir à Œnotrack' : 'Ouvrir Œnotrack'}</Btn>;
  return (
    <div className="accueil" data-accueil={revoir ? 'revoir' : 'premier'}>
      <main className="accueil-page" aria-labelledby="accueil-titre">
        <header className="accueil-tete">
          <div className="min-w-0">
            <div className="logo-beta accueil-marque"><h1 id="accueil-titre" className="accueil-titre"><LogoOenotrack variante="auto" hauteur={56} anime apparition="lancement" /></h1><BetaPastille /></div>{/* 0.65.0-alpha.1 : logo complet (monogramme si la place manque), nom accessible « Œnotrack » */}
            <p className="accueil-sous">Traçabilité de cuverie et de chai, pour les vignerons</p>
          </div>
          <LangueChoix className="accueil-langue" />
        </header>
        <p className="accueil-intro">Œnotrack est un logiciel <b>gratuit</b> qui aide à enregistrer et à tracer le travail de la cave, de l’entrée de la vendange jusqu’au flacon.</p>
        <div className="accueil-action">{ouvrir('accueil-btn')}<span className="text-sm text-ink2">{revoir ? 'Vos données sont restées telles quelles.' : 'Au premier lancement, un jeu de données d’exemple permet de tout essayer.'}</span></div>
        <p className="accueil-installable" data-accueil-installable=""><span aria-hidden="true">📲 </span><span>S’installe comme une application sur Windows, macOS, iPhone et iPad, Android et Linux — gratuit, sans magasin d’applications.</span> <button type="button" className="linkish" onClick={() => { try { document.getElementById('accueil-installer').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* ignoré */ } }} data-accueil-installer-lien="">Comment l’installer ?</button></p>{/* 0.66.0-alpha.1 */}
        <BetaEncadre />
        <section aria-labelledby="accueil-fonctions"><h2 id="accueil-fonctions" className="accueil-h2">Ce que fait Œnotrack</h2>
          <ul className="accueil-grille">{ACCUEIL_FONCTIONS.map(([ic, t, d]) => (tel ? <li key={t} className="accueil-carte accueil-pli"><details><summary><span className="accueil-ic" aria-hidden="true">{ic}</span><b>{t}</b></summary><span>{d}</span></details></li> : <li key={t} className="accueil-carte"><span className="accueil-ic" aria-hidden="true">{ic}</span><b>{t}</b><span>{d}</span></li>))}</ul>
          {bibLocal() ? <p className="accueil-guides"><a className="linkish" href={ppChemin(LANGUE, 'guides/')} data-accueil-guides="">{ppT('guides', LANGUE)}</a></p> : null}{/* 1.0.0-beta.5 : pages publiques du site (tools/pages-publiques.cjs) ; absentes du fichier seul */}
        </section>
        <section aria-labelledby="accueil-comment"><h2 id="accueil-comment" className="accueil-h2">Comment ça marche</h2>
          <ol className="accueil-etapes">{ACCUEIL_ETAPES.map(([t, x]) => <li key={t}><b>{t}</b> {x}</li>)}</ol>
        </section>
        <section className="accueil-installer" aria-labelledby="accueil-installer" data-accueil-installer=""><h2 id="accueil-installer" className="accueil-h2">Installer Œnotrack sur votre appareil</h2>{/* 0.66.0-alpha.1 : système reconnu, gestes affichés */}
          <InstallerGuide />
        </section>
        <section className="accueil-donnees" aria-labelledby="accueil-donnees"><h2 id="accueil-donnees" className="accueil-h2">Vos données</h2>
          <p>Œnotrack ne reçoit aucune de vos données : pas de publicité, pas de cookie, aucun programme de suivi. L’hébergeur compte seulement les visites du site. Si vous le reliez à votre Google Drive (ou à OneDrive, Dropbox), cet accès sert uniquement à lire et écrire les fichiers d’Œnotrack dans le dossier choisi, directement depuis votre navigateur ; vous pouvez le retirer à tout moment. Détails dans la <button type="button" className="linkish" onClick={() => onLegal('confidentialite')}>politique de confidentialité</button>.</p>
          <p data-accueil-relais="">Pour Google, un relais du site transmet seulement l’autorisation de connexion : il ne la garde pas et ne voit aucun fichier.</p>{/* 0.210.0-alpha.1 (audit L7-01) */}
          <p data-accueil-carte="">La carte du cadastre télécharge des données publiques seulement quand vous le demandez : seuls le code de la commune et son emprise sont envoyés, et ces données restent sur votre appareil.</p>{/* 0.55.0-alpha.2 */}
        </section>
        <section aria-labelledby="accueil-fabrication" data-accueil-fabrication=""><h2 id="accueil-fabrication" className="accueil-h2">Qui a fait Œnotrack ?</h2>{/* 0.221.0-beta.1 : 18e-fabrication.js */}
          <FabricationTexte />
        </section>
        <SoutienCarte />
        <div className="accueil-action accueil-action-bas">{ouvrir('')}</div>
      </main>
      <footer className="accueil-pied">
        <LegalLiens onOuvrir={onLegal} />
        <span className="sig-liens"><SignalerBouton brut /><ProblemesBouton brut /></span>
        <span><span>Logiciel gratuit · tous droits réservés</span> · <span>{versionEtapeTexte()}</span> <span translate="no">{APP_VERSION}</span>{siteOfficielIci(hote) ? '' : <> <span>· site officiel :</span> <a className="linkish" href={adrSite()} target="_blank" rel="noopener noreferrer">{adrNom(adrSite())}</a></>}</span>
      </footer>
    </div>
  );
}
