/* ============ COMPTES : essais manqués par compte, mots de passe trop faciles, comptes déjà présents (1.0.0-beta.2) ============
   Moteur : 34-acces.js (essaisEchecCompte, essaisAttenteCompte, essaisReussite, securiteActiver, securiteReactiver), 33ba (mdpEvident),
   32h-comptes-recus.js (comptesPresents, syncComptesDetail). */
// un compteur par compte en plus de celui de l'appareil : se connecter à son compte ne remet pas à zéro celui d'un autre.
// cle : n° du compte, « secours » (code de secours), « dg:<séance> » (code d'un invité) ; '' = appareil seul
const essaisAttenteIci = (cle) => essaisAttenteCompte(essaisLire(), cle);
function essaisEchecIci(cle) { const r = essaisEchecCompte(essaisLire(), cle); essaisEcrire(r.etat); return r.attente; }
const essaisReussiteIci = (cle) => essaisEcrire(essaisReussite(essaisLire(), cle));

/* ---------- mot de passe trop facile (choix validé par l'exploitation) ----------
   un nouveau mot de passe est refusé ; un compte existant garde le sien : le changement est proposé, jamais imposé */
const mdpFacileDit = (db, mdp, plus) => { const m = mdpEvident(mdp, [...mdpNoms(db), ...(plus ? mdpNoms({ utilisateurs: [plus] }) : [])]); return m ? `${m} ${MDP_CONSEIL}` : ''; };
const MDP_FACILE_RAPPEL_JOURS = 30; const MDP_FACILE = { uid: '' }; // compte connecté ici avec un mot de passe trop facile : en mémoire de la page seulement
const mdpFacileReporte = (uid) => { try { const x = typeof coffrePret === 'function' && coffrePret() ? coffreSecret('mdpFacileVu') : null; const t = Date.parse((x && x[uid]) || ''); return !isNaN(t) && Date.now() - t < MDP_FACILE_RAPPEL_JOURS * 86400000; } catch (e) { return false; } };
function mdpFacileNoter(uid, facile) { MDP_FACILE.uid = facile && !mdpFacileReporte(uid) ? uid : ''; try { window.dispatchEvent(new Event('oenotrack-mdp-facile')); } catch (e) { /* ignoré */ } }
function MdpFacileBandeau() {
  const { db, uid } = useApp(); const [, maj] = useState(0); const [changer, setChanger] = useState(false);
  useEffect(() => { const f = () => maj((n) => n + 1); window.addEventListener('oenotrack-mdp-facile', f); return () => window.removeEventListener('oenotrack-mdp-facile', f); }, []);
  if (!uid || MDP_FACILE.uid !== uid || !utilisateurDe(db, uid)) return null;
  const plusTard = () => { try { if (typeof coffrePret === 'function' && coffrePret()) coffreSecretEcrire('mdpFacileVu', { ...(coffreSecret('mdpFacileVu') || {}), [uid]: nowISO() }); } catch (e) { /* redemandé à la prochaine connexion */ } mdpFacileNoter(uid, false); };
  return (<div className="wrap pb-3 no-print" data-mdp-facile="">
    <Notice tone="warn" title="Votre mot de passe est facile à deviner">
      <span className="block">Un collègue pourrait le trouver. Choisissez-en un autre quand vous voulez.</span><span className="block">{MDP_CONSEIL}</span>
      <span className="mt-2 flex flex-wrap gap-2"><Btn kind="primary" size="sm" libre onClick={() => setChanger(true)} data-mdp-facile-changer="">Changer mon mot de passe</Btn><Btn size="sm" libre onClick={plusTard} data-mdp-facile-tard="">Plus tard</Btn></span>
    </Notice>
    {changer ? <ChangerMdpSheet onClose={(fait) => { setChanger(false); if (fait === true) mdpFacileNoter(uid, false); }} /> : null}
  </div>);
}

/* ---------- comptes déjà présents quand on active les identifiants ----------
   montrés avec leur rôle ; cochés : gardés ; les autres sont désactivés, jamais effacés (moteur : comptesPresentsFermer) */
const comptesGarderDefaut = (db, sauf) => comptesPresents(db, sauf).filter((c) => c.coche).map((c) => c.id);
function ComptesPresents({ sauf, garder, onChange }) {
  const { db } = useApp(); const L = comptesPresents(db, sauf); const G = Array.isArray(garder) ? garder : comptesGarderDefaut(db, sauf); const P = profilsTousDroits(db); if (!L.length) return null;
  return (<div className="space-y-2" data-comptes-presents={L.length}>
    <div className="lbl">Comptes déjà présents</div>
    <p className="help">Cochez ceux que vous reconnaissez. Les autres seront désactivés, sans rien effacer : vous pourrez les réactiver.</p>
    <ul className="space-y-1">{L.map((c) => (<li key={c.id} className="flex flex-wrap items-center gap-2" data-compte-present={c.id} data-compte-garde={G.includes(c.id) ? 'oui' : 'non'}>
      <Check checked={G.includes(c.id)} onChange={(v) => onChange(v ? uniq([...G, c.id]) : G.filter((x) => x !== c.id))} aria-label={`Garder ${c.nom}`} label={<b translate="no">{c.nom}</b>} />
      {c.admin ? <Chip tone="warn">administrateur</Chip> : null}<span className="text-sm text-ink2">{c.profil || 'sans profil'}</span>
      <span className="text-xs text-ink2">{c.dernier ? `dernière connexion : ${fmtDateHeure(c.dernier)}` : 'jamais connecté'}</span></li>))}</ul>
    {P.length ? <p className="text-sm" data-profils-tous-droits=""><span>Profils qui donnent tous les droits :</span>{' '}{P.map((n, i) => <span key={n}>{i ? ', ' : ''}<b translate="no">{n}</b></span>)}</p> : null}
  </div>);
}
// après l'activation : noms des comptes désactivés
const comptesDesactivesDit = (r, toast) => { const N = (r && r.desactives) || []; if (N.length) setTimeout(() => toast(`Comptes désactivés : ${N.join(', ')}.`, 'warn'), 1800); };

/* ---------- changement de comptes ou de profils reçu : ce qu'il donne, personne par personne ---------- */
function SyncComptesDetail({ q }) {
  const { db } = useApp(); const D = syncComptesDetail(db, q); if (!D.length) return null;
  return (<ul className="w-full space-y-1 text-sm" data-sync-comptes={D.length}>{D.map((c) => (<li key={c.id} data-sync-compte={c.id} data-sync-compte-grave={c.grave ? 'oui' : 'non'} style={c.grave ? { color: 'var(--bad)' } : undefined}>
    <b translate={q.cle === 'utilisateurs' ? 'no' : undefined}>{c.nom}</b>{' : '}{c.quoi.map((t, i) => <span key={i}>{i ? ' · ' : ''}<span>{t}</span></span>)}</li>))}</ul>);
}
