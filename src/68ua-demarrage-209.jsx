/* ============ DÉMARRAGE ET RÉGLAGES (0.209.0-alpha.1, audit L6b-01, L6b-02, L6b-03, L6b-18, L6a-17) ============
   - configuration à finir : réponses gardées sur l'appareil (coffre s'il existe), rappel discret avec « Reprendre » ;
   - « J'ai déjà mes données ailleurs » : trois chemins, et ce qu'il faut demander avant ;
   - coefficient de calcul : bornes, confirmation chiffrée, valeur d'origine, dernière modification (moteur 16oqa) ;
   - à qui s'applique un réglage : toute l'équipe, vous, cet appareil ;
   - premier accueil d'une personne : son rôle en clair et « L'essentiel » (moteur 16zazk). */
const CONFIG_BROUILLON_EVT = 'oenotrack-config-brouillon';
const configCoffre = () => typeof coffrePret === 'function' && coffrePret();
function configBrouillonLire() {
  try { const x = configCoffre() ? coffreSecret(CONFIG_BROUILLON_SECRET) : JSON.parse(window.localStorage.getItem(CONFIG_BROUILLON_CLE) || 'null'); return configBrouillonNorm(x); } catch (e) { return null; }
}
function configBrouillonEcrire(x) {
  const b = x ? configBrouillonNorm(x) : null;
  try { if (configCoffre()) { if (b || coffreSecret(CONFIG_BROUILLON_SECRET)) coffreSecretEcrire(CONFIG_BROUILLON_SECRET, b); window.localStorage.removeItem(CONFIG_BROUILLON_CLE); } else if (b) window.localStorage.setItem(CONFIG_BROUILLON_CLE, JSON.stringify(b)); else window.localStorage.removeItem(CONFIG_BROUILLON_CLE); } catch (e) { return false; }
  try { window.dispatchEvent(new Event(CONFIG_BROUILLON_EVT)); } catch (e) { /* ignoré */ } return true;
}
function useConfigBrouillon() {
  const [b, setB] = useState(configBrouillonLire); useEffect(() => { const f = () => setB(configBrouillonLire()); window.addEventListener(CONFIG_BROUILLON_EVT, f); return () => window.removeEventListener(CONFIG_BROUILLON_EVT, f); }, []); return b;
}
// rappel discret sous l'en-tête : une configuration commencée, jamais appliquée
function ConfigAFinir({ cache }) {
  const { openQuestionnaire } = useApp(); const lect = useLectureSeule('technique'); const b = useConfigBrouillon(); if (!b || cache || lect) return null;
  return (<div className="wrap pb-3" data-config-a-finir=""><Notice tone="info" title="Votre configuration n’est pas finie"><span>Vos réponses sont gardées sur cet appareil ; rien n’est encore réglé.</span>
    <div className="mt-2 flex flex-wrap gap-2"><Btn size="sm" kind="primary" onClick={() => openQuestionnaire({ premiere: false, reprendre: true })} data-config-reprendre="">Reprendre</Btn><Btn size="sm" kind="ghost" onClick={() => configBrouillonEcrire(null)} data-config-oublier="">Oublier ces réponses</Btn></div></Notice></div>);
}
// remise à vide : garder les réponses de la configuration guidée (rien n'est appliqué : elles sont proposées à la reprise)
function ReinitGarderReponses({ garder }) {
  const [v, setV] = useState(!!garder.current); return <div className="mt-3" data-reinit-garder=""><Check checked={v} onChange={(x) => { garder.current = x; setV(x); }} label="Garder mes réponses au questionnaire de configuration" /><p className="help">Elles restent sur cet appareil et vous sont proposées ensuite ; rien n’est réglé sans votre accord.</p></div>;
}

// 0.210.0-alpha.1 (audit L7-10) : effacer aussi le point de restauration — décoché : sans lui, rien ne permet de revenir en arrière
function ReinitSansRetour({ sans }) {
  const [v, setV] = useState(!!sans.current); return <div className="mt-3" data-reinit-sans-retour=""><Check checked={v} onChange={(x) => { sans.current = x; setV(x); }} label="Supprimer aussi les points de restauration" /><p className="help">Plus rien de l’ancienne base ne restera sur cet appareil : le retour en arrière sera impossible.</p></div>;
}

// guide proposé à la fin du questionnaire d'une base vide
const guideDepart = () => 'bien-commencer'; // 0.220.0-alpha.1 : un seul guide de départ

