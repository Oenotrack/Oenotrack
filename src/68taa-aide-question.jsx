/* ============ « COMMENT FAIRE ? » : UNE QUESTION, UNE RÉPONSE QU'ON SUIT (0.209.0-alpha.1, demande de l'exploitation) ============
   Moteur : 17am (recherche sur l'appareil), 17an (demande à l'IA, réponse contrôlée, données à part). Le même champ sert à tout :
   - en tapant, les guides proches s'affichent (comme avant) ;
   - « Demander » (assistant IA réglé) : l'application cherche les extraits qui répondent, l'IA répond avec eux ; si elle dit qu'il lui manque
     quelque chose, une seconde recherche, une seule, avec les mots qu'elle demande ;
   - « Chercher sans IA » : les meilleurs guides, avec leurs étapes utiles, et ce qu'en disent les écrans et les messages de l'application.
   L'index du code est un fichier à part (tools/aide-index.cjs), chargé à la première question ; absent (réseau, navigateur ancien) : c'est dit,
   et la réponse s'appuie sur les guides seuls. Questions et réponses en mémoire seulement, par personne ; jamais enregistrées. */
const AIDE_INDEX = { promesse: null, data: null };
async function aideIndexLire() {
  const D = window.OENOTRACK_DEMARRAGE; if (D && typeof D.charger === 'function') return D.charger('aide');
  const el = document.getElementById('aide-code'); if (!el || typeof DecompressionStream === 'undefined') throw new Error('index absent');
  const o = Uint8Array.from(atob(el.textContent.trim()), (c) => c.charCodeAt(0)); return JSON.parse(await new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
}
// null quand il ne peut pas être lu ; un échec n'est pas retenu (nouvel essai à la question suivante)
function aideIndexCharger() {
  if (AIDE_INDEX.data) return Promise.resolve(AIDE_INDEX.data);
  if (!AIDE_INDEX.promesse) AIDE_INDEX.promesse = aideIndexLire().then((x) => { AIDE_INDEX.data = x; return x; }).catch(() => { AIDE_INDEX.promesse = null; return null; });
  return AIDE_INDEX.promesse;
}
const AIDE_TRAD = (x) => traduire(x, LANGUE);
// ce que l'application sait d'elle-même pour cette personne : guides et étapes permis, pages, notes, puis le code
function aideDocsPour(db, uid, niveau, index) {
  const voir = (m) => niveau(m) !== 'aucun'; const vis = (m, s) => structurePageVisible(db, uid, m, s) && dfinPageLisible(db, uid, m, s); const rub = paramsItemsPermis(db, uid);
  const guides = guidesListe(db, voir, (m, s) => dfinPageLisible(db, uid, m, s)); const chapitres = visiteChapitres(db, voir, vis);
  const pages = [...recherchePages(db, voir, uid || '').map((x) => ({ module: x.t, sub: x.s, label: x.l, mots: x.m, ou: moduleNom(x.t), cache: !!x.cache })), ...rub.map((i) => ({ module: 'params', sub: i.id, label: rgSansIcone(i.label), mots: RECHERCHE_RUBRIQUES[i.id] || '', ou: 'Paramètres' })),
    ...RECHERCHE_REGLAGES.filter((x) => rub.some((i) => i.id === x.r)).map((x) => ({ module: 'params', sub: x.r, label: x.l, mots: x.m, ou: `Paramètres › ${rgSansIcone((rub.find((i) => i.id === x.r) || {}).label)}` }))];
  const connues = [...pages, ...guides.flatMap((g) => g.etapes).filter((e) => e.sub), ...chapitres.flatMap((c) => c.etapes.filter((e) => e.sub).map((e) => ({ module: c.module, sub: e.sub })))];
  const docs = [...aideDocsDuProgramme({ guides, chapitres, pages, notes: CHANGELOG }), ...aideDocsDuCode(index)]; return { guides, chapitres, pages: connues, docs };
}
function aideEcranNom(nav) { const p = nav.tab === 'params' ? (PARAMS_ITEMS.find((i) => i.id === nav.sub) || {}).label : (RECHERCHE_PAGES.find((x) => x.t === nav.tab && x.s === nav.sub) || {}).l; return [moduleNom(nav.tab), rgSansIcone(p || '')].filter(Boolean).join(' › '); }
function aideContexte(db, uid, niveau, nav) {
  const M = Object.keys(MODULE_DEFS).filter((id) => id !== 'declass'); const refus = M.filter((id) => niveau(id) === 'aucun'); const caches = M.filter((id) => !refus.includes(id) && id !== 'params' && !(moduleActif(db, id) && structureVisible(db, uid, `module:${id}`))); const T = AIDE_TRAD;
  const docs = DOCS_EXPERIMENTAUX.filter((d) => docExpActif(db, d.id)).map((d) => T(d.label || d.nom || d.id));
  return aideContexteTexte({ ecran: `${aideEcranNom(nav).split(' › ').map(T).join(' › ')} [${nav.tab}${nav.sub ? `|${nav.sub}` : ''}]`, affiches: M.filter((id) => !refus.includes(id) && !caches.includes(id)).map((id) => ({ id, label: T(moduleNom(id)), lecture: niveau(id) === 'lecture' })), caches: caches.map((id) => T(moduleNom(id))), refuses: refus.map((id) => T(moduleNom(id))),
    reglages: [`Écrans : niveau ${structureNiveau(db, uid) === 'essentiel' ? 'Essentiel (certaines pages sont cachées)' : 'Complet'}. Identifiants : ${securiteActive(db) ? 'chaque personne a le sien' : 'non utilisés'}. Appareil : ${window.innerWidth <= 760 ? 'téléphone (les modules sont dans « Menu », en bas de l’écran)' : 'ordinateur ou tablette'}.`, docs.length ? `Documents administratifs activés : ${docs.join(', ')}.` : ''].filter(Boolean) });
}
const aideLocal = (usage) => { const c = iaPour(usage); return !!c && iaServiceLocal(c); };
// recherche commune : { extraits, termes, docs, guides (ids), P } ; sans = extraits déjà envoyés
async function aidePreparer(ctx, question, precedente, o) {
  const { db, uid, niveau, nav } = ctx; const O = o || {}; const index = await aideIndexCharger(); const P = O.P || aideDocsPour(db, uid, niveau, index); const plus = [...aideFrancais(question, LANGUE), ...(O.plus || [])];
  // « et pour les rouges ? » : les mots de la question d'avant comptent aussi
  const seule = aideTermes(question, plus).length <= 2 && precedente ? `${precedente} ${question}` : question; const vis = P.guides.filter((g) => !guideCache(g, (m, s) => structurePageVisible(db, uid, m, s)));
  const ids = guidesChercher(vis, question, AIDE_TRAD).slice(0, 8).map((g) => g.id); const r = aideChercher(seule, [...aideReferences(`${seule} ${plus.join(' ')}`), ...P.docs], { max: O.max, guides: ids, plus: [...plus, ...(seule !== question ? aideFrancais(precedente, LANGUE) : [])], module: nav.tab, sub: nav.sub, sauf: O.sauf });
  return { ...r, P, code: !!index };
}
const aideNomsPropres = (db) => [...((db.lists || {}).operations || []).map((x) => x && x.label), ...Object.values(db.lists || {}).filter(Array.isArray).flatMap((L) => L.map((x) => x && x.label)), ...(db.contenants || []).map((x) => x && x.nom), ...(db.lots || []).map((x) => x && x.code), ...(db.produits || []).map((x) => x && x.nom), ...(db.sites || []).map((x) => x && x.nom), ...Object.keys(MODULE_DEFS).map(moduleNom)].filter(Boolean);

/* ---------- affichage ---------- */
// texte de l'IA : les noms entre « » ressortent ; introuvables dans l'application, ils sont soulignés et signalés
function AideTexte({ texte, inconnus }) {
  return (<>{String(texte).split(/(«[^«»]{2,90}»)/).map((p, i) => { if (!/^«.*»$/.test(p)) return <span key={i}>{p}</span>; const nom = p.slice(1, -1).trim(); return (inconnus || []).includes(nom) ? <span key={i} className="aide-inconnu" data-aide-inconnu={nom}>{p}</span> : <b key={i}>{p}</b>; })}</>);
}
function aideSourceNom(x) { const d = x.d; if (d.sorte === 'G' || d.sorte === 'T' || d.sorte === 'P' || d.sorte === 'V') return d.titre; if (d.sorte === 'N') return `${d.titre} : ${d.texte.replace(/^\d+[.)]\s*/, '').slice(0, 110)}…`; const p = x.phrases && x.phrases[0]; return p ? p.texte.slice(0, 160) : d.module ? moduleNom(d.module) : 'Fonctionnement de l’application'; }
function AideSources({ sources, permis, onAller }) {
  if (!sources.length) return null;
  return (<details className="aide-sources" data-aide-sources={sources.length}><summary>{`D’où vient cette réponse (${sources.length})`}</summary><ul>{sources.map((x) => { const d = x.d; const ou = d.module && permis.includes(d.module) ? d : null; return (
    <li key={x.code} data-aide-source={d.sorte}><span className="chip">{AIDE_SORTES[d.sorte]}</span> <span>{aideSourceNom(x)}</span>{ou && d.sorte !== 'N' ? <> <button type="button" className="linkish" onClick={() => onAller({ module: d.module, sub: d.sub })}>{`${moduleNom(d.module)} ↗`}</button></> : null}</li>); })}</ul></details>);
}
function AideReponse({ e, permis, onAller, onMontrer, onDonnees }) {
  const r = e.rep; const montrables = r.etapes.filter((x) => x.guide || x.visite);
  return (<div className="aide-r" data-aide-reponse={r.suffisant ? 'complete' : 'partielle'}>
    <p translate="no" style={{ whiteSpace: 'pre-wrap' }}><AideTexte texte={r.reponse || '—'} inconnus={e.inconnus} /></p>
    {r.etapes.length ? <ol className="aide-etapes" data-aide-etapes={r.etapes.length}>{r.etapes.map((x, i) => <li key={i} data-aide-etape={i}><span translate="no"><AideTexte texte={x.texte} inconnus={e.inconnus} /></span>
      {x.module || x.guide || x.visite ? <span className="aide-gestes">{x.module ? <Btn size="sm" onClick={() => onAller(x)} data-aide-ouvrir={`${x.module}${x.sub ? `|${x.sub}` : ''}`} libre>Ouvrir l’écran ↗</Btn> : null}{x.guide || x.visite ? <Btn size="sm" kind="ghost" onClick={() => onMontrer([x])} data-aide-montrer={i} libre>👁 Me montrer</Btn> : null}</span> : null}</li>)}</ol> : null}
    <div className="mt-2 flex flex-wrap gap-2">{montrables.length > 1 ? <Btn size="sm" kind="primary" onClick={() => onMontrer(montrables)} data-aide-montrer-tout={montrables.length} libre>{`▶ Me montrer les ${montrables.length} étapes`}</Btn> : null}{r.liens.map((l, j) => <Btn key={j} size="sm" onClick={() => onAller(l)} data-aide-lien={`${l.module}${l.sub ? `|${l.sub}` : ''}`} libre><span translate="no">{`${l.libelle} ↗`}</span></Btn>)}</div>
    {e.inconnus.length ? <p className="help aide-alerte" data-aide-inconnus={e.inconnus.length}><span>À vérifier à l’écran : l’assistant cite un nom qu’Œnotrack ne connaît pas.</span> <span translate="no">{e.inconnus.map((x) => `« ${x} »`).join(', ')}</span></p> : null}
    {!r.suffisant ? <p className="help aide-alerte" data-aide-partielle="">L’assistant n’a pas tout trouvé dans l’application : cette réponse est incomplète. Essayez avec d’autres mots, ou lisez les guides ci-dessous.</p> : null}
    {!e.code ? <p className="help aide-alerte" data-aide-sans-code="">Les écrans de l’application n’ont pas pu être lus (réseau ou navigateur ancien) : cette réponse s’appuie sur les guides et la visite seulement.</p> : null}
    {onDonnees ? <div className="mt-2"><Btn size="sm" onClick={onDonnees} data-aide-avec-donnees="" libre>Redemander avec mes lots, cuves et stocks…</Btn></div> : null}
    <AideSources sources={r.sources} permis={permis} onAller={onAller} />
  </div>);
}
// sans IA : le meilleur guide avec ses étapes qui répondent, les autres guides, puis ce que disent les écrans et les messages
function AideTrouve({ e, permis, onAller, onMontrer, onGuide }) {
  const T = e.trouve; if (!T.guides.length && !T.visite.length && !T.phrases.length && !T.refs.length) return <p className="help" data-aide-rien="">Rien trouvé dans Œnotrack pour cette question : essayez avec d’autres mots, un ou deux suffisent.</p>;
  // « pourquoi est-ce refusé ? » : le message d'abord, les guides ensuite
  const ecrans = T.phrases.length ? <div className={T.refus ? 'mb-3' : 'mt-3'} data-aide-trouve-ecrans={T.phrases.length}><div className="lbl mb-1">Ce que disent les écrans et les messages</div><ul className="aide-phrases">{T.phrases.map((x, i) => <li key={i}><span className="chip">{AIDE_LIGNES[x.sorte]}</span> <span>{x.texte}</span>{x.module && permis.includes(x.module) ? <> <button type="button" className="linkish" onClick={() => onAller(x)}>{`${moduleNom(x.module)} ↗`}</button></> : null}</li>)}</ul></div> : null;
  return (<div className="aide-r" data-aide-trouve="">
    {T.refus ? ecrans : null}
    {T.guides.map((g, k) => <div key={g.guide} className={k ? 'mt-3' : ''} data-aide-trouve-guide={g.guide}><button type="button" className="linkish font-semibold" onClick={() => onGuide(g.guide)}>{g.titre}</button>
      <ol className="aide-etapes">{g.etapes.map((x) => <li key={x.rang} value={x.rang + 1}><b>{x.titre}</b> <span>{x.texte}</span>{x.module || x.guide ? <span className="aide-gestes">{x.module && permis.includes(x.module) ? <Btn size="sm" onClick={() => onAller(x)} data-aide-ouvrir={`${x.module}${x.sub ? `|${x.sub}` : ''}`} libre>Ouvrir l’écran ↗</Btn> : null}{x.guide ? <Btn size="sm" kind="ghost" onClick={() => onMontrer([x])} data-aide-montrer={x.rang} libre>👁 Me montrer</Btn> : null}</span> : null}</li>)}</ol></div>)}
    {T.visite.length ? <div className="mt-3"><div className="lbl mb-1">Dans la visite guidée</div>{T.visite.map((v) => <p key={v.visite} className="text-sm" data-aide-trouve-visite={v.visite}><b>{v.titre}</b> <span>{v.texte}</span> <Btn size="sm" kind="ghost" onClick={() => onMontrer([v])} libre>👁 Me montrer</Btn></p>)}</div> : null}
    {T.refs.length ? <div className="mt-3" data-aide-trouve-refs=""><div className="lbl mb-1">Textes de référence, à vérifier</div>{T.refs.map((x) => <details key={x.titre}><summary>{x.titre}</summary><p className="text-sm" style={{ whiteSpace: 'pre-wrap' }} translate="no">{x.texte}</p></details>)}</div> : null}
    {T.refus ? null : ecrans}
    {!e.code ? <p className="help aide-alerte" data-aide-sans-code="">Les écrans de l’application n’ont pas pu être lus (réseau ou navigateur ancien) : seuls les guides et la visite ont été cherchés.</p> : null}
  </div>);
}
// extraits trouvés → ce qui se lit sans IA
function aideTrouver(R, question) {
  const refus = aideRefusMots([question, ...aideFrancais(question || '', LANGUE)].join(' ')).refus; const T = R.termes; const F = T.flatMap((x) => x.formes); const note = (t) => { const p = aidePlat(t); return F.reduce((a, [k, f]) => a + (p.includes(k) ? f : 0), 0); }; const de = (s) => R.extraits.filter((x) => x.d.sorte === s);
  const guides = de('G').slice(0, 2).map(({ d }) => { const E = d.etapes.map((e, rang) => ({ rang, titre: e.titre, texte: e.texte, ...(e.module && e.ouvrable !== false ? { module: e.module, sub: e.sub || '' } : {}), ...(e.cible && e.ouvrable !== false ? { guide: d.guide } : {}), n: note(`${e.titre} ${e.titre} ${e.texte}`) })); return { guide: d.guide, titre: d.titre, etapes: E.slice().sort((a, b) => b.n - a.n || a.rang - b.rang).slice(0, 3).sort((a, b) => a.rang - b.rang) }; });
  const vus = new Set(); const phrases = R.extraits.filter((x) => 'EML'.includes(x.d.sorte)).slice(0, 14).flatMap((x) => aidePhrases(x, T, 2).map((p) => ({ ...p, module: x.d.module, sub: x.d.sub, n: note(p.texte) }))).filter((p) => !/⟨|=>|\w\(/.test(p.texte) && !vus.has(p.texte) && vus.add(p.texte)).sort((a, b) => (refus ? (b.sorte === 'R') - (a.sorte === 'R') : 0) || b.n - a.n).slice(0, 6);
  return { guides, visite: de('V').slice(0, 2).map(({ d }) => ({ visite: d.visite, titre: d.titre, texte: d.texte })), refs: de('T').map(({ d }) => ({ titre: d.titre, texte: d.texte })), phrases, refus: refus && phrases.some((x) => x.sorte === 'R') };
}

/* ---------- la question ---------- */
const AIDE_EXEMPLES = ['Comment enregistrer un sulfitage ?', 'Où régler les numéros de lots ?', 'Pourquoi mon transfert est-il refusé ?', 'Comment retrouver une page cachée ?'];
function AideQuestion({ q, setQ, onGuide, onAller }) {
  const app = useApp(); const { db, R, uid, niveau, nav, montrerGuide } = app; const ia = useIaUsage(); const cle = uid || '_'; const [L, setL] = useState(() => AIDE_HISTORIQUE[cle] || []); const [etat, setEtat] = useState(''); const [joindre, setJoindre] = useState(false);
  const permis = useMemo(() => aideModulesPermis(db, niveau), [db]); // eslint-disable-line react-hooks/exhaustive-deps
  const avecIa = !ia.refus('aide'); const occupe = !!etat; const vivant = useRef(true); useEffect(() => { vivant.current = true; return () => { vivant.current = false; }; }, []); const reponseRef = useRef(null);
  const voulues = useMemo(() => q.trim().length > 3 && aideVeutDonnees(db, q), [db, q]); const refusDonnees = ia.refus('aideDonnees');
  const garder = (e) => { AIDE_HISTORIQUE[cle] = [...(AIDE_HISTORIQUE[cle] || []), { ...e, id: `${Date.now()}`, le: new Date().toISOString() }].slice(-20); if (!vivant.current) return; setL(AIDE_HISTORIQUE[cle]); setQ(''); setJoindre(false); setTimeout(() => { if (reponseRef.current && reponseRef.current.scrollIntoView) reponseRef.current.scrollIntoView({ block: 'nearest' }); }, 60); };
  const chercher = async (question0) => { const question = String(question0 || q).trim(); if (!question || etat) return; setEtat('cherche'); await new Promise((ok) => setTimeout(ok, 30)); try { const X = await aidePreparer(app, question, '', { max: AIDE_MAX.distant }); garder({ q: question, code: X.code, trouve: aideTrouver(X, question) }); } finally { if (vivant.current) setEtat(''); } };
  const demander = async (question0, avecDonnees) => {
    const question = String(question0 || q).trim(); if (!question || etat) return; const usage = avecDonnees ? 'aideDonnees' : 'aide'; const passe = AIDE_HISTORIQUE[cle] || []; setEtat('cherche'); await new Promise((ok) => setTimeout(ok, 30));
    try {
      const local = aideLocal(usage); const max = local ? AIDE_MAX.local : AIDE_MAX.distant; const avant = passe.filter((x) => x.rep).slice(-3); const derniere = avant.length ? avant[avant.length - 1].q : '';
      const donnees = avecDonnees ? aideDonnees(db, R, question, { uid, voir: (m) => niveau(m) !== 'aucun', max: local ? 2500 : undefined }).texte : ''; let X = await aidePreparer(app, question, derniere, { max: donnees ? Math.round(max * 0.6) : max });
      const base = { contexte: aideContexte(db, uid, niveau, nav), precedentes: (local ? avant.slice(-1) : avant).map((x) => ({ q: x.q, reponse: x.rep.reponse })), tr: LANGUE === 'fr' ? null : AIDE_TRAD, donnees }; if (vivant.current) setEtat('demande');
      let r = await ia.demander(usage, aidePrompt(question, { ...base, extraits: X.extraits })); if (!r) return; let rep = aideReponseLire(r.valeur, { extraits: X.extraits, permis, pages: X.P.pages });
      // l'assistant n'a pas trouvé : une seconde recherche, une seule, avec ses mots (jamais avec des données : chaque envoi en serait redemandé)
      if (!rep.suffisant && rep.chercher.length && !avecDonnees) {
        if (vivant.current) setEtat('seconde'); const Y = await aidePreparer(app, question, derniere, { max: Math.round(max * 0.7), plus: rep.chercher, sauf: X.extraits.map((x) => x.d), P: X.P });
        if (Y.extraits.length) { const E = aideReunir(Y.extraits, X.extraits, max); const r2 = await ia.demander(usage, aidePrompt(question, { ...base, extraits: E, seconde: true })); if (r2) { X = { ...X, extraits: E }; r = r2; rep = aideReponseLire(r.valeur, { extraits: E, permis, pages: X.P.pages }); } }
      }
      rep.sources.forEach((x) => { x.phrases = aidePhrases(x, X.termes, 1); });
      garder({ q: question, rep, code: X.code, avecDonnees: !!avecDonnees, inconnus: X.code ? aideLibellesInconnus(rep, aideVocabulaire(X.P.docs, aideNomsPropres(db), LANGUE), question) : [] });
    } finally { if (vivant.current) setEtat(''); }
  };
  const envoyer = () => (avecIa ? demander('', joindre && voulues && !refusDonnees) : chercher());
  const effacer = () => { AIDE_HISTORIQUE[cle] = []; setL([]); };
  const montrer = (E) => { const voir = (m) => niveau(m) !== 'aucun'; const G = guidesListe(db, voir); const C = visiteChapitres(db, voir); const P = E.flatMap((x) => { if (x.guide) { const g = G.find((y) => y.id === x.guide); return g && g.etapes[x.rang] ? guideParcours({ ...g, etapes: [g.etapes[x.rang]] }) : []; } const [c, i] = String(x.visite).split('.'); const ch = C.find((y) => y.id === c); const et = ch && ch.etapes[Number(i)]; if (!et) return []; let sub = ''; for (let k = 0; k <= Number(i); k += 1) if (ch.etapes[k].sub) sub = ch.etapes[k].sub; return [{ id: 'aide', titre: ch.titre, module: ch.module || null, etapes: [{ ...et, ...(sub ? { sub } : {}) }] }]; }); if (P.length) montrerGuide(P, { reponse: true }); };
  const derniere = L[L.length - 1]; const avant = L.slice(0, -1).reverse(); const rendre = (e, dernier) => (e.rep ? <AideReponse e={e} permis={permis} onAller={onAller} onMontrer={montrer} onDonnees={dernier && !e.avecDonnees && avecIa && !refusDonnees && (e.rep.donnees || aideVeutDonnees(db, e.q)) ? () => demander(e.q, true) : null} /> : <AideTrouve e={e} permis={permis} onAller={onAller} onMontrer={montrer} onGuide={onGuide} />);
  return (<div className="aide-question" {...(avecIa ? { 'data-assistant-aide': '' } : {})}>
    <form onSubmit={(ev) => { ev.preventDefault(); envoyer(); }}>
      <Field label="Votre question"><TI value={q} onChange={setQ} placeholder="Comment faire… ? Pourquoi… ? Ou un mot : levain, codification…" aria-label="Votre question" maxLength={600} data-guides-recherche="" enterKeyHint="search" autoComplete="off" /></Field>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {avecIa ? <IaBouton usage="aide" size="" kind="primary" type="submit" busy={occupe} disabled={!q.trim()} data-aide-envoyer="">Demander</IaBouton> : null}
        <Btn type={avecIa ? 'button' : 'submit'} kind={avecIa ? undefined : 'primary'} size={avecIa ? 'sm' : undefined} disabled={!q.trim() || occupe} onClick={avecIa ? () => chercher() : undefined} data-aide-chercher="" libre>{avecIa ? 'Chercher sans IA' : '🔎 Chercher'}</Btn>
        {etat ? <span className="help" role="status" data-aide-etat={etat}><Sablier />{etat === 'cherche' ? 'Recherche dans Œnotrack…' : etat === 'seconde' ? 'L’assistant demande d’autres extraits…' : 'L’assistant lit les extraits trouvés…'}</span> : null}
      </div>
      {avecIa && voulues ? <div className="mt-2" data-aide-donnees={refusDonnees ? 'inactif' : 'possible'}>{refusDonnees ? <details><summary className="help">Votre question parle de vos lots, cuves ou stocks : l’assistant ne les voit pas.</summary><IaRefusNotice usage="aideDonnees" /></details> : <span data-aide-joindre=""><Check checked={joindre} onChange={setJoindre} label="Joindre ce que dit Œnotrack de ces lots, cuves ou stocks (montré avant l’envoi)" /></span>}</div> : null}
    </form>
    {!avecIa ? <p className="help mt-2" data-aide-sans-ia="">La recherche se fait sur cet appareil, dans les guides, la visite, les écrans et les messages d’Œnotrack ; rien n’est envoyé. Avec un service d’IA réglé (Paramètres › Assistant IA), la réponse serait rédigée pour votre question.</p>
      : !L.length ? <p className="help mt-2" data-aide-envoie="">L’assistant répond d’après des extraits d’Œnotrack cherchés pour votre question : guides, écrans, règles et messages de l’application. Rien de votre exploitation n’est envoyé.</p> : null}
    {!L.length && !q.trim() ? <div className="mt-2 flex flex-wrap gap-2" data-aide-exemples="">{AIDE_EXEMPLES.map((x) => <button key={x} type="button" className="btn btn-sm" onClick={() => setQ(AIDE_TRAD(x))}>{x}</button>)}</div> : null}
    {derniere ? <div className="mt-3" ref={reponseRef} aria-live="polite"><div className="aide-echange" data-aide-echange={L.length - 1}><div className="aide-q" translate="no">{derniere.q}</div>{rendre(derniere, true)}</div></div> : null}
    {avant.length ? <details className="mt-3 aide-avant" data-aide-avant={avant.length}><summary>{`Questions précédentes (${avant.length})`}</summary>{avant.map((e, k) => <details key={e.id || k} className="aide-echange" data-aide-echange={avant.length - 1 - k}><summary translate="no">{e.q}</summary>{rendre(e)}</details>)}</details> : null}
    {L.length ? <p className="help mt-2"><span>Vos questions restent en mémoire le temps de la session ; elles ne sont jamais enregistrées.</span> <button type="button" className="linkish" onClick={effacer} data-aide-effacer="">Effacer mes questions</button></p> : null}
  </div>);
}
