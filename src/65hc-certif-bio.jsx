/* ============ CERTIFICATION BIO VÉRIFIÉE — ÉCRANS (0.215.0-alpha.1) ============
   Moteur : 16jwc (données, états, rappels), 34l (demandes à l'Agence Bio et, par le relais du site, à TRACES).
   Le même bloc sur la fiche d'un fournisseur (trois listes), d'un partenaire et de l'exploitation : état connu avec sa source et sa date,
   « Vérifier la certification bio », lecture du certificat officiel d'après son n°. « Tout vérifier » : une demande à la fois.
   Rien ne part sans un geste de la personne ; ce qui part, et à qui, est écrit avant. */
const cbJour = (iso) => (isoOK(iso) ? fmtDate(iso) : '');
const cbLienExterne = (href, texte, plus) => { const l = lienNorm(href); return l ? <a className="linkish" href={l} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" {...(plus || {})}>{texte}</a> : null; };
function CbEtatChip({ etat }) { return <span data-cb-etat={etat}><Chip tone={cbEtatTon(etat) || undefined}>{cbEtatNom(etat)}</Chip></span>; }
// pastille d'une liste : seulement ce qui demande un regard
function CbListeChip({ f }) { const e = cbEtat(f); return ['suspendu', 'arrete', 'expire'].includes(e.k) ? <span className="ml-1"><CbEtatChip etat={e.k} /></span> : null; }

/* ---------- fiche : état, vérification, certificat ---------- */
function CertifBioBloc({ domaine, id, siret, nom }) {
  const { db } = useApp(); const lect = useFdLecture(domaine); const f = cbFiche(db, domaine, id); const [sheet, setSheet] = useState(false); if (!f) return null;
  const e = cbEtat(f); const v = e.v || {}; const connu = e.k !== 'jamais'; const lien = v.source === 'agencebio' ? v.lien : cbTracesUrl(v.ref);
  return (<div data-cb-bloc={`${domaine}:${id}`}><Sec title="Certification bio" right={lect ? null : <Btn kind="primary" onClick={() => setSheet(true)} data-cb-verifier="">Vérifier la certification bio</Btn>}>
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2"><CbEtatChip etat={e.k} />
        {e.depuis ? <span className="text-sm">{`depuis le ${cbJour(e.depuis)}`}</span> : null}
        {v.enConversion && e.k === 'certifie' ? <span data-cb-conversion=""><Chip tone="info">une partie en conversion</Chip></span> : null}
        {e.aReverifier ? <span data-cb-a-reverifier=""><Chip tone="warn">à revérifier</Chip></span> : null}</div>
      {connu ? <dl className="kv" data-cb-details="">
        {v.nom ? <><dt>Au nom de</dt><dd translate="no" data-cb-nom="">{v.nom}</dd></> : null}
        {v.organisme ? <><dt>Organisme certificateur</dt><dd translate="no" data-cb-organisme="">{`${v.organisme}${v.organismeCode ? ` (${v.organismeCode})` : ''}`}</dd></> : null}
        {v.siret ? <><dt>SIRET</dt><dd className="num" translate="no">{siretTexte(v.siret)}</dd></> : null}
        {v.numeroBio ? <><dt>N° bio</dt><dd className="num" translate="no">{v.numeroBio}</dd></> : null}
        {v.engagementLe ? <><dt>Engagé depuis le</dt><dd className="num">{cbJour(v.engagementLe)}</dd></> : null}
        <dt>Vérification</dt><dd data-cb-source={v.source}><span>{`Source : ${CB_SOURCES[v.source] || ''}, le ${cbJour(v.le)}`}</span>{v.par ? <span translate="no">{` · ${utilisateurNom(db, v.par) || operateurNom(db, v.par) || ''}`}</span> : null}</dd>
        {lien ? <><dt>En ligne</dt><dd>{cbLienExterne(lien, 'Voir chez l’organisme ou dans TRACES', { 'data-cb-lien': '' })}</dd></> : null}
        {v.avant && v.avant.etat ? <><dt>Avant</dt><dd data-cb-avant={v.avant.etat}><span>{cbEtatNom(v.avant.etat)}</span>{v.avant.le ? <span>{` (vérifié le ${cbJour(v.avant.le)})`}</span> : null}</dd></> : null}
      </dl> : <p className="help">Rien n’a encore été demandé aux services officiels pour cette fiche.</p>}
      {cbAlerte(f) ? <div data-cb-alerte=""><Notice tone="bad" title="Certification bio interrompue"><div>{cbAlerteTexte(String(f.nom || ''), cbAlerte(f))}</div><div className="help">C’est un signalement : rien n’est bloqué dans Œnotrack. Rapprochez-vous de l’opérateur ou de votre certificateur.</div></Notice></div> : null}
      <CbCertificat domaine={domaine} id={id} lect={lect} />
    </div>
    {sheet ? <CbVerifierSheet domaine={domaine} id={id} siret={siret} nom={nom} onClose={() => setSheet(false)} /> : null}
  </Sec></div>);
}
// n° du certificat : lu par le site quand il a le relais, sinon le lien officiel ; le document proposé reste à enregistrer
function CbCertificat({ domaine, id, lect }) {
  const { db, uid } = useApp(); const verifier = useGarde(); const connue = cbRefConnue(db, domaine, id); const [ref, setRef] = useState(connue); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [relais, setRelais] = useState(!!cbRelaisUrl()); const [doc, setDoc] = useState(null); const vivant = useRef(true);
  useEffect(() => { vivant.current = true; cbRelaisPret().then((x) => { if (vivant.current) setRelais(x); }); return () => { vivant.current = false; }; }, []);
  useEffect(() => { if (connue) setRef((x) => x || connue); }, [connue]);
  const url = cbTracesUrl(ref);
  const lire = async () => {
    const e = cbRefErreur(ref); setErr(e); if (e || busy) return; setBusy(true);
    try {
      const r = await cbCertificatDemander(ref); if (!vivant.current) return; if (!r.ok) { setErr(r.msg); return; }
      const ok = await verifier([new File([r.octets], `certificat-bio-${r.ref}.pdf`, { type: 'application/pdf' })], 'document'); if (!ok[0]) { setErr('Le document reçu a été refusé par la sécurité des importations.'); return; }
      let texte = ''; try { texte = await fdFichierTexte(ok[0]); } catch (x) { texte = ''; } const lu = cbLireTraces(texte); const p = cbDocPropose(db, domaine, id, lu, r.ref);
      if (vivant.current) { setRef(p.ref); setDoc({ ...p, lu, fichier: p.deja && fdFichiers(db, p.deja.id).length ? null : ok[0] }); }
    } catch (x) { if (vivant.current) setErr('Le certificat n’a pas pu être lu : ouvrez-le dans TRACES.'); } finally { if (vivant.current) setBusy(false); }
  };
  if (lect) return url ? <p className="text-sm"><span>N° du certificat :</span>{' '}<span className="num" translate="no">{cbRefNorm(ref)}</span>{' '}{cbLienExterne(url, 'Ouvrir dans TRACES', { 'data-cb-traces': '' })}</p> : null;
  return (<div className="rounded-md border border-line p-3" data-cb-certificat={relais ? 'relais' : 'lien'}>
    <Field label="N° du certificat bio européen" champ="cbRef" help="Écrit sur le certificat, ex. FR-BIO-10.250-0012345.2025.001"><TI value={ref} onChange={(v) => { setRef(v); setErr(''); }} placeholder="FR-BIO-…" aria-label="N° du certificat bio européen" aria-invalid={err ? 'true' : undefined} data-cb-ref="" /></Field>
    {err ? <p className="champ-erreur" role="alert" data-cb-ref-erreur="">{err}</p> : null}
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {relais ? <Btn onClick={lire} disabled={busy || !ref.trim()} data-cb-lire="">{busy ? 'Lecture en cours…' : 'Lire le certificat officiel'}</Btn> : null}
      {busy ? <Sablier taille={18} /> : null}
      {cbLienExterne(url || CB_TRACES_RECHERCHE, url ? 'Ouvrir dans TRACES' : 'Chercher dans TRACES', { 'data-cb-traces': url ? 'certificat' : 'recherche' })}</div>
    <p className="help mt-1">{relais ? 'Seul ce numéro part à la Commission européenne (base TRACES), par le relais de ce site. Les dates lues restent à vérifier avant d’enregistrer.' : CB_SANS_RELAIS}</p>
    {doc ? <FdDocForm domaine={domaine} fournisseurId={id} id={doc.deja ? doc.deja.id : undefined} maj={doc.deja ? doc.preset : undefined} preset={doc.preset} fichier={doc.fichier} avis={doc.avis} apres={(d) => { cbNoterCertificat(d, domaine, id, { ...doc.lu, ref: doc.ref }, { uid }); }} onClose={() => setDoc(null)} /> : null}
  </div>);
}

/* ---------- vérifier une fiche ---------- */
function CbOperateurLigne({ o, sur, nom, onChoisir }) {
  return (<div className="card p-3" data-cb-operateur={o.numeroBio} data-cb-operateur-sur={sur ? 'oui' : 'non'}>
    <div className="flex flex-wrap items-center gap-2"><b translate="no">{o.nom}</b>{o.enseigne ? <span className="text-sm text-ink2" translate="no">{o.enseigne}</span> : null}<CbEtatChip etat={o.etat} /><span className="ml-auto"><Btn size="sm" kind={sur ? 'primary' : undefined} onClick={() => onChoisir(o)} data-cb-choisir={o.numeroBio}>C’est cet opérateur</Btn></span></div>
    <div className="mt-1 text-sm text-ink2" translate="no">{[o.villes.join(', '), o.siret ? `SIRET ${siretTexte(o.siret)}` : '', o.organisme].filter(Boolean).join(' · ')}</div>
    {o.activites.length ? <div className="text-xs text-ink2" translate="no">{o.activites.join(', ')}</div> : null}
    {nom && !cbNomProche(o.nom, nom) && !cbNomProche(o.enseigne, nom) ? <div className="text-xs" data-cb-nom-different=""><Chip tone="warn">nom différent de la fiche</Chip></div> : null}
  </div>);
}
function CbVerifierSheet({ domaine, id, siret, nom, onClose }) {
  const { db, act, uid } = useApp(); const f = cbFiche(db, domaine, id) || {}; const [s, setS] = useState(() => siretTexte(cbSiretNorm(siret) || cbSiret(f))); const [n, setN] = useState(() => String(nom || f.nom || '').trim());
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(null); const [res, setRes] = useState(null); const vivant = useRef(true); useEffect(() => { vivant.current = true; return () => { vivant.current = false; }; }, []);
  const v = cbVerif(f) || {}; const numero = cbNumeroBioNorm(v.numeroBio); const [autre, setAutre] = useState(false); // autre : ne plus partir du n° bio retenu
  const noter = (o) => { const r = act((d) => cbNoter(d, domaine, id, o, { uid }), `Certification bio notée : ${cbEtatNom(o.etat)}.`); if (r && r.ok) onClose(true); };
  const noterRien = () => { const r = act((d) => cbNoterIntrouvable(d, domaine, id, { uid, siret: cbSiretNorm(s) }), 'Recherche notée : opérateur non trouvé.'); if (r && r.ok) onClose(true); };
  const demander = async () => {
    const e = siretErreur(s); if (e) { setErr({ champ: 'siret', msg: e }); return; } setErr(null); setBusy(true); setRes(null);
    try { const r = await cbAgenceChercher(db, domaine, id, { siret: s, nom: n, sansNumero: autre }); if (!vivant.current) return; if (!r.ok) { setErr({ msg: r.msg }); return; }
      if (r.sur && (r.par === 'numeroBio' || cbNomProche(r.sur.nom, n) || cbNomProche(r.sur.enseigne, n))) { noter(r.sur); return; } setRes(r); } finally { if (vivant.current) setBusy(false); }
  };
  return (<Sheet title="Vérifier la certification bio" sub={cbNom(db, domaine, id)} onClose={() => onClose(false)} footer={<><Btn onClick={() => onClose(false)}>Fermer</Btn><Btn kind="primary" onClick={demander} disabled={busy || (!s.trim() && n.trim().length < 2)} data-cb-envoyer="">{busy ? 'Demande en cours…' : 'Demander à l’Agence Bio'}</Btn></>}>
    <div className="space-y-3" data-cb-verifier-fiche={`${domaine}:${id}`}>
      <div data-cb-ce-qui-part=""><Notice tone="info" title="Ce qui part, et à qui"><div>À l’Agence Bio, l’annuaire public des opérateurs bio de France.</div><div>{numero && !autre ? `Son n° bio (${numero}) d’abord ; sinon le SIRET, sinon le nom.` : 'Le SIRET d’abord ; sinon le nom.'}</div><div>Rien d’autre de votre base n’est envoyé. Les personnes, téléphones et courriels de la réponse ne sont ni montrés ni gardés.</div></Notice></div>
      <G><Field label="SIRET" help="14 chiffres : la recherche la plus sûre."><input className="inp num" inputMode="numeric" value={s} onChange={(e) => setS(e.target.value)} aria-label="SIRET de l’opérateur" aria-invalid={err && err.champ === 'siret' ? 'true' : undefined} data-cb-siret="" /></Field>
        <Field label="Nom" help="Employé seulement quand le SIRET ne donne rien."><TI value={n} onChange={setN} aria-label="Nom de l’opérateur" data-cb-nom-recherche="" /></Field></G>
      {numero ? <span data-cb-autre=""><Check checked={autre} onChange={setAutre} label="Chercher un autre opérateur que celui déjà retenu" /></span> : null}
      {err ? <p className="champ-erreur" role="alert" data-cb-erreur="">{err.msg}</p> : null}
      {busy ? <p className="flex items-center gap-2 text-sm" role="status"><Sablier taille={18} /><span>L’Agence Bio est interrogée…</span></p> : null}
      {res && res.operateurs.length ? <section data-cb-reponses={res.operateurs.length}><h3 className="disp mb-1 text-lg">{res.operateurs.length === 1 ? 'Un opérateur trouvé' : `${res.operateurs.length} opérateurs trouvés`}</h3>
        <p className="help mb-2">Rien n’est noté tant que vous n’avez pas choisi.</p>
        {res.total > res.operateurs.length ? <p className="help mb-2">{`L’annuaire en connaît ${res.total} : indiquez le SIRET, ou un nom plus précis.`}</p> : null}
        <div className="space-y-2">{res.operateurs.map((o) => <CbOperateurLigne key={o.numeroBio} o={o} sur={!!res.sur && res.sur.numeroBio === o.numeroBio} nom={n} onChoisir={noter} />)}</div></section> : null}
      {res && !res.operateurs.length ? <div data-cb-aucun=""><Notice tone="warn" title="Aucun opérateur trouvé"><div>L’Agence Bio ne connaît que les opérateurs notifiés en France.</div><div>Vérifiez le SIRET et le nom ; pour un opérateur étranger, lisez son certificat dans TRACES.</div><div className="mt-2"><Btn size="sm" onClick={noterRien} data-cb-noter-aucun="">Noter « non trouvé »</Btn></div></Notice></div> : null}
    </div>
  </Sheet>);
}

/* ---------- tout vérifier ---------- */
const CB_PAUSE_MS = 700; const CB_PAQUET = 10;
function CbToutSheet({ domaines, seulement, onClose }) {
  const { db, act, uid, toast } = useApp(); const dbRef = useRef(db); dbRef.current = db; const cle = (x) => `${x.domaine}:${x.id}`;
  const L = useMemo(() => cbAVerifier(db, domaines).filter((x) => !seulement || seulement.includes(cle(x))), []); const [sel, setSel] = useState(() => new Set(L.filter((x) => x.coche || seulement).map(cle)));
  const [marche, setMarche] = useState(null); const [bilan, setBilan] = useState(null); const [un, setUn] = useState(null); const arret = useRef(false); const attente = useRef([]);
  const ecrire = () => { const A = attente.current; attente.current = []; if (!A.length) return; act((d) => { let n = 0; A.forEach((x) => { const r = x.o ? cbNoter(d, x.domaine, x.id, x.o, x) : cbNoterIntrouvable(d, x.domaine, x.id, x); if (r.ok) n += 1; }); return n ? okr({ n }) : fail('Ces fiches n’existent plus.'); }, null); };
  const ecrireRef = useRef(ecrire); ecrireRef.current = ecrire; useEffect(() => () => { arret.current = true; ecrireRef.current(); }, []);
  const lancer = async () => {
    const F = L.filter((x) => sel.has(cle(x))); arret.current = false; const B = { n: 0, prevu: F.length, etats: {}, changes: [], choisir: [], arrete: false, erreur: '' }; setBilan(null); setMarche({ i: 0, n: F.length, nom: F[0] ? F[0].nom : '' });
    for (let i = 0; i < F.length; i += 1) {
      const x = F[i]; if (arret.current) { B.arrete = true; break; } setMarche({ i, n: F.length, nom: x.nom }); if (i) { await cbPause(typeof window !== 'undefined' && window.__cbPauseMs != null ? window.__cbPauseMs : CB_PAUSE_MS); if (arret.current) { B.arrete = true; break; } }
      const r = await cbAgenceChercher(dbRef.current, x.domaine, x.id); if (!r.ok) { if (r.reseau) { B.erreur = r.msg; break; } B.choisir.push({ ...x, quoi: 'erreur' }); B.n += 1; continue; }
      const f = cbFiche(dbRef.current, x.domaine, x.id); const av = cbEtat(f); const o = r.sur; const meta = { uid, maintenant: new Date().toISOString(), jour: todayISO() };
      if (o && (r.par === 'numeroBio' || cbNomProche(o.nom, x.nom) || cbNomProche(o.enseigne, x.nom))) { attente.current.push({ domaine: x.domaine, id: x.id, o, ...meta }); B.etats[o.etat] = (B.etats[o.etat] || 0) + 1; if (av.k !== 'jamais' && av.v.etat !== o.etat) B.changes.push({ ...x, de: av.v.etat, a: o.etat }); }
      else if (r.operateurs.length) B.choisir.push({ ...x, quoi: 'choisir' });
      else if (av.k === 'jamais' || av.k === 'introuvable') { attente.current.push({ domaine: x.domaine, id: x.id, ...meta }); B.etats.introuvable = (B.etats.introuvable || 0) + 1; }
      else B.choisir.push({ ...x, quoi: 'disparu' }); // connu avant, plus trouvé : l'état d'avant est gardé, la personne regarde
      B.n += 1; if (attente.current.length >= CB_PAQUET) ecrireRef.current();
    }
    ecrireRef.current(); setMarche(null); setBilan(B); if (!B.erreur) toast(`${B.n} certification(s) bio vérifiée(s).`);
  };
  const quoi = { choisir: 'trouvé par le nom : à confirmer', disparu: 'n’est plus dans l’annuaire : état d’avant gardé', erreur: 'réponse illisible' };
  return (<Sheet wide title="Vérifier les certifications bio" sub="Une demande à la fois, seulement pour les fiches cochées." onClose={onClose}
    footer={<><Btn onClick={onClose}>Fermer</Btn>{marche ? <Btn kind="primary" onClick={() => { arret.current = true; }} data-cb-tout-arreter="">Arrêter</Btn> : <Btn kind="primary" disabled={!sel.size} onClick={lancer} data-cb-tout-lancer="">{`Vérifier (${sel.size})`}</Btn>}</>}>
    <div className="space-y-3" data-cb-tout={L.length}>
      <div data-cb-ce-qui-part=""><Notice tone="info" title="Ce qui part, et à qui"><div>À l’Agence Bio, l’annuaire public des opérateurs bio de France.</div><div>Pour chaque fiche cochée : son n° bio, sinon son SIRET, sinon son nom.</div><div>Rien d’autre de votre base n’est envoyé.</div></Notice></div>
      {marche ? <div data-cb-tout-marche={marche.i} role="status"><p className="flex items-center gap-2 text-sm"><Sablier taille={18} /><span>{`Fiche ${marche.i + 1} sur ${marche.n}`}</span><span translate="no">{marche.nom}</span></p><progress className="w-full" max={marche.n} value={marche.i} aria-label="Avancement" /></div> : null}
      {bilan ? <section className="card p-3" data-cb-bilan={bilan.n}><h3 className="disp text-lg">Bilan</h3>
        <p className="text-sm">{`${bilan.n} fiche(s) vérifiée(s) sur ${bilan.prevu}.`}</p>
        {bilan.arrete ? <p className="text-sm" data-cb-bilan-arrete="">Arrêté à votre demande : ce qui était vérifié est gardé.</p> : null}
        {bilan.erreur ? <p className="champ-erreur" role="alert" data-cb-bilan-erreur="">{bilan.erreur}</p> : null}
        <div className="mt-2 flex flex-wrap gap-2">{Object.keys(CB_ETATS).filter((k) => bilan.etats[k]).map((k) => <span key={k} className="inline-flex items-center gap-1" data-cb-bilan-etat={k}><CbEtatChip etat={k} /><b className="num">{bilan.etats[k]}</b></span>)}</div>
        {bilan.changes.length ? <div className="mt-2" data-cb-bilan-changes={bilan.changes.length}><b>État changé depuis la dernière vérification</b><ul className="list-disc pl-5">{bilan.changes.map((x) => <li key={cle(x)}><span translate="no">{x.nom}</span>{' : '}<span>{cbEtatNom(x.de)}</span>{' → '}<span>{cbEtatNom(x.a)}</span></li>)}</ul></div> : null}
        {bilan.choisir.length ? <div className="mt-2" data-cb-bilan-choisir={bilan.choisir.length}><b>À regarder une par une</b><ul className="mt-1 space-y-1">{bilan.choisir.map((x) => <li key={cle(x)} className="flex flex-wrap items-center gap-2"><span translate="no">{x.nom}</span><span className="text-sm text-ink2">{quoi[x.quoi]}</span><Btn size="sm" onClick={() => setUn(x)} data-cb-bilan-voir={cle(x)}>Regarder</Btn></li>)}</ul></div> : null}
      </section> : null}
      <Tbl rows={L} perso={false} id="certif-bio-tout" empty="Aucune fiche à vérifier." cols={[
        { h: '', r: (x) => <span data-cb-tout-choix={cle(x)}><Check checked={sel.has(cle(x))} disabled={!!marche} onChange={(v) => setSel((S) => { const T = new Set(S); if (v) T.add(cle(x)); else T.delete(cle(x)); return T; })} label={<b translate="no">{x.nom}</b>} /></span> },
        { h: 'Rôle', r: (x) => <span>{CB_ROLES[x.domaine]}</span> },
        { h: 'Recherche', r: (x) => (x.siret ? <span className="num" translate="no">{siretTexte(x.siret)}</span> : <span className="text-sm text-ink2">par le nom</span>) },
        { h: 'État connu', r: (x) => <CbEtatChip etat={cbEtat(cbFiche(db, x.domaine, x.id)).k} /> },
        { h: 'Vérifié le', r: (x) => { const e = cbEtat(cbFiche(db, x.domaine, x.id)); return <span className="num">{e.k === 'jamais' ? '—' : cbJour(e.v.le)}</span>; } }]} />
    </div>
    {un ? <CbVerifierSheet domaine={un.domaine} id={un.id} onClose={(fait) => { const k = cle(un); setUn(null); if (fait === true) setBilan((b) => (b ? { ...b, choisir: b.choisir.filter((x) => cle(x) !== k) } : b)); }} /> : null}
  </Sheet>);
}
// bouton d'une liste
function CbToutBouton({ domaines, lect }) { const [o, setO] = useState(false); return lect ? null : <><Btn onClick={() => setO(true)} data-cb-tout-ouvrir={domaines.join(' ')}>🌿 Vérifier les certifications bio</Btn>{o ? <CbToutSheet domaines={domaines} onClose={() => setO(false)} /> : null}</>; }
// identité de la société : certification et certificats de l'exploitation
function CbExploitation() {
  const lect = useFdLecture(CB_EXPLOITATION);
  return (<div className="space-y-6" data-cb-exploitation=""><CertifBioBloc domaine={CB_EXPLOITATION} id={CB_EXPLOITATION} /><FdDocsBloc domaine={CB_EXPLOITATION} fid={CB_EXPLOITATION} lect={lect} cle="exploitation" titre="Certificats et attestations de votre exploitation" vide="Aucun document : rangez ici votre certificat bio et vos autres attestations, avec leurs dates." /></div>);
}