/* ---------- mes données sont déjà ailleurs ---------- */
const AILLEURS_CHEMINS = [
  { id: 'dossier', icone: '☁', titre: 'Un autre appareil est déjà réglé', demander: 'Il vous faut : le service utilisé (Google Drive, OneDrive, Dropbox ou dossier réseau), le compte et le nom du dossier, et le mot de passe de l’équipe s’il y en a un.', bouton: 'Relier le dossier', c: '[data-sync-section]', guide: 'autre-appareil' },
  { id: 'fichier', icone: '💾', titre: 'J’ai un fichier de sauvegarde', demander: 'Il vous faut : le fichier de sauvegarde d’Œnotrack, et son mot de passe s’il est chiffré. Il remplace tout ce qui est sur cet appareil.', bouton: 'Choisir le fichier', c: '[data-fichier-complet]', guide: 'restaurer' },
  { id: 'equipe', icone: '👥', titre: 'Je rejoins une équipe', demander: 'Demandez à la personne qui gère Œnotrack : l’accès au dossier partagé, le mot de passe de l’équipe, votre identifiant et votre mot de passe provisoire.', bouton: 'Relier le dossier', c: '[data-sync-section]', guide: 'autre-appareil' },
];
function PersoAilleurs({ onRetour, onClose, onCommencer }) {
  const { setTab, openAide } = useApp(); const aller = (x) => { onClose(); setTimeout(() => repereOuvrir({ tab: 'params', sub: 'sauvegarde', cible: x.c }, setTab), 60); };
  return (<div className="grid gap-3" data-perso-ailleurs="">
    <p className="text-sm">Vos données ne sont pas chez l’éditeur : elles sont sur vos appareils, dans votre dossier ou dans un fichier. Votre configuration vient avec elles : pas de question à remplir.</p>
    {AILLEURS_CHEMINS.map((x) => (<div key={x.id} className="card p-4" data-ailleurs={x.id}><div className="font-semibold">{x.icone} {x.titre}</div><p className="mt-1 text-sm">{x.demander}</p>
      <div className="mt-2 flex flex-wrap gap-2"><Btn kind="primary" size="sm" onClick={() => aller(x)} data-ailleurs-ouvrir={x.id}>{x.bouton}</Btn><Btn size="sm" kind="ghost" onClick={() => { onClose(); openAide({ guide: x.guide }); }}>Voir le guide</Btn></div></div>))}
    <div className="card p-4" data-ailleurs="tableur"><div className="font-semibold">📋 Un tableur, un autre logiciel ou du papier</div><p className="mt-1 text-sm">Faites d’abord les premiers réglages. Ensuite, « Aller plus loin » reprend vos cuves et vos partenaires depuis un tableur, avec une revue avant d’enregistrer.</p>
      <div className="mt-2 flex flex-wrap gap-2"><Btn kind="primary" size="sm" onClick={onCommencer} data-ailleurs-ouvrir="tableur">Commencer</Btn></div></div>
    <div><Btn size="sm" onClick={onRetour} data-ailleurs-retour="">← Retour</Btn></div>
  </div>);
}

/* ---------- à qui s'applique un réglage ---------- */
const PORTEES_REGLAGE = { equipe: 'Pour toute l’équipe', vous: 'Pour vous, sur tous vos appareils', appareil: 'Sur cet appareil seulement' };
const PorteeReglage = ({ p, className }) => <p className={cx('help', className)} data-portee={p}>{PORTEES_REGLAGE[p]}</p>;

