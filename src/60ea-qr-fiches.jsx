/* ============ ÉTIQUETTES QR LISIBLES SANS ŒNOTRACK : CHOIX, APERÇU, LECTURE (0.209.0-alpha.1) ============
   Moteur : 16qr-fiches-etiquettes.js (données, réglage), 10ba-qr-fiche.js (format, lecture commune avec la page du site). useQf tient le choix fait
   pour cette impression ; l'aperçu relit le texte du QR lui-même : ce qui est montré est exactement ce que toute personne lira. */
// informations que cette personne n'a pas le droit de lire dans une fiche : jamais écrites dans une étiquette qu'elle imprime
const QF_DROITS = { analyses: ['analyses'], allergenes: ['intrants'], origine: ['amont'], etapes: ['amont'] };
const qfInterdites = (db, uid, famille) => (famille !== 'lot' ? [] : Object.keys(QF_DROITS).filter((k) => !ficheRubriqueLisible(db, uid, 'lot', QF_DROITS[k][0])));
const QfCtx = React.createContext(null);
// choix d'une impression : { contenu, sans, possible (une adresse est réglée), texteDe(cible) } ; famille : cuve | lot | produit | '' (ni l'un ni l'autre)
function useQf(famille) {
  const { db, R, uid } = useApp(); const r = qfReglage(db); const possible = qfPossible(db, qrBaseDefaut()); const [choix, setChoix] = useState(null); const contenu = !possible || !famille ? 'court' : (choix && choix.contenu) || r.contenu;
  const sans = (choix && choix.sans) || (famille ? r.sans[famille] : []); const interdites = useMemo(() => (famille ? qfInterdites(db, uid, famille) : []), [db, uid, famille]); const cle = `${contenu}|${sans.join()}`;
  const memo = useRef(null); if (!memo.current || memo.current.db !== db || memo.current.cle !== cle) memo.current = { db, cle, M: new Map() };
  const texteDe = (c) => { const k = `${c.type}|${c.domaine || ''}|${c.id}`; const M = memo.current.M; if (!M.has(k)) M.set(k, qfTexte(db, R, c, qrBaseDefaut(), { contenu, sans: [...sans, ...interdites] })); return M.get(k); };
  return { famille, contenu, sans, possible, interdites, texteDe, change: contenu !== r.contenu || sans.join() !== (famille ? r.sans[famille] : []).join(), choisir: (x) => setChoix({ contenu, sans, ...x }) };
}
const qfCiblesListe = (T) => { const vus = new Set(); return T.groupes.flatMap((g) => g.lignes.map((l) => l.p)).filter((p) => !vus.has(p.id) && vus.add(p.id)).map((p) => ({ type: 'produit', domaine: T.domaine, id: p.id })); };
// ce qui se lit dans une fiche, dans la langue de l'interface (mêmes mots que la page du site)
function QfLecture({ fiche, domaine }) {
  const F = qfLecture(fiche, LANGUE, domaine ? lpDomaine(domaine)[0] : '');
  return (<div className="qf-fiche" translate="no" data-qf-fiche={fiche.type}>
    <div className="text-xs text-ink2">{F.genre}</div><div className="text-lg font-bold break-words">{F.titre}</div><div className="mb-2 text-sm" data-qf-date="">{F.date}</div>
    {F.groupes.map((g) => { const L = g.lignes.filter((x) => x.k !== 'n'); return L.length ? (<div key={g.id} className="mb-2" data-qf-groupe={g.id}><div className="lbl mb-0">{g.titre}</div>{g.note ? <div className="text-xs text-ink2">{g.note}</div> : null}
      {L.map((x, i) => <div key={i} className="text-sm break-words" style={{ whiteSpace: 'pre-line' }} data-qf-ligne={x.k}>{x.label && !x.lien ? <span className="text-ink2">{`${x.label}${LANGUE === 'fr' ? ' : ' : ': '}`}</span> : null}<span className={x.mention ? 'font-bold' : undefined}>{x.lien ? `${x.lien.hote}` : x.texte}</span>{x.pictos ? <span className="ml-2 inline-flex flex-wrap gap-1 align-middle">{x.pictos.map(([c]) => <PictoSGH key={c} code={c} size={22} />)}</span> : null}</div>)}</div>) : null; })}
  </div>);
}
// choix du contenu, informations à retirer, aperçu, taille imprimée ; mm : côté imprimé du QR, ou fonction de son texte (absent : il s'agrandit s'il le faut)
function QfChoix({ Q, cibles, mm }) {
  const { db, act, uid, niveau, secu } = useApp(); const [i, setI] = useState(0); const fam = Q.famille; const peut = !secu || niveau('technique') === 'ecriture'; const infos = QF_INFOS[fam].filter((x) => !Q.interdites.includes(x[0]));
  const c = cibles[Math.min(i, cibles.length - 1)]; const x = c ? Q.texteDe(c) : null; const lu = x && x.fiche ? qfQrLire(x.texte) : null;
  const T = useMemo(() => { const r = { petit: 0, illisible: 0, conseille: 0, masques: 0, coupes: 0 }; if (Q.contenu !== 'fiche') return r; cibles.forEach((y) => { const t = Q.texteDe(y); if (!t.fiche) return; const s = qfTaille(t.texte); r.conseille = Math.max(r.conseille, s.conseille); if (mm) { const e = qfLisible(t.texte, typeof mm === 'function' ? mm(t.texte) : mm); if (e) r[e] += 1; } if (t.masques.length) r.masques += 1; if (t.coupes.length) r.coupes += 1; }); return r; }, [db, Q.contenu, Q.sans.join(), typeof mm === 'function' ? 0 : mm, cibles.map((y) => y.id).join()]);
  const basculer = (k) => Q.choisir({ sans: Q.sans.includes(k) ? Q.sans.filter((y) => y !== k) : QF_INFOS[fam].map((y) => y[0]).filter((y) => y === k || Q.sans.includes(y)) });
  const nomDe = (y) => qfNomIci(db, y) || y.id; const retirees = fam === 'produit' ? QF_SECURITE.filter((k) => Q.sans.includes(k)) : [];
  return (<div className="card space-y-3 p-3" data-qf-choix={Q.contenu}>
    <div><div className="lbl mb-1">Contenu du QR code</div><div className="flex flex-wrap gap-2" role="group" aria-label="Contenu du QR code">
      <Btn size="sm" libre kind={Q.contenu === 'fiche' ? 'primary' : undefined} aria-pressed={Q.contenu === 'fiche'} disabled={!Q.possible} onClick={() => Q.choisir({ contenu: 'fiche' })} data-qf-contenu="fiche">Fiche lisible par tous, avec ou sans Œnotrack</Btn>
      <Btn size="sm" libre kind={Q.contenu === 'court' ? 'primary' : undefined} aria-pressed={Q.contenu === 'court'} onClick={() => Q.choisir({ contenu: 'court' })} data-qf-contenu="court">QR plus petit, Œnotrack seulement</Btn></div>
      {!Q.possible ? <p className="help mt-1" data-qf-impossible="">Une fiche lisible par tous demande l’adresse d’Œnotrack en ligne (« ⚙ Réglages des QR codes » des étiquettes de cuves).</p> : Q.contenu === 'fiche' ? <p className="help mt-1">L’appareil photo d’un téléphone affiche cette fiche, même sans Œnotrack. Sur un appareil de votre équipe, la page propose en plus la fiche à jour.</p> : <p className="help mt-1">Le QR code ne contient que l’adresse d’Œnotrack et un identifiant : sans Œnotrack et vos données, il ne montre rien.</p>}</div>
    {Q.contenu === 'fiche' ? <div className="grid gap-4 md:grid-cols-2">
      <div><div className="lbl mb-1">Informations écrites dans le QR code</div><div className="flex flex-col gap-1">{infos.map(([k, l]) => <span key={k} data-qf-info={k}><Check checked={!Q.sans.includes(k)} onChange={() => basculer(k)} label={l} /></span>)}</div>
        <p className="help mt-2">Jamais écrits : le stock, les prix, le nom d’un livreur, d’un client ou d’une personne.</p>
        {peut && Q.change ? <Btn size="sm" className="mt-2" onClick={() => act((d) => qfReglageSet(d, { contenu: Q.contenu, sans: { [fam]: Q.sans } }, uid), 'Choix retenu pour toute l’équipe.')} data-qf-retenir="">Retenir ce choix pour toute l’équipe</Btn> : null}</div>
      <div><div className="lbl mb-1">Ce que toute personne pourra lire</div>
        {cibles.length > 1 ? <ListeSelect className="inp mb-2" value={String(i)} onChange={(e) => setI(num(e.target.value))} aria-label="Étiquette à relire" data-qf-lequel="">{cibles.map((y, k) => <option key={k} value={String(k)}>{nomDe(y)}</option>)}</ListeSelect> : null}
        <div className="qf-apercu rounded-md border border-line p-3" data-qf-apercu="">{lu && lu.fiche ? <QfLecture fiche={lu.fiche} domaine={c.domaine} /> : <p className="help">Rien à montrer.</p>}</div></div></div>
      : peut && Q.change && Q.possible ? <Btn size="sm" onClick={() => act((d) => qfReglageSet(d, { contenu: Q.contenu }, uid), 'Choix retenu pour toute l’équipe.')} data-qf-retenir="">Retenir ce choix pour toute l’équipe</Btn> : null}
    {Q.contenu === 'fiche' ? <div className="space-y-2">
      <p className="help" data-qf-taille={T.conseille}>{typeof mm === 'number' ? `QR code imprimé : ${mmTxt(mm)} mm de côté ; il en faut ${T.conseille} pour la fiche la plus longue.` : `QR code imprimé à la bonne taille pour chaque fiche, jusqu’à ${T.conseille} mm de côté. Si vous réduisez la page, il rétrécit aussi.`}</p>
      {T.illisible ? <span className="block" data-qf-trop-petit={T.illisible}><Notice tone="bad" title={`${T.illisible} étiquette(s) trop petite(s) pour être lue(s)`}>Prenez une étiquette plus grande, retirez des informations, ou choisissez « QR plus petit, Œnotrack seulement ».</Notice></span> : T.petit ? <span className="block" data-qf-petit={T.petit}><Notice tone="warn" title={`${T.petit} QR code(s) serré(s) pour cette taille d’étiquette`}>Imprimez-en un et essayez-le avec votre téléphone avant de tout imprimer.</Notice></span> : null}
      {T.masques ? <p className="help" data-qf-masques={T.masques}>{`Nom d’une personne, d’un livreur ou d’un client remplacé par « … » sur ${T.masques} étiquette(s).`}</p> : null}{T.coupes ? <p className="help" data-qf-coupes={T.coupes}>{`Texte trop long, coupé avec « … », sur ${T.coupes} étiquette(s) : relisez l’aperçu.`}</p> : null}
      {retirees.length ? <span className="block" data-qf-securite={retirees.join()}><Notice tone="warn" title="Informations de sécurité retirées">Quelqu’un qui scanne ce produit ne les verra pas. L’étiquette du fabricant doit rester sur le contenant.</Notice></span> : null}</div> : null}
  </div>);
}
// étiquette lue par le scanner d'Œnotrack et qui n'est pas (ou pas sous ce nom) dans cette base : sa fiche, telle qu'elle est écrite
function QfFicheSheet({ lu, onClose, onOuvrir }) {
  const { db } = useApp(); const etat = qfEtatIci(db, lu); const ici = qfNomIci(db, lu);
  return (<Sheet title="Fiche écrite dans l’étiquette" sub={etat === 'autre' ? 'Autre nom dans votre base' : 'Pas dans votre base'} onClose={onClose} footer={<>{etat === 'autre' ? <Btn onClick={onOuvrir} data-qf-ouvrir-ici="">{`Ouvrir la fiche de « ${ici} »`}</Btn> : null}<Btn kind="primary" onClick={onClose}>Fermer</Btn></>}>
    <div className="mb-3" data-qf-etat={etat}><Notice tone={etat === 'autre' ? 'warn' : 'info'}>{etat === 'autre' ? `Cette étiquette porte le nom « ${lu.fiche.v.n} » ; ici, le même numéro est celui de « ${ici} ». C’est l’étiquette d’une autre cave, ou le nom a changé depuis l’impression.` : 'Cette étiquette n’est pas dans votre base : autre cave, élément supprimé, ou données pas encore reçues sur cet appareil.'}</Notice></div>
    <QfLecture fiche={lu.fiche} domaine={lu.domaine} />
    <p className="help mt-2">Ce texte vient du QR code : Œnotrack ne l’a pas vérifié.</p>
  </Sheet>);
}
// repères de cet appareil lus par la page des étiquettes : elle propose « la fiche à jour » seulement si l'élément est ici (aucun nom, aucune donnée)
function useQfReperes(db) {
  useEffect(() => {
    if (!/^https?:$/.test(window.location.protocol)) return undefined;
    const t = setTimeout(() => { try { if (ongletBloque()) return; const s = qfReperes(db); if (localStorage.getItem(QF_ICI_CLE) !== s) localStorage.setItem(QF_ICI_CLE, s); } catch (e) { /* place manquante ou stockage refusé : la page proposera seulement de chercher */ } }, 4000);
    return () => clearTimeout(t);
  }, [db.contenants, db.lots, db.lotsFinis, db.produits, db.produitsHygiene, db.produitsMaintenance, db.apporteurs, db.operateurs]);
}
