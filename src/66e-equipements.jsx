/* ============ ONGLET ÉQUIPEMENTS (0.28.0-alpha.1) : parc, maintenance, vérifications périodiques ============
   Moteur : 16i-equipements.js (fiches), 16c-plans-hygiene.js (plan de maintenance, interventions : mêmes données que l'Hygiène). */
const EQUIP_TONS = { reforme: '', panne: 'bad', arret: 'warn', controle: 'warn', retard: 'bad', bientot: 'warn', ok: 'ok' };
const EquipEtatChip = ({ k }) => <Chip tone={EQUIP_TONS[k]}>{EQUIP_ETAT_TXT[k] || k}</Chip>;
const VERIF_TXT = { ok: 'valide', bientot: 'à renouveler', retard: 'échue', inconnue: 'date à saisir', aucune: '' };
function VerifChip({ v }) { if (!v || v.k === 'aucune') return null; return <Chip tone={v.k === 'ok' ? 'ok' : v.k === 'bientot' ? 'warn' : v.k === 'retard' ? 'bad' : ''}>{v.valideJusquau ? `${VERIF_TXT[v.k]} · ${fmtDate(v.valideJusquau)}` : VERIF_TXT[v.k]}</Chip>; }
function useEquipTaches() { const { db } = useApp(); const sit = useSites(); return useMemo(() => tachesNonVues(db, equipTaches(db, todayISO(), { memo: true })).filter((x) => sit.vu('tache', x)), [db, sit]); }

