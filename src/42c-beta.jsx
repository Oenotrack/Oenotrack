/* ============ BÊTA OUVERTE : PASTILLE PRÈS DU LOGO (0.221.0-beta.1, demande de l'exploitation) ============
   Moteur : 18d-beta.js. Un bouton à part, à côté du logo (le logo n'est pas modifié, garde sa zone libre et sa seule action : la présentation).
   Affichée seulement si l'étiquette de la version est « beta ». Couleurs : celles du texte de l'endroit (bandeau, carte, page) — lisible dans tous
   les thèmes sans couleur propre. Jamais dans un rapport, une impression ni une icône. Explication sans contexte de l'application : elle sert
   aussi avant l'ouverture du coffre et sur l'écran de connexion. */
// site de test : la même pastille dit « Site de test », quelle que soit l'étape de la version
function BetaExplication({ onClose, signaler }) {
  const essai = adrEssai();
  const ref = useRef(null); const avant = useRef(typeof document !== 'undefined' ? document.activeElement : null);
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); return; } if (e.key !== 'Tab' || !ref.current) return;
      const F = [...ref.current.querySelectorAll('button')]; const i = F.indexOf(document.activeElement); const p = e.shiftKey ? F[(i <= 0 ? F.length : i) - 1] : F[(i + 1) % F.length]; e.preventDefault(); p.focus();
    };
    window.addEventListener('keydown', k, true); return () => { window.removeEventListener('keydown', k, true); try { if (avant.current && avant.current.isConnected) avant.current.focus({ preventScroll: true }); } catch (e) { /* ignoré */ } };
  }, []);
  return ReactDOM.createPortal(
    <div className="overlay no-print" style={{ alignItems: 'center', zIndex: 2100 }} role="dialog" aria-modal="true" aria-labelledby="beta-titre" ref={ref} data-beta-explication="" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet" style={{ maxWidth: 460 }}>
        <div className="sheet-b space-y-3"><h2 id="beta-titre" className="sheet-title text-2xl font-semibold">{essai ? 'Site de test' : 'Bêta ouverte'}</h2>{(essai ? ADR_ESSAI_TEXTES : BETA_TEXTES).map((t) => <p key={t} className="text-sm">{t}</p>)}<p className="text-xs text-ink2">{`Œnotrack ${APP_VERSION}`}</p></div>
        <div className="sheet-f">{signaler ? <Btn libre onClick={signaler} data-beta-signaler="">Signaler un problème</Btn> : null}<Btn kind="primary" libre autoFocus onClick={onClose} data-beta-fermer="">J’ai compris</Btn></div>
      </div>
    </div>, document.body);
}
// court : « Bêta » jusqu'à 1 240 px (téléphone, tablette, petit ordinateur)
function BetaPastille({ className }) {
  const [ouvert, setOuvert] = useState(''); const etroit = useEtroit(1240); const essai = adrEssai(); if (!essai && !betaOuverte()) return null; const fermer = () => setOuvert('');
  // « Signaler un problème » : la fenêtre du signalement (68xa-signaler.jsx) ; sans elle, pas de bouton
  const signale = typeof SignalerSheet === 'function';
  return <><button type="button" className={cx('beta-pastille no-print', className)} onClick={() => setOuvert('texte')} aria-haspopup="dialog" aria-label={essai ? 'Site de test : ce que cela veut dire' : 'Bêta ouverte : ce que cela veut dire'} data-beta={essai ? 'essai' : ''}><span>{essai ? (etroit ? 'Test' : 'Site de test') : etroit ? 'Bêta' : 'Bêta ouverte'}</span></button>{ouvert === 'texte' ? <BetaExplication onClose={fermer} signaler={signale ? () => setOuvert('signaler') : null} /> : null}{ouvert === 'signaler' ? ReactDOM.createPortal(<div style={{ position: 'relative', zIndex: 2100 }}><SignalerSheet onClose={fermer} /></div>, document.body) : null}</>;
}
