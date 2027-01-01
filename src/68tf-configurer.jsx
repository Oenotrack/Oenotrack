/* ============ « CONFIGURER ŒNOTRACK » : LE PARCOURS (0.220.0-alpha.1) ============
   Un seul parcours : « Commencer » (premiers réglages, une question par écran, aperçu, application en une fois) ou « J'ai déjà mes données » ;
   puis « Aller plus loin », sujet par sujet (68tg), quand on veut. L'IA est une aide repliée sous « Commencer ». Ouvert à la première ouverture,
   depuis le bandeau du jeu d'exemple, une cuverie vide, le rappel « Votre configuration n'est pas finie » et Paramètres › Affichage & application.
   Moteur : 16z-personnalisation.js (questions, plan, application) et 16zazzc-configurer.js (sujets, brouillon). */

// ce que sait cet appareil, pour dire ce qui est déjà réglé
function useConfigAppareil() {
  const { db, cloud, theme, themeAct } = useApp(); const lg = useLangue();
  return { lie: !!(cloud && cloud.lie), derniere: derniereSauvegarde(db), theme: themeAct && themeAct.theme ? themeNom(themeAct.theme) : '', appareil: !!themeAct && themeAct.source !== 'equipe', mode: theme, langue: (LANGUES.find((l) => l.id === lg) || { nom: '' }).nom };
}
const ConfigTextes = ({ L }) => L.map((t, i) => <span key={i}>{i ? ' · ' : ''}{t && t.d !== undefined ? <span translate="no">{t.d}</span> : <span>{t}</span>}</span>);
// une ligne par sujet : ce qui est réglé, ce qui est commencé, ce qui est conseillé
function ConfigSujetsListe({ onSujet, brouillon }) {
  const { db } = useApp(); const app = useConfigAppareil(); const commences = (brouillon && brouillon.sujets) || {};
  const E = useMemo(() => CONFIG_SUJETS.map((s) => ({ s, e: configSujetEtat(db, s.id, app) })), [db, JSON.stringify(app)]); const conseil = configSujetConseille(db, app);
  return (<ul className="cfg-sujets" data-config-sujets={E.filter(({ e }) => e.fait).length}>{E.map(({ s, e }) => (
    <li key={s.id}><button type="button" className="cfg-sujet" onClick={() => onSujet(s.id)} data-config-sujet={s.id} data-config-fait={e.fait ? 'oui' : 'non'}>
      <span className="cfg-ic" aria-hidden="true">{s.icone}</span>
      <span className="cfg-mots"><b>{s.titre}</b><span className="cfg-resume">{e.fait ? <ConfigTextes L={e.textes} /> : s.resume}</span></span>
      <span className="cfg-etat">{commences[s.id] ? <Chip tone="warn">commencé</Chip> : e.fait ? <Chip tone="ok">✓ réglé</Chip> : s.id === conseil ? <Chip tone="info">conseillé</Chip> : <span className="text-xs text-ink2">{`${configMinutes(s.secondes)} min`}</span>}</span>
    </button></li>))}</ul>);
}