// fiche modifiable d'un équipement (identité, état, vérification périodique, champs à vous)
function EquipForm({ id, onClose, onSaved }) {
  const { db, act, uid, moi } = useApp(); const e0 = id ? equipementsDe(db).find((x) => x.id === id) : null;
  const [f, set, setF] = useDraft(() => { const v = e0 ? equipVerif(e0) : {}; return e0 ? { label: e0.label, categorie: equipCategorie(e0), marque: e0.marque || '', modele: e0.modele || '', numSerie: e0.numSerie || '', annee: e0.annee || '', fournisseur: e0.fournisseur || '', siteId: e0.siteId || '', emplacement: e0.emplacement || '', etat: e0.etat || 'service', contactVin: e0.contactVin || '', zones: equipZonesNorm(e0.zones), garantieJusquau: e0.garantieJusquau || '', notes: e0.notes || '', verif: { periodeMois: v.periodeMois || '', derniere: v.derniere || '', valideJusquau: (e0.balance && isoOK(e0.balance.valideJusquau) ? e0.balance.valideJusquau : (e0.verif || {}).valideJusquau) || '', organisme: v.organisme || '' }, champs: (e0.champs || []).map((c) => ({ ...c })), compteur: e0.compteur ? { unite: e0.compteur.unite || '', rappelJours: String(e0.compteur.rappelJours ?? '') } : { unite: '', rappelJours: '' } }
    : { label: '', categorie: 'autre', marque: '', modele: '', numSerie: '', annee: '', fournisseur: '', siteId: siteHabituel(db, uid, moi), emplacement: '', etat: 'service', contactVin: '', zones: [], garantieJusquau: '', notes: '', verif: { periodeMois: '', derniere: '', valideJusquau: '', organisme: '' }, champs: [], compteur: { unite: '', rappelJours: '' } }; });
  // nouvelle date de vérification ou périodicité : la validité suit (modifiable ensuite)
  const setV = (k, v) => setF((x) => { const w = { ...x.verif, [k]: v }; if ((k === 'derniere' || k === 'periodeMois') && isoOK(w.derniere) && num(w.periodeMois) > 0) w.valideJusquau = maintAjout(w.derniere, { n: Math.round(num(w.periodeMois)), unite: 'mois' }); return { ...x, verif: w }; });
  const setC = (i, p) => setF((x) => ({ ...x, champs: x.champs.map((c, j) => (j === i ? { ...c, ...p } : c)) }));
  const save = () => { const r = act((d) => equipementSave(d, id, f), id ? 'Fiche enregistrée.' : 'Équipement ajouté.'); if (r && r.ok) { if (onSaved) onSaved(r.id); onClose(); } };
  return (
    <FormSheet title={id ? `Fiche — ${e0 ? e0.label : ''}` : 'Nouvel équipement'} onClose={onClose} onSave={save}>
      <G><Field label="Nom"><TI value={f.label} onChange={(v) => set('label', v)} placeholder="ex. Pressoir 8 000 kg, Pompe à rotor" aria-label="Nom de l’équipement" /></Field>
        <Field label="Catégorie"><SI plain value={f.categorie} onChange={(v) => set('categorie', v)} options={hygOpts(EQUIP_CATEGORIES, f.categorie)} aria-label="Catégorie" /></Field></G>
      <G n={3}><Field label="Marque"><TI value={f.marque} onChange={(v) => set('marque', v)} /></Field><Field label="Modèle"><TI value={f.modele} onChange={(v) => set('modele', v)} /></Field><Field label="N° de série"><TI value={f.numSerie} onChange={(v) => set('numSerie', v)} aria-label="N° de série" /></Field></G>
      <G n={3}><Field label="Mise en service (année)"><TI value={f.annee} onChange={(v) => set('annee', v)} placeholder="ex. 2019" aria-label="Année de mise en service" /></Field><Field label="Fournisseur, installateur"><TI value={f.fournisseur} onChange={(v) => set('fournisseur', v)} /></Field><Field label="Garantie jusqu’au"><DI value={f.garantieJusquau} onChange={(v) => set('garantieJusquau', v)} /></Field></G>
      <G n={3}><Field label="Site"><SI plain value={f.siteId} onChange={(v) => set('siteId', v)} options={[{ value: '', label: '—' }, ...(db.sites || []).map((s) => ({ value: s.id, label: s.nom }))]} aria-label="Site" /></Field><Field label="Emplacement"><TI value={f.emplacement} onChange={(v) => set('emplacement', v)} placeholder="ex. quai de réception" /></Field>
        <Field label="État"><SI plain value={f.etat} onChange={(v) => set('etat', v)} options={EQUIP_ETATS.map(([v, l]) => ({ value: v, label: l }))} aria-label="État de l’équipement" /></Field></G>
      <HygLieuxChoix f={{ lieux: f.zones }} onChange={(L) => set('zones', L)} label="Zones de nettoyage" aide="Où se trouve ou sert ce matériel : les produits proposés et contrôlés en tiennent compte. Rien coché : d’après le plan de nettoyage." />
      <Field label="En contact avec le moût ou le vin" help="Un produit de maintenance non apte au contact alimentaire y est signalé non conforme."><SI plain value={f.contactVin} onChange={(v) => set('contactVin', v)} options={[{ value: '', label: `D’après la catégorie : ${equipContactPropose({ label: f.label, categorie: f.categorie }) === 'oui' ? 'oui' : 'non'}` }, { value: 'oui', label: 'Oui' }, { value: 'non', label: 'Non' }]} aria-label="En contact avec le moût ou le vin" /></Field>
      <Group label="Vérification périodique (métrologie, contrôle réglementaire)" help="Bascules et balances (vignette), instruments de mesure, extincteurs, appareils de levage… Laissez vide si ce matériel n’en demande pas.">
        <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,170px),1fr))' }} data-equip-verif="">
          <Field label="Tous les (mois)"><input className="inp num" inputMode="numeric" value={f.verif.periodeMois} onChange={(ev) => setV('periodeMois', ev.target.value)} aria-label="Périodicité en mois" /></Field>
          <Field label="Dernière vérification"><DI value={f.verif.derniere} onChange={(v) => setV('derniere', v)} /></Field>
          <Field label="Valable jusqu’au"><DI value={f.verif.valideJusquau} onChange={(v) => setV('valideJusquau', v)} /></Field>
          <Field label="Organisme, vérificateur"><TI value={f.verif.organisme} onChange={(v) => setV('organisme', v)} aria-label="Organisme de vérification" /></Field>
        </div>
      </Group>
      <Group label="Compteur (heures, cycles…)" help="Pour une maintenance selon l’usage réel : relevez-le depuis la fiche ou une intervention. Unité vide : pas de compteur.">
        <G><Field label="Unité du compteur"><ComboLibre value={f.compteur.unite} onChange={(v) => set('compteur', { ...f.compteur, unite: v })} options={MAINT_COMPTEUR_UNITES} placeholder="ex. h" aria-label="Unité du compteur" /></Field>
          <Field label="Rappel de relevé (jours)" champ="compteur.rappelJours" help="0 : jamais."><input className="inp num" inputMode="numeric" value={f.compteur.rappelJours} onChange={(ev) => set('compteur', { ...f.compteur, rappelJours: ev.target.value })} placeholder={String(MAINT_COMPTEUR_RAPPEL)} aria-label="Rappel de relevé en jours" /></Field></G>
      </Group>
      <Group label="Vos informations" help="Ce que vous voulez suivre en plus : puissance, contrat d’entretien, n° d’agrément, consommables…">
        <div className="space-y-2" data-equip-champs="">{f.champs.map((c, i) => <div key={i} className="flex flex-wrap items-center gap-2"><TI value={c.label} onChange={(v) => setC(i, { label: v })} placeholder="Intitulé" aria-label={`Intitulé ${i + 1}`} style={{ flex: '1 1 140px' }} /><TI value={c.valeur} onChange={(v) => setC(i, { valeur: v })} placeholder="Valeur" aria-label={`Valeur ${i + 1}`} style={{ flex: '2 1 180px' }} /><Btn size="sm" kind="danger" onClick={() => setF((x) => ({ ...x, champs: x.champs.filter((_, j) => j !== i) }))} aria-label={`Retirer ${i + 1}`}>✕</Btn></div>)}
          <Btn size="sm" onClick={() => setF((x) => ({ ...x, champs: [...x.champs, { label: '', valeur: '' }] }))}>＋ Ajouter une information</Btn></div>
      </Group>
      <Field label="Notes"><TA value={f.notes} onChange={(v) => set('notes', v)} rows={2} /></Field>
    </FormSheet>
  );
}

