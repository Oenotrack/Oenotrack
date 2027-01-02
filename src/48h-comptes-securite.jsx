/* ============ COMPTES : essais manqués par compte, mots de passe trop faciles, comptes déjà présents (1.0.0-beta.2) ============
   Moteur : 34-acces.js (essaisEchecCompte, essaisAttenteCompte, essaisReussite, securiteActiver, securiteReactiver), 33ba (mdpEvident),
   32h-comptes-recus.js (comptesPresents, syncComptesDetail). */
// un compteur par compte en plus de celui de l'appareil : se connecter à son compte ne remet pas à zéro celui d'un autre.
// cle : n° du compte, « secours » (code de secours), « dg:<séance> » (code d'un invité) ; '' = appareil seul
const essaisAttenteIci = (cle) => essaisAttenteCompte(essaisLire(), cle);
function essaisEchecIci(cle) { const r = essaisEchecCompte(essaisLire(), cle); essaisEcrire(r.etat); return r.attente; }
const essaisReussiteIci = (cle) => essaisEcrire(essaisReussite(essaisLire(), cle));

/* ---------- mot de passe trop facile (choix validé par l'exploitation) ----------
   dit une fois, sous le champ, quand on choisit le mot de passe ; jamais refusé, jamais rappelé ensuite (1.0.0-beta.3) */
const mdpFacileDit = (db, mdp, plus) => (mdpEvident(mdp, [...mdpNoms(db), ...(plus ? mdpNoms({ utilisateurs: [plus] }) : [])]) ? 'Facile à deviner : trois ou quatre mots sans rapport entre eux seraient plus sûrs. Vous pouvez le garder.' : '');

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
