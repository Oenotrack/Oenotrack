/* ============ ACCÈS RETIRÉS PAR LA SYNCHRONISATION, SAISIES D'UN COMPTE RETIRÉ (0.205.0-alpha.1, audit L3a-01 et L1-03) ============
   Moteur : 32f-acces-retires.js. Un administrateur connecté voit les accès retirés sur cet appareil à la réception (« C'est voulu » ou
   « Rétablir ») et les saisies faites hors ligne par un compte après son retrait (gardées, à relire). Affiché dans Paramètres ›
   Sauvegarde & Drive et Utilisateurs & droits ; compté sur la pastille « 🛡 » de l'en-tête. */
function AccesRetiresBandeau() {
  const { db, act, uid, secu, confirm, openOp } = useApp(); const admin = secu && estAdmin(db, uid); const [ouvert, setOuvert] = useState('');
  const S = useMemo(() => (admin ? saisiesComptesRetires(db) : []), [db, admin]); const R0 = admin ? syncRetraitsDe(db) : []; const R = R0.filter((r) => !r.garde); const RG = R0.filter((r) => r.garde); /* 0.225 (34ka) */ if (!R0.length && !S.length) return null;
  const retablir = async (r) => { if (await confirm({ title: 'Rétablir cet accès ?', body: <div className="space-y-2"><p translate="no">{r.nom}</p><p>La personne retrouve ici ce qu’elle avait. Sur les autres appareils, l’accès rendu attend l’accord d’un administrateur.</p></div>, ok: 'Rétablir' })) act((d) => syncRetraitRetablir(d, r.id, uid), 'Accès rétabli.'); };
  const liste = (L) => <ul className="mt-2 space-y-2">{L.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-2" data-acces-retire={r.cibleId}>
            {r.cle === 'profils' ? <span className="text-sm">Profil</span> : null}<b translate="no">{r.nom}</b>{(r.quoi || []).map((x, i) => <span key={i} className="text-sm">{x}</span>)}
            {r.source ? <span className="text-xs text-ink2" translate="no">{r.source}</span> : null}{r.le ? <span className="text-xs text-ink2">{fmtQuand(r.le)}</span> : null}
            <span className="ml-auto flex gap-1"><Btn size="sm" kind="primary" onClick={() => act((d) => syncRetraitVu(d, r.id, uid), 'Noté.')} data-acces-retire-vu="">C’est voulu</Btn><Btn size="sm" onClick={() => retablir(r)} data-acces-retire-retablir="">Rétablir…</Btn></span>
          </li>))}</ul>;
  return (
    <div className="space-y-3" data-acces-retires={R.length}>
      {RG.length ? <div data-acces-gardes={RG.length}><Notice tone="warn" title={`Accès retirés, gardés retirés (${RG.length})`}>
        <p className="text-sm">La sauvegarde ou le dossier repris rendait ces accès. Ils avaient été retirés sur cet appareil : ils le restent. Pour en rendre un, choisissez « Rétablir… ».</p>
        {liste(RG)}
      </Notice></div> : null}
      {R.length ? <Notice tone="warn" title={`Accès retirés sur cet appareil (${R.length})`}>
        <p className="text-sm">Un administrateur les a retirés depuis un autre appareil : c’est déjà appliqué ici. Si vous ne reconnaissez pas un retrait, rétablissez-le et demandez qui l’a fait.</p>
        {liste(R)}
      </Notice> : null}
      {S.length ? <Notice tone="warn" title={`Saisies faites après le retrait d’un accès (${sum(S, (x) => x.n)})`}>
        <p className="text-sm">L’appareil de ces personnes n’avait pas encore reçu le retrait. Leurs saisies sont gardées : relisez-les.</p>
        <ul className="mt-2 space-y-3">{S.map((x) => (
          <li key={x.uid} data-saisies-retirees={x.uid} data-saisies-retirees-n={x.n}>
            <div className="flex flex-wrap items-center gap-2"><b translate="no">{x.nom}</b><span className="text-sm">{`${x.n} saisie(s) depuis le ${fmtDateHeure(x.retireLe)}`}</span>
              <span className="ml-auto flex gap-1"><Btn size="sm" onClick={() => setOuvert(ouvert === x.uid ? '' : x.uid)} aria-expanded={ouvert === x.uid} data-saisies-retirees-voir="">{ouvert === x.uid ? 'Replier' : 'Voir'}</Btn><Btn size="sm" kind="primary" onClick={() => act((d) => saisiesRetireesVoir(d, x.uid, uid), 'Noté.')} data-saisies-retirees-vu="">J’ai relu</Btn></span></div>
            {ouvert === x.uid ? <ul className="mt-1 space-y-1 text-sm">{x.lignes.slice(0, 50).map((l, i) => <li key={i} className="flex flex-wrap items-center gap-2"><span className="num text-ink2">{fmtDateHeure(l.le)}</span><Chip>{AUDIT_ACTIONS[l.action] || l.action}</Chip><span>{l.texte}</span>{l.opId && (db.ops || []).some((o) => o.id === l.opId) ? <button type="button" className="linkish" onClick={() => { const o = db.ops.find((y) => y.id === l.opId); openOp(o.type, null, o.id); }}>Ouvrir</button> : null}</li>)}{x.lignes.length > 50 ? <li className="text-ink2">{`et ${x.lignes.length - 50} autre(s), au journal des accès`}</li> : null}</ul> : null}
          </li>))}</ul>
      </Notice> : null}
    </div>
  );
}
// message après une réception : accès retirés, dits à un administrateur connecté (la personne concernée voit sa session se fermer)
function accesRetraitsToast(q, db, uid, toast) { if (q && q.nRetraits && uid && estAdmin(db, uid)) toast(`🔒 ${q.nRetraits} accès retiré(s) par un autre appareil, déjà appliqué(s) ici (Paramètres › Utilisateurs & droits).`, 'warn'); }
// session ouverte d'un compte retiré entre-temps : fermée aussitôt, fiches refermées, avec la raison
function useAccesRetire({ session, compte, deconnecter, toast }) {
  const ferme = !!(session && compte && compte.actif === false);
  useEffect(() => { if (!ferme) return; deconnecter('Session fermée : accès retiré'); setTimeout(() => toast('Votre accès a été retiré par un administrateur. Vos saisies déjà enregistrées sont gardées.', 'bad'), 50); }, [ferme]);
}
// texte de la fenêtre « Désactiver » : ce qu'il reste à faire hors d'Œnotrack
function DesactiverCorps() {
  return (
    <div className="space-y-2 text-sm" data-desactiver-corps="">
      <p>Cette personne ne pourra plus se connecter. Son nom reste dans le journal et sur ses saisies. Vous pourrez la réactiver.</p>
      <p>Ses appareils perdront l’accès dès qu’ils se synchroniseront. Un appareil resté hors ligne garde les données qu’il a déjà.</p>
      <p><b>Si la personne quitte l’exploitation :</b></p>
      <ul className="list-disc pl-5"><li>retirez-lui le partage du dossier (Google Drive ou autre) ;</li><li>changez le mot de passe de l’équipe (Sauvegarde & Drive) et celui du compte Google commun.</li></ul>
    </div>
  );
}