/* ---------- coefficient de calcul ---------- */
function CoefReglage({ label, help, k }) {
  const { db, act, uid, confirm } = useApp(); const lect = useLectureSeule('technique'); const D = coefDef(k); const E = coefEtat(db, k); const cur = E.valeur !== null ? E.valeur : E.origine; const txt = coefTexte(cur);
  const [v, setV] = useState(txt); const [err, setErr] = useState(''); useEffect(() => { setV(txt); setErr(''); }, [cur]);
  const poser = (fn, msg) => { const r = act((d) => fn(d), msg); if (!r || !r.ok) { setErr((r && r.msg) || ''); setV(txt); } };
  const commit = async () => {
    if (!hasNum(v) || num(v) === cur) { setV(txt); setErr(''); return; }
    const m = coefRefus(k, v); if (m) { setErr(m); return; } setErr(''); const n = num(v);
    if (coefConfirmer(db, k, n)) {
      const ok = await confirm({ title: 'Changer ce coefficient pour toute l’équipe ?', body: <><p data-coef-confirmer={k}><span>{label}</span> : <b className="num">{`${txt} → ${coefTexte(n, D.unite)}`}</b></p><p className="mt-2">{`Écart avec la valeur d’origine (${coefTexte(E.origine, D.unite)}) : ${coefEcart(db, k, n)}.`}</p><p className="mt-2">Tous les calculs qui l’utilisent changent aussitôt, sur tous les appareils. Les opérations déjà enregistrées ne changent pas.</p></>, ok: 'Changer le coefficient', danger: true });
      if (!ok) { setV(txt); return; }
    }
    poser((d) => coefReglageSet(d, k, n, uid), 'Paramètre enregistré.');
  };
  return (<div className="min-w-0" data-coef={k} data-champ={`coef:${k}`}><Field label={label} help={help}><NI value={v} disabled={lect} onChange={(x) => { setV(x); setErr(''); }} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }} aria-label={label} aria-invalid={err ? 'true' : undefined} aria-describedby={err ? `coef-err-${k}` : undefined} /></Field>
    {err ? <span className="champ-erreur" role="alert" id={`coef-err-${k}`} data-coef-erreur={k}>{err}</span> : null}
    {E.hors ? <p className="champ-erreur" data-coef-hors={k}>{`Valeur inhabituelle : attendue entre ${coefTexte(D.min)} et ${coefTexte(D.max, D.unite)}.`}</p> : null}
    {E.modifie ? <div className="help flex flex-wrap items-center gap-2" data-coef-modifie={k}><span>{`Valeur d’origine : ${coefTexte(E.origine, D.unite)}`}</span>{lect ? null : <Btn size="sm" kind="ghost" onClick={() => poser((d) => coefOrigine(d, k, uid), 'Valeur d’origine rétablie.')} data-coef-origine={k}>↺ Valeur d’origine</Btn>}</div> : null}
    {E.trace ? <p className="help" data-coef-trace={k}>{`Modifié le ${fmtDate(ecrJour(E.trace.le))}`}{E.trace.par ? <>{' '}<span>par</span>{' '}<span translate="no">{utilisateurNom(db, E.trace.par)}</span></> : null}</p> : null}
  </div>);
}

/* ---------- premier accueil d'une personne ---------- */
const accueilVus = () => { try { const v = JSON.parse(window.localStorage.getItem(ACCUEIL_PERSONNES_CLE) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } };
const accueilVuNoter = (uid) => { try { window.localStorage.setItem(ACCUEIL_PERSONNES_CLE, JSON.stringify({ ...accueilVus(), [uid]: 1 })); } catch (e) { /* ignoré */ } };
function AccueilPersonne({ cache }) {
  const tel = useTel(); const { db, uid, openVisite } = useApp(); const [n, setN] = useState(0); const montrer = useMemo(() => !cache && accueilAProposer(db, uid, accueilVus()), [db.audit, db.utilisateurs, uid, cache, n]); if (!montrer) return null;
  const mods = modulesVisibles(db).filter((m) => structureVisible(db, uid, `module:${m}`)); const A = accueilRole(db, uid, mods); const fermer = () => { accueilVuNoter(uid); setN((x) => x + 1); };
  const liste = (L) => L.map((m, i) => <span key={m}>{i ? ', ' : ''}<span>{moduleNom((ONGLETS_GROUPES[ongletDe(m)] || []).length === 1 ? ongletDe(m) : m)}</span></span>);
  return (<div className="wrap pb-3" data-accueil-personne={uid}><Notice tone="info" title="Bienvenue dans Œnotrack">
    <p><b translate="no">{A.prenom}</b>{A.profil ? <>{' · '}<span>Votre rôle :</span>{' '}<b>{A.profil}</b></> : null}</p>
    {A.saisit.length ? <p data-accueil-saisit=""><span>Vous saisissez dans :</span>{' '}{liste(A.saisit)}</p> : null}
    {A.consulte.length ? <p data-accueil-consulte=""><span>Vous consultez :</span>{' '}{liste(A.consulte)}</p> : null}
    <div className="mt-2 flex flex-wrap gap-2"><Btn size="sm" kind="primary" onClick={() => { fermer(); openVisite({ demarrer: true }); }} data-accueil-essentiel="">★ Voir l’essentiel</Btn><Btn size="sm" kind="ghost" onClick={fermer} data-accueil-plus-tard="">Plus tard</Btn></div>
    <p className="help">{tel ? 'Plus tard, retrouvez-le par « Menu », en bas de l’écran, puis « Visite guidée ».' : 'Plus tard, retrouvez-le par « Visite guidée », en haut de l’écran.'}</p></Notice></div>);
}