function Questionnaire({ premiere, reprendre, sujet: sujet0, onClose: fermer, onVisite }) {
  const app = useApp(); const { db, act, uid, toast, connecter, confirm, openAide } = app;
  // 0.209.0-alpha.1 (audit L6b-01) : le choix « base vide ou exemple » est aussi posé plus tard, tant que le jeu d'exemple est là
  const [garde, setGarde] = useState(configBrouillonLire); const repris = reprendre && garde ? garde : null; const rq = repris && configBrouillonPremiers(repris) ? repris : null;
  const [plus, setPlus] = useState(() => (rq && rq.plus) || []); const ctxQ = useMemo(() => ({ premiere: !!premiere, exemple: !!(db.meta && db.meta.exemple), plus }), [premiere, plus]); // eslint-disable-line react-hooks/exhaustive-deps
  const [mode, setMode] = useState(() => (rq ? rq.mode : 'basique')); // « avance » : seulement un brouillon d'une version antérieure
  const [etape, setEtape] = useState(() => (sujet0 && configSujet(sujet0) ? sujet0 : rq ? 'questions' : repris && repris.sujet ? repris.sujet : premiere && LANGUE === 'en' && configLangueInconnue(configLanguesAppareil()) ? 'langue' : 'accueil'));
  const [rep, setRep] = useState(() => ({ ...persoDefauts(db, ctxQ), ...(rq ? rq.rep : {}) })); const [i, setI] = useState(() => (rq ? rq.i : 0)); const [err, setErr] = useState('');
  const [touche, setTouche] = useState(false); const [fin, setFin] = useState(null); const [busy, setBusy] = useState(false); const [fait, setFait] = useState(null); const sale = useRef(false); // sale : un sujet a des réponses pas encore enregistrées
  const [proposees, setProposees] = useState([]); const [extras, setExtras] = useState(() => (rq && rq.extras) || null); // propositions de l'IA : réponses à relire, réglages hors questionnaire
  const nExtras = extras ? (extras.operations || []).length + (extras.fractions || []).length : 0;
  const Q = persoQuestions(mode, rep, ctxQ); const q = Q[i] || null; const enQ = etape === 'questions'; const apercu = enQ && i >= Q.length; const sujet = configSujet(etape);
  const brouillon = () => ({ ...(configBrouillonLire() || {}), mode, rep, i, plus, extras, le: new Date().toISOString() });
  // réponses gardées sur l'appareil au fil de la saisie (jamais le compte ni le mot de passe), effacées une fois appliquées
  useEffect(() => { if (!enQ || !touche || fin) return undefined; const h = setTimeout(() => configBrouillonEcrire(brouillon()), 300); return () => clearTimeout(h); }, [mode, rep, i, touche, fin, enQ, plus, extras]); // eslint-disable-line react-hooks/exhaustive-deps
  const garder = (id, r) => configBrouillonEcrire(configBrouillonSujet(configBrouillonLire(), id, r));
  const demande = useRef(false);
  const onClose = async () => {
    const enCours = (enQ && touche && !fin) || sale.current; if (!enCours || busy) { fermer(); return; } if (demande.current) return; demande.current = true;
    const ok = await confirm({ title: 'Arrêter la configuration ?', body: sujet ? 'Ce sujet n’est pas encore enregistré. Vos réponses restent sur cet appareil : « Reprendre » vous ramène où vous en étiez.' : 'Rien n’est encore réglé. Vos réponses restent sur cet appareil : « Reprendre » vous ramène où vous en étiez.', ok: 'Arrêter pour l’instant' }); demande.current = false;
    if (ok) { if (enQ) configBrouillonEcrire(brouillon()); fermer(); }
  };
  const plan = useMemo(() => (apercu ? persoPlan(db, mode, rep, ctxQ) : null), [apercu, db, mode, rep, ctxQ]);
  const deja = useMemo(() => { if (!plan || plan.baseVide) return new Set(); return new Set(persoPlan(db, mode, { ...persoDefauts(db, ctxQ), operateurs: '' }, ctxQ).changements.map((c) => `${c.label}|${c.apres}`)); }, [plan]); // eslint-disable-line react-hooks/exhaustive-deps
  // 0.57.0-alpha.1 : vignobles ou appellations changés → types de vins recalculés (déduits des appellations cochées, sinon limités aux possibles)
  const set = (v) => { setTouche(true); setRep((x) => { const n = { ...x, [q.id]: v }; if (q.id === 'statut') { const av = structureOptionsPour(structureTypesPerso(x)); const O = structureOptionsPour(structureTypesPerso(n)); n.suivis = O.filter((o) => !av.includes(o) || persoListe(x.suivis).includes(o)); } /* 0.200.0-alpha.1 : options de l'activité proposées, à décocher */ if (q.id === 'regions' || q.id === 'appellations') { const P = persoTypesPossibles(n); const A = Array.isArray(n.appellations) ? n.appellations.filter((id) => appRefDef(id) && persoRegionsDe(n).includes(appRefDef(id).region) || appEstVsig(appRefDef(id) || {})) : []; if (q.id === 'regions') n.appellations = A;
    const ded = A.length ? uniq(A.flatMap((id) => { const a = appRefDef(id); return a && !a.libre && !appEstVsig(a) ? appTypes(a) : []; })) : []; n.types = ded.length ? P.filter((t) => ded.includes(t)) : (x.types || []).filter((t) => P.includes(t)); } return n; }); setErr(''); setProposees((L) => L.filter((x) => x !== q.id)); };
  // réponses proposées par l'IA : questions ajoutées si elles ne font pas partie des premières ; rien n'est réglé
  const preremplir = (reponses) => { const L = Object.keys(reponses); setTouche(true); setRep((x) => ({ ...x, ...reponses })); setProposees(L); setPlus((P) => uniq([...P, ...L.filter((id) => (persoQuestion(id) || {}).mode === 'avance')])); };
  const suivant = () => { const m = persoValider(q, rep[q.id], rep); if (m) { setErr(m); return; } setErr(''); setTouche(true); setI(i + 1); };
  const commencer = () => { setEtape('questions'); setI(0); setFait(null); };
  const appliquer = async () => {
    const v = persoValiderTout(mode, rep, ctxQ); if (!v.ok) { const k = Object.keys(v.erreurs)[0]; setI(Math.max(0, Q.findIndex((x) => x.id === k))); setErr(v.erreurs[k]); return; }
    const rien = !plan.changements.some((c) => !deja.has(`${c.label}|${c.apres}`)); /* même compte que l'aperçu */ if (busy) return; setBusy(true); let nb = 0; // 0.203.0-alpha.1 : réglages vraiment changés
    try {
      const c = rep.acces === 'equipe' && rep.compte && !securiteActive(db) ? rep.compte : null; let code = ''; let h = null; let hs = null;
      if (c) { h = await mdpEmpreinte(c.mdp); code = codeSecoursNouveau(); hs = await mdpEmpreinte(codeSecoursNorm(code)); } // calculé d'abord : un échec ici ne laisse rien à moitié réglé
      const tout = (d) => { const r = persoAppliquer(d, plan, uid); if (!r.ok) return r; nb = r.n; if (nExtras) { const e = iaParcoursAppliquer(d, extras, { par: uid }); if (!e.ok) return e; } return persoMemoriser(d, mode, rep, uid); };
      if (plan.baseVide) { const nd = normalizeDb(emptyDb()); syncConfig(nd); const r = tout(nd); if (!r.ok) { toast(r.msg, 'bad'); return; } if (!(await app.replaceDb(nd, null, 'Configuration guidée : base vide'))) return; }
      else { const r = act(tout); if (!r || !r.ok) return; }
      if (c) {
        const r = act((d) => { const r1 = securiteActiver(d, { identifiant: c.identifiant, nom: c.nom, mdp: h, secours: hs, garder: c.garder }); if (r1.ok) { if (plan.verrouMin != null && plan.verrouMin !== securiteReglages(d).verrouMin) securiteRegler(d, { verrouMin: plan.verrouMin }); auditAjouter(d, [{ uid: r1.id, action: 'securite', resume: 'Identifiants activés (configuration guidée)' }]); } return r1; }, null, { systeme: true });
        if (r && r.ok) { nb += 1; dernierIdentEcrire(String(c.identifiant).trim()); connecter(r.id, false, { rester: true }); comptesDesactivesDit(r, toast); } else code = '';
      }
      setTouche(false); configBrouillonEcrire(configBrouillonSansPremiers(configBrouillonLire())); setExtras(null); setPlus([]); setProposees([]); setFin({ n: (rien ? 0 : nb) + nExtras, code, vide: baseNbDonnees(db) === 0 || !!plan.baseVide, exemple: !!(db.meta && db.meta.exemple) && !plan.baseVide }); setEtape('fin');
    } finally { setBusy(false); }
  };
  const versSujet = (id) => { setFait(null); setEtape(id); };
  const retourSujets = () => { sale.current = false; setEtape(fin ? 'fin' : 'accueil'); };
  const cuverie = () => { fermer(); app.setTab('cuverie', 'plan'); };
  const suite = (<div className="mt-4" data-config-suite=""><h3 className="mb-1 text-lg font-semibold">Aller plus loin</h3><p className="help mb-2">Un sujet à la fois, quand vous voulez, dans l’ordre que vous voulez. Tout est facultatif.</p>
    {fait ? <div className="mb-3" data-config-fait-notice=""><Notice tone="ok" title={fait.titre}>{fait.contenants ? <Btn size="sm" kind="primary" onClick={cuverie} data-config-cuverie="">Voir ma cuverie →</Btn> : null}</Notice></div> : null}
    <ConfigSujetsListe onSujet={versSujet} brouillon={configBrouillonLire()} />
    <p className="help mt-2">Vous retrouvez cette liste dans Paramètres › Affichage & application.</p></div>);

  if (sujet) return <ConfigSujetSheet key={sujet.id} S={sujet} garde={(configBrouillonLire() || {}).sujets} sale={sale} onGarder={garder} onRetour={retourSujets} onClose={onClose} onFermer={fermer} onFait={(x) => { setFait(x); retourSujets(); }} />;

  if (etape === 'fin' && fin) return (<Sheet wide title="C’est prêt" onClose={fermer} footer={<><Btn onClick={fermer} data-perso-plus-tard="">Plus tard</Btn><Btn kind={fin.vide ? undefined : 'primary'} onClick={() => { fermer(); onVisite(); }} data-perso-visite="">❓ Visite guidée</Btn>{fin.vide ? <Btn kind="primary" onClick={() => { fermer(); openAide({ guide: guideDepart(db) }); }} data-perso-commencer="">Bien commencer →</Btn> : null}</>}>
    <div data-perso-fin={fin.n}>
      {fin.code ? <div className="mb-4"><Notice tone="warn" title="Code de secours de l’administrateur">Notez ce code et gardez-le en lieu sûr : il permet de reprendre la main si le mot de passe est perdu. Il ne sera plus affiché.</Notice><CodeSecoursBloc code={fin.code} /></div> : null}
      <p>{fin.n ? `${fmt(fin.n)} réglage(s) en place. Tout se change ensuite dans Paramètres.` : 'Vos réponses correspondent déjà aux réglages en place : rien n’a changé.'}</p>
      {fin.vide ? <p className="mt-1 text-sm text-ink2">« Bien commencer » montre ensuite les premières saisies, étape par étape.</p> : null}
      {fin.exemple ? <div className="mt-2"><Notice tone="info">Vous avez gardé le jeu d’exemple : ce que vous y ajoutez disparaîtra quand vous partirez de vos propres données.</Notice></div> : null}
      {suite}</div>
  </Sheet>);

  const min = configMinutes(sum(Q, (x) => x.secondes || 10)); const dejaLe = configPremiersLe(db); const rempli = configBaseRemplie(db) || !!dejaLe; const neuf = premiere || ctxQ.exemple || baseVierge(db);
  const titre = etape === 'langue' ? '🌐 Langue' : '🧭 Configurer Œnotrack';
  const sub = enQ ? (apercu ? 'Dernière étape : vérifiez, puis validez.' : `Premiers réglages · encore ${persoDureeReste(mode, rep, ctxQ, i)} min environ`) : etape === 'accueil' ? 'Quelques questions, et l’application ne montre que ce qui vous sert.' : null;
  const pied = etape === 'langue' ? <Btn kind="primary" onClick={() => setEtape('accueil')} data-config-langue-ok="">OK →</Btn>
    : enQ ? (apercu ? <><Btn onClick={() => setI(Q.length - 1)}>← Modifier mes réponses</Btn><Btn kind="primary" onClick={appliquer} disabled={busy} data-perso-appliquer="">✓ Valider ces réglages</Btn></>
      : <><Btn onClick={() => (i ? setI(i - 1) : setEtape('accueil'))}>← Précédent</Btn><Btn kind="primary" onClick={suivant} data-perso-suivant="">Suivant →</Btn></>)
      : <Btn onClick={onClose} data-perso-fermer="">{neuf && ctxQ.exemple ? 'Plus tard (garder le jeu d’exemple)' : 'Fermer'}</Btn>;
  return (<Sheet wide title={titre} sub={sub} onClose={onClose} footer={pied}>
    <div data-questionnaire={enQ ? 'premiers' : etape}>
      {etape === 'langue' ? <ConfigLangues /> : etape === 'ailleurs' ? <PersoAilleurs onRetour={() => setEtape('accueil')} onClose={fermer} onCommencer={commencer} />
        : etape === 'ia' ? <ParcoursIa onRetour={() => setEtape('accueil')} onTermine={({ reponses, extras: ex }) => { preremplir(reponses); setExtras(ex); commencer(); }} />
        : etape === 'accueil' ? <>
          {neuf ? <div className="mb-3 flex justify-end"><LangueChoix compact /></div> : null}
          {garde && configBrouillonPremiers(garde) ? <div className="card cfg-reprise mb-3 p-4" data-perso-garde=""><div className="font-semibold">Vous aviez commencé</div><p className="text-sm text-ink2">Vos réponses sont gardées sur cet appareil ; rien n’est encore réglé.</p><div className="mt-2 flex flex-wrap gap-2"><Btn kind="primary" onClick={() => { setRep((x) => ({ ...x, ...garde.rep })); setMode(garde.mode); setPlus(garde.plus || []); setExtras(garde.extras || null); setI(garde.i); setTouche(true); setEtape('questions'); }} data-perso-reprendre="">Reprendre où j’en étais</Btn><Btn kind="ghost" onClick={() => { configBrouillonEcrire(configBrouillonSansPremiers(garde)); setGarde(null); }}>Effacer ces réponses</Btn></div></div> : null}
          <div className="grid gap-3" data-perso-modes="">
            <button type="button" className={cx('card perso-mode cfg-porte p-4 text-left', !dejaLe && 'cfg-porte-1')} onClick={commencer} autoFocus={!dejaLe} data-perso-mode="basique"><span className="cfg-ic" aria-hidden="true">{dejaLe ? '✎' : '🍇'}</span>
              <span className="cfg-mots"><b className="text-lg">{dejaLe ? 'Revoir les premiers réglages' : rempli ? 'Faire les premiers réglages' : 'Commencer'}</b>
                <span className="text-sm">{dejaLe ? <><span>{`Faits le ${fmtDate(dejaLe)}.`}</span>{' '}<span>Vos réglages actuels sont repris ; vous voyez ce qui change avant de valider.</span></> : rempli ? 'Vos données ne changent pas ; vous voyez ce qui change avant de valider.' : 'Votre activité, vos vins, votre équipe.'}</span>
                <span className="text-sm text-ink2">{`${Q.length} questions · ${min} min environ`}</span></span></button>
            {neuf ? <button type="button" className="card perso-mode cfg-porte p-4 text-left" onClick={() => setEtape('ailleurs')} data-perso-mode="ailleurs"><span className="cfg-ic" aria-hidden="true">🗂</span><span className="cfg-mots"><b className="text-lg">J’ai déjà mes données</b><span className="text-sm">Sur un autre appareil, dans un fichier, dans un tableur, ou chez une équipe que je rejoins.</span></span></button> : null}
          </div>
          <Aide id="perso-ia" replie className="cfg-ia mt-3" titre="🤖 Me faire aider par une IA (facultatif)" resume="Elle propose des réponses ; vous les relisez une par une."><div className="grid gap-4"><PersoDescription onReponses={preremplir} />
            <div className="border-t border-line pt-3"><p className="text-sm"><b>Plutôt répondre à des questions ?</b>{' '}<span>L’IA adapte ses questions à vos réponses et propose aussi des opérations à afficher et des fractions de pressurage.</span></p><Btn size="sm" className="mt-2" onClick={() => setEtape('ia')} data-perso-mode="ia">🎲 Questions-réponses avec l’IA</Btn></div></div></Aide>
          {ctxQ.exemple || (premiere && !rempli) ? <p className="help mt-4">Ensuite, « Aller plus loin » vous aide à créer vos cuves, noter vos vendeurs, garder une copie et choisir vos couleurs.</p> : suite}
        </> : apercu ? <ConfigApercu plan={plan} deja={deja} extras={nExtras ? extras : null} /> : <div data-perso-question={q.id}>
          <div className="perso-progres" aria-hidden="true"><div style={{ width: `${Math.round((i / Q.length) * 100)}%` }} /></div>
          <div className="mb-1 text-xs text-ink2"><span>{(PERSO_SECTIONS.find((s) => s[0] === q.section) || ['', ''])[1]}</span> · <span>{`question ${i + 1} / ${Q.length}`}</span>{q.requis ? null : <>{' · '}<span>facultatif</span></>}</div>
          <h3 className="mb-1 text-lg font-semibold">{q.texte}</h3>{proposees.includes(q.id) ? <div className="mb-1"><Chip tone="info" data-perso-propose={q.id}>🤖 proposé par l’IA, à relire</Chip></div> : null}{q.aide ? <p className="help mb-3">{q.aide}</p> : <div className="mb-3" />}
          <form onSubmit={(e) => { e.preventDefault(); suivant(); }}><QuestionChamp q={q} v={rep[q.id]} set={set} err={err} r={rep} /><button type="submit" hidden /></form>
          {err ? <div className="login-err mt-2" role="alert">{err}</div> : null}
        </div>}
    </div>
  </Sheet>);
}
const configLanguesAppareil = () => { try { return navigator.languages && navigator.languages.length ? Array.from(navigator.languages) : [navigator.language]; } catch (e) { return []; } };
// appareil réglé dans une langue qu'Œnotrack n'a pas : six grands boutons, noms jamais traduits
function ConfigLangues() {
  const lg = useLangue(); return (<div className="grid gap-2" role="radiogroup" aria-label="Langue / Language" translate="no" data-config-langues="">{LANGUES.map((l) => <button key={l.id} type="button" role="radio" aria-checked={lg === l.id} className={cx('perso-choix text-left', lg === l.id && 'perso-choix-on')} onClick={() => langueChanger(l.id)} data-config-langue={l.id}><b>{l.nom}</b>{lg === l.id ? ' ✓' : ''}</button>)}</div>);
}