/* 1.0.0-beta.4 (choix de l'exploitation) : la fiche se lit en sections à l'écran ; la feuille de papier (EquipPapier, inchangée) reste derrière
   « ⬇ PDF » et « 🖨 Imprimer ». Elle est tenue hors de l'écran, à la largeur qu'elle avait sur ordinateur : même feuille depuis tous les appareils. */
// section de la fiche ; au téléphone, une section de plus de trois lignes se replie (le titre porte son nombre)
const EQUIP_REPLI_MIN = 3;
function EquipSec({ titre, n, sous, right, children, ...p }) {
  const tel = useTel();
  if (tel && n > EQUIP_REPLI_MIN) return <RepliTel titre={titre} className="equip-repli" {...p}>{right ? <div className="mb-2 flex flex-wrap gap-2">{right}</div> : null}{children}</RepliTel>;
  if (sous) return <div {...p}><h4 className="equip-sous-t">{titre}</h4>{children}</div>;
  return <Sec title={titre} right={right} className="equip-sec" {...p}>{children}</Sec>;
}
const equipVerifPhrase = (v) => [v.periodeMois ? `tous les ${v.periodeMois} mois` : '', v.derniere ? `dernière le ${fmtDate(v.derniere)}` : '', v.valideJusquau ? `valable jusqu’au ${fmtDate(v.valideJusquau)}` : '', v.organisme].filter(Boolean).join(' · ') || '—';
// fiche à l'écran : tout ce que porte la feuille, rien de plus ni de moins
function EquipEcran({ e, S, H, site, children }) {
  const { db } = useApp(); const [vue, setVue] = useState(null);
  const ligne = (k, v) => (v ? <div><dt>{k}</dt><dd translate="no">{v}</dd></div> : null); // données saisies : jamais traduites
  const pannes = H.interventions.filter((m) => m.statut === 'ouverte'); const DI0 = H.docs.filter((d) => d.cible.type === 'maintenance');
  const date = (v) => <span className="num">{v ? fmtDate(v) : '—'}</span>;
  return (<>
    <EquipSec titre="Identité" data-equip-sec="identite"><dl className="equip-ident">
      {ligne('Marque, modèle', [e.marque, e.modele].filter(Boolean).join(' · '))}{ligne('N° de série', e.numSerie)}{ligne('Mise en service', e.annee)}{ligne('Fournisseur, installateur', e.fournisseur)}
      {ligne('Site, emplacement', [site && site.nom, e.emplacement].filter(Boolean).join(' · '))}{ligne('Garantie jusqu’au', e.garantieJusquau ? fmtDate(e.garantieJusquau) : '')}
      <div><dt>État</dt><dd>{EQUIP_ETAT_TXT[S.k]}</dd></div>
      <div><dt>En contact avec le moût ou le vin</dt><dd data-equip-contact={equipContactVin(e)}>{equipContactVin(e) === 'oui' ? 'Oui' : 'Non'}</dd></div>
      {S.verif.k !== 'aucune' ? <div className="large"><dt>Vérification périodique</dt><dd>{equipVerifPhrase(S.verif)}</dd></div> : null}
      {(e.champs || []).map((c, i) => <div key={i} translate="no"><dt>{c.label}</dt><dd>{c.valeur}</dd></div>)}
      {e.notes ? <div className="large"><dt>Notes</dt><dd className="whitespace-pre-line" translate="no">{e.notes}</dd></div> : null}
    </dl></EquipSec>
    <EquipSec titre="Maintenance et pannes" data-equip-sec="maintenance"><div className="equip-sous">
      {pannes.map((m) => <Notice key={m.id} tone="bad"><span>⚠ Panne en cours</span>{m.date ? <span className="num">{` · ${fmtDate(m.date)}`}</span> : null}{m.probleme ? <><span>{' : '}</span><b translate="no">{m.probleme}</b></> : null}</Notice>)}
      <EquipSec sous n={S.plan.length} titre={`Plan de maintenance (${S.plan.length})`} data-equip-sec="plan">{S.plan.length ? <Tbl id="equip-plan" perso={false} rows={S.plan} cols={[{ h: 'Ligne du plan', cls: 'tc-nom', r: ({ e: p }) => <b translate="no">{p.libelle}</b> }, { h: 'Type', r: ({ e: p }) => hygLib(MAINT_TYPES, p.type) }, { h: 'Fréquence', r: ({ e: p }) => <MaintFreqs e={p} /> }, { h: 'Dernière', r: ({ s }) => date(s.derniere) },
        { h: 'Prochaine', r: ({ s }) => <div>{s.echeance ? date(s.echeance) : (s.decl || []).length ? null : '—'}<MaintProgres s={s} equipId={e.id} /></div> }, { h: 'État', r: ({ s }) => { const k = equipPlanK(s, e.id); const E = MAINT_ETAT[k] || ['', k]; return <Chip tone={E[0]}>{E[1]}</Chip>; } }]} /> : <p className="text-sm text-ink2">Aucune ligne du plan de maintenance ne couvre ce matériel.</p>}</EquipSec>
      <EquipSec sous n={H.interventions.length} titre={`Interventions (${H.interventions.length})`} data-equip-sec="interventions">{H.interventions.length ? <Tbl id="equip-interventions" perso={false} page={30} plus="equip-interventions" rows={H.interventions} cols={[{ h: 'Date', r: (m) => date(m.date) }, { h: 'Type', r: (m) => <div><span>{hygLib(MAINT_TYPES, m.type)}</span>{m.statut === 'ouverte' ? <span className="text-bad"> (panne en cours)</span> : null}</div> }, { h: 'Détail', r: (m) => <span translate="no">{[m.probleme, m.interventions].filter(Boolean).join(' — ')}</span> }, { h: 'Intervenant', r: (m) => (m.intervenant ? <span translate="no">{m.intervenant}</span> : '') },
        { h: 'Résultat', r: (m) => <div><span>{hygLib(MAINT_RESULTATS, m.resultat)}</span>{maintRemiseActive(m) ? <span className="block text-xs text-ink2"><span>{maintRemiseAttendue(m) ? 'contrôle à faire' : 'remis en service'}</span>{maintRemiseAttendue(m) ? null : <span translate="no">{` ${fmtDate(m.remise.date)} (${m.remise.par})`}</span>}</span> : null}</div> }]} /> : <p className="text-sm text-ink2">Aucune intervention.</p>}</EquipSec>
    </div></EquipSec>
    {children}
    {H.produits.length ? <EquipSec n={H.produits.length} titre={`Produits de maintenance utilisés (${H.produits.length})`} data-equip-sec="produits" data-equip-produits-maint=""><Tbl id="equip-produits" perso={false} page={40} plus="equip-produits" rows={H.produits} cols={[{ h: 'Date', r: (x) => date(x.date) }, { h: 'Produit', cls: 'tc-nom', r: (x) => <b translate="no">{x.nom}</b> }, { h: 'Quantité', r: (x) => <span className="num" translate="no">{hasNum(x.qty) ? `${fmt(x.qty, 2)} ${x.unite || ''}`.trim() : '—'}</span> }, { h: 'Lot', r: (x) => <span translate="no">{x.numLot || '—'}</span> }, { h: 'Contact alimentaire', r: (x) => (x.contact === 'oui' ? 'apte' : x.contact === 'non' ? 'non apte' : 'non renseigné') }]} /></EquipSec> : null}
    {H.hygiene.length ? <EquipSec n={H.hygiene.length} titre={`Nettoyages (${H.hygiene.length})`} data-equip-sec="nettoyages"><Tbl id="equip-nettoyages" perso={false} page={30} plus="equip-nettoyages" rows={H.hygiene} cols={[{ h: 'Date', r: (h) => date(h.date) }, { h: 'Action', r: (h) => <span>{lbl(db, 'actionsHygiene', h.actionId)}</span> }, { h: 'Produits', r: (h) => (h.produit ? <span translate="no">{h.produit}</span> : '') }, { h: 'Opérateur(s)', r: (h) => <span translate="no">{operateursNoms(db, h.operateurs) || h.operateur || ''}</span> }]} /></EquipSec> : null}
    {H.ops.length ? <EquipSec n={H.ops.length} titre={`Utilisations (${H.ops.length})`} data-equip-sec="utilisations"><Tbl id="equip-utilisations" perso={false} page={30} plus="equip-utilisations" rows={H.ops} cols={[{ h: 'Date', r: (o) => date(o.date) }, { h: 'Opération', r: (o) => <span>{opNom(o)}</span> }]} /></EquipSec> : null}
    {DI0.length ? <EquipSec n={DI0.length} titre={`Documents des interventions (${DI0.length})`} data-equip-sec="docs-interventions"><ul className="divide-y divide-[var(--line)] text-sm">{DI0.map((d) => <li key={d.id} className="flex flex-wrap items-center gap-2 py-1.5"><button type="button" className="linkish min-w-0 text-left" onClick={() => setVue(d)} data-equip-doc-intervention={d.id}><b translate="no">{docNom(d)}</b></button><span className="text-xs text-ink2">{docCatLabel('op', d.cat)}</span><span className="num ml-auto text-xs text-ink2">{fmtDate(d.date || '')}</span></li>)}</ul></EquipSec> : null}
    {vue ? <DocViewer doc={vue} onClose={() => setVue(null)} locked /> : null}
  </>);
}
// feuille de papier : impression et PDF, comme avant
function EquipPapier({ e, S, H, site, refEl }) {
  const { db } = useApp(); const ligne = (k, v) => (v ? <tr><th style={{ width: '34%' }}>{k}</th><td translate="no">{v}</td></tr> : null);
  return (<div className="equip-papier" aria-hidden="true" data-equip-papier={e.id}>
    <div ref={refEl} className="report">
      <ReportHead title={`Fiche équipement — ${e.label}`} sub={hygLib(EQUIP_CATEGORIES, equipCategorie(e))} />
      <table><tbody>
        {ligne('Marque, modèle', [e.marque, e.modele].filter(Boolean).join(' · '))}{ligne('N° de série', e.numSerie)}{ligne('Mise en service', e.annee)}{ligne('Fournisseur, installateur', e.fournisseur)}
        {ligne('Site, emplacement', [site && site.nom, e.emplacement].filter(Boolean).join(' · '))}{ligne('Garantie jusqu’au', e.garantieJusquau ? fmtDate(e.garantieJusquau) : '')}
        <tr><th>État</th><td>{EQUIP_ETAT_TXT[S.k]}</td></tr>
        <tr><th>En contact avec le moût ou le vin</th><td>{equipContactVin(e) === 'oui' ? 'Oui' : 'Non'}</td></tr>
        {S.verif.k !== 'aucune' ? <tr><th>Vérification périodique</th><td>{equipVerifPhrase(S.verif)}</td></tr> : null}
        {(e.champs || []).map((c, i) => <tr key={i} translate="no"><th>{c.label}</th><td>{c.valeur}</td></tr>)}
        {ligne('Notes', e.notes)}
      </tbody></table>
      <h3>Plan de maintenance</h3>
      {S.plan.length ? <RTable head={['Ligne du plan', 'Type', 'Fréquence', 'Dernière', 'Prochaine', 'État']} rows={S.plan.map(({ e: p, s }) => { const k = equipPlanK(s, e.id); return [p.libelle, hygLib(MAINT_TYPES, p.type), <MaintFreqs e={p} />, s.derniere ? fmtDate(s.derniere) : '—', <>{s.echeance ? fmtDate(s.echeance) : (s.decl || []).length ? '' : '—'}<MaintProgres s={s} equipId={e.id} /></>, (MAINT_ETAT[k] || ['', k])[1]]; })} /> : <p className="muted">Aucune ligne du plan de maintenance ne couvre ce matériel.</p>}
      <h3>{`Interventions (${H.interventions.length})`}</h3>
      <RTable head={['Date', 'Type', 'Détail', 'Intervenant', 'Résultat']} rows={H.interventions.map((m) => [fmtDate(m.date), `${hygLib(MAINT_TYPES, m.type)}${m.statut === 'ouverte' ? ' (panne en cours)' : ''}`, [m.probleme, m.interventions].filter(Boolean).join(' — '), m.intervenant || '', <><span>{hygLib(MAINT_RESULTATS, m.resultat)}</span>{maintRemiseActive(m) ? <><br /><span>{maintRemiseAttendue(m) ? 'contrôle à faire' : 'remis en service'}</span>{maintRemiseAttendue(m) ? null : <span translate="no">{` ${fmtDate(m.remise.date)} (${m.remise.par})`}</span>}</> : null}</>])} empty="Aucune intervention." />
      {H.produits.length ? <div><h3>{`Produits de maintenance utilisés (${H.produits.length})`}</h3><RTable head={['Date', 'Produit', 'Quantité', 'Lot', 'Contact alimentaire']} rows={H.produits.slice(0, 40).map((x) => [fmtDate(x.date), x.nom, hasNum(x.qty) ? `${fmt(x.qty, 2)} ${x.unite || ''}`.trim() : '—', x.numLot || '—', x.contact === 'oui' ? 'apte' : x.contact === 'non' ? 'non apte' : 'non renseigné'])} /></div> : null}
      {H.hygiene.length ? <><h3>{`Nettoyages (${H.hygiene.length})`}</h3><RTable head={['Date', 'Action', 'Produits', 'Opérateur(s)']} rows={H.hygiene.slice(0, 30).map((h) => [fmtDate(h.date), lbl(db, 'actionsHygiene', h.actionId), h.produit || '', operateursNoms(db, h.operateurs) || h.operateur || ''])} /></> : null}
      {H.ops.length ? <><h3>{`Utilisations (${H.ops.length})`}</h3><RTable head={['Date', 'Opération']} rows={H.ops.slice(0, 30).map((o) => [fmtDate(o.date), opNom(o)])} /></> : null}
      {H.docs.length ? <><h3>{`Documents (${H.docs.length})`}</h3><RTable head={['Document', 'Catégorie', 'Date']} rows={H.docs.map((d) => [docNom(d), docCatLabel(d.cible && d.cible.type === 'maintenance' ? 'op' : 'equipement', d.cat), fmtDate(d.date || '')])} /></> : null}
    </div>
  </div>);
}

