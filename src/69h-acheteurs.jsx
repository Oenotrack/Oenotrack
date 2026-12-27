/* ============ TRAÇABILITÉ PAR ACHETEUR, ACHETEURS À PRÉVENIR, CAF INDIVIDUELLE (0.216.0-alpha.1) ============
   Moteur : 31g-partenaires-acheteurs.js, 31h-partenaires-cafi.js, 25g-rappel-blocage.js (rappelEtat). Traçabilité › Chercher › « Acheteur » :
   chaque acheteur ou destinataire, ce qu'il a reçu, impression et tableur ; noms écrits sans fiche à relier. Depuis la fiche d'un lot ou d'un
   lot fini : la liste à prévenir du rappel existant. Aucun prix. */
const acheteurRangees = (db, R, L) => acheteurLignes(db, R, L).map((l) => l.map((v, i) => (i === 0 ? fmtDate(v) : typeof v === 'number' ? fmt(v, i === 6 ? 2 : 0) : v)));
const acheteursRangees = (db, A) => acheteursLignes(db, A).map((l) => l.map((v, i) => (i >= 7 ? fmtDate(v) : typeof v === 'number' ? fmt(v, i === 4 ? 2 : 0) : v)));
const AcheteurNom = ({ g }) => (g.nom ? <b translate="no">{g.nom}</b> : <Chip tone="warn">non renseigné</Chip>);

// relier un nom écrit à une fiche existante
function AcheteurRelierSheet({ nom, propose, onClose }) {
  const actF = useActFiche(); const [pid, setPid] = useState(propose || '');
  const ok = () => { const r = actF((d) => acheteurRelier(d, nom, pid), 'Nom relié au partenaire.'); if (r && r.ok) onClose(); return r; };
  return (<FormSheet title="Relier à un partenaire" sub={<span translate="no">{nom}</span>} onClose={onClose} onSave={ok}><div className="space-y-3" data-acheteur-relier={nom}>
    <Field label="Partenaire" champ="partenaireId"><ApporteurSelect value={pid} onChange={setPid} role="achat:flacons" allowAdd={false} ariaLabel="Partenaire à relier" /></Field>
    <p className="help">Ce nom est ajouté à la fiche du partenaire. Les saisies ne sont pas modifiées, même celles d’une campagne figée.</p></div></FormSheet>);
}
// coordonnées d'un client d'un rappel ; absentes : compléter la fiche, la créer ou relier le nom écrit
function ClientCoordonnees({ c }) {
  const { db, R } = useApp(); const { ecrit } = useContext(DroitCtx); const [vue, setVue] = useState(''); if (c.contact) return <span translate="no">{c.contact}</span>; if (!c.tiers || !ecrit('params')) return '—';
  const x = c.pid ? null : acheteurNomsSansFiche(db).find((y) => nomPlie(y.nom) === nomPlie(c.tiers));
  return (<span className="flex flex-wrap gap-1.5" data-client-sans-coordonnees={c.pid || c.tiers}>{c.pid ? <Btn size="sm" onClick={() => setVue('fiche')}>Compléter la fiche…</Btn> : <><Btn size="sm" onClick={() => setVue('fiche')}>＋ Créer la fiche</Btn><Btn size="sm" kind="ghost" onClick={() => setVue('relier')}>Relier…</Btn></>}
    {vue === 'fiche' ? <ApporteurForm id={c.pid || undefined} preset={c.pid ? undefined : { nom: c.tiers, apporteur: false, achats: acheteurAchatsDe(db, R, c.livraisons) }} onClose={() => setVue('')} /> : null}
    {vue === 'relier' ? <AcheteurRelierSheet nom={c.tiers} propose={(x && x.propose) || ''} onClose={() => setVue('')} /> : null}</span>);
}