/* ---------- aperçu des premiers réglages : ce qui change, puis ce qui est déjà en place ---------- */
const CONFIG_DONNEES = ['Nom de l’exploitation', 'Adresse', 'Appellations produites', 'Revendications proposées', 'Code d’agrément bio (affiché comme revendication)', 'Opérateurs ajoutés', 'Identifiants douaniers et interprofessionnels', 'Campagne'];
function ConfigApercu({ plan, deja, extras }) {
  const { db } = useApp(); const C = plan.changements; const N = C.filter((c) => !deja.has(`${c.label}|${c.apres}`)); const D = C.filter((c) => deja.has(`${c.label}|${c.apres}`));
  // valeurs : une donnée de l'exploitation (nom, adresse, appellations…) ne se traduit pas ; une activité ou un type de vin se traduit, morceau par morceau
  const suite = (L, sep) => L.map((x, i) => <span key={x}>{i ? sep : ''}<span>{x}</span></span>);
  const valeur = (c) => (c.label === 'Profil viticole' && plan.profil ? <>{suite(plan.profil.regions.map((g) => profilRegionDef(g).nom), ', ')} · {suite(plan.profil.types.map((t) => (PROFIL_TYPES.find((x) => x[0] === t) || [t, t])[1]), ', ')}</>
    : c.label === 'Activité' ? suite(c.apres.split(', '), ', ') : CONFIG_DONNEES.includes(c.label) ? <span translate="no">{c.apres}</span> : <span>{c.apres}</span>);
  const ligne = (c, k) => <li key={k}><span>{c.label}</span> : {valeur(c)}</li>;
  // onglets : une ligne par état, plutôt qu'une par onglet
  const onglets = (G) => uniq(G.map((c) => c.apres)).map((e) => <li key={e}><span>{e}</span> : {G.filter((c) => c.apres === e).map((c, i) => <span key={c.label}>{i ? ', ' : ''}<span>{c.label.replace(/^Onglet /, '')}</span></span>)}</li>);
  const groupes = (L) => PERSO_SECTIONS.concat([['onglets', 'Onglets']]).map(([sid, slib]) => { const G = L.filter((c) => c.groupe === sid); return G.length ? <div key={sid} className="mb-2"><div className="lbl">{slib}</div><ul className="list-disc pl-5 text-sm">{sid === 'onglets' ? onglets(G) : G.map(ligne)}</ul></div> : null; });
  const caches = plan.structure ? (() => { const d0 = plan.baseVide ? emptyDb() : db; const L = structureCaches({ ...d0, settings: { ...(d0.settings || {}), modulesOff: Object.keys(plan.modules).filter((m) => !plan.modules[m]), profilViticole: null, structure: { forces: plan.structure.forces } } }, plan.structure.types, plan.structure.niveau).filter((x) => x.raison === 'niveau' || x.raison === 'activite'); return { n: L.length, M: L.filter((x) => x.groupe === 'modules') }; })() : { n: 0, M: [] };
  return (<div data-perso-apercu="">
    {N.length ? <h3 className="mb-2 font-semibold">{D.length ? 'Voici ce qui change' : 'Voici ce qui sera réglé'}</h3> : null}
    {N.length ? groupes(N) : <p className="mb-2 text-sm" data-perso-rien="">Rien ne change : vos réponses correspondent aux réglages en place.</p>}
    {extras ? <div className="mb-2" data-perso-extras=""><div className="lbl">Proposé par l’IA</div><ul className="list-disc pl-5 text-sm">
      {(extras.operations || []).map((o) => <li key={o.id}><span>{o.afficher ? 'Opération affichée' : 'Opération masquée'}</span> : <span translate="no">{o.label}</span></li>)}
      {(extras.fractions || []).map((f) => <li key={f.label}><span>Fraction de pressurage ajoutée</span> : <span translate="no">{f.label}</span></li>)}</ul></div> : null}
    {D.length ? <details className="mb-2" data-perso-deja={D.length}><summary className="cursor-pointer text-sm font-semibold">{`Déjà en place (${D.length})`}</summary><div className="mt-2">{groupes(D)}</div></details> : null}
    {caches.n ? <div className="mb-2" data-perso-caches={caches.n}><div className="lbl">Caché pour commencer</div><p className="text-sm">{caches.M.map((x, i) => <span key={x.cle}>{i ? ', ' : ''}<span>{x.label}</span></span>)}{caches.M.length ? ' ; ' : ''}<span>{`${caches.n - caches.M.length} page(s) ou réglage(s) moins courant(s)`}</span>. <span>Chacun revient dès qu’il contient des données.</span></p></div> : null}
    <p className="help"><span>Rien n’est supprimé : ce qui est caché se réaffiche dans Paramètres › Structure & affichage.</span>{plan.baseVide ? <span>{' '}Le jeu d’exemple est remplacé par une base vide.</span> : null}</p>
  </div>);
}