// fiche d'un équipement : état, maintenance, historique, documents ; imprimable
function EquipFiche({ id, onClose }) {
  const { db, act, confirm, uid } = useApp(); const hs = useSites().raison('equipement', id); /* 0.211.0-alpha.1 */ const ref = useRef(null); const [ed, setEd] = useState(false); const [mt, setMt] = useState(null); const [pm, setPm] = useState(null); const [pmEd, setPmEd] = useState(null); const [pmMv, setPmMv] = useState(null); const t = todayISO();
  const e = equipementsDe(db).find((x) => x.id === id); const out = useReportOutput(ref, `fiche-equipement-${e ? slug(e.label) : ''}`);
  if (!e) return null;
  const S = equipEtat(db, e, t); const H = equipHistorique(db, e.id); const nDocs = H.docs.filter((d) => d.cible.type === 'equipement').length; const site = (db.sites || []).find((x) => x.id === e.siteId);
  const suppr = async () => { if (await confirm({ title: `Supprimer « ${e.label} » ?`, body: 'Possible seulement pour un matériel jamais utilisé ; sinon passez-le en « Réformé ».', ok: 'Supprimer', danger: true })) { const r = act((d) => equipementSupprimer(d, e.id), 'Équipement supprimé.'); if (r && r.ok) onClose(); } };
  return (
    <SiteZone raison={hs}><Sheet wide title={e.label} sub={hygLib(EQUIP_CATEGORIES, equipCategorie(e))} onClose={onClose}
      footer={<><Btn droit="equipements technique" kind="danger" className="mr-auto" onClick={suppr}>Supprimer</Btn><BoutonsSortie out={out} html={false} /></>}>
      <SitesHorsNotice kind="equipement" x={hs ? e : null} />
      <div className="mb-4 flex flex-wrap items-center gap-2" data-equip-fiche={e.id}>
        <EquipEtatChip k={S.k} /><VerifChip v={S.verif} /><IaTrace ia={e.ia} />{e.aVerifier ? <><Chip tone="warn" data-equip-a-verifier={e.id}>proposé par l’IA, à vérifier</Chip><Btn size="sm" onClick={() => act((d) => iaMdVerifie(d, 'materiel', e.id, uid), 'Fiche du matériel vérifiée.')} data-equip-verifie="">✓ Vérifié</Btn></> : null}
        <span className="ml-auto flex flex-wrap gap-1"><Btn droit="equipements technique" size="sm" onClick={() => setEd(true)} data-equip-modifier="">Modifier la fiche</Btn><Btn droit="hygiene equipements" size="sm" kind="primary" onClick={() => setMt({ preset: { equipementId: e.id, type: 'curative', statut: 'ouverte' } })}>⚠ Signaler une panne</Btn><Btn size="sm" onClick={() => setMt({ preset: { equipementId: e.id, entreeId: S.plan.length === 1 ? S.plan[0].e.id : '', type: 'preventive' } })} droit="hygiene equipements">＋ Intervention</Btn>{S.remise ? <Btn droit="hygiene equipements" size="sm" onClick={() => setMt({ remise: S.remise.id })} data-equip-remise={S.remise.id}>✓ Contrôler la remise en service</Btn> : null}{equipCompteur(e) ? <Btn droit="hygiene equipements" size="sm" onClick={() => setMt({ compteur: e.id })} data-equip-compteur="">Relever le compteur</Btn> : null}<DocsButton cible={{ type: 'equipement', id: e.id }} kind="equipement" title={e.label} /></span>
      </div>
      <div className="equip-sections">
        <EquipEcran e={e} S={S} H={H} site={site}>
          <EquipUsageBloc e={e} onReleve={(rid) => setMt({ compteur: e.id, releve: rid })} />
          <EquipProduitsPrevus e={e} onProduit={setPm} />
        </EquipEcran>
        {/* 0.72.0-alpha.1 : documents de l'équipement consultés, téléchargés et classés depuis la fiche */}
        <EquipSec n={nDocs} titre={nDocs ? `📎 Documents de l’équipement (${nDocs})` : '📎 Documents de l’équipement'} data-equip-docs={e.id}><DocsMateriel cible={{ type: 'equipement', id: e.id }} kind="equipement" titre={e.label} /><NoticesRechercheBtn e={e} />{/* 0.197.0-alpha.1 */}</EquipSec>
      </div>
      <EquipPapier e={e} S={S} H={H} site={site} refEl={ref} />
      {pm ? <MaintProduitFiche id={pm} onClose={() => setPm(null)} onModifier={() => setPmEd(pm)} onMouv={(o) => setPmMv(o)} /> : null}{pmEd ? <MaintProduitForm id={pmEd} onClose={() => setPmEd(null)} /> : null}{pmMv ? <MaintMouvForm produitId={pmMv.produitId} id={pmMv.id} onClose={() => setPmMv(null)} /> : null}
      {ed ? <EquipForm id={e.id} onClose={() => setEd(false)} /> : null}
      <MaintDialogue mt={mt} onClose={() => setMt(null)} />
    </Sheet></SiteZone>
  );
}