/* ---------- Traçabilité › Chercher › Acheteur ---------- */
function AcheteurVue({ pid0 }) {
  const { db, R, toast, openRapportTrace } = useApp(); const { ecrit } = useContext(DroitCtx); const Tp = useTableau('livraisons-acheteur', [], { dates: true, periodeDefaut: 'tout' }); const P = Tp.P || {};
  const [cle, setCle] = useState(pid0 ? `p:${pid0}` : ''); const [fiche, setFiche] = useState(null); const [relier, setRelier] = useState(null); const [rappel, setRappel] = useState(null);
  const A = useMemo(() => acheteursListe(db, R, { du: P.du, au: P.au }), [db, R, P.du, P.au]); const sans = useMemo(() => acheteurNomsSansFiche(db), [db]);
  const p = cle.startsWith('p:') ? (db.apporteurs || []).find((a) => a && a.id === cle.slice(2)) : null; const g = cle === '-' ? A.find((x) => !x.cle) : A.find((x) => x.cle === cle) || (p ? { cle, pid: p.id, nom: p.nom, L: [], ecrits: [], ...acheteurTotaux([]) } : null);
  const per = P.du || P.au ? tabPeriodeTexte(P) : 'Toutes les dates'; const lots = g ? acheteurLots(g.L) : [];
  const bas = <p className="help mt-2">{ACHETEURS_MENTION}</p>;
  if (g) return (<div data-acheteur={g.cle || '-'}>
    <div className="mb-3 flex flex-wrap items-center gap-2"><Btn size="sm" onClick={() => setCle('')} data-acheteur-retour="">← Tous les acheteurs</Btn><h3 className="sec-t text-xl font-semibold"><AcheteurNom g={g} /></h3>{p ? apporteurRoles(p).map((r) => <Chip key={r}>{r}</Chip>) : null}</div>
    <div className="mb-3 flex flex-wrap items-end gap-2"><TabPeriodeChoix T={Tp} />
      <ImprimerListe nom="livraisons-acheteur" titre="Lots reçus par un acheteur" sub={<span><span translate="no">{g.nom || ''}</span>{g.nom ? ' · ' : ''}<span>{per}</span></span>} sections={() => [{ titre: 'Livraisons', head: ACHETEUR_ENTETES, rows: acheteurRangees(db, R, g.L), vide: 'Aucune livraison.' }]} />
      <Btn disabled={!g.L.length} onClick={() => drExporterExcel(acheteursFeuilles(db, R, [g], `Lots reçus par ${g.nom || ACHETEUR_SANS_NOM}`), `livraisons-${g.nom || 'sans-destinataire'}`, toast, '')} data-acheteur-tableur="">⬇ Exporter (Excel)</Btn>
      {lots.length ? <Btn onClick={() => openRapportTrace({ depart: { type: 'lots', ids: lots } })} data-acheteur-rapport="">🖨 Rapport de traçabilité de ces lots…</Btn> : null}
      {p && ecrit('params') ? <Btn onClick={() => setFiche({ id: p.id })} data-acheteur-fiche="">Ouvrir sa fiche</Btn> : null}</div>
    <div className="grid4 mb-4"><Kpi label="Livraisons" value={fmt(g.n)} sub={g.n ? `dernière le ${fmtDate(g.derniere)}` : undefined} /><Kpi label="Lots reçus" value={fmt(lots.length)} /><Kpi label="Volume en vrac" value={fmtL(sum(g.L.filter((x) => x.nb == null), (x) => num(x.volL)))} /><Kpi label="Flacons" value={fmt(g.nb)} sub={g.cartons ? `${fmt(g.cartons)} carton(s)` : undefined} /></div>
    {p && !rappelContact(db, p.nom) ? <Notice tone="warn" title="Coordonnées absentes">Complétez sa fiche : en cas de rappel d’un lot, il faudra le prévenir.</Notice> : null}
    {g.ecrits.length ? <p className="help mb-2"><span>Écrit aussi :</span> <span translate="no">{g.ecrits.join(' ; ')}</span></p> : null}
    <Sec title="Livraisons"><div data-acheteur-livraisons={g.L.length}><TblCartes id="acheteur-livraisons" rows={g.L.slice().reverse()} empty="Aucune livraison pour cette période." cols={[{ h: 'Date', r: (x) => fmtDate(x.date) }, { h: 'Lot', r: (x) => (x.lotId ? <LotLink id={x.lotId} /> : '—') }, { h: 'Désignation', r: (x) => <span translate="no">{x.designation || ''}</span> }, { h: 'Quantité', cls: 'r', r: (x) => <span className="num">{regLivQte(x)}</span> }, { h: 'Cartons', cls: 'r', r: (x) => <span className="num">{x.cartons ? fmt(x.cartons) : '—'}</span> }, { h: 'Document', r: (x) => (x.doc || x.ref ? <span translate="no">{x.doc || x.ref}</span> : '—') }, { h: 'Opération', cls: 'hm', r: (x) => x.op }, { h: '', r: (x) => (x.lotId ? <Btn size="sm" kind="ghost" onClick={() => setRappel(x.finiId ? { kind: 'fini', id: x.finiId } : { kind: 'lot', id: x.lotId })} title="Tous les acheteurs livrés de ce lot">Qui d’autre ?</Btn> : null) }]} /></div></Sec>
    {bas}{fiche ? <ApporteurForm id={fiche.id} onClose={() => setFiche(null)} /> : null}{rappel ? <AcheteursPrevenir {...rappel} onClose={() => setRappel(null)} /> : null}
  </div>);
  const noms = new Set(A.filter((x) => !x.pid && x.nom).map((x) => nomPlie(x.nom))); const S = sans.filter((x) => noms.has(nomPlie(x.nom)));
  return (<div data-acheteurs={A.length}>
    <div className="mb-3 flex flex-wrap items-end gap-3"><Field label="Acheteur" className="min-w-60"><ApporteurSelect value="" onChange={(v) => v && setCle(`p:${v}`)} role="achat:flacons" allowAdd={false} placeholder="Tous : choisissez un partenaire…" ariaLabel="Acheteur" /></Field><TabPeriodeChoix T={Tp} />
      <ImprimerListe nom="acheteurs" titre="Acheteurs et destinataires" sub={<span>{per}</span>} sections={() => [{ titre: 'Par acheteur', head: ACHETEURS_ENTETES, rows: acheteursRangees(db, A), vide: 'Aucune livraison.' }, ...A.map((x) => ({ titre: x.nom || ACHETEUR_SANS_NOM, head: ACHETEUR_ENTETES, rows: acheteurRangees(db, R, x.L) }))]} />
      <Btn disabled={!A.length} onClick={() => drExporterExcel(acheteursFeuilles(db, R, A, 'Acheteurs et destinataires'), 'acheteurs', toast, '')} data-acheteurs-tableur="">⬇ Exporter (Excel)</Btn></div>
    <TblCartes id="acheteurs" rows={A.map((x) => ({ ...x, id: x.cle || '-' }))} onRow={(x) => setCle(x.id)} rowProps={(x) => ({ 'data-acheteur-ligne': x.id })} empty="Aucune sortie ni expédition pour cette période." cols={[{ h: 'Acheteur ou destinataire', r: (x) => <AcheteurNom g={x} /> }, { h: 'Fiche', r: (x) => (x.pid ? <span>{partenaireAchatsRoles((db.apporteurs || []).find((a) => a.id === x.pid)).join(', ') || 'pas noté acheteur'}</span> : x.nom ? <Chip tone="warn">sans fiche</Chip> : '—') }, { h: 'Livraisons', cls: 'r', r: (x) => <span className="num">{fmt(x.n)}</span> }, { h: 'Lots', cls: 'r', r: (x) => <span className="num">{fmt(acheteurLots(x.L).length)}</span> }, { h: 'Volume en vrac', cls: 'r', r: (x) => { const v = sum(x.L.filter((y) => y.nb == null), (y) => num(y.volL)); return <span className="num">{v ? fmtL(v) : '—'}</span>; } }, { h: 'Flacons', cls: 'r', r: (x) => <span className="num">{x.nb ? fmt(x.nb) : '—'}</span> }, { h: 'Cartons', cls: 'r', r: (x) => <span className="num">{x.cartons ? fmt(x.cartons) : '—'}</span> }, { h: 'Dernière livraison', r: (x) => fmtDate(x.derniere) }]} />
    {S.length && ecrit('params') ? <Sec title={`Noms écrits sans fiche (${S.length})`}><div data-acheteurs-sans-fiche={S.length}><p className="help mb-2">Sans fiche, leurs coordonnées manquent en cas de rappel d’un lot. Reliez-les à un partenaire ou créez la fiche : les saisies ne sont pas modifiées.</p>
      <TblCartes id="acheteurs-sans-fiche" perso={false} rows={S.map((x) => ({ ...x, id: x.nom }))} cols={[{ h: 'Nom écrit', r: (x) => <b translate="no">{x.nom}</b> }, { h: 'Partenaire au nom proche', r: (x) => (x.propose ? <span translate="no">{apporteurName(db, x.propose)}</span> : '—') }, { h: 'Livraisons', cls: 'r', r: (x) => <span className="num">{fmt(x.n)}</span> }, { h: '', r: (x) => <span className="flex flex-wrap justify-end gap-1.5"><Btn size="sm" onClick={() => setRelier(x)} data-acheteur-relier-ouvrir={x.nom}>Relier…</Btn><Btn size="sm" kind="ghost" onClick={() => setFiche({ nom: x.nom })}>＋ Créer la fiche</Btn></span> }]} /></div></Sec> : null}
    {bas}
    {fiche ? <ApporteurForm preset={{ nom: fiche.nom, apporteur: false, achats: acheteurAchatsDe(db, R, (A.find((x) => !x.pid && nomPlie(x.nom) === nomPlie(fiche.nom)) || {}).L) }} onClose={() => setFiche(null)} /> : null}
    {relier ? <AcheteurRelierSheet nom={relier.nom} propose={relier.propose} onClose={() => setRelier(null)} /> : null}
  </div>);
}

