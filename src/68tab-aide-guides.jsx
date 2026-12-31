/* ============ « COMMENT FAIRE ? » : TUILES, GUIDE EN IMAGES, PARCOURS PAR MÉTIER, FICHES À IMPRIMER (0.220.0-alpha.1) ============
   Moteurs : 16za (guides), 16zazzd (parcours), 16zazze (images, lien, taille des fiches). La fenêtre elle-même est dans 68ta. */
// étape de guide : image chargée seulement ici ; introuvable (hors ligne, fichier seul) → rien à la place
const GUIDE_IMAGES_ABSENTES = new Set(); // demandées sans succès pendant cette session
function GuideImage({ g, n, titre, className }) {
  const im = bibLocal() ? guideImage(g.id, n) : null; const [ko, setKo] = useState(false);
  if (!im || ko || GUIDE_IMAGES_ABSENTES.has(im.fichier)) return null;
  return <img className={cx('gd-image', className)} src={im.adresse} width={im.l} height={im.h} style={{ width: Math.round(im.l / 1.5) }} alt={traduire(guideImageAlt(traduire(titre, LANGUE)), LANGUE)} decoding="async" data-guide-image={`${g.id}.${n}`} onError={() => { if (navigator.onLine === false) setKo(true); else { GUIDE_IMAGES_ABSENTES.add(im.fichier); setKo(true); } }} />;
}
const guideImagesIci = (id) => !!bibLocal() && guideAImages(id);
function GuideEtapes({ g, onAller, onMontrer }) {
  return (<><ol className="gd-etapes" data-guide-etapes={g.id}>{g.etapes.map((e, i) => <li key={i} className="gd-etape" data-guide-etape={i}>
    <span className="gd-num num" aria-hidden="true">{i + 1}</span>
    <div className="gd-corps">
      <div className="font-semibold">{e.titre}</div>
      <p className="text-sm">{e.texte}</p>
      <GuideImage g={g} n={e.n == null ? i : e.n} titre={e.titre} />
      {e.module || e.cible ? <div className="mt-2 flex flex-wrap gap-2">
        {e.module && e.ouvrable ? <Btn size="sm" onClick={() => onAller(e)} data-guide-ouvrir={i}>Ouvrir l’écran ↗</Btn> : null}
        {e.cible && e.ouvrable ? <Btn size="sm" kind="ghost" onClick={() => onMontrer(i)} data-guide-montrer={i}>👁 Me montrer</Btn> : null}
        {e.module && !e.ouvrable ? <span className="text-xs text-ink2">Module non affiché ou non autorisé.</span> : null}
      </div> : null}
    </div>
  </li>)}</ol>{guideImagesIci(g.id) && LANGUE !== 'fr' ? <p className="help mt-2" data-guide-images-fr="">{GUIDE_IMAGES_FR}</p> : null}</>);
}
// une ligne de guide ; etat : « fait », « afaire », « alire » (parcours par métier)
const GUIDE_ETATS = { fait: ['✓', 'Déjà fait'], afaire: ['', 'À faire'], alire: ['', 'À lire'] };
function GuideLigne({ g, onOuvrir, ecran, etat, suivant }) {
  const E = etat ? GUIDE_ETATS[etat] : null;
  return (<button type="button" className={cx('gd-ligne', etat === 'fait' && 'fait', suivant && 'suivant')} onClick={() => onOuvrir(g.id)} {...(ecran ? { 'data-guide-ecran': g.id } : { 'data-guide-ouvrir-guide': g.id })} {...(etat ? { 'data-guide-etat': etat } : {})}>
    <span className="gd-ligne-t"><b>{g.titre}</b><span className="gd-resume">{g.resume}</span></span>
    {E ? <span className={cx('chip', etat === 'fait' ? 'chip-ok' : suivant ? 'chip-accent' : '')}>{E[0] ? <span aria-hidden="true">{`${E[0]} `}</span> : null}<span>{suivant ? 'À faire maintenant' : E[1]}</span></span> : null}
    <span aria-hidden="true" className="gd-fleche">›</span></button>);
}
/* ---------- ouverture : guides de l'écran, parcours, dix tuiles ---------- */
function GuidesAccueil({ guides, ici, tab, onGuide, onTheme, onMetier, onImprimer }) {
  const n = (t) => guides.filter((g) => g.theme === t).length;
  return (<>
    {ici.length ? <section className="mt-4" data-guides-ecran={tab}><h3 className="lbl mb-1"><span>Pour l’écran ouvert</span> <span>{moduleNom(tab)}</span></h3><div className="gd-liste">{ici.map((x) => <GuideLigne key={x.id} g={x} onOuvrir={onGuide} ecran />)}</div></section> : null}
    <section className="mt-4" data-guides-tuiles={guides.length}><h3 className="lbl mb-1">Tous les guides, par thème</h3>
      <div className="gd-tuiles">{GUIDES_THEMES.map((t) => { const k = n(t.id); return k ? <button key={t.id} type="button" className="gd-tuile" onClick={() => onTheme(t.id)} data-guides-tuile={t.id}>
        <span className="gd-tuile-ic" aria-hidden="true">{t.icone}</span><span className="gd-tuile-t"><b>{t.label}</b><span>{t.aide}</span></span><span className="gd-tuile-n">{k > 1 ? `${k} guides` : `${k} guide`}</span></button> : null; })}</div></section>
    <div className="mt-4 flex flex-wrap gap-2"><Btn onClick={onMetier} data-guides-metier-ouvrir="">🧭 Mon parcours, dans l’ordre</Btn><Btn kind="ghost" onClick={() => onImprimer(null)} data-guides-imprimer-ouvrir="">🖨 Fiches à afficher au chai…</Btn></div>
  </>);
}
function GuidesTheme({ theme, guides, onGuide }) {
  const t = guideTheme(theme); const L = guides.filter((g) => g.theme === theme);
  return (<section data-guides-theme={theme}><h3 className="gd-titre" tabIndex={-1}><span aria-hidden="true">{`${t.icone} `}</span><span>{t.label}</span></h3><p className="help mb-2">{t.aide}</p><div className="gd-liste">{L.map((x) => <GuideLigne key={x.id} g={x} onOuvrir={onGuide} />)}</div></section>);
}
/* ---------- parcours par métier ---------- */
function GuidesMetier({ guides, type, setType, onGuide }) {
  const { db } = useApp(); const R = structureReglage(db); const ici = type || R.types[0];
  const P = useMemo(() => guidesMetier(db, ici, guides, { installer: estInstallee() }), [db, ici, guides]);
  return (<section data-guides-metier={P.type}><h3 className="gd-titre" tabIndex={-1}>Mon parcours, dans l’ordre</h3>
    <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Votre activité">{STRUCTURE_TYPES.map((t) => <button key={t.id} type="button" className={cx('btn btn-sm', P.type === t.id && 'btn-primary')} aria-pressed={P.type === t.id} onClick={() => setType(t.id)} data-guides-metier-choix={t.id}>{t.label}</button>)}</div>
    <p className="help" data-guides-metier-faits={`${P.faits}/${P.n}`}><span>{`${P.faits} étape(s) déjà faite(s) sur ${P.n}.`}</span> <span>{db.meta && db.meta.exemple ? 'Vous regardez le jeu d’exemple : ce sont ses données qui comptent ici.' : 'Œnotrack le voit à vos données ; vous n’avez rien à cocher.'}</span></p>
    {P.parties.map((p, i) => <div key={i} className="mt-3" data-guides-metier-partie={i}><h4 className="lbl mb-1">{p.titre}</h4><div className="gd-liste">{p.guides.map((x) => <GuideLigne key={x.g.id} g={x.g} etat={x.etat} suivant={x.g.id === P.suivant} onOuvrir={onGuide} />)}</div></div>)}
  </section>);
}
/* ---------- fiches A4 à afficher au chai ---------- */
function GuideFiche({ g, qr, images }) {
  const E = g.etapes; const t = guideFicheTaille(E.length);
  return (<div className={`gd-fiche gd-fiche-${t} rpt-item`} data-guide-fiche={g.id}>
    <div className="gd-fiche-tete"><div><div className="gd-fiche-theme"><span>{guideTheme(g.theme).label}</span></div><h1>{g.titre}</h1><p>{g.resume}</p></div>
      {qr ? <div className="gd-fiche-qr"><QrImage texte={qr} titre="QR" /><span>Ce guide sur votre téléphone</span></div> : null}</div>
    <ol>{E.map((e, i) => <li key={i}><span className="gd-fiche-num">{i + 1}</span><div className="gd-fiche-txt"><b>{e.titre}</b><p>{e.texte}</p></div>{images ? <GuideImage g={g} n={e.n == null ? i : e.n} titre={e.titre} /> : null}</li>)}</ol>
    <div className="gd-fiche-pied"><span>Œnotrack · Comment faire ?</span> <span className="num">{APP_VERSION}</span></div>
  </div>);
}
function GuidesImprimerSheet({ guides, choix, onClose }) {
  const { db } = useApp(); const [ids, setIds] = useState(() => (choix ? [choix] : [])); const [q, setQ] = useState(''); const [images, setImages] = useState(true); const ref = useRef(null);
  const Q = qrReglages(db); const base = Q.base || qrBaseDefaut(); const lien = qrBaseValide(base); const [qr, setQr] = useState(true);
  const L = guides.filter((g) => ids.includes(g.id)); const vus = q.trim() ? guidesChercher(guides, q, (x) => traduire(x, LANGUE)) : guides; const aImages = L.some((g) => guideImagesIci(g.id));
  const out = useReportOutput(ref, L.length === 1 ? `guide-${L[0].id}` : 'guides-oenotrack', { orientation: 'portrait', units: (r) => Array.from(r.querySelectorAll('.gd-fiche')).map((el) => ({ el, orientation: 'portrait', fit: 'page' })) });
  const basculer = (id) => setIds((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]));
  return (<Sheet wide libre title="Fiches à afficher au chai" sub="Un guide par page A4, en gros caractères." onClose={onClose} footer={<><Btn onClick={onClose} className="mr-auto">Fermer</Btn>{L.length ? <BoutonsSortie out={out} html={false} /> : null}</>}>
    <div data-guides-imprimer={L.length}>
      <details className="card p-3" open={!choix} data-guides-imprimer-choix=""><summary className="font-semibold">{L.length > 1 ? `${L.length} guides choisis` : `${L.length} guide choisi`}</summary>
        <div className="mt-2"><Field label="Chercher un guide"><TI value={q} onChange={setQ} aria-label="Chercher un guide" data-guides-imprimer-q="" /></Field></div>
        <div className="gd-choix">{GUIDES_THEMES.map((t) => { const T = vus.filter((g) => g.theme === t.id); return T.length ? <fieldset key={t.id}><legend className="lbl">{t.label}</legend>{T.map((g) => <span key={g.id} data-guides-imprimer-guide={g.id}><Check checked={ids.includes(g.id)} onChange={() => basculer(g.id)} label={g.titre} /></span>)}</fieldset> : null; })}</div></details>
      <div className="mt-3 flex flex-wrap gap-4">{aImages ? <span data-guides-imprimer-images=""><Check checked={images} onChange={setImages} label="Avec les images de l’écran" /></span> : null}{lien ? <span data-guides-imprimer-qr=""><Check checked={qr} onChange={setQr} label="Avec un QR code qui ouvre le guide" /></span> : <span className="help" data-guides-sans-qr="">Sans QR code : Œnotrack n’est pas ouvert depuis un site.</span>}</div>
      {L.length ? <div className="mt-3 overflow-x-auto"><div ref={ref} className="report gd-fiches">{L.map((g) => <GuideFiche key={g.id} g={g} images={images} qr={qr && lien ? lienGuide(base, g.id) : ''} />)}</div></div> : <p className="help mt-3">Cochez au moins un guide.</p>}
    </div>
  </Sheet>);
}
// …#guide=operation (QR d'une fiche affichée) : ouvre le guide une fois la personne entrée dans l'application
function GuideLienHote() {
  const { openAide, toast } = useApp(); const ouvrir = useRef(openAide); ouvrir.current = openAide;
  useEffect(() => { const lire = () => { const h = window.location.hash; if (!/(?:^#|&)guide=/.test(h)) return; const id = lienGuideLire(h); try { const u = window.location; const r = String(h).replace(/(^#|&)guide=[^&]*/, '').replace(/^#?&?/, ''); retourAdresse(u.pathname + u.search + (r ? `#${r}` : '')); } catch (e) { /* ignoré */ } if (id) ouvrir.current({ guide: id }); else toast('Ce guide n’existe plus : cherchez-le dans « Comment faire ? ».', 'bad'); };
    lire(); window.addEventListener('hashchange', lire); return () => window.removeEventListener('hashchange', lire); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
