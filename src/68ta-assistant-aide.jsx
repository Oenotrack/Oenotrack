/* ============ FENÊTRE « COMMENT FAIRE ? » (0.49.0-alpha.1 ; 0.56.0-alpha.1 : guides ; 0.209.0-alpha.1 : une question, une réponse) ============
   En tête, un seul champ : la question (68taa-aide-question.jsx) — les guides proches s'affichent en tapant, « Demander » interroge l'assistant IA
   quand un service est réglé, « Chercher » répond sans IA. Dessous, les guides : ceux de l'écran ouvert d'abord, puis tous, par thème.
   Guide pas à pas : « Ouvrir l'écran » (setTab) et « Me montrer » (visite guidée sur ses étapes : montrerGuide, retour au guide à la fin).
   Ouverte par « 💬 Comment faire ? » (en-tête, menu du téléphone) et depuis Paramètres › Affichage & application. */
const AIDE_HISTORIQUE = {}; // { [personne | '_']: [{ q, rep | trouve, code, inconnus, le }] } — en mémoire seulement, jamais enregistré
// modules vers lesquels un lien est permis : affichés et autorisés (Paramètres : niveau params)
function aideModulesPermis(db, niveau) {
  return Object.keys(MODULE_DEFS).filter((id) => id !== 'declass' && (id === 'params' || moduleActif(db, id)) && niveau(id) !== 'aucun');
}
function GuideEtapes({ g, onAller, onMontrer }) {
  return (<ol className="grid gap-2" data-guide-etapes={g.id}>{g.etapes.map((e, i) => <li key={i} className="rounded-md border border-line p-3" data-guide-etape={i}>
    <div className="font-semibold"><span className="num">{`${i + 1}. `}</span>{e.titre}</div>
    <p className="text-sm">{e.texte}</p>
    {e.module || e.cible ? <div className="mt-2 flex flex-wrap gap-2">
      {e.module && e.ouvrable ? <Btn size="sm" onClick={() => onAller(e)} data-guide-ouvrir={i}>Ouvrir l’écran ↗</Btn> : null}
      {e.cible && e.ouvrable ? <Btn size="sm" kind="ghost" onClick={() => onMontrer(i)} data-guide-montrer={i}>👁 Me montrer</Btn> : null}
      {e.module && !e.ouvrable ? <span className="text-xs text-ink2">Module non affiché ou non autorisé.</span> : null}
    </div> : null}
  </li>)}</ol>);
}
function AssistantAide({ onClose, guide0 }) {
  const { db, setTab, niveau, montrerGuide, uid, nav } = useApp(); const [q, setQ] = useState(''); const [gid, setGid] = useState(guide0 || null);
  const voir = (m) => niveau(m) !== 'aucun';
  const guides = useMemo(() => { const G = guidesListe(db, voir, (m, s) => structurePageVisible(db, uid, m, s) && dfinPageLisible(db, uid, m, s)); return guide0 && !G.some((x) => x.id === guide0) ? [...G, ...guidesListe(db, voir, (m, s) => dfinPageLisible(db, uid, m, s)).filter((x) => x.id === guide0)] : G; }, [db]); /* 0.200.0-alpha.1 : guides des écrans affichés, plus celui qu'on demande */ // eslint-disable-line react-hooks/exhaustive-deps
  const trouves = useMemo(() => guidesChercher(guides, q, (x) => traduire(x, LANGUE)), [guides, q]);
  const g = gid ? guides.find((x) => x.id === gid) : null;
  const aller = (l) => { onClose(); setTab(l.module, l.sub || undefined); };
  const montrer = (depuis) => { const P = guideParcours(g, depuis); if (P.length && montrerGuide) montrerGuide(P, g.id); };
  // guides de l'écran ouvert : une étape s'y passe ; la même page d'abord
  const ici = useMemo(() => guides.map((x, i) => ({ x, i, k: x.etapes.some((e) => e.module === nav.tab && e.sub && e.sub === nav.sub) ? 2 : (x.modules || []).includes(nav.tab) || (x.etapes.find((e) => e.module) || {}).module === nav.tab ? 1 : 0 })).filter((y) => y.k && nav.tab !== 'params' || y.k === 2).sort((a, b) => b.k - a.k || a.i - b.i).slice(0, 4).map((y) => y.x), [guides, nav.tab, nav.sub]);
  const nMontrer = g ? guideParcours(g).length : 0;
  // 0.198.0-alpha.1 : pendant une recherche, une seule liste, du plus proche au plus lointain
  const bouton = (x, dejaEcran) => <button key={x.id} type="button" className="btn btn-sm justify-between text-left" style={{ width: '100%', whiteSpace: 'normal', height: 'auto' }} onClick={() => setGid(x.id)} {...(dejaEcran === true ? { 'data-guide-ecran': x.id } : { 'data-guide-ouvrir-guide': x.id })}>
              <span style={{ flex: 1 }}><b className="block">{x.titre}</b><span className="text-xs text-ink2">{x.resume}</span></span><span aria-hidden="true">›</span></button>;
  return (<Sheet title="💬 Comment faire ?" sub="Posez votre question ou tapez un mot ; « Me montrer » désigne chaque élément à l’écran." onClose={onClose}
    footer={<><SignalerBouton className="mr-auto" /><ProblemesBouton /><Btn onClick={onClose}>Fermer</Btn></>}>
    <div data-comment-faire="">
      {g ? <div data-guide={g.id}>
        <div className="mb-2 flex flex-wrap items-center gap-2"><Btn size="sm" kind="ghost" onClick={() => setGid(null)} data-guide-retour="">← Tous les guides</Btn><span className="ml-auto" />{nMontrer ? <Btn size="sm" kind="primary" onClick={() => montrer(0)} data-guide-montrer-tout="">{`▶ Me montrer tout le guide (${nMontrer})`}</Btn> : null}</div>
        <div className="text-xs text-ink2"><span aria-hidden="true">{`${guideTheme(g.theme).icone} `}</span><span>{guideTheme(g.theme).label}</span></div>
        <h3 className="text-lg font-semibold">{g.titre}</h3>
        <p className="help mb-3">{g.resume}</p>
        <GuideEtapes g={g} onAller={aller} onMontrer={montrer} />
      </div> : <>
        <AideQuestion q={q} setQ={setQ} onGuide={setGid} onAller={aller} />
        {!trouves.length ? <p className="help mt-2" data-guides-aucun="">Aucun guide ne porte ces mots : posez quand même la question ci-dessus, la recherche va plus loin que les guides.</p> : null}
        {q.trim() && trouves.length ? <div className="mt-3 grid gap-1" data-guides-resultats={trouves.length}><div className="lbl mb-1">Guides proches</div>{trouves.map((x) => bouton(x))}</div> : <>{ici.length ? <section className="mt-4" data-guides-ecran={nav.tab}><div className="lbl mb-1"><span>Pour l’écran ouvert</span> <span>{moduleNom(nav.tab)}</span></div><div className="grid gap-1">{ici.map((x) => bouton(x, true))}</div></section> : null}{GUIDES_THEMES.map((t) => { const L = trouves.filter((x) => x.theme === t.id); if (!L.length) return null;
          return (<section key={t.id} className="mt-3" data-guides-theme={t.id}><div className="lbl mb-1"><span aria-hidden="true">{`${t.icone} `}</span><span>{t.label}</span></div>
            <div className="grid gap-1">{L.map((x) => bouton(x))}</div></section>); })}</>}
      </>}
    </div>
  </Sheet>);
}
