/* ============ « CONFIGURER ŒNOTRACK » : LES SUJETS D'« ALLER PLUS LOIN » (0.220.0-alpha.1) ============
   Un écran court par sujet ; l'aperçu (« Ce qui va changer ») est la vraie application jouée sur une copie (configSujetApercu, 16zazzc) ; rien n'est
   écrit avant « Enregistrer », tout ou rien, rien n'est retiré. Les réponses commencées sont gardées sur l'appareil. */
function ConfigSujetSheet({ S, garde, sale, onGarder, onRetour, onClose, onFermer, onFait }) {
  const { db, uid } = useApp(); const act = useActFiche(); const dep = useMemo(() => configSujetDefauts(db, S.id), [S.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [f, setF] = useState(() => ({ ...dep, ...((garde && garde[S.id]) || {}) })); const [touche, setTouche] = useState(!!(garde && garde[S.id])); const [ap, setAp] = useState(null);
  const set = (k, v) => { sale.current = true; setTouche(true); setF((x) => ({ ...x, [k]: typeof v === 'function' ? v(x[k]) : v })); };
  useEffect(() => { if (!touche) { setAp(null); return undefined; } const h = setTimeout(() => { setAp(configSujetApercu(db, S.id, f, uid)); if (sale.current) onGarder(S.id, f); }, 250); return () => clearTimeout(h); }, [f, touche, db]); // eslint-disable-line react-hooks/exhaustive-deps
  const C = ap && ap.ok ? ap.changements : []; const libre = S.id === 'apparence';
  const enregistrer = () => { let x = null; const r = act((d) => { x = configSujetAppliquer(d, S.id, f, uid); return x; }, `${S.titre} : c’est enregistré.`); if (!r || !r.ok) return; sale.current = false; onGarder(S.id, null); onFait({ titre: `${S.titre} : c’est enregistré.`, contenants: (x && x.contenants) || 0 }); };
  const Corps = { lieux: SujetLieux, recus: SujetRecus, copie: SujetCopie, apparence: SujetApparence }[S.id] || SujetQuestions;
  const pied = libre || (S.id === 'copie' && !C.length) ? <Btn kind="primary" onClick={onRetour} data-config-termine="">✓ C’est bon</Btn>
    : <><Btn onClick={onRetour} data-config-retour="">← Retour</Btn><Btn kind="primary" onClick={enregistrer} disabled={!touche || (ap && ap.ok && !C.length)} data-config-enregistrer="">Enregistrer</Btn></>;
  return (<Sheet wide title={`${S.icone} ${S.titre}`} sub={S.resume} onClose={onClose} footer={pied}>
    <div data-questionnaire="sujet" data-config-sujet-ouvert={S.id}><Corps f={f} set={set} S={S} onFermer={onFermer} />
      {touche && !libre ? <div className="cfg-change mt-4" role="status" data-config-apercu={ap ? (ap.ok ? C.length : 'refus') : 'attente'}><div className="lbl">Ce qui va changer</div>
        {!ap ? null : !ap.ok ? <p className="text-sm text-ink2"><span>À compléter :</span>{' '}<span>{ap.msg}</span></p> : C.length ? <ul className="list-disc pl-5 text-sm">{C.map((c, k) => <li key={k}><span>{c.label}</span> : {c.donnee ? <b translate="no">{c.apres}</b> : <b>{c.apres}</b>}</li>)}</ul> : <p className="text-sm text-ink2">Rien pour l’instant.</p>}</div> : null}
    </div>
  </Sheet>);
}
const configSortes = (type) => (type === 'fut' || type === 'foudre' ? 'futs' : 'cuves');
function SujetLieux({ f, set }) {
  const { db } = useApp(); const sites = f.sites || []; const series = f.series || []; const n0 = configContenants(db).length;
  const maj = (i, p) => set('series', (L) => L.map((x, k) => (k === i ? { ...x, ...p } : x))); const nomsDe = (s) => { const x = { ...s }; if (!(num(x.nombre) >= 1)) return null; const P = configSerieNoms(db, x); return P.erreur ? null : P.noms; };
  const typeChange = (i, s, v) => { const av = `${lbl(db, 'typesContenant', s.type)} `; const m = v === 'fut' || v === 'foudre' ? 'chene' : configSortes(s.type) === 'futs' ? 'inox' : s.matiere; maj(i, { type: v, ...(db.lists.matieres.some((x) => x.id === m) ? { matiere: m } : {}), ...(s.prefixe === av || !s.prefixe ? { prefixe: `${lbl(db, 'typesContenant', v)} ` } : {}) }); };
  return (<div className="grid gap-5" data-config-lieux="">
    <Group label="Vos sites" help="Un site, c’est une cave, un chai ou un entrepôt. Un seul suffit souvent."><div className="grid gap-2">{sites.map((s, i) => (<div key={s.id || `n${i}`} className="flex items-center gap-2" data-champ={`sites.${i}`}><TI value={s.nom} onChange={(v) => set('sites', (L) => L.map((x, k) => (k === i ? { ...x, nom: v } : x)))} placeholder="ex. Chai du haut" maxLength={80} aria-label={`Nom du site ${i + 1}`} />{s.id ? null : <Btn size="sm" kind="ghost" onClick={() => { set('sites', (L) => L.filter((x, k) => k !== i)); set('series', (L) => (L || []).map((x) => ({ ...x, site: num(x.site) === i ? 0 : num(x.site) > i ? num(x.site) - 1 : num(x.site) }))); }} aria-label={`Retirer le site ${i + 1}`}>✕</Btn>}</div>))}</div>
      <div className="mt-2"><Btn size="sm" onClick={() => set('sites', (L) => [...L, { nom: '' }])} data-config-site-ajouter="">＋ Un autre site</Btn></div></Group>
    <Group label="Vos cuves et vos fûts" help="Écrivez combien et de quelle taille : Œnotrack les crée et les range sur le plan. Vous les renommez ou les déplacez ensuite.">
      {n0 ? <p className="mb-2 text-sm" data-config-deja={n0}>{`Déjà dans votre cuverie : ${n0} contenant(s). Ils ne changent pas.`}</p> : null}
      <div className="grid gap-3">{series.map((s, i) => { const N = nomsDe(s); return (<div key={i} className="card cfg-serie p-3" data-config-serie={i}>
        <div className="cfg-serie-g">
          <Field label="Combien ?" champ={`series.${i}.nombre`}><NI entier value={s.nombre} onChange={(v) => maj(i, { nombre: v })} placeholder="ex. 10" aria-label={`Combien, ligne ${i + 1}`} data-config-nombre={i} /></Field>
          <Field label="Quoi ?"><SI plain value={s.type} onChange={(v) => typeChange(i, s, v)} options={opts(db, 'typesContenant')} aria-label={`Type, ligne ${i + 1}`} /></Field>
          <Field label="Capacité de chacun (hL)" champ={`series.${i}.volMax`}><VI value={s.volMax} onChange={(v) => maj(i, { volMax: v })} placeholder="ex. 50" aria-label={`Capacité, ligne ${i + 1}`} data-config-capacite={i} /></Field>
          <Field label="Matière"><SI plain value={s.matiere} onChange={(v) => maj(i, { matiere: v })} options={opts(db, 'matieres')} aria-label={`Matière, ligne ${i + 1}`} /></Field>
          <Field label="Nom" champ={`series.${i}.prefixe`}><TI value={s.prefixe} onChange={(v) => maj(i, { prefixe: v })} maxLength={40} aria-label={`Nom, ligne ${i + 1}`} /></Field>
          {sites.filter((x) => String(x.nom || '').trim()).length > 1 ? <Field label="Site"><SI plain value={String(num(s.site))} onChange={(v) => maj(i, { site: num(v) })} options={sites.map((x, k) => ({ value: String(k), label: x.nom })).filter((x) => String(x.label || '').trim())} aria-label={`Site, ligne ${i + 1}`} data-config-serie-site={i} /></Field> : null}
        </div>
        <div className="mt-2 flex items-center gap-2 text-sm"><span className="min-w-0 flex-1 text-ink2">{N ? <span translate="no">{N.slice(0, 3).join(', ')}{N.length > 4 ? ' … ' : N.length > 3 ? ', ' : ''}{N.length > 3 ? N[N.length - 1] : ''}</span> : 'Laissez « Combien ? » vide pour ne rien créer.'}</span><Btn size="sm" kind="ghost" onClick={() => set('series', (L) => L.filter((x, k) => k !== i))} aria-label={`Retirer la ligne ${i + 1}`}>✕</Btn></div>
      </div>); })}</div>
      <div className="mt-2 flex flex-wrap gap-2"><Btn size="sm" onClick={() => set('series', (L) => [...L, configSerie(db, 'cuves', 0)])} data-config-serie-ajouter="cuves">＋ Des cuves</Btn><Btn size="sm" onClick={() => set('series', (L) => [...L, configSerie(db, 'futs', 0)])} data-config-serie-ajouter="futs">＋ Des fûts</Btn></div></Group>
    <p className="help"><span>Votre liste est déjà dans un tableur ?</span>{' '}<ImportNombreBtn sorte="contenants" size="sm" /></p>
  </div>);
}
// plusieurs choix, à toucher
const ConfigCases = ({ options, v, onChange, nom }) => <div className="grid gap-2" role="group" aria-label={nom}>{options.map((o) => { const on = persoListe(v).includes(o.id); return <label key={o.id} className={cx('perso-choix', on && 'perso-choix-on')} data-config-choix={o.id}><input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked ? uniq([...persoListe(v), o.id]) : persoListe(v).filter((x) => x !== o.id))} /> <span>{o.label}</span></label>; })}</div>;
function SujetRecus({ f, set }) {
  const { db } = useApp(); const R = persoListe(f.recoit); const achats = R.includes('raisins') || R.includes('mouts'); const clients = R.includes('clients'); const ch = profilAChampagne(db);
  const ex = (db.apporteurs || []).filter((a) => a && !estArchive(a)); const noms = uniq([...ex.filter((a) => a.apporteur !== false && !cafiDe(a)).map((a) => a.nom), ...configNoms(f.vendeurs)]);
  return (<div className="grid gap-5" data-config-recus="">
    <Group label="Que recevez-vous, en plus de votre récolte ?" help="Rien ? Laissez vide et revenez en arrière."><ConfigCases nom="Que recevez-vous ?" options={CONFIG_RECOIT} v={f.recoit} onChange={(v) => set('recoit', v)} /></Group>
    {R.length ? <Group label="Où sont pressés ces raisins ?"><ConfigCases nom="Où sont pressés ces raisins ?" options={CONFIG_OU} v={f.ou} onChange={(v) => set('ou', v)} /></Group> : null}
    {R.length && persoListe(f.ou).includes('ailleurs') ? <Field label="Chez qui ? (un nom par ligne)" champ="centres" help="Sociétés qui pressent pour vos vendeurs : proposées seulement à la réception des moûts."><TA value={f.centres} onChange={(v) => set('centres', v)} rows={2} placeholder="ex. Pressoir des Coteaux" aria-label="Centres de pressurage, un par ligne" /></Field> : null}
    {achats ? <Field label="Vos vendeurs (un nom par ligne)" champ="vendeurs" help="La récolte peut venir de plusieurs vendeurs : une citerne ou un marc se partage ensuite entre eux."><TA value={f.vendeurs} onChange={(v) => set('vendeurs', v)} rows={4} placeholder={'ex. GAEC des Crayères\nEARL Marchand'} aria-label="Vendeurs, un par ligne" /></Field> : null}
    {achats && ex.length ? <p className="help" data-config-partenaires={ex.length}>{`Déjà notés : ${ex.length} partenaire(s). Un nom déjà connu n’est pas créé deux fois.`}</p> : null}
    {achats && ch && noms.length ? <Group label="Qui est en CAF individuelle ?" help={CAFI_AIDE}><div data-champ="cafi"><ConfigCases nom="Qui est en CAF individuelle ?" options={noms.slice(0, 40).map((x) => ({ id: x, label: <span translate="no">{x}</span> }))} v={f.cafi} onChange={(v) => set('cafi', v)} /></div><p className="help mt-1">{CAFI_VERIFIER}</p></Group> : null}
    {achats ? <Group label="Contrats d’achat">{caActif(db) ? <p className="text-sm">✓ Déjà suivis.</p> : <Check checked={f.contrats === true} onChange={(v) => set('contrats', v)} label="Suivre mes contrats : quantités engagées et reçues" />}</Group> : null}
    {clients ? <Field label="Vos clients (un nom par ligne)" champ="clients"><TA value={f.clients} onChange={(v) => set('clients', v)} rows={3} placeholder="ex. Domaine des Coteaux" aria-label="Clients, un par ligne" /></Field> : null}
    {clients ? <Group label="Vins de vos clients">{pcActif(db) ? <p className="text-sm">✓ Déjà suivis.</p> : <Check checked={f.suiviClients === true} onChange={(v) => set('suiviClients', v)} label="Suivre ce qui est à eux : confié, rendu, restant" />}</Group> : null}
    {R.length ? <p className="help"><span>Votre liste est déjà dans un tableur ?</span>{' '}<ImportNombreBtn sorte="partenaires" size="sm" /></p> : null}
  </div>);
}
function SujetCopie({ f, set, onFermer }) {
  const { db, setTab, cloud, secu, uid } = useApp(); const { exporter, busy } = useExportComplet(); const der = derniereSauvegarde(db); const lie = !!(cloud && cloud.lie); const reg = chiffrementReglage(db); const ok = !secu || peut(db, uid, 'sauvegarde');
  const aller = (c) => { onFermer(); setTimeout(() => repereOuvrir({ tab: 'params', sub: 'sauvegarde', cible: c }, setTab), 60); };
  return (<div className="grid gap-3" data-config-copie="">
    <p className="text-sm">{lie ? 'Vos données sont sur cet appareil et dans votre dossier relié. Un fichier de plus, rangé ailleurs, ne nuit jamais.' : 'Vos données sont sur cet appareil, nulle part ailleurs. S’il tombe en panne ou se perd, seule une copie les sauve.'}</p>
    {ok ? null : <Notice tone="info">Votre profil ne permet pas de régler les sauvegardes : demandez à la personne qui gère Œnotrack.</Notice>}
    <div className="card p-4"><div className="flex flex-wrap items-center gap-2"><b>☁ Relier un dossier</b>{lie ? <Chip tone="ok">✓ relié</Chip> : <Chip tone="info">conseillé</Chip>}</div><p className="mt-1 text-sm">Vos saisies y sont copiées toutes seules, et vos autres appareils les retrouvent : Google Drive, OneDrive, Dropbox, ou un dossier de votre réseau.</p>{ok ? <div className="mt-2"><Btn size="sm" kind={lie ? undefined : 'primary'} onClick={() => aller('[data-sync-section]')} data-config-dossier="">{lie ? 'Voir le dossier relié' : 'Relier un dossier'}</Btn></div> : null}</div>
    <div className="card p-4"><div className="flex flex-wrap items-center gap-2"><b>💾 Enregistrer un fichier</b>{der ? <Chip tone="ok">{`le ${fmtDate(String(der).slice(0, 10))}`}</Chip> : <Chip tone="warn">jamais fait</Chip>}</div><p className="mt-1 text-sm">Un fichier complet, à copier sur une clé USB ou un autre ordinateur.</p>
      {ok ? <div className="mt-2 flex flex-wrap items-end gap-3"><Btn size="sm" disabled={busy} onClick={() => exporter()} data-config-sauvegarder="">{busy ? 'Préparation…' : '⬇ Sauvegarder maintenant'}</Btn>{lie ? null : <label className="flex flex-wrap items-center gap-2 text-sm" data-champ="rappel"><span>Me le rappeler tous les</span><ListeSelect className="inp" style={{ width: 'auto' }} value={f.rappel} onChange={(e) => set('rappel', num(e.target.value))} aria-label="Fréquence du rappel de sauvegarde" data-config-rappel="">{CONFIG_RAPPELS.map((n) => <option key={n} value={n}>{n} jour{n > 1 ? 's' : ''}</option>)}</ListeSelect></label>}</div> : null}</div>
    <div className="card p-4"><div className="flex flex-wrap items-center gap-2"><b>🔒 Mot de passe de l’équipe</b>{reg ? <Chip tone="ok">✓ actif</Chip> : null}</div><p className="mt-1 text-sm">Il rend vos copies illisibles pour les autres. Perdu, personne ne peut le retrouver : notez-le en lieu sûr.</p>{ok && !reg ? <div className="mt-2" data-config-mdp=""><ChiffrerDossierBtn size="sm" kind="secondaire" label="Choisir un mot de passe" message="Mot de passe de l’équipe actif : vos prochaines copies seront chiffrées." /></div> : null}</div>
  </div>);
}
// tout se voit aussitôt, sur la page elle-même ; « Revenir à ce qui était » remet l'état de l'ouverture
function SujetApparence() {
  const { db, act, uid, theme, setTheme, themeAct, setThemeApp } = useApp(); const lg = useLangue(); const av = useRef(null); const equipe = JSON.stringify((db.settings || {}).theme || null); const moi = JSON.stringify(themeChoixDe(db, uid) || null); const appareil = JSON.stringify(themeAppareilLire());
  if (!av.current) av.current = { equipe, moi, appareil, theme, lg, t: themeAct.equipe, m: themeChoixDe(db, uid) || null }; const a = av.current; const change = a.equipe !== equipe || a.moi !== moi || a.appareil !== appareil || a.theme !== theme || a.lg !== lg;
  const revenir = () => { if (a.theme !== theme) setTheme(a.theme); if (a.lg !== lg) langueChanger(a.lg); if (a.appareil !== appareil) setThemeApp(JSON.parse(a.appareil)); if (a.equipe !== equipe) act((d) => themeEquipeSet(d, a.t, uid)); if (a.moi !== moi) act((d) => themeChoixSet(d, uid, a.m)); };
  return (<div className="grid gap-5" data-config-apparence="">
    <div className="flex flex-wrap items-center gap-2"><p className="min-w-0 flex-1 text-sm">Touchez, et la page change aussitôt : c’est l’aperçu.</p>{change ? <Btn size="sm" onClick={revenir} data-config-revenir="">↺ Revenir à ce qui était</Btn> : null}</div>
    <Group label="Langue"><LangueChoix /></Group>
    <Group label="Clair ou sombre"><ModePicker /></Group>
    <Group label="Couleurs"><ChartePicker /></Group>
  </div>);
}
function SujetQuestions({ f, set, S }) {
  const { db } = useApp(); const Q = configSujetQuestions(db, S.id, f); const r = configSujetBase(db, f); const c = (db.campagnes || []).find((y) => y && y.nom === db.settings.campagneActive);
  return (<div className="grid gap-5">{Q.map((q) => (<div key={q.id} data-config-question={q.id} data-champ={q.id}><h3 className="mb-1 font-semibold">{q.texte}</h3>{q.aide ? <p className="help mb-2">{q.aide}</p> : null}
    {q.id === 'campagne' && c ? <p className="mb-2 text-sm"><span>En cours :</span>{' '}<b translate="no">{c.nom}</b>{'. '}<span>Laissez vide si elle convient.</span></p> : null}
    {q.id === 'operateurs' && operateursTries(db).length ? <p className="mb-2 text-sm"><span>Déjà notés :</span>{' '}<span translate="no">{operateursTries(db).map(operateurPlein).join(', ')}</span></p> : null}
    <QuestionChamp q={q} v={f[q.id]} set={(v) => set(q.id, v)} r={r} /></div>))}
    {S.id === 'equipe' ? <p className="help">Pour donner à chacun son identifiant et ses droits : Paramètres › Utilisateurs & droits.</p> : null}</div>);
}
