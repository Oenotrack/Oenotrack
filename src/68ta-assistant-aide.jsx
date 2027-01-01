/* ============ FENÊTRE « COMMENT FAIRE ? » (0.49.0-alpha.1 ; 0.56.0-alpha.1 : guides ; 0.209.0-alpha.1 : une question, une réponse) ============
   En tête, un seul champ : la question (68taa-aide-question.jsx) — les guides proches s'affichent en tapant, « Demander » interroge l'assistant IA
   quand un service est réglé, « Chercher » répond sans IA. Dessous (0.220.0-alpha.1, 68tab) : quelques guides de l'écran ouvert, dix tuiles de
   thèmes, le parcours par métier et les fiches à imprimer ; plus de longue liste.
   Guide pas à pas : « Ouvrir l'écran » (setTab) et « Me montrer » (visite guidée sur ses étapes : montrerGuide, retour au guide à la fin).
   Ouverte par « 💬 Comment faire ? » (en-tête, menu du téléphone) et depuis Paramètres › Affichage & application. */
const AIDE_VUE = { vue: '', metier: '' }; // dernière page de la fenêtre (thème, parcours) : retrouvée au retour de « Me montrer », en mémoire seulement
const AIDE_HISTORIQUE = {}; // { [personne | '_']: [{ q, rep | trouve, code, inconnus, le }] } — en mémoire seulement, jamais enregistré
// modules vers lesquels un lien est permis : affichés et autorisés (Paramètres : niveau params)
function aideModulesPermis(db, niveau) {
  return Object.keys(MODULE_DEFS).filter((id) => id !== 'declass' && (id === 'params' || moduleActif(db, id)) && niveau(id) !== 'aucun');
}
function AssistantAide({ onClose, guide0: demande }) {
  const tel = useTel();
  const guide0 = demande ? guideIdDe(demande) : null; // 0.220.0-alpha.1 : ancien identifiant d'un guide réuni
  const { db, setTab, niveau, montrerGuide, uid, nav } = useApp(); const [q, setQ] = useState(''); const [gid, setGid0] = useState(guide0); const [vue, setVue] = useState(AIDE_VUE.vue || ''); const [metier, setMetier] = useState(AIDE_VUE.metier || ''); const [papier, setPapier] = useState(null);
  const voir = (m) => niveau(m) !== 'aucun';
  const guides = useMemo(() => { const G = guidesListe(db, voir, (m, s) => structurePageVisible(db, uid, m, s) && dfinPageLisible(db, uid, m, s)); return guide0 && !G.some((x) => x.id === guide0) ? [...G, ...guidesListe(db, voir, (m, s) => dfinPageLisible(db, uid, m, s)).filter((x) => x.id === guide0)] : G; }, [db]); /* 0.200.0-alpha.1 : guides des écrans affichés, plus celui qu'on demande */ // eslint-disable-line react-hooks/exhaustive-deps
  const trouves = useMemo(() => guidesChercher(guides, q, (x) => traduire(x, LANGUE)), [guides, q]);
  const g = gid ? guides.find((x) => x.id === gid) : null;
  // d'une page à l'autre de la fenêtre : on repart du haut, et le titre est lu
  const haut = useRef(null); const bouge = useRef(false);
  const aller2 = (f) => { bouge.current = true; f(); };
  useEffect(() => { if (!bouge.current) return; bouge.current = false; const h = haut.current; if (!h) return; h.scrollIntoView({ block: 'start' }); const t = h.querySelector('.gd-titre'); if (t) t.focus({ preventScroll: true }); }, [gid, vue]);
  useEffect(() => { AIDE_VUE.vue = vue; AIDE_VUE.metier = metier; }, [vue, metier]);
  const setGid = (x) => aller2(() => setGid0(x)); const voirVue = (x) => aller2(() => { setGid0(null); setVue(x); });
  const aller = (l) => { onClose(); setTab(l.module, l.sub || undefined, l.sub2 || undefined); };
  const montrer = (depuis) => { const P = guideParcours(g, depuis); if (P.length && montrerGuide) montrerGuide(P, g.id); };
  // guides de l'écran ouvert : une étape s'y passe ; la même page d'abord
  const ici = useMemo(() => guides.map((x, i) => ({ x, i, k: x.etapes.some((e) => e.module === nav.tab && e.sub && e.sub === nav.sub) ? 2 : (x.modules || []).includes(nav.tab) || (x.etapes.find((e) => e.module) || {}).module === nav.tab ? 1 : 0 })).filter((y) => y.k && nav.tab !== 'params' || y.k === 2).sort((a, b) => b.k - a.k || (a.x.theme === 'prise') - (b.x.theme === 'prise') || a.i - b.i).slice(0, 4).map((y) => y.x), [guides, nav.tab, nav.sub]);
  const nMontrer = g ? guideParcours(g).length : 0; const theme = GUIDES_THEMES.some((t) => t.id === vue && guides.some((x) => x.theme === t.id)) ? vue : '';
  const retour = theme ? guideTheme(theme).label : vue === 'metier' ? 'Mon parcours, dans l’ordre' : 'Tous les guides';
  const gestes = g ? <><Btn size="sm" kind="ghost" onClick={() => setPapier({ id: g.id })} data-guide-imprimer="">🖨 Fiche à afficher</Btn>{nMontrer ? <Btn size="sm" kind="primary" onClick={() => montrer(0)} data-guide-montrer-tout="">{`▶ Me montrer tout le guide (${nMontrer})`}</Btn> : null}</> : null;
  if (papier) return <GuidesImprimerSheet guides={guides} choix={papier.id} onClose={() => setPapier(null)} />;
  return (<Sheet title="💬 Comment faire ?" sub="Posez votre question ou tapez un mot ; « Me montrer » désigne chaque élément à l’écran." onClose={onClose}
    footer={tel ? null : <><SignalerBouton className="mr-auto" /><ProblemesBouton /><Btn onClick={onClose}>Fermer</Btn></>}>
    <div data-comment-faire="" ref={haut} className="gd-haut">
      {g ? <div data-guide={g.id}>
        <div className="mb-2 flex flex-wrap items-center gap-2"><Btn size="sm" kind="ghost" onClick={() => setGid(null)} data-guide-retour=""><span aria-hidden="true">← </span><span>{retour}</span></Btn><span className="ml-auto" />{tel ? null : gestes}</div>
        <div className="text-xs text-ink2"><span aria-hidden="true">{`${guideTheme(g.theme).icone} `}</span><span>{guideTheme(g.theme).label}</span></div>
        <h3 className="gd-titre" tabIndex={-1}>{g.titre}</h3>
        <p className="help mb-3">{g.resume}</p>
        {tel ? <div className="mb-3 flex flex-wrap gap-2">{gestes}</div> : null}{/* 0.227.0-beta.1 (audit d'ergonomie) : au téléphone, le titre du guide d'abord */}
        <GuideEtapes g={g} onAller={aller} onMontrer={montrer} />
      </div> : <>
        {gid ? <Notice tone="warn"><span data-guide-indisponible="">Ce guide parle d’une page qui n’est pas affichée ou pas permise pour vous.</span></Notice> : null}
        {vue && !q.trim() ? <div className="mb-2"><Btn size="sm" kind="ghost" onClick={() => voirVue('')} data-guides-accueil="">← Tous les thèmes</Btn></div> : <AideQuestion q={q} setQ={setQ} onGuide={setGid} onAller={aller} />}
        {!trouves.length ? <p className="help mt-2" data-guides-aucun="">Aucun guide ne porte ces mots : posez quand même la question ci-dessus, la recherche va plus loin que les guides.</p> : null}
        {q.trim() ? (trouves.length ? <div className="mt-3" data-guides-resultats={trouves.length}><div className="lbl mb-1">Guides proches</div><div className="gd-liste">{trouves.map((x) => <GuideLigne key={x.id} g={x} onOuvrir={setGid} />)}</div></div> : null)
          : theme ? <GuidesTheme theme={theme} guides={guides} onGuide={setGid} /> : vue === 'metier' ? <GuidesMetier guides={guides} type={metier} setType={setMetier} onGuide={setGid} />
            : <GuidesAccueil guides={guides} ici={ici} tab={nav.tab} onGuide={setGid} onTheme={voirVue} onMetier={() => voirVue('metier')} onImprimer={() => setPapier({ id: '' })} />}
        {!vue && !q.trim() ? <SoutienCarte className="mt-4" /> : null}
      </>}
      {tel ? <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-4" data-aide-soucis=""><SignalerBouton /><ProblemesBouton /></div> : null}{/* 0.227.0-beta.1 (audit d'ergonomie) : au téléphone, en bas du texte (avant : deux rangées fixes en bas de l'écran) */}
    </div>
  </Sheet>);
}