// parc : cartes par catégorie, filtres, indicateurs
function EquipParc() {
  const { db } = useApp(); const [q, setQ] = useState(''); const [cat, setCat] = useState(''); const [etat, setEtat] = useState(''); const [site, setSite] = useState(''); const [fiche, setFiche] = useState(null); const [nouveau, setNouveau] = useState(false);
  const sit = useSites(); const t = todayISO(); const L = useMemo(() => equipementsListe(db, t).filter((x) => sit.vu('equipement', x.e)), [db, t, sit]); // 0.211.0-alpha.1 : sans le matériel d'un site masqué
  const vus = L.filter((x) => (!cat || x.cat === cat) && (!site || x.e.siteId === site) && (etat ? x.k === etat : x.k !== 'reforme') && (!q || norm(`${x.e.label} ${x.e.marque || ''} ${x.e.modele || ''} ${x.e.numSerie || ''} ${x.e.emplacement || ''}`).includes(norm(q))));
  const n = (k) => L.filter((x) => x.k === k).length; const nRetard = L.filter((x) => x.k !== 'reforme' && x.retard.length).length; const nBientot = L.filter((x) => x.k !== 'reforme' && !x.retard.length && x.bientot.length).length; const nVerif = L.filter((x) => x.k !== 'reforme' && ['retard', 'bientot', 'inconnue'].includes(x.verif.k)).length;
  const cats = EQUIP_CATEGORIES.filter(([c]) => vus.some((x) => x.cat === c));
  return (
    <div>
      <div className="mb-4 grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
        <Kpi label="Matériel en service" value={fmt(L.filter((x) => !['reforme', 'arret'].includes(x.k)).length)} sub={`${L.length} fiche(s)`} />
        <Kpi label="En panne" value={fmt(n('panne'))} tone={n('panne') ? 'bad' : undefined} sub={n('arret') ? `${n('arret')} à l’arrêt` : 'aucun à l’arrêt'} />
        <Kpi label="Maintenance en retard" value={fmt(nRetard)} tone={nRetard ? 'bad' : nBientot ? 'warn' : undefined} sub={nBientot ? `${nBientot} à prévoir sous un mois` : 'rien à prévoir sous un mois'} />
        <Kpi label="Vérifications" value={fmt(nVerif)} tone={nVerif ? 'warn' : undefined} sub="échues, proches ou à dater" />
      </div>
      <Sec title={`Parc de matériel (${vus.length})`}>
        <BarreOutils filtresActifs={(cat ? 1 : 0) + (site ? 1 : 0) + (etat ? 1 : 0)} chercher={<input className="inp" style={{ width: 180 }} value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Rechercher…" aria-label="Rechercher un équipement" />}
        filtres={<><SI plain value={cat} onChange={setCat} style={{ width: 'auto' }} options={[{ value: '', label: 'Toutes catégories' }, ...hygOpts(EQUIP_CATEGORIES, cat)]} aria-label="Catégorie" />
        {(db.sites || []).length > 1 ? <SI plain value={site} onChange={setSite} style={{ width: 'auto' }} options={[{ value: '', label: 'Tous les sites' }, ...db.sites.filter((s) => sit.siteVu(s.id)).map((s) => ({ value: s.id, label: s.nom }))]} aria-label="Site" /> : null}
        <SI plain value={etat} onChange={setEtat} style={{ width: 'auto' }} options={[{ value: '', label: 'En usage' }, ...Object.keys(EQUIP_ETAT_TXT).map((k) => ({ value: k, label: EQUIP_ETAT_TXT[k] }))]} aria-label="État" /></>}
        principal={<Btn kind="primary" onClick={() => setNouveau(true)} data-equip-nouveau="">＋ Nouvel équipement</Btn>} />
        {!vus.length ? <Empty>{L.length ? 'Aucun équipement pour ces critères.' : 'Aucun équipement : « + Nouvel équipement ».'}</Empty> : null}
        <div className="space-y-4" data-equip-parc="">{cats.map(([c, cl]) => (
          <div key={c}><div className="lbl mb-1.5">{`${cl} (${vus.filter((x) => x.cat === c).length})`}</div>
            <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,280px),1fr))' }}>
              {vus.filter((x) => x.cat === c).map((x) => (
                <button key={x.e.id} type="button" className="card p-3 text-left" onClick={() => setFiche(x.e.id)} data-equip={x.e.id} data-equip-etat={x.k}>
                  <div className="flex items-start gap-2"><b className="min-w-0 flex-1" translate="no">{x.e.label}</b><EquipEtatChip k={x.k} /></div>
                  {x.e.marque || x.e.modele || x.e.numSerie ? <div className="text-xs text-ink2" translate="no">{[x.e.marque, x.e.modele, x.e.numSerie ? `n° ${x.e.numSerie}` : ''].filter(Boolean).join(' · ')}</div> : null}
                  {x.pannes.length ? <div className="mt-1 text-xs text-bad">{`⚠ panne : ${x.pannes[0].probleme || 'en cours'}`}</div> : null}
                  {x.retard.map((p) => <div key={p.e.id} className="mt-0.5 text-xs text-bad"><MaintDu p={p} equipId={x.e.id} k="retard" /></div>)}{x.bientot.map((p) => <div key={p.e.id} className="mt-0.5 text-xs text-warn"><MaintDu p={p} equipId={x.e.id} k="bientot" /></div>)}
                  {x.verif.k !== 'aucune' ? <div className="mt-1"><VerifChip v={x.verif} /></div> : null}
                </button>))}
            </div>
          </div>))}</div>
      </Sec>
      {fiche ? <EquipFiche id={fiche} onClose={() => setFiche(null)} /> : null}
      {nouveau ? <EquipForm onClose={() => setNouveau(false)} onSaved={(nid0) => setFiche(nid0)} /> : null}
    </div>
  );
}

