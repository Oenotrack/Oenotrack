/* ============ SIGNALER UN PROBLÈME, PROBLÈMES CONNUS, SOUTENIR — écrans (0.220.0-alpha.1) ============
   Règles : 18c-signalement.js ; envoi et listes : 34m-signalement-reseau.js. SignalerBouton porte sa propre fenêtre et n'a pas besoin de
   l'application autour de lui : il marche aussi sur les écrans d'erreur, de connexion et de présentation. */
const SIG_ECRAN = { nav: null }; // écran ouvert, tenu par SigAttente (App) : lu quand l'application n'est plus là (écran d'erreur)
const SIG_BROUILLON = { f: null }; // formulaire fermé sans envoyer : retrouvé à la réouverture, en mémoire seulement
const sigPorter = (x) => (typeof ReactDOM !== 'undefined' && ReactDOM.createPortal ? ReactDOM.createPortal(x, document.body) : x);
// image toujours redessinée en JPEG : plus petite, et sans la position ni l'appareil que porte une photo → { b64, url, ko } ou null
async function sigImage(file) {
  try {
    const src = typeof createImageBitmap === 'function' ? await createImageBitmap(file, { imageOrientation: 'from-image' }) : await imageCanvas(file); let res = null;
    for (const [cote, q] of [[1600, 0.8], [1400, 0.65], [1100, 0.6], [900, 0.5], [700, 0.45]]) {
      const k = Math.min(1, cote / Math.max(src.width, src.height)); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(src.width * k)); c.height = Math.max(1, Math.round(src.height * k));
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height); const url = c.toDataURL('image/jpeg', q); c.width = 0; const b64 = url.split(',')[1] || '';
      if (/^\/9j\//.test(b64) && b64.length * 0.75 <= SIG_IMAGE_MAX) { res = { b64, url, ko: Math.max(1, Math.round((b64.length * 0.75) / 1024)) }; break; }
    }
    if (src.close) src.close(); return res;
  } catch (e) { return null; }
}
const sigDepuisCharge = (c) => ({ gravite: c.gravite || '', fait: c.fait || '', attendu: c.attendu || '', email: c.email || '', image: c.image || '', piege: '' });