/* ---------- Paramètres › Affichage & application ---------- */
function ConfigurationGuideeCard() {
  const { db, openQuestionnaire, openVisite, openAide } = useApp(); const lect = useLectureSeule('technique'); const b = useConfigBrouillon(); const le = configPremiersLe(db); const exemple = !!(db.meta && db.meta.exemple);
  return (<div className="card mb-4 p-4" data-config-guidee="">
    <div className="mb-1 text-lg font-semibold">🧭 Configurer Œnotrack</div>
    <p className="text-sm text-ink2">{le ? `Premiers réglages faits le ${fmtDate(le)}. Vous pouvez les revoir : vos réglages actuels sont repris.` : 'Quelques questions, et l’application ne montre que ce qui vous sert.'}</p>
    <div className="mt-2 flex flex-wrap gap-2">{lect ? null : <Btn kind={le ? undefined : 'primary'} onClick={() => openQuestionnaire({ premiere: false })} data-config-relancer="">{le ? 'Revoir les premiers réglages' : 'Commencer'}</Btn>}<Btn onClick={() => openVisite()}>❓ Visite guidée</Btn>{openAide ? <Btn onClick={() => openAide()} data-aide-params="">💬 Comment faire ?</Btn> : null}</div>
    {lect ? null : <div className="mt-4"><div className="font-semibold">Aller plus loin</div>{exemple ? <p className="help">Vous êtes dans le jeu d’exemple : ce que vous y ajoutez disparaîtra quand vous partirez de vos propres données.</p> : null}<div className="mt-2"><ConfigSujetsListe onSujet={(id) => openQuestionnaire({ premiere: false, sujet: id })} brouillon={b} /></div></div>}
  </div>);
}