// vérifications périodiques : bascules, balances, instruments, matériel réglementaire
function EquipVerifications() {
  const { db } = useApp(); const sit = useSites(); const [ed, setEd] = useState(null); const t = todayISO();
  const L = equipementsListe(db, t).filter((x) => sit.vu('equipement', x.e) && x.k !== 'reforme' && x.verif.k !== 'aucune').sort((a, b) => String(a.verif.valideJusquau || '0').localeCompare(String(b.verif.valideJusquau || '0')));
  const autres = equipementsListe(db, t).filter((x) => sit.vu('equipement', x.e) && x.k !== 'reforme' && x.verif.k === 'aucune' && ['mesure', 'securite', 'levage'].includes(x.cat));
  return (
    <div>
      <Aide id="equipements-verifications" titre="ℹ Vérifications périodiques" resume="Bascules, balances, instruments, extincteurs, levage : la date de validité se note sur la fiche, le rappel vient un mois avant.">Bascules et balances (vérification par un organisme agréé : vignette), instruments de mesure (étalonnage), extincteurs, appareils de levage… Indiquez sur la fiche la périodicité et la date de validité : les échéances apparaissent dans « À faire » un mois avant.</Aide>
      <Sec title={`Matériel vérifié (${L.length})`}>
        <Tbl site={['equipement', (x) => x.e]} rows={L} empty="Aucune vérification suivie : renseignez-la sur la fiche du matériel." cols={[
          { h: 'Matériel', r: (x) => <b>{x.e.label}</b> }, { h: 'Périodicité', cls: 'hm', r: (x) => (x.verif.periodeMois ? `${x.verif.periodeMois} mois` : '—') },
          { h: 'Dernière', r: (x) => <span className="num">{x.verif.derniere ? fmtDate(x.verif.derniere) : '—'}</span> }, { h: 'Organisme', cls: 'hm', r: (x) => x.verif.organisme || '—' },
          { h: 'Validité', r: (x) => <VerifChip v={x.verif} /> }, { h: '', r: (x) => <Btn size="sm" onClick={() => setEd(x.e.id)}>Mettre à jour</Btn> }]} />
      </Sec>
      {autres.length ? <Sec title={`Sans vérification renseignée (${autres.length})`}><div className="flex flex-wrap gap-2">{autres.map((x) => <Btn key={x.e.id} site={sit.raison('equipement', x.e)} size="sm" onClick={() => setEd(x.e.id)}>{x.e.label}</Btn>)}</div></Sec> : null}
      {ed ? <EquipForm id={ed} onClose={() => setEd(null)} /> : null}
    </div>
  );
}

