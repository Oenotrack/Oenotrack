/* ============ EMMENER SES DONNÉES À LA NOUVELLE ADRESSE : écrans (0.221.0-beta.1) ============
   Règles et messages : 30g-demenagement.js ; adresses : 18c-adresses.js. Trois endroits :
   - AdresseBandeau (en-tête) : « Œnotrack a une nouvelle adresse » sur l'ancienne ; sur la nouvelle encore vide, où sont restées les données ;
   - DemenagementSheet : emmener directement, par le dossier relié, ou par un fichier ; puis l'ancienne copie est marquée ;
   - DemenageePorte : ancienne copie marquée → écran qui mène à la nouvelle adresse, consultation possible, reprise de la saisie sur confirmation ;
   - PassagePage : la page https://oenotrack.fr/passage, qui reçoit. */
const dmLs = (k) => { try { return window.localStorage.getItem(k); } catch (e) { return null; } };
const dmLsPoser = (k, v) => { try { if (v == null) window.localStorage.removeItem(k); else window.localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const dmMarqueIci = () => (adrRole(adrIci()) === 'ancienne' ? dmMarqueLire(dmLs(DM_CLE)) : null);
const DM_ETAT = { lecture: false }; // ancienne copie ouverte en consultation (90-app, act)
const DM_LECTURE_MSG = 'Ancienne copie, en consultation seulement : vos données ont déménagé. Saisissez à la nouvelle adresse.';
const DM_EMMENER_EVT = 'oenotrack-emmener';
const dmEmmenerOuvrir = () => { try { window.dispatchEvent(new Event(DM_EMMENER_EVT)); } catch (e) { /* ignoré */ } };
const dmIos = () => installSysteme(installUa(), installTactile()) === 'ios';
const dmLienNouvelle = (hash) => `${ADR_NOUVELLE}/${hash || ''}`;
// config.json arrive un instant après l'ouverture : relu à ce moment
function useAdrConfig() { const [, setN] = useState(0); useEffect(() => { const f = () => setN((x) => x + 1); window.addEventListener('oenotrack-config', f); return () => window.removeEventListener('oenotrack-config', f); }, []); return adrActive(); }
// ancienne adresse : vrai une fois que la nouvelle a répondu, réglage allumé (sinon ni bandeau, ni carte ; de nouveau essayé au retour du réseau)
function useAdrPrete() {
  const active = useAdrConfig(); const utile = active && adrRole(adrIci()) === 'ancienne' && !DM_ETAT.lecture; const [prete, setPrete] = useState(ADR_ETAT.prete);
  useEffect(() => { if (!utile || prete) return undefined; let vivant = true; const f = () => adrPreteSonder().then((ok) => { if (vivant && ok) setPrete(true); }); f(); window.addEventListener('online', f); return () => { vivant = false; window.removeEventListener('online', f); }; }, [utile, prete]);
  return utile && prete;
}
// comptes, en deux colonnes si l'on compare
function DmComptes({ bilan, apres }) {
  const A = dmBilanNorm(bilan); const B = apres ? dmBilanNorm(apres) : null;
  return (<table className="tbl text-sm" data-dm-comptes=""><thead><tr><th>Contenu</th><th className="num">{B ? 'Avant' : 'Nombre'}</th>{B ? <th className="num">À la nouvelle adresse</th> : null}</tr></thead>
    <tbody>{DM_COMPTES.map(([k, nom]) => <tr key={k} data-dm-compte={k}><td>{nom}</td><td className="num">{fmt(A[k], 0)}</td>{B ? <td className="num">{fmt(B[k], 0)}{A[k] === B[k] ? <span className="text-ok"> ✓</span> : <b className="text-bad"> ≠</b>}</td> : null}</tr>)}</tbody></table>);
}
const DmSuites = () => (<div className="text-sm" data-dm-suites=""><p className="font-semibold">Ensuite, à la nouvelle adresse</p>
  <ol className="ml-5 list-decimal space-y-1"><li>Reliez de nouveau votre dossier, si vous en utilisez un. Google Drive : créez un nouveau dossier, l’ancien n’apparaît pas à cette adresse.</li><li>Activez de nouveau l’empreinte, le visage ou le code PIN (Paramètres › Utilisateurs & droits).</li><li>Installez l’application depuis la nouvelle adresse, puis supprimez l’ancienne icône.</li><li>Refaites la même chose sur chacun de vos appareils.</li></ol></div>);

/* ---------- côté ancienne adresse : le passage direct ---------- */
const DM_ATTENTE_MS = 25000; const DM_MUET_MS = 120000; // page pas encore ouverte ; plus de réponse pendant l'envoi
function useDmPassage({ dbRef }) {
  const [e, setE0] = useState({ etape: 'repos' }); const S = useRef({ id: '', fen: null, docs: [], etape: 'repos' }); const vivant = useRef(true);
  const setE = (x) => { S.current.etape = x.etape || S.current.etape; if (vivant.current) setE0((a) => ({ ...a, ...x })); };
  const envoyer = (type, plus, transfert) => { const s = S.current; s.vu = Date.now(); s.fen.postMessage(dmMessage(type, s.id, plus), ADR_NOUVELLE, transfert || []); };
  const finir = (etape, plus) => { S.current.actif = false; setE({ etape, ...(plus || {}) }); };
  const docSuivant = async () => { // un document à la fois : illisible ou absent d'ici, il est compté et sauté
    const s = S.current; const id = s.id;
    while (s.k < s.docs.length) {
      const d = s.docs[s.k]; let b = null; try { b = await docGetLocal(d.id); } catch (er) { b = null; } if (!s.actif || s.id !== id) return;
      if (b) { const o = await b.arrayBuffer(); const sha = await dmEmpreinte(o); if (!s.actif || s.id !== id) return; s.i += 1; s.k += 1; setE({ fait: s.k }); envoyer('doc', { i: s.i, doc: d.id, mime: String(d.mime || b.type || ''), octets: o, sha }, [o]); return; }
      s.k += 1; s.illisibles += 1;
    }
    envoyer('fin');
  };
  const recevoir = useRef(null); recevoir.current = async (ev) => {
    const s = S.current; if (!s.actif) return; const m = dmRecevoir(ev, { cote: 'ancienne', fenetre: s.fen, id: s.id }); if (!m) return; s.vu = Date.now();
    try {
      if (m.type === 'pret') { // page ouverte, ou rechargée en route (autre onglet, coffre) : le passage repart de son début, avec un autre numéro
        s.id = dmNumero(); s.texte = ''; setE({ etape: 'accord', la: { vierge: m.vierge === true, protegee: m.protegee === true, bilan: dmBilanNorm(m.bilan) } }); envoyer('bonjour', { version: APP_VERSION, bilan: dmBilan(dbRef.current), protegee: securiteActive(dbRef.current) }); return;
      }
      if (m.type === 'refuse' || m.type === 'arret') { finir('arrete', { raison: String(m.raison || '').slice(0, 40) }); return; }
      if (m.type === 'accepte' && s.etape === 'accord') {
        const d = dbRef.current; s.db = d; s.texte = JSON.stringify(d); s.bilan = dmBilan(d); s.docs = []; s.absents = 0; s.illisibles = 0; s.k = 0; s.i = 0;
        for (const x of d.docs || []) { let la = false; try { la = !!x && await docExiste(x.id); } catch (er) { la = false; } if (la) s.docs.push(x); else s.absents += 1; }
        const prefs = {}; try { for (let i = 0; i < window.localStorage.length; i += 1) { const k = window.localStorage.key(i); prefs[k] = window.localStorage.getItem(k); } } catch (er) { /* réglages : facultatifs */ }
        const sha = await dmEmpreinte(new TextEncoder().encode(s.texte)); setE({ etape: 'envoi', fait: 0, n: s.docs.length }); envoyer('base', { texte: s.texte, sha, prefs: dmPrefs(prefs), docs: s.docs.length }); return;
      }
      if (m.type === 'recu' && s.etape === 'envoi' && m.i === s.i) { await docSuivant(); return; }
      if (m.type === 'controle' && s.etape === 'envoi') {
        const ecarts = dmEcarts(s.bilan, m.bilan); const docsOk = dmEntier(m.docs) === s.i; const change = JSON.stringify(dbRef.current) !== s.texte;
        if (ecarts.length || !docsOk) finir('ecart', { avant: s.bilan, apres: dmBilanNorm(m.bilan) }); else if (change) finir('change'); else finir('fait', { avant: s.bilan, apres: dmBilanNorm(m.bilan), absents: s.absents, illisibles: s.illisibles, docs: s.i });
      }
    } catch (er) { try { envoyer('arret', { raison: 'erreur' }); } catch (e2) { /* page fermée */ } finir('erreur'); }
  };
  useEffect(() => {
    vivant.current = true; const f = (ev) => recevoir.current(ev); window.addEventListener('message', f);
    const t = setInterval(() => { const s = S.current; if (!s.actif) return; let fermee = false; try { fermee = !s.fen || s.fen.closed; } catch (e2) { fermee = false; }
      if (s.etape === 'attente') { if (Date.now() - s.debut > DM_ATTENTE_MS) setE({ long: true }); } else if (fermee) finir('fermee'); else if (s.etape === 'envoi' && Date.now() - s.vu > DM_MUET_MS) finir('erreur'); }, 1000);
    const q = (ev) => { if (S.current.actif && S.current.etape === 'envoi') { ev.preventDefault(); ev.returnValue = ''; } }; window.addEventListener('beforeunload', q);
    return () => { vivant.current = false; if (S.current.actif && S.current.id) { try { envoyer('arret', { raison: 'ferme' }); } catch (e2) { /* page fermée */ } } S.current.actif = false; window.removeEventListener('message', f); clearInterval(t); window.removeEventListener('beforeunload', q); };
  }, []);
  // appelé par le clic lui-même (sinon le navigateur bloque la fenêtre) ; l'adresse d'où l'on vient est dite à la page, qui la contrôle
  const ouvrir = () => { const s = S.current; const w = window.open(`${ADR_NOUVELLE}/passage#de=${adrNom(adrIci())}`, '_blank'); if (!w) { setE({ etape: 'bloquee' }); return; } Object.assign(s, { fen: w, id: '', actif: true, debut: Date.now(), vu: Date.now() }); setE({ etape: 'attente', long: false }); };
  const arreter = () => { const s = S.current; if (s.actif && s.id) { try { envoyer('arret', { raison: 'annule' }); } catch (er) { /* page fermée */ } } s.actif = false; setE({ etape: 'repos' }); };
  return { ...e, ouvrir, arreter };
}
const DM_ECHECS = {
  bloquee: ['Le navigateur a bloqué l’ouverture de la page', 'Autorisez les fenêtres de ce site, puis touchez de nouveau le bouton.'],
  fermee: ['La nouvelle page a été fermée', 'Rien n’a changé ici. Recommencez quand vous voulez.'],
  arrete: ['Le passage a été arrêté', 'Rien n’a changé ici. Recommencez quand vous voulez.'],
  erreur: ['Le passage n’est pas allé au bout', 'Rien n’a changé ici : vos données sont toujours sur cette page. Recommencez, ou passez par un fichier.'],
  change: ['Une saisie a été faite pendant le passage', 'La copie arrivée là-bas ne la contient pas. Recommencez : elle sera remplacée par la version à jour.'],
  ecart: ['Les deux copies ne contiennent pas la même chose', 'Cette copie reste la bonne : continuez ici et recommencez le passage, ou passez par un fichier.'],
};
function DemenagementSheet({ onClose }) {
  const { db, uid, secu, cloud, sync, confirm } = useApp(); const dbRef = useRef(db); dbRef.current = db; const P = useDmPassage({ dbRef }); const { exporter, busy } = useExportComplet();
  const u = secu ? utilisateurDe(db, uid) : null; const permis = !secu || peut(db, uid, 'sauvegarde'); const vierge = baseVierge(db); const ios = dmIos() && estInstallee();
  const relie = !!(cloud && cloud.lie && cloud.F && cloud.F.id !== 'google'); /* Google : un identifiant par site, le dossier créé ici est invisible à la nouvelle adresse */ const [mode, setMode] = useState(ios ? 'fichier' : 'direct'); const [mdp, setMdp] = useState(''); const [mdpOk, setMdpOk] = useState(!u); const [err, setErr] = useState(''); const [verif, setVerif] = useState(false);
  const [vu, setVu] = useState(false); const bilan = dmBilan(db); const [marque, setMarque] = useState(false); const marqueRef = useRef(false);
  const marquer = (m, b) => { if (marqueRef.current) return; if (!dmLsPoser(DM_CLE, JSON.stringify(dmMarque({ mode: m, bilan: b || bilan })))) { setErr('Le navigateur refuse d’enregistrer la marque de cette copie : ne saisissez plus rien ici.'); } marqueRef.current = true; setMarque(true); if (cloud && cloud.lie) cloud.suspendre(); if (sync) sync.suspendre(); };
  useEffect(() => { if (P.etape === 'fait') marquer('direct', P.avant); }, [P.etape]);
  const fermer = () => { if (marqueRef.current) window.location.reload(); else onClose(); }; // l'ancienne copie se rouvre alors sur son écran
  const verifier = async (e) => { if (e) e.preventDefault(); if (!mdp || verif) return; const at = essaisAttente(essaisLire()); if (at) { setErr(essaisMessage(at)); return; } setVerif(true); setErr(''); let ok = false; try { ok = await mdpVerifier(mdp, u.mdp); } catch (er) { ok = false; } setVerif(false); if (ok) { essaisEcrire(null); setMdp(''); setMdpOk(true); } else { const x = essaisEchec(essaisLire()); essaisEcrire(x); setMdp(''); setErr(x.attente ? essaisMessage(x.attente) : 'Mot de passe incorrect.'); } };
  const enCours = ['attente', 'accord', 'envoi'].includes(P.etape); const echec = DM_ECHECS[P.etape];
  const marquerMain = async () => { if (await confirm({ title: 'Marquer cette copie comme déménagée ?', body: 'Elle est gardée, mais ne s’ouvrira plus qu’en consultation. Vous saisirez désormais à la nouvelle adresse.', ok: 'Marquer cette copie' })) marquer(mode); };
  let corps; let pied = <Btn libre onClick={fermer}>Fermer</Btn>;
  if (marque) {
    corps = <><Notice tone="ok" title="Vos données sont à la nouvelle adresse">{P.etape === 'fait' ? 'Tout a été recompté là-bas : les deux copies sont identiques.' : 'Cette copie est gardée ici et marquée « déménagée ».'}</Notice>
      {P.etape === 'fait' ? <DmComptes bilan={P.avant} apres={P.apres} /> : null}
      {P.absents ? <p className="text-sm" data-dm-absents={P.absents}>{`${P.absents} document(s) n’étaient pas sur cet appareil, seulement dans le dossier relié : ils reviendront quand vous relierez ce dossier.`}</p> : null}
      {P.illisibles ? <Notice tone="warn"><span data-dm-illisibles={P.illisibles}>{`${P.illisibles} document(s) illisible(s) ici n’ont pas pu partir : joignez-les de nouveau depuis votre fichier d’origine.`}</span></Notice> : null}
      <DmSuites />{err ? <Notice tone="bad">{err}</Notice> : null}</>;
    pied = <><Btn libre onClick={fermer}>Fermer</Btn>{P.etape === 'fait' ? null : <a className="btn btn-primary" href={dmLienNouvelle()} data-dm-aller="">{`Ouvrir ${adrNom(ADR_NOUVELLE)}`}</a>}</>;
  } else if (vierge && !permis) corps = null;
  else if (!permis) corps = <Notice tone="info" title="À faire par une personne autorisée">Emmener les données demande le droit « Sauvegardes et Drive » : adressez-vous à un administrateur.</Notice>;
  else {
    corps = <>
      {vierge ? <Notice tone="info" title="Aucune donnée de votre cave ici"><span data-dm-vide="">Ce navigateur ne contient, à cette adresse, que le jeu d’exemple ou une base vide. Si vous cherchez vos données, ouvrez cette adresse avec l’appareil et le navigateur où vous les avez saisies, ou par l’icône de l’application.</span></Notice> : null}
      <p className="text-sm">Un navigateur range les données par adresse. Les vôtres sont ici ; elles n’apparaîtront à la nouvelle adresse qu’une fois emmenées. Rien n’est effacé de cette page.</p>
      <DmComptes bilan={bilan} />
      {!mdpOk ? <form className="space-y-2" onSubmit={verifier} data-dm-mdp=""><p className="text-sm"><b>Votre mot de passe sera demandé à la nouvelle adresse</b> : l’empreinte et le visage n’y marcheront pas tout de suite. Saisissez-le maintenant pour être sûr de le connaître.</p><Field label="Votre mot de passe"><MdpInput value={mdp} onChange={setMdp} label="Votre mot de passe" /></Field><p className="help">Oublié ? Changez-le d’abord dans Paramètres › Utilisateurs & droits, ou demandez à un administrateur.</p><Btn kind="primary" type="submit" libre disabled={!mdp || verif}>{verif ? 'Vérification…' : 'Vérifier'}</Btn></form> : <>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Comment emmener vos données">{[['direct', 'Directement'], ...(relie ? [['dossier', 'Par le dossier relié']] : []), ['fichier', 'Par un fichier']].map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={mode === k} className={cx('btn', mode === k && 'btn-primary')} disabled={enCours} onClick={() => setMode(k)} data-dm-mode={k}>{l}</button>)}</div>
        {mode === 'direct' ? <div className="space-y-2" data-dm-direct={P.etape}>
          {echec ? <Notice tone={P.etape === 'arrete' || P.etape === 'fermee' ? 'info' : 'warn'} title={echec[0]}>{echec[1]}{P.raison === 'protegee' ? <span className="mt-1 block" data-dm-protegee="">La nouvelle adresse contient déjà une base protégée par des identifiants. Enregistrez un fichier ici, puis importez-le là-bas en étant connecté.</span> : null}</Notice> : null}
          {P.etape === 'ecart' ? <DmComptes bilan={P.avant} apres={P.apres} /> : null}
          {!enCours ? <><p className="text-sm">Une page d’{adrNom(ADR_NOUVELLE)} s’ouvre dans un autre onglet et demande votre accord. Vos données passent d’une page à l’autre dans ce navigateur, sans aucun serveur. Laissez les deux pages ouvertes.</p>{ios ? <Notice tone="warn">Sur iPhone et iPad, l’application installée garde ses données à part : passez plutôt par un fichier.</Notice> : null}<Btn kind="primary" libre onClick={P.ouvrir} data-dm-ouvrir="">{echec ? 'Recommencer' : 'Emmener mes données'}</Btn></> : null}
          {P.etape === 'attente' ? <p className="text-sm" role="status"><Sablier /><span>Ouverture de la nouvelle page…</span></p> : null}
          {P.etape === 'attente' && P.long ? <Notice tone="warn" title="La nouvelle page ne répond pas">Vérifiez qu’elle est ouverte et qu’elle ne demande rien (autre onglet d’Œnotrack, mot de passe de l’appareil). Si rien ne vient, passez par un fichier.</Notice> : null}
          {P.etape === 'accord' ? <Notice tone="info" title="Donnez votre accord sur l’autre page">{`Allez dans l’onglet ${adrNom(ADR_NOUVELLE)} et touchez « Recevoir mes données ».`}</Notice> : null}
          {P.etape === 'envoi' ? <div role="status"><p className="text-sm"><Sablier /><span>{P.n ? `Envoi des documents : ${P.fait || 0} sur ${P.n}. Ne fermez aucune des deux pages.` : 'Envoi de la base. Ne fermez aucune des deux pages.'}</span></p></div> : null}
          {enCours ? <Btn libre onClick={P.arreter} data-dm-arreter="">Arrêter</Btn> : null}
        </div> : null}
        {mode === 'dossier' && relie ? <div className="space-y-2 text-sm" data-dm-dossier=""><p>{`Vos données sont aussi dans « ${(cloud.etat.dossier || {}).nom || ''} » (${cloud.F.nom}).`}</p>{cloud.aEnvoyer || cloud.statut === 'reconnecter' ? <Notice tone="warn">Des saisies ne sont pas encore parties dans le dossier : synchronisez d’abord (Paramètres › Sauvegarde & Drive).</Notice> : null}<ol className="ml-5 list-decimal space-y-1"><li>{`Ouvrez ${adrNom(ADR_NOUVELLE)} dans ce navigateur.`}</li><li>Paramètres › Sauvegarde & Drive : reliez le même compte et le même dossier. Vos données reviennent.</li><li>Comparez les nombres ci-dessus, puis revenez ici.</li></ol></div> : null}
        {mode === 'fichier' ? <div className="space-y-2 text-sm" data-dm-fichier=""><ol className="ml-5 list-decimal space-y-1"><li><span>Enregistrez une copie complète :</span> <Btn size="sm" libre disabled={busy} onClick={() => exporter()} data-dm-exporter="">{busy ? 'Enregistrement…' : 'Enregistrer la copie'}</Btn></li>{ios ? <li>Dans Safari, ouvrez la nouvelle adresse, ajoutez-la à l’écran d’accueil, puis ouvrez Œnotrack par cette nouvelle icône.</li> : <li>{`Ouvrez ${adrNom(ADR_NOUVELLE)}.`}</li>}<li>Paramètres › Sauvegarde & Drive › « Importer une sauvegarde » : choisissez ce fichier.</li><li>Comparez les nombres ci-dessus, puis revenez ici.</li></ol></div> : null}
        {mode !== 'direct' && !vierge ? <div className="space-y-2" data-dm-marquer=""><Check checked={vu} onChange={setVu} label="J’ai retrouvé toutes mes données à la nouvelle adresse" /><div className="flex flex-wrap gap-2"><a className="btn" href={dmLienNouvelle()} target="_blank" rel="noopener noreferrer">{`Ouvrir ${adrNom(ADR_NOUVELLE)}`}</a><Btn kind="primary" libre disabled={!vu} onClick={marquerMain} data-dm-marquer-ok="">Marquer cette copie comme déménagée</Btn></div></div> : null}
        <Aide id="dm-non" replie titre="ℹ Ce qui n’est pas emmené" resume="Connexions, mots de passe de l’appareil, empreinte."><ul className="ml-5 list-disc space-y-1 text-sm" data-dm-non="">{DM_NON_EMMENE.map((t) => <li key={t}>{t}</li>)}</ul></Aide>
      </>}
      {err ? <div className="login-err" role="alert">{err}</div> : null}
    </>;
  }
  return <Sheet title={marque ? 'C’est fait' : 'Emmener mes données'} sub={`${adrNom(adrIci())} → ${adrNom(ADR_NOUVELLE)}`} onClose={fermer} footer={pied} libre><div className="space-y-4" data-demenagement={marque ? 'fait' : P.etape}>{corps}</div></Sheet>;
}

/* ---------- bandeaux ---------- */
function AdresseBandeau({ cache }) {
  const { db, setTab } = useApp(); const active = useAdrPrete(); const role = adrRole(adrIci()); const [ouvert, setOuvert] = useState(() => role === 'ancienne' && !DM_ETAT.lecture && /[?&]emmener=1\b/.test(window.location.search)); const [tard, setTard] = useState(() => dmLs(DM_TARD_CLE)); const [vu, setVu] = useState(() => dmLs(DM_VU_CLE));
  useEffect(() => { if (/[?&]emmener=1\b/.test(window.location.search)) retourAdresse(window.location.pathname + window.location.hash); const f = () => setOuvert(true); window.addEventListener(DM_EMMENER_EVT, f); return () => window.removeEventListener(DM_EMMENER_EVT, f); }, []);
  if (cache || !role) return null;
  const fiche = ouvert ? <DemenagementSheet onClose={() => setOuvert(false)} /> : null; const vierge = baseVierge(db);
  if (role === 'ancienne') {
    if (DM_ETAT.lecture) return <div className="wrap pb-3 no-print" data-adresse-bandeau="lecture"><Notice tone="warn" title="Ancienne copie, en consultation seulement"><span className="block">Vos données ont déménagé : ce que vous voyez ici n’est plus à jour.</span><span className="mt-2 block"><a className="btn btn-primary btn-sm" href={dmLienNouvelle()}>{`Ouvrir ${adrNom(ADR_NOUVELLE)}`}</a></span></Notice></div>;
    const b = dmBandeau({ role, active, demenagee: false, vierge, tard, aujourdhui: todayISO() }); if (!b) return fiche;
    const plusTard = () => { const t = todayISO(); dmLsPoser(DM_TARD_CLE, t); setTard(t); };
    return <><div className="wrap pb-3 no-print" data-adresse-bandeau={b}><Notice tone="info" title={`Œnotrack a une nouvelle adresse : ${adrNom(ADR_NOUVELLE)}`}>
      <span className="block">{b === 'emmener' ? 'Vos données sont ici, dans ce navigateur : elles ne sont pas encore à la nouvelle adresse. Emmenez-les en une fois, puis travaillez seulement là-bas.' : 'Vous n’avez pas encore saisi de données ici : commencez directement à la nouvelle adresse.'}</span>
      <span className="mt-2 flex flex-wrap gap-2">{b === 'emmener' ? <Btn size="sm" kind="primary" libre onClick={() => setOuvert(true)} data-adresse-emmener="">Emmener mes données</Btn> : <><a className="btn btn-primary btn-sm" href={dmLienNouvelle()} data-adresse-aller="">{`Ouvrir ${adrNom(ADR_NOUVELLE)}`}</a><Btn size="sm" libre onClick={() => setOuvert(true)} data-adresse-emmener="">J’ai pourtant des données ici</Btn></>}<Btn size="sm" kind="ghost" libre onClick={plusTard} data-adresse-plus-tard="">Plus tard</Btn></span>
    </Notice></div>{fiche}</>;
  }
  if (!vierge || vu) return null;
  return <div className="wrap pb-3 no-print" data-adresse-bandeau="anciennes"><Notice tone="info" title="Vous utilisiez déjà Œnotrack ? Vos données ne sont pas perdues"><AnciennesDonneesTexte />
    <span className="mt-2 flex flex-wrap gap-2"><AnciennesDonneesLien className="btn btn-primary btn-sm" /><Btn size="sm" libre onClick={() => setTab('params', 'sauvegarde')} data-adresse-fichier="">J’ai un fichier de sauvegarde</Btn><Btn size="sm" kind="ghost" libre onClick={() => { dmLsPoser(DM_VU_CLE, todayISO()); setVu('1'); }} data-adresse-jamais="">Je n’en avais pas</Btn></span></Notice></div>;
}
const AnciennesDonneesTexte = () => <span className="block">{`Elles sont restées à l’ancienne adresse, ${adrNom(ADR_ANCIENNES[0])}, dans le navigateur où vous les avez saisies. Allez les chercher : rien n’est à ressaisir.`}</span>;
const AnciennesDonneesLien = ({ className }) => <a className={className} href={`${ADR_ANCIENNES[0]}/?emmener=1`} data-adresse-chercher="">Aller les chercher</a>;
// page de présentation de la nouvelle adresse, à la toute première ouverture
function AnciennesDonneesAccueil() { const { db } = useApp(); if (adrRole(adrIci()) !== 'nouvelle' || !baseVierge(db)) return null; return <div data-accueil-anciennes=""><Notice tone="info" title="Vous utilisiez déjà Œnotrack ? Vos données ne sont pas perdues"><AnciennesDonneesTexte /><span className="mt-2 block"><AnciennesDonneesLien className="btn btn-sm" /></span></Notice></div>; }
// Paramètres › Sauvegarde & Drive : toujours proposé sur l'ancienne adresse, même après « Plus tard »
function AdresseCarte() { const active = useAdrPrete(); if (!active || adrRole(adrIci()) !== 'ancienne' || DM_ETAT.lecture) return null; return <section className="card space-y-2 p-4" data-adresse-carte=""><h3 className="text-lg font-semibold">{`Nouvelle adresse : ${adrNom(ADR_NOUVELLE)}`}</h3><p className="text-sm">Vos données sont ici, dans ce navigateur. Emmenez-les en une fois, puis travaillez seulement là-bas.</p><Btn libre onClick={dmEmmenerOuvrir}>Emmener mes données</Btn></section>; }
// visiteur sans rien ici : conduit à la nouvelle adresse, une fois vérifié qu'elle répond (jamais pendant une saisie : présentation encore affichée)
function useAdrConduire(neuf, accueil) {
  const active = useAdrConfig(); const vue = useRef(accueil); vue.current = accueil;
  useEffect(() => { const o = () => adrConduire({ role: adrRole(adrIci()), active: adrActive(), neuf, accueil: vue.current === 'premier', installee: estInstallee(), recherche: window.location.search }); if (!o()) return undefined; let vivant = true; adrPreteSonder().then((ok) => { if (vivant && ok && o()) window.location.replace(dmLienNouvelle(window.location.hash)); }); return () => { vivant = false; }; }, [active]);
}

/* ---------- ancienne copie marquée ---------- */
function DemenageePorte({ children }) {
  const [marque, setMarque] = useState(dmMarqueIci); const [lecture, setLecture] = useState(false); const [reprise, setReprise] = useState(false);
  if (!marque || lecture) return children;
  const b = marque.bilan; const lien = dmLienNouvelle(window.location.hash);
  const reprendre = () => { if (dmLsPoser(DM_CLE, null)) setMarque(null); };
  return (
    <div className="login-wrap" data-demenagee={marque.mode}>
      <div className="login-card card" role="region" aria-label="Vos données ont déménagé">
        <div className="login-tete"><div className="logo-beta"><Brand size={34} apparition="connexion" /><BetaPastille /></div><LangueChoix compact /></div>
        <div><h1 className="login-titre">Vos données ont déménagé</h1>
          <p className="text-sm">{marque.le ? `Depuis le ${fmtDate(marque.le.slice(0, 10))}, vous travaillez à la nouvelle adresse : ${adrNom(marque.vers)}.` : `Vous travaillez désormais à la nouvelle adresse : ${adrNom(marque.vers)}.`}</p></div>
        <a className="btn btn-primary w-full" href={lien} data-demenagee-aller="">{`Ouvrir ${adrNom(marque.vers)}`}</a>
        <p className="text-xs text-ink2">{`Une copie de secours est gardée ici, telle qu’elle était ce jour-là : ${fmt(b.operations, 0)} opération(s), ${fmt(b.lots, 0)} lot(s), ${fmt(b.documents, 0)} document(s). Elle ne reçoit plus vos saisies.`}</p>
        <details className="login-aide" data-demenagee-plus=""><summary className="linkish">Ouvrir quand même l’ancienne copie</summary><div className="space-y-2 pt-2">
          <Btn size="sm" libre onClick={() => { DM_ETAT.lecture = true; setLecture(true); }} data-demenagee-consulter="">La consulter, sans rien changer</Btn>
          <p className="text-xs text-ink2">Reprendre la saisie ici ferait deux bases différentes : ce que vous saisissez d’un côté n’apparaîtrait pas de l’autre.</p>
          {reprise ? <div className="space-y-2"><Notice tone="warn" title="Reprendre la saisie sur l’ancienne adresse ?">À faire seulement si vos données ne sont pas à la nouvelle adresse. Ne saisissez plus rien là-bas ensuite.</Notice><div className="flex flex-wrap gap-2"><Btn libre onClick={() => setReprise(false)}>Annuler</Btn><Btn kind="danger" libre onClick={reprendre} data-demenagee-reprendre-ok="">Reprendre ici</Btn></div></div> : <Btn size="sm" libre onClick={() => setReprise(true)} data-demenagee-reprendre="">Reprendre la saisie ici…</Btn>}
        </div></details>
      </div>
    </div>
  );
}

/* ---------- côté nouvelle adresse : la page qui reçoit ---------- */
// base relue sur le disque (enveloppe déchiffrée de nouveau), jamais la copie en mémoire : c'est elle que l'on recompte
async function dmRelire() {
  let brut = coffreLsLire(STORAGE_KEY); if (coffreRenvoiJeton(brut)) { const r = await coffreBaseLireIdb(); brut = r && r.env; }
  const env = coffreEnveloppe(brut); return env ? coffreDechiffrerAvec(_coffre.dek, env, STORAGE_KEY) : brut;
}
const DM_REFUS_ICI = { protegee: 'Une base protégée par des identifiants est déjà enregistrée ici : elle ne peut être remplacée que par une personne connectée. Fermez cette page, enregistrez un fichier depuis l’ancienne adresse, puis importez-le ici (Paramètres › Sauvegarde & Drive).', illisible: 'Des données déjà enregistrées ici sont illisibles : ouvrez d’abord Œnotrack à cette adresse pour les mettre de côté.' };
function PassagePage() {
  const [e, setE] = useState({ etape: 'attente' }); const S = useRef({ id: '', ecrits: [] }); const [remplacer, setRemplacer] = useState(false);
  const ici = useMemo(() => { const l = loadDb(); return { db: l.db, vierge: !l.db || baseVierge(l.db), refus: l.illisible ? 'illisible' : l.db && !baseVierge(l.db) && securiteActive(l.db) ? 'protegee' : '' }; }, []);
  const de = useMemo(() => { const m = /[#&]de=([a-z0-9.-]+)/i.exec(window.location.hash); return ADR_ANCIENNES.find((o) => adrNom(o) === (m && m[1])) || ''; }, []); const etape = useRef('attente'); const aller = (x) => { etape.current = x.etape || etape.current; setE((a) => ({ ...a, ...x })); };
  const envoyer = (type, plus) => { const s = S.current; s.vu = Date.now(); s.fen.postMessage(dmMessage(type, s.id, plus), de); };
  // rien de commencé ne reste : documents déjà rangés pendant ce passage retirés, base d'ici intacte (elle n'est écrite qu'à la fin)
  const abandonner = async (raison, dire) => { const s = S.current; const L = s.ecrits; s.ecrits = []; s.base = null; if (dire) { try { envoyer('arret', { raison }); } catch (er) { /* page fermée */ } } aller({ etape: 'arrete', raison }); for (const id of L) { try { await docDel(id); } catch (er) { /* retiré au prochain passage */ } } };
  const recevoir = useRef(null); recevoir.current = async (ev) => {
    const s = S.current; const m = dmRecevoir(ev, { cote: 'nouvelle', fenetre: s.fen, id: s.id }); if (!m || ev.origin !== de) return; s.vu = Date.now();
    try {
      if (m.type === 'bonjour') { if (etape.current !== 'attente') return; s.id = m.id; s.avant = dmBilanNorm(m.bilan); if (ici.refus) { envoyer('refuse', { raison: ici.refus }); aller({ etape: 'refus' }); return; } aller({ etape: 'accord', avant: s.avant, protegee: m.protegee === true }); return; }
      if (m.type === 'arret') { if (!['fait', 'arrete', 'refus'].includes(etape.current)) await abandonner(String(m.raison || ''), false); return; }
      if (etape.current !== 'reception') return;
      if (m.type === 'base' && !s.base) {
        if (typeof m.texte !== 'string' || await dmEmpreinte(new TextEncoder().encode(m.texte)) !== m.sha) throw new Error('base'); const r = dmBaseLire(m.texte); if (!r.ok) throw new Error('base');
        s.base = r.db; s.prefs = dmPrefs(m.prefs); s.ids = new Set((r.db.docs || []).map((d) => d && d.id)); s.n = Math.min(dmEntier(m.docs), DM_DOCS_MAX); s.i = 0; s.recus = []; aller({ n: s.n, fait: 0 }); envoyer('recu', { i: 0 }); return;
      }
      if (m.type === 'doc' && s.base && m.i === s.i + 1 && s.i < s.n) {
        if (!dmDocOk(m, s.ids) || await dmEmpreinte(m.octets) !== m.sha) throw new Error('document'); const deja = await docExiste(m.doc); if (!deja) s.ecrits.push(m.doc);
        await docPut(m.doc, new Blob([m.octets], { type: String(m.mime || '').slice(0, 120) })); const b = await docGetLocal(m.doc); if (!b || await dmEmpreinte(await b.arrayBuffer()) !== m.sha) throw new Error('document');
        if (etape.current !== 'reception') return; s.i += 1; s.recus.push(m.doc); aller({ fait: s.i }); envoyer('recu', { i: s.i }); return;
      }
      if (m.type === 'fin' && s.base && !s.finie) {
        s.finie = true; aller({ etape: 'controle' }); const nd = dmBaseArrivee(s.base, { de, appareil: appareilNom() });
        if (!ici.vierge && !(await pointRetourEcrire(ici.db, 'Données de l’ancienne adresse (toute la base remplacée)'))) throw new Error('point');
        coffreEcrire(STORAGE_KEY, JSON.stringify(nd)); await coffreAttendre(); const relue = JSON.parse(await dmRelire()); const apres = dmBilan(relue); if (relue.meta.seq !== nd.meta.seq) throw new Error('relecture');
        s.ecrits = []; [CLOUD_ETAT_KEY, SYNC_KEY].forEach((k) => dmLsPoser(k, null)); Object.keys(s.prefs).forEach((k) => dmLsPoser(k, s.prefs[k])); dmLsPoser(ACCUEIL_KEY, 'vu'); await appareilApresImport(nd);
        let docs = 0; for (const id of s.recus) if (await docExiste(id)) docs += 1; envoyer('controle', { bilan: apres, docs }); aller({ etape: 'fait', apres, ok: !dmEcarts(s.avant, apres).length && docs === s.i });
      }
    } catch (er) { await abandonner(docErreurCause(er) === 'quota' ? 'place' : 'erreur', true); }
  };
  useEffect(() => {
    let w = null; try { w = window.opener; } catch (er) { w = null; } if (!w || !de) { aller({ etape: 'seule' }); return undefined; } const s = S.current; s.fen = w;
    const f = (ev) => recevoir.current(ev); window.addEventListener('message', f); envoyer('pret', { vierge: ici.vierge, protegee: ici.refus === 'protegee', bilan: dmBilan(ici.db) });
    const t = setInterval(() => { let fermee = false; try { fermee = s.fen.closed; } catch (er) { fermee = false; } if (fermee && ['attente', 'accord', 'reception'].includes(etape.current)) abandonner('fermee', false); else if (etape.current === 'reception' && Date.now() - s.vu > DM_MUET_MS) abandonner('erreur', true); }, 1000);
    const q = (ev) => { if (['reception', 'controle'].includes(etape.current)) { ev.preventDefault(); ev.returnValue = ''; } }; window.addEventListener('beforeunload', q);
    return () => { window.removeEventListener('message', f); clearInterval(t); window.removeEventListener('beforeunload', q); };
  }, []);
  const accepter = () => { aller({ etape: 'reception', n: 0, fait: 0 }); envoyer('accepte'); }; const refuser = () => abandonner('refuse', true); const nomDe = adrNom(de || ADR_ANCIENNES[0]);
  return (
    <div className="login-wrap" data-passage={e.etape}>
      <main className="login-card card" style={{ maxWidth: 520 }} aria-label="Recevoir mes données">
        <div className="login-tete"><div className="logo-beta"><Brand size={34} /><BetaPastille /></div><LangueChoix compact /></div>
        {e.etape === 'attente' ? <p className="text-sm" role="status"><Sablier /><span>{`Liaison avec ${nomDe}…`}</span></p> : null}
        {e.etape === 'seule' ? <><h1 className="login-titre">Emmener ses données</h1><p className="text-sm">{`Cette page reçoit les données de l’ancienne adresse. Elle s’ouvre depuis ${nomDe} : touchez-y « Emmener mes données ».`}</p><p className="text-sm">Si vous en venez, votre navigateur n’a pas gardé le lien entre les deux pages : passez par un fichier. Rien n’a changé là-bas.</p><AnciennesDonneesLien className="btn btn-primary w-full" /></> : null}
        {e.etape === 'refus' ? <><h1 className="login-titre">Rien n’a été remplacé</h1><Notice tone="warn"><span data-passage-refus={ici.refus}>{DM_REFUS_ICI[ici.refus]}</span></Notice></> : null}
        {e.etape === 'accord' ? <><h1 className="login-titre">Recevoir vos données ?</h1><p className="text-sm">{`Elles viennent de ${nomDe}, dans ce navigateur. Acceptez seulement si vous venez de toucher « Emmener mes données ».`}</p><DmComptes bilan={e.avant} apres={null} />
          {!ici.vierge ? <div data-passage-remplacer=""><Notice tone="warn" title="Des données sont déjà enregistrées ici">{`${fmt((ici.db.ops || []).length, 0)} opération(s) et ${fmt((ici.db.lots || []).length, 0)} lot(s) seront remplacés, pas réunis. Une copie est d’abord rangée parmi les points de restauration.`}</Notice><Check checked={remplacer} onChange={setRemplacer} label="Remplacer ce qui est ici" /></div> : null}
          <div className="flex flex-wrap gap-2"><Btn kind="primary" libre disabled={!ici.vierge && !remplacer} onClick={accepter} data-passage-accepter="">Recevoir mes données</Btn><Btn libre onClick={refuser} data-passage-refuser="">Non, ne rien recevoir</Btn></div></> : null}
        {e.etape === 'reception' || e.etape === 'controle' ? <div role="status"><h1 className="login-titre">{e.etape === 'controle' ? 'Contrôle…' : 'Réception…'}</h1><p className="text-sm"><Sablier /><span>{e.etape === 'controle' ? 'La base est enregistrée, relue et recomptée.' : e.n ? `Documents reçus : ${e.fait} sur ${e.n}. Ne fermez aucune des deux pages.` : 'La base arrive. Ne fermez aucune des deux pages.'}</span></p></div> : null}
        {e.etape === 'fait' ? <><h1 className="login-titre">{e.ok ? 'Vos données sont ici' : 'Il manque des données'}</h1>{e.ok ? <Notice tone="ok">Tout est arrivé et a été recompté. Travaillez désormais à cette adresse.</Notice> : <Notice tone="bad">Ne travaillez pas encore ici : retournez à l’ancienne adresse et recommencez.</Notice>}<DmComptes bilan={e.avant} apres={e.apres} />{e.protegee ? <p className="text-sm">Votre identifiant et votre mot de passe sont les mêmes ; l’empreinte est à activer de nouveau.</p> : null}{e.ok ? <DmSuites /> : null}<a className="btn btn-primary w-full" href="./" data-passage-ouvrir="">Ouvrir Œnotrack</a></> : null}
        {e.etape === 'arrete' ? <><h1 className="login-titre">Le passage a été arrêté</h1><Notice tone={e.raison === 'place' || e.raison === 'erreur' ? 'warn' : 'info'}>{e.raison === 'place' ? 'Le navigateur n’a pas assez de place pour vos documents. Libérez de la place sur l’appareil, puis recommencez.' : 'Rien n’a été enregistré ici, et rien n’a changé à l’ancienne adresse. Vous pouvez fermer cette page et recommencer là-bas.'}</Notice></> : null}
        <VsRappel />
      </main>
    </div>
  );
}