/* ---------- depuis un lot : les acheteurs à prévenir (liste du rappel, lots dérivés et cartons compris) ---------- */
function AcheteursPrevenir({ kind, id, onClose }) { const { db, R } = useApp(); const E = useMemo(() => rappelEtat(db, R, { type: kind, id }), [db, R, kind, id]); return E ? <RappelFeuille E={E} onClose={onClose} /> : null; }
function AcheteursPrevenirBtn({ kind, id }) {
  const { db, uid } = useApp(); const [ouvert, setOuvert] = useState(false); if (!unLisible(db, uid, ACHETEURS_DROITS)) return null;
  return <><Btn size="sm" kind="ghost" onClick={(e) => { e.stopPropagation(); setOuvert(true); }} title="Acheteurs et destinataires livrés de ce lot, des lots qui en viennent et de leurs cartons" data-acheteurs-prevenir={id}>📣 Acheteurs à prévenir</Btn>{ouvert ? <AcheteursPrevenir kind={kind} id={id} onClose={() => setOuvert(false)} /> : null}</>;
}

/* ---------- CAF individuelle : livraisons et lots d'un partenaire, colonne de l'eDR ---------- */
function CafiSheet({ pid, onClose }) {
  const { db, R, uid, act } = useApp(); const { ecrit } = useContext(DroitCtx); const a = (db.apporteurs || []).find((x) => x && x.id === pid); const C = useMemo(() => cafiCampagnes(db, pid).filter((an) => cafiEnCampagne(a, an)), [db, pid, a]); const [an0, setAn] = useState(null); const an = C.includes(an0) ? an0 : C[0];
  const peses = unLisible(db, uid, ['pressoir', 'registres', 'trace']); const lotsOk = unLisible(db, uid, ['cuverie', 'trace']); const L = useMemo(() => (peses && an ? cafiLivraisons(db, pid, an) : []), [db, pid, an, peses]); const T = useMemo(() => (lotsOk ? cafiLots(db, R, pid) : []), [db, R, pid, lotsOk]); const peut = ecrit('params'); const M = L.filter((x) => x.cafi);
  return (<Sheet wide title="CAF individuelle" sub={<span translate="no">{a ? a.nom : ''}</span>} onClose={onClose} footer={<Btn kind="primary" onClick={onClose}>Fermer</Btn>}><div className="space-y-4" data-cafi-fiche={pid}>
    <Notice tone="info">{CAFI_VERIFIER}</Notice>
    {peses ? <Sec title="Livraisons" right={C.length > 1 ? <SI plain value={String(an)} onChange={(v) => setAn(num(v))} options={C.map((x) => ({ value: String(x), label: `Vendanges ${x}` }))} aria-label="Année des vendanges" /> : an ? <span className="text-sm text-ink2">{`Vendanges ${an}`}</span> : null}>
      <TblCartes id="cafi-livraisons" perso={false} rows={L.map((x) => ({ ...x, id: `${x.opId}|${x.quoi}` }))} empty="Aucune livraison depuis qu’il est en CAF individuelle." cols={[{ h: 'Date', r: (x) => fmtDate(x.date) }, { h: 'N°', r: (x) => <span translate="no">{x.num || '—'}</span> }, { h: 'Raisins', r: (x) => <span translate="no">{x.quoi || '—'}</span> }, { h: 'Quantité', cls: 'r', r: (x) => <span className="num">{x.kg ? `${fmt(x.kg)} kg` : fmtL(x.volL)}</span> }, { h: 'Compté comme', r: (x) => <span data-cafi-livraison={x.opId}><SI plain disabled={!peut} value={x.cafi ? 'cafi' : 'vendu'} onChange={(v) => act((d) => cafiAcheteeRegler(d, pid, x.opId, v === 'vendu'), 'Livraison mise à jour.')} options={[{ value: 'cafi', label: 'CAF individuelle' }, { value: 'vendu', label: 'Vendu à la maison' }]} aria-label={`Compté comme — ${fmtDate(x.date)}`} /></span> }]} />
      {M.length ? <p className="mt-2 text-sm"><b>{[sum(M, (x) => x.kg) ? `${fmt(sum(M, (x) => x.kg))} kg` : '', sum(M, (x) => x.volL) ? fmtL(sum(M, (x) => x.volL)) : ''].filter(Boolean).join(' · ')}</b> <span>en CAF individuelle</span></p> : null}</Sec> : null}
    {lotsOk ? <Sec title="Ses lots en cave"><TblCartes id="cafi-lots" perso={false} rows={T} empty="Aucun lot en cave issu de ses livraisons." cols={[{ h: 'Lot', r: (x) => <LotLink id={x.id} /> }, { h: 'Désignation', r: (x) => <span translate="no">{x.designation}</span> }, { h: 'Quantité', cls: 'r', r: (x) => <span className="num">{[x.vol > 0.5 ? fmtL(x.vol) : '', x.nb ? `${fmt(x.nb)} flacon(s)` : ''].filter(Boolean).join(' · ')}</span> }, { h: 'Part estimée', cls: 'r', r: (x) => <span className="num">{pct(x.part)}</span> }, { h: 'État', r: (x) => (x.melange ? <Chip tone="warn">mélangé avec d’autres raisins, à vérifier</Chip> : <Chip tone="ok">à lui seul</Chip>) }]} /></Sec> : null}
  </div></Sheet>);
}
// eDR de l'exploitation : valeur proposée ou corrigée à la main
function CafiEtat({ r, onOter }) { return !r.cafPropose ? null : r.cafCorrige ? (onOter ? <button type="button" className="linkish ml-1" aria-label="Revenir à la valeur proposée" title="Revenir à la valeur proposée" onClick={onOter} data-cafi-oter="">↺</button> : null) : <span className="ml-1 text-xs text-ink2">proposé</span>; }
// colonne « CAF individuelle » de l'eDR de chaque livreur en CAFI (Registres › Récolte)
function CafiEdrTable({ d, a, lect }) {
  const { db, R, act, uid } = useApp(); const V = useMemo(() => cafiResume(db, a).filter((x) => !x.propre).map((x) => ({ ...x, e: edrCalcul(db, R, a, { pid: x.pid }, d) })).filter((x) => x.e && !x.e.vide && x.e.recap.length), [db, R, d, a]); const [voir, setVoir] = useState(''); const ed = d && !lect && d.statut !== 'deposee';
  if (!V.length) return null;
  return (<Sec title={`Livreurs en CAF individuelle (${V.length})`}><div data-cafi-edr={V.length}><p className="help mb-2">Kilos conservés pour eux, repris dans la colonne « CAF individuelle » de l’eDR imprimée avec leur relevé. Une valeur tapée à la main l’emporte.</p>
    <TblCartes id="cafi-edr" perso={false} rows={V.flatMap((x) => x.e.recap.map((r) => ({ id: `${x.pid}|${r.cle}`, x, r })))} cols={[{ h: 'Livreur', r: (l) => <button type="button" className="linkish" onClick={() => setVoir(l.x.pid)}><b translate="no">{l.x.nom}</b></button> }, { h: 'Lieu de stockage', r: (l) => <span translate="no">{[l.r.lieu, l.r.denomination].filter(Boolean).join(' · ') || '—'}</span> }, { h: 'Kg livrés', cls: 'r', r: (l) => <span className="num">{fmt(l.r.kg)}</span> }, { h: 'Kg conservés', cls: 'r', r: (l) => <span className="num">{fmt(l.r.conserves)}</span> },
      { h: 'CAF individuelle (kg)', cls: 'r', r: (l) => (ed ? <span><NIB valeur={String(l.r.cafI)} onValide={(v) => { const n = hasNum(v) ? Math.round(num(v)) : ''; if (n !== l.r.cafI) act((z) => edrDeclCafLivreur(z, d.id, l.x.pid, l.r.cle, n, uid)); }} aria-label={`CAF individuelle — ${l.x.nom}`} className="inp num" style={{ maxWidth: 120 }} data-cafi-valeur={l.id} /><CafiEtat r={l.r} onOter={() => act((z) => edrDeclCafLivreur(z, d.id, l.x.pid, l.r.cle, '', uid))} /></span> : <span className="num">{fmt(l.r.cafI)}<CafiEtat r={l.r} /></span>) }]} />
    <p className="help mt-2">{CAFI_VERIFIER}</p></div>{voir ? <CafiSheet pid={voir} onClose={() => setVoir('')} /> : null}</Sec>);
}
// contrats d'achat, déclaration de production : livraisons laissées de côté
function CafiHorsAvis({ a, texte }) { const { db } = useApp(); const L = useMemo(() => cafiResume(db, a).filter((x) => !x.propre), [db, a]); return L.length ? <div className="mb-3" data-cafi-hors={L.length}><Notice tone="info" title="Livraisons en CAF individuelle, à vérifier"><span>{texte}</span> <span translate="no">{cafiResumeTexte(L)}</span></Notice></div> : null; }