/* ---------- formulaire ---------- */
function SignalerSheet({ erreur, reprise, onClose }) {
  const app = useApp() || {}; const [f, setF] = useState(() => (reprise ? sigDepuisCharge(reprise) : SIG_BROUILLON.f || { gravite: erreur ? 'genant' : '', fait: '', attendu: '', email: '', image: '', piege: '' })); const cle = useRef(reprise ? reprise.cle : sigCleNeuve());
  const details = useMemo(() => (reprise ? { ...(reprise.contexte || {}) } : sigDetails({ version: APP_VERSION, construction: (window.__construction || '').split(' · ')[1] || '', nav: app.nav || SIG_ECRAN.nav, langue: LANGUE, ua: installUa(), tactile: installTactile(), installee: estInstallee(), stab: stabLire(), erreur })), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [retires, setRetires] = useState({}); const [etat, setEtat] = useState(''); const [occupe, setOccupe] = useState(''); const [info, setInfo] = useState(null); const [fin, setFin] = useState(null); const imageRef = useRef(null); const vivant = useRef(true);
  const verifier = () => { setEtat(''); sigEtat().then((e) => { if (vivant.current) setEtat(e); }); };
  useEffect(() => { vivant.current = true; verifier(); window.addEventListener('online', verifier); window.addEventListener('offline', verifier); return () => { vivant.current = false; window.removeEventListener('online', verifier); window.removeEventListener('offline', verifier); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const maj = (k, v) => setF((x) => ({ ...x, [k]: v })); const charge = sigCharge(f, details, retires, cle.current); const lignes = sigDetailsLignes(details); const ecrit = !!(f.fait.trim() || f.attendu.trim() || f.image);
  const controle = () => { const r = ficheErreur(sigControle(f)); return r.ok; };
  const choisir = async (e) => { const x = (e.target.files || [])[0]; e.target.value = ''; if (!x) return; setOccupe('image'); setInfo(null); const r = await sigImage(x); if (!vivant.current) return; setOccupe(''); if (!r) { setInfo({ ton: 'bad', texte: 'Cette image n’a pas pu être lue : choisissez une capture d’écran ou une photo (JPEG ou PNG).' }); return; } maj('image', r.b64); };
  const garder = (msg) => { const r = sigMettreEnAttente(charge); if (!r.ok) { setInfo({ ton: 'bad', texte: r.msg }); return; } setFin({ garde: true, msg: msg || '', sansImage: r.sansImage }); };
  const envoyer = async () => {
    if (!controle()) return; setOccupe('envoi'); setInfo(null); const r = await sigEnvoyer(charge); if (r.ok) sigNoterEnvoye(charge, r.numero); if (!vivant.current) { if (!r.ok && r.garder) sigMettreEnAttente(charge); return; }
    setOccupe(''); if (r.ok) { setFin({ numero: r.numero }); return; } if (r.garder) { garder(r.msg); return; } ficheErreur(r);
  };
  const copier = async () => { if (!controle()) return; const t = `${sigTexte({ ...charge, image: '' })}\n\n${SIG_ADRESSE}`; try { await navigator.clipboard.writeText(t); setInfo({ ton: 'ok', texte: 'Signalement copié : collez-le dans un message à feedback@oenotrack.fr.', image: !!f.image }); } catch (e) { setInfo({ ton: 'warn', texte: 'Copie impossible : ouvrez « Voir le message exact », sélectionnez le texte puis copiez-le.' }); } };
  const messagerie = () => { if (!controle()) return; const m = sigMailto(charge); try { window.location.href = m.url; } catch (e) { /* aucune messagerie réglée */ } setInfo({ ton: 'info', texte: m.coupe ? 'Votre messagerie s’ouvre avec un texte raccourci : ajoutez la suite avant d’envoyer.' : 'Votre messagerie s’ouvre : relisez le message avant de l’envoyer. Si rien ne s’ouvre, copiez-le.', image: !!f.image }); };
  const fermer = () => { if (occupe === 'envoi') return; if (!reprise) SIG_BROUILLON.f = ecrit ? f : null; onClose(); };
  useEffect(() => { if (fin) SIG_BROUILLON.f = null; }, [fin]);
  if (fin) return (
    <Sheet libre title={fin.numero ? 'Signalement envoyé' : 'Signalement gardé'} onClose={onClose} footer={<Btn libre kind="primary" onClick={onClose} data-sig-fin-fermer="">Fermer</Btn>}>
      <div className="space-y-3" data-sig-fin={fin.numero ? 'envoye' : 'garde'} role="status">
        {fin.numero ? <><Notice tone="ok" title="Merci"><span>Votre signalement porte le numéro</span> <b className="num" translate="no" data-sig-numero={fin.numero}>{fin.numero}</b></Notice>
          <p>Vous le retrouvez dans « Problèmes connus », onglet « Mes signalements », sur cet appareil.</p>{charge.email ? <p>Une réponse peut vous être écrite à l’adresse donnée.</p> : <p>Vous n’avez pas laissé d’adresse : aucune réponse ne pourra vous être écrite.</p>}</>
          : <><Notice tone="warn" title="Gardé sur cet appareil, pas encore envoyé">{fin.msg ? <span>{fin.msg}</span> : <span>Quand l’envoi sera possible, Œnotrack vous le proposera.</span>}</Notice><p>Rien ne partira sans votre accord. Vous le retrouvez dans « Problèmes connus », onglet « Mes signalements ».</p>{fin.sansImage ? <p data-sig-sans-image="">L’image était trop lourde pour être gardée : ajoutez-la de nouveau au moment de l’envoi.</p> : null}</>}
      </div>
    </Sheet>);
  return (
    <Sheet libre title="Signaler un problème" sub="Votre message va à l’éditeur d’Œnotrack, pas à votre exploitation." onClose={fermer}
      footer={<><Btn libre className="mr-auto" onClick={fermer} disabled={occupe === 'envoi'}>Annuler</Btn>
        {etat === 'secours' ? <><Btn libre onClick={copier} data-sig-copier="">⧉ Copier</Btn><Btn libre kind="primary" onClick={messagerie} data-sig-messagerie="">Ouvrir ma messagerie</Btn></>
          : etat === 'horsligne' ? <><Btn libre onClick={copier} data-sig-copier="">⧉ Copier</Btn><Btn libre kind="primary" onClick={() => { if (controle()) garder(''); }} data-sig-garder="">Garder pour l’envoyer plus tard</Btn></>
            : <Btn libre kind="primary" onClick={envoyer} disabled={!etat || !!occupe} data-sig-envoyer="">{occupe === 'envoi' ? 'Envoi…' : 'Envoyer'}</Btn>}</>}>
      <div className="space-y-4" data-sig-form={etat || 'attente'}>
        {etat === 'secours' ? <Notice tone="info" title="L’envoi direct n’est pas possible ici"><span>Écrivez votre message, puis copiez-le ou ouvrez votre messagerie : il est à envoyer à</span> <b translate="no">{SIG_ADRESSE}</b></Notice> : etat === 'horsligne' ? <Notice tone="info" title="Pas de connexion">Écrivez votre message : il sera gardé sur cet appareil et vous pourrez l’envoyer plus tard.</Notice> : null}
        <fieldset data-champ="gravite"><legend className="lbl">Où en êtes-vous ?</legend><div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Où en êtes-vous ?">{SIG_GRAVITES.map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={f.gravite === k} className={cx('btn', f.gravite === k && 'btn-primary')} onClick={() => maj('gravite', k)} data-sig-gravite={k}>{l}</button>)}</div></fieldset>
        <Field label="Que s’est-il passé ?" champ="fait" help="Quel geste, sur quel écran, et ce que vous avez vu. N’écrivez ni mot de passe, ni nom de client."><textarea className="inp" rows={4} maxLength={SIG_FAIT_MAX} value={f.fait} onChange={(e) => maj('fait', e.target.value)} style={{ width: '100%' }} data-sig-fait="" /></Field>
        <Field label="Qu’attendiez-vous ? (facultatif)" champ="attendu"><textarea className="inp" rows={2} maxLength={SIG_ATTENDU_MAX} value={f.attendu} onChange={(e) => maj('attendu', e.target.value)} style={{ width: '100%' }} data-sig-attendu="" /></Field>
        <Field label="Votre e-mail, si vous voulez une réponse (facultatif)" champ="email" help="Il sert seulement à vous répondre sur ce problème."><input className="inp" type="email" inputMode="email" autoComplete="email" maxLength={120} value={f.email} onChange={(e) => maj('email', e.target.value)} style={{ width: '100%' }} data-sig-email="" /></Field>
        {/* champ piège : hors de vue et du clavier, laissé vide par une personne */}
        <div aria-hidden="true" style={{ position: 'absolute', left: -9999, width: 1, height: 1, overflow: 'hidden' }}><input type="text" tabIndex={-1} autoComplete="off" value={f.piege} onChange={(e) => maj('piege', e.target.value)} data-sig-piege="" /></div>
        <div data-champ="image"><div className="lbl">Capture d’écran ou photo (facultatif)</div>
          <input ref={imageRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={choisir} data-sig-image-fichier="" />
          {f.image ? <div className="flex flex-wrap items-start gap-3" data-sig-image=""><img src={`data:image/jpeg;base64,${f.image}`} alt="Image qui sera envoyée" style={{ maxWidth: 220, maxHeight: 220, border: '1px solid var(--line)', borderRadius: 6 }} /><div className="space-y-2"><p className="text-sm">{`Image réduite : ${Math.max(1, Math.round((f.image.length * 0.75) / 1024))} Ko.`}</p><Btn libre size="sm" onClick={() => maj('image', '')} data-sig-image-retirer="">Enlever l’image</Btn></div></div>
            : <Btn libre size="sm" disabled={!!occupe} onClick={() => imageRef.current && imageRef.current.click()} data-sig-image-choisir="">{occupe === 'image' ? 'Réduction de l’image…' : '📷 Choisir une image'}</Btn>}
          <p className="help mt-1" data-sig-image-avis="">Une image peut montrer des données de votre cave (noms, lots, volumes). Regardez-la avant d’envoyer.</p></div>
        <fieldset data-sig-details=""><legend className="lbl">Joint à votre message</legend><p className="help mb-2">Décochez ce que vous ne voulez pas envoyer. Aucune donnée de la cave, aucun nom ni aucun compte n’est joint.</p>
          <div className="grid gap-1">{lignes.map(([k, l, v]) => <label key={k} className="flex items-start gap-2 text-sm" data-sig-detail={k}><input type="checkbox" className="mt-1 h-4 w-4 shrink-0" style={{ accentColor: 'var(--accent)' }} checked={!retires[k]} onChange={() => setRetires((x) => ({ ...x, [k]: !x[k] }))} /><span className={cx('min-w-0 break-words', retires[k] && 'text-ink2 line-through')}><span>{l}</span>{' : '}<span translate="no">{v}</span></span></label>)}</div></fieldset>
        <details data-sig-exact=""><summary className="cursor-pointer text-sm font-semibold">Voir le message exact</summary><pre className="num mt-2 whitespace-pre-wrap break-words rounded-md border border-line p-3 text-xs" translate="no" data-sig-texte="">{sigTexte(charge)}</pre></details>
        {info ? <div data-sig-info=""><Notice tone={info.ton}><span>{info.texte}</span>{info.image ? <> <span>L’image n’y est pas : ajoutez-la vous-même au message.</span></> : null}</Notice></div> : null}
        {(etat === 'secours') && ecrit ? <button type="button" className="linkish text-sm" onClick={() => { if (controle()) garder(''); }} data-sig-garder="">Garder pour l’envoyer plus tard</button> : null}
        <p className="help" data-sig-confidentialite="">Envoyé par le site à la boîte aux lettres de l’éditeur, effacé au plus tard un an après. Détails : « Confidentialité », en bas de page.</p>
      </div>
    </Sheet>);
}
// bouton (ou lien) qui ouvre le formulaire ; brut : <button> simple avec la classe donnée (pied de page, menus)
function SignalerBouton({ brut, className, erreur, size, children, ...p }) {
  const [ouvert, setOuvert] = useState(false); const ouvrir = () => setOuvert(true);
  return <>{brut ? <button type="button" className={className} onClick={ouvrir} data-signaler="" {...p}>{children || 'Signaler un problème'}</button> : <Btn libre size={size} className={className} onClick={ouvrir} data-signaler="" {...p}>{children || 'Signaler un problème'}</Btn>}{ouvert ? sigPorter(<SignalerSheet erreur={erreur} onClose={() => setOuvert(false)} />) : null}</>;
}
// erreur d'un écran d'erreur (90-app) ou d'un relevé de stabilité (68x) → { msg, ou }
const sigErreurEcran = (e) => ({ msg: String((e && e.message) || e || ''), ou: stabPile(e && e.stack) });
function sigErreurReleve(x) { const T = stabTendance(x && x.releves); const E = (x && x.erreurs) || []; const d = E[E.length - 1]; return { msg: sigFr(`Fermeture inattendue${T ? ` ; mémoire ${T.debut} → ${T.fin} Mo en ${T.duree} min` : ''}${d ? ` ; ${d.msg}` : ''}`), ou: (d && d.ou) || '' }; }

/* ---------- problèmes connus, mes signalements ---------- */
const SuiviEtat = ({ p }) => { const e = SUIVI_ETATS.find((x) => x[0] === p.etat); return <Chip tone={e[2]} data-suivi-etat={p.etat}><span>{e[1]}</span>{p.etat === 'corrige' && p.version ? <> <span>dans la version</span> <span className="num" translate="no">{p.version}</span></> : null}</Chip>; };
function useSignalements() { const [o, setO] = useState(sigStockLire); useEffect(() => { const h = () => setO(sigStockLire()); window.addEventListener('oenotrack-signalements', h); return () => window.removeEventListener('oenotrack-signalements', h); }, []); return o; }
function ProblemesSheet({ onglet, onClose }) {
  const [o, setO] = useState(onglet || 'connus'); const [s, setS] = useState(() => ({ suivi: sigSuiviGarde(), frais: false, charge: true })); const M = useSignalements(); const [reprise, setReprise] = useState(null); const [effacer, setEffacer] = useState(false); const [signaler, setSignaler] = useState(false);
  useEffect(() => { let ok = true; sigSuiviCharger().then((x) => { if (ok) setS({ ...x, charge: false }); }); return () => { ok = false; }; }, []);
  const L = s.suivi ? s.suivi.problemes : []; const n = M.envoyes.length + M.attente.length;
  return (
    <Sheet libre title="Problèmes connus" sub="Ce qui est signalé, en cours de correction ou corrigé." onClose={onClose} footer={<><Btn libre className="mr-auto" onClick={onClose}>Fermer</Btn><Btn libre kind="primary" onClick={() => setSignaler(true)} data-signaler="">Signaler un problème</Btn></>}>
      <SubNav value={o} onChange={setO} items={[{ id: 'connus', label: 'Problèmes connus' }, { id: 'miens', label: n ? `Mes signalements (${n})` : 'Mes signalements' }]} />
      {o === 'connus' ? <div className="space-y-3" data-problemes-connus={s.charge ? 'chargement' : L.length}>
        {s.charge && !s.suivi ? <p className="help">Lecture de la liste…</p> : null}
        {!s.charge && !s.frais ? <div data-suivi-ancien=""><Notice tone="info">{s.suivi ? <><span>Liste gardée sur cet appareil, lue le</span> <span className="num">{stabJour(s.suivi.luLe)}</span>. <span>Elle sera relue avec une connexion.</span></> : <span>La liste n’a pas pu être lue : réessayez avec une connexion, sur le site d’Œnotrack.</span>}</Notice></div> : null}
        {s.suivi && !L.length ? <p data-suivi-vide="">Aucun problème connu pour le moment.</p> : null}
        {L.length ? <ul className="grid gap-2">{L.map((p) => { const miens = p.numeros.filter((x) => M.envoyes.some((y) => y.n === x)); return (<li key={p.n} className="rounded-md border border-line p-3" data-probleme={p.n}>
          <div className="flex flex-wrap items-center gap-2"><SuiviEtat p={p} />{miens.length ? <Chip data-suivi-mien="">vous l’avez signalé</Chip> : null}<span className="num ml-auto text-xs text-ink2" translate="no">{p.n}{p.le ? ` · ${fmtDate(p.le)}` : ''}</span></div>
          <p className="mt-1" translate="no" lang={LANGUE !== 'fr' && p.titres[LANGUE] ? LANGUE : 'fr'}>{suiviTitre(p, LANGUE)}</p></li>); })}</ul> : null}
        {s.suivi && s.suivi.maj ? <p className="help"><span>Liste mise à jour le</span> <span className="num">{fmtDate(s.suivi.maj)}</span></p> : null}
      </div> : <div className="space-y-4" data-mes-signalements={n}>
        <p className="help">Signalements faits sur cet appareil. Cette liste n’est ni synchronisée ni sauvegardée.</p>
        {M.attente.length ? <section><h3 className="sec-t text-lg font-semibold">Pas encore envoyés</h3><ul className="mt-2 grid gap-2">{M.attente.map((x) => <li key={x.charge.cle} className="rounded-md border border-line p-3" data-sig-attente={x.charge.cle}>
          <p className="break-words" translate="no">{sigResume(x.charge.fait)}</p><p className="text-xs text-ink2"><span>Écrit le</span> <span className="num">{stabJour(x.le)}</span></p>
          <div className="mt-2 flex flex-wrap gap-2"><Btn libre size="sm" kind="primary" onClick={() => setReprise(x.charge)} data-sig-relire="">Relire et envoyer</Btn><Btn libre size="sm" onClick={() => { sigStockEcrire(sigRetirerAttente(sigStockLire(), x.charge.cle)); sigPrevenir(); }} data-sig-jeter="">Ne pas envoyer</Btn></div></li>)}</ul></section> : null}
        {M.envoyes.length ? <section><h3 className="sec-t text-lg font-semibold">Envoyés</h3><ul className="mt-2 grid gap-2">{M.envoyes.map((x) => { const p = suiviDe(s.suivi, x.n); return (<li key={x.n} className="rounded-md border border-line p-3" data-sig-envoye={x.n}>
          <div className="flex flex-wrap items-center gap-2"><b className="num" translate="no">{x.n}</b>{p ? <SuiviEtat p={p} /> : <Chip data-suivi-etat="recu">Envoyé, pas encore dans la liste</Chip>}<span className="num ml-auto text-xs text-ink2">{stabJour(x.le)}</span></div>
          <p className="mt-1 break-words" translate="no">{x.resume}</p>{p ? <p className="text-sm text-ink2"><span className="num" translate="no">{p.n}</span> · <span translate="no" lang={LANGUE !== 'fr' && p.titres[LANGUE] ? LANGUE : 'fr'}>{suiviTitre(p, LANGUE)}</span></p> : null}</li>); })}</ul>
          <div className="mt-3">{effacer ? <span className="flex flex-wrap items-center gap-2"><span className="text-sm">Effacer la liste des signalements envoyés de cet appareil ? Ils restent chez l’éditeur.</span><Btn libre size="sm" kind="danger" onClick={() => { sigStockEcrire({ ...sigStockLire(), envoyes: [] }); setEffacer(false); sigPrevenir(); }} data-sig-effacer-ok="">Effacer</Btn><Btn libre size="sm" onClick={() => setEffacer(false)}>Garder</Btn></span> : <Btn libre size="sm" kind="ghost" onClick={() => setEffacer(true)} data-sig-effacer="">Effacer cette liste…</Btn>}</div></section> : null}
        {!n ? <p data-sig-aucun="">Aucun signalement fait sur cet appareil.</p> : null}
      </div>}
      {reprise ? sigPorter(<SignalerSheet reprise={reprise} onClose={() => setReprise(null)} />) : null}{signaler ? sigPorter(<SignalerSheet onClose={() => setSignaler(false)} />) : null}
    </Sheet>);
}
function ProblemesBouton({ brut, className, size, onglet, children }) {
  const [ouvert, setOuvert] = useState(false);
  return <>{brut ? <button type="button" className={className} onClick={() => setOuvert(true)} data-problemes="">{children || 'Problèmes connus'}</button> : <Btn libre size={size} className={className} onClick={() => setOuvert(true)} data-problemes="">{children || 'Problèmes connus'}</Btn>}{ouvert ? sigPorter(<ProblemesSheet onglet={onglet} onClose={() => setOuvert(false)} />) : null}</>;
}
// App : retient l'écran ouvert, et propose d'envoyer un signalement gardé quand l'envoi est redevenu possible (jamais tout seul)
function SigAttente({ nav }) {
  const M = useSignalements(); const [pret, setPret] = useState(false); const [cache, setCache] = useState(false); const [voir, setVoir] = useState(false); const n = M.attente.length; SIG_ECRAN.nav = nav || null;
  useEffect(() => { if (!n) { setPret(false); return undefined; } let ok = true; const f = () => { sigEtat().then((e) => { if (ok) setPret(e === 'pret'); }); }; const t = setTimeout(f, 4000); window.addEventListener('online', f); return () => { ok = false; clearTimeout(t); window.removeEventListener('online', f); }; }, [n]);
  return <>{n && pret && !cache ? <div className="wrap pb-3 no-print" data-sig-bandeau={n}><Notice tone="info" title="Un signalement n’est pas encore parti"><span>Il attend sur cet appareil. Relisez-le, puis envoyez-le si vous le voulez toujours.</span><span className="mt-2 flex flex-wrap gap-2"><Btn libre size="sm" kind="primary" onClick={() => setVoir(true)} data-sig-bandeau-voir="">Voir</Btn><Btn libre size="sm" onClick={() => setCache(true)}>Plus tard</Btn></span></Notice></div> : null}{voir ? sigPorter(<ProblemesSheet onglet="miens" onClose={() => setVoir(false)} />) : null}</>;
}

/* ---------- soutenir le projet : rien n'est affiché tant qu'aucune adresse n'est écrite dans config.json ---------- */
function useSoutien() { const lire = () => soutienDe(CLOUD_CONFIG_FICHIER); const [s, setS] = useState(lire); useEffect(() => { const h = () => setS(lire()); h(); window.addEventListener('oenotrack-config', h); return () => window.removeEventListener('oenotrack-config', h); }, []); return s; } // eslint-disable-line react-hooks/exhaustive-deps
function SoutienLien({ className, phrase }) {
  const s = useSoutien(); if (!s) return null;
  return <span className={phrase ? className : undefined} data-soutien=""><a className={phrase ? 'linkish' : className} href={s.adresse} target="_blank" rel="noopener noreferrer" title={s.hote}>Soutenir le projet</a>{phrase ? <> <span>Œnotrack est gratuit et le reste. Un don est libre : il ne donne aucun droit ni aucune fonction de plus. Il se fait chez</span> <b translate="no">{s.nom}</b></> : null}</span>;
}
// Paramètres › Affichage & application
function RetoursCard() {
  const s = useSoutien();
  return <div className="card space-y-3 p-4" data-retours=""><p className="text-sm">Un problème, une idée ? Écrivez-le en quelques lignes : le message part directement à l’éditeur, avec un numéro de suivi.</p><div className="flex flex-wrap gap-2"><SignalerBouton /><ProblemesBouton /></div>{s ? <SoutienLien className="block text-sm" phrase /> : null}</div>;
}