function TabEquipements() {
  const T = useEquipTaches(); const fdA = useFdBadge('maintenance'); // 0.147.0-alpha.1
  const items = [{ id: 'parc', label: 'Parc' }, { id: 'afaire', label: 'À faire', badge: T.length || null, badgeTitre: `${T.length} tâche(s) de maintenance ou de vérification à faire` }, { id: 'maintenance', label: 'Maintenance' }, { id: 'verif', label: 'Vérifications' }, { id: 'fournisseurs', label: 'Fournisseurs', badge: fdA.length || null, tone: fdA.some((r) => r.etat === 'expire') ? 'bad' : 'warn', badgeTitre: `${fdA.length} document(s) de fournisseurs expiré(s) ou à renouveler` }, { id: 'listes', label: '⚙ Réglages' }];
  const [sub, setSub] = useSousOnglet(items, 'parc');
  return (<div data-equipements=""><SubNav module="equipements" value={sub} onChange={setSub} items={items} />
    {sub === 'afaire' ? <ModuleDroits droit="hygiene equipements"><HygAFaire quoi="equipements" /></ModuleDroits> : sub === 'maintenance' ? <ModuleDroits droit="hygiene equipements"><MaintenanceOnglet /></ModuleDroits> : sub === 'verif' ? <ModuleDroits droit="equipements technique"><EquipVerifications /></ModuleDroits>    : sub === 'fournisseurs' ? <ModuleDroits droit="hygiene equipements"><FournisseursDocsVue domaine="maintenance" /></ModuleDroits> : sub === 'listes' ? <HygListesView groupes={['equipements', 'maintenance']} /> : <ModuleDroits droit="equipements technique"><EquipParc /></ModuleDroits>}</div>);
}
TABS_REG.equipements = TabEquipements;
