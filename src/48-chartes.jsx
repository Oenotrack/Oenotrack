/* ============ THÈMES : choix (toute l'équipe, soi, cet appareil), personnalisation, mode clair / sombre ============
   0.207.0-alpha.1 : neuf thèmes ; moteur 10e-themes.js, données générées 10d-chartes-donnees.js (tools/chartes.py). */
const themeAppareilLire = () => { try { const x = JSON.parse(window.localStorage.getItem(THEME_APPAREIL_CLE) || 'null'); return x && x.id ? themeNorm(x) : null; } catch (e) { return null; } };
function themeAppareilEcrire(t) { try { if (t) window.localStorage.setItem(THEME_APPAREIL_CLE, JSON.stringify(themeNorm(t))); else window.localStorage.removeItem(THEME_APPAREIL_CLE); } catch (e) { /* stockage indisponible */ } }
// pose le thème sur la page : charte, mode, bandeau clair ou foncé, et feuille de style des couleurs personnalisées
function themePoser(A, mode) {
  const el = document.documentElement; const css = themeCss(A.theme, A.equipe, mode); const id = 'oenotrack-theme-perso';
  el.setAttribute('data-charte', A.theme.id); el.setAttribute('data-mode', mode); el.setAttribute('data-band', themePalette(A.theme, mode).bande); el.style.colorScheme = mode;
  let s = document.getElementById(id); if (!css) { if (s) s.remove(); el.removeAttribute('data-theme-perso'); return; }
  if (!s) { s = document.createElement('style'); s.id = id; document.head.appendChild(s); } if (s.textContent !== css) s.textContent = css; el.setAttribute('data-theme-perso', '');
}
function CharteMini({ t, mode }) {
  const c = charteDef(t.id); const a = themePalette(t, mode); const cep = c.cepages; const f = themePolices(t); const clair = a.bande === 'light'; const taille = themeTaille(t);
  return (
    <div className="charte-mini" aria-hidden="true" translate="no" style={{ background: a.bg, fontFamily: f.body }}>
      <div className="m-band" style={{ background: clair ? (t.couleurs && t.couleurs.bandeau ? a.band1 : a.surface) : `linear-gradient(135deg,${a.band1},${a.band2})`, color: clair ? a.ink : a.bandInk, borderBottom: `2px solid ${clair ? a.gold : a.bandBorder}` }}><span>Œno<span style={{ color: clair ? a.accent : a.bandGold }}>track</span></span></div>
      <div className="m-body">
        <div className="m-card" style={{ background: a.surface, border: `1px solid ${a.line}`, color: a.ink, borderRadius: c.r, fontSize: 10 * taille }}>
          <span style={{ fontWeight: 700 }}>199,35 hL</span><span style={{ color: a.ink2 }}>en cuverie</span>
          <span className="m-btn" style={{ background: a.accent, color: a.accentInk, borderRadius: c.r, fontSize: 10 * taille }}>Action</span>
        </div>
        {['chard', 'pn', 'pm'].map((k, i) => (
          <div key={k} className="m-tank" style={{ borderColor: a.ink2, background: a.surface }}><i style={{ display: 'block', height: `${[70, 48, 30][i]}%`, background: cep[k] }} /></div>
        ))}
      </div>
    </div>
  );
}
const THEME_CIBLES = { equipe: 'Toute l’équipe', moi: 'Moi, sur tous mes appareils', appareil: 'Cet appareil seulement' };
// cible choisie, thème de cette cible et enregistrement (équipe : réglages techniques ; moi : identifiants ; appareil : toujours)
function useThemeCible() {
  const { db, act, uid, secu, themeAct, setThemeApp, toast } = useApp(); const lect = useLectureSeule('technique');
  const cibles = [...(lect ? [] : ['equipe']), ...(secu && uid ? ['moi'] : []), 'appareil'];
  const [cible, setCible] = useState(() => { const s = themeAct.source === 'personne' ? 'moi' : themeAct.source; return cibles.includes(s) ? s : cibles[0]; });
  const poser = (t, msg, c = cible) => {
    if (c === 'appareil') { setThemeApp(t ? themeNorm(t) : null); if (msg) toast(msg); return { ok: true }; }
    return act((d) => (c === 'equipe' ? themeEquipeSet(d, t, uid) : themeChoixSet(d, uid, t)), msg);
  };
  const courant = cible === 'equipe' ? themeAct.equipe : cible === 'moi' ? (themeChoixDe(db, uid) || themeAct.equipe) : (themeAct.source === 'appareil' ? themeAct.theme : (themeChoixDe(db, uid) || themeAct.equipe));
  return { cibles, cible, setCible, poser, courant };
}
function ChartePicker() {
  const { mode, setTheme, theme, themeAct } = useApp(); const C = useThemeCible(); const cur = C.courant.id; const [perso, setPerso] = useState(null);
  const pick = (c, m) => { C.poser({ id: c.id }, `Thème « ${c.nom} » appliqué.`); if (m) setTheme(m); };
  return (
    <div className="space-y-3" data-themes="">
      {C.cibles.length > 1 ? <Group label="Pour qui ?"><div className="flex flex-wrap gap-2" role="group" aria-label="Pour qui ?">{C.cibles.map((k) => <Btn key={k} kind={C.cible === k ? 'primary' : undefined} aria-pressed={C.cible === k} onClick={() => { C.setCible(k); setPerso(null); }} data-theme-cible={k}>{THEME_CIBLES[k]}</Btn>)}</div>
        <span className="help block">{C.cible === 'equipe' ? 'Le thème de la maison : chacun le voit, sauf s’il a choisi le sien. Les documents imprimés le suivent toujours.' : C.cible === 'moi' ? 'Votre thème vous suit sur vos appareils. Les autres ne le voient pas.' : 'Pour une tablette du quai ou un écran de cave : tous ceux qui se servent de cet appareil voient ce thème.'}</span></Group> : null}
      {themeAct.source !== 'equipe' ? <div className="flex flex-wrap items-center gap-2 text-sm" data-theme-source={themeAct.source}><span>{themeAct.source === 'appareil' ? 'Cet appareil a son propre thème :' : 'Vous avez votre propre thème :'}</span> <b translate="no">{themeNom(themeAct.theme)}</b>
        <Btn size="sm" onClick={() => C.poser(null, 'Thème de l’équipe repris.', themeAct.source === 'appareil' ? 'appareil' : 'moi')} data-theme-equipe="">Reprendre le thème de l’équipe</Btn></div> : null}
      <div className="charte-grid" role="group" aria-label="Thèmes">
        {CHARTES.map((c) => { const ici = cur === c.id; const t = ici ? C.courant : { id: c.id }; return (
          <div key={c.id} className="charte-card" aria-current={ici ? 'true' : undefined} data-theme-carte={c.id}>
            <button type="button" className="charte-pick" aria-pressed={ici} onClick={() => { if (!ici) pick(c); }} title={`Appliquer « ${c.nom} »`}>
              <CharteMini t={t} mode={mode} />
              <span><b translate="no">{c.nom}</b>{ici ? ' ✓' : ''}{ici && themeEstPerso(C.courant) ? <Chip tone="info" className="ml-1">personnalisé</Chip> : null}</span>
              <span className="text-xs text-ink2">{c.sous}</span>
              <span className="text-xs">{c.desc}</span>
            </button>
            <div className="charte-modes" role="group" aria-label={`Mode pour ${c.nom}`}>
              {[['light', '☀ Clair'], ['dark', '☾ Sombre']].map(([m, l]) => <button key={m} type="button" className={cx('btn btn-sm', ici && theme === m && 'btn-primary')} aria-pressed={ici && theme === m} onClick={() => { if (ici) setTheme(m); else pick(c, m); }}>{l}</button>)}
              {ici ? <Btn size="sm" onClick={() => setPerso(perso ? null : C.cible)} aria-expanded={!!perso} data-theme-personnaliser="">✎ Personnaliser</Btn> : null}
            </div>
          </div>); })}
      </div>
      {perso === C.cible ? <ThemePerso key={`${C.cible}-${cur}`} C={C} onFin={() => setPerso(null)} /> : null}
    </div>
  );
}
// couleurs franches du logo de l'exploitation, lues sur l'appareil dans une petite image
function useCouleursLogo(url) {
  const [L, setL] = useState([]);
  useEffect(() => { let vivant = true; if (!url) { setL([]); return undefined; } const im = new Image(); im.onload = () => { try { const n = 48; const c = document.createElement('canvas'); c.width = n; c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, n, n); if (vivant) setL(themeCouleursLogo(x.getImageData(0, 0, n, n).data)); } catch (e) { /* image illisible : aucune proposition */ } }; im.src = url; return () => { vivant = false; }; }, [url]);
  return L;
}
function ThemePerso({ C, onFin }) {
  const { db } = useApp(); const [f, setF] = useState(() => ({ ...C.courant, couleurs: { ...(C.courant.couleurs || {}) } })); const base = charteDef(f.id); const p0 = themePalette({ id: f.id }, 'light'); const ref = useRef(null);
  const logoUrl = (db.entreprise || {}).logo; const [logo, setLogo] = useState(themeLogoVoulu(db)); const duLogo = useCouleursLogo(logoUrl); const equipe = C.cible === 'equipe';
  const origine = { principale: p0.accent, bandeau: p0.band1, filet: p0.gold, fond: p0.bg }; const corr = themeCorrections(f);
  useEffect(() => { if (ref.current && ref.current.scrollIntoView) ref.current.scrollIntoView({ block: 'nearest' }); }, []);
  const coul = (k, v) => setF((x) => { const c = { ...x.couleurs }; if (v) c[k] = v; else delete c[k]; return { ...x, couleurs: c }; });
  const enregistrer = () => { const r = C.poser({ ...f, ...(equipe ? { logo: logo && !!logoUrl } : {}) }, 'Thème personnalisé enregistré.'); if (r && r.ok) onFin(); };
  return (
    <div className="card space-y-4 p-4" ref={ref} data-theme-perso-form="">
      <div className="flex flex-wrap items-center gap-2"><h4 className="m-0 font-semibold">Personnaliser</h4><b translate="no">{base.nom}</b><span className="text-sm text-ink2">{THEME_CIBLES[C.cible]}</span></div>
      <div className="grid gap-3 sm:grid-cols-2"><CharteMini t={f} mode="light" /><CharteMini t={f} mode="dark" /></div>
      <div className="grid gap-3 sm:grid-cols-2">{THEME_COULEURS.map(([k, l]) => (
        <Group key={k} label={l}><span className="flex flex-wrap items-center gap-2">
          <input type="color" className="theme-couleur" value={(f.couleurs[k] || origine[k]).toLowerCase()} onChange={(e) => coul(k, themeHex(e.target.value))} aria-label={l} data-theme-couleur={k} />
          {duLogo.map((h) => <button key={h} type="button" className="theme-pastille" style={{ background: h }} onClick={() => coul(k, h)} aria-label="Couleur de votre logo" title="Couleur de votre logo" data-theme-logo-couleur={k} />)}
          {f.couleurs[k] ? <button type="button" className="linkish text-sm" onClick={() => coul(k, '')} data-theme-couleur-origine={k}>Couleur du thème</button> : <span className="text-sm text-ink2">couleur du thème</span>}</span></Group>))}</div>
      {corr.length ? <Notice tone="info"><span data-theme-corrige={corr.map((c) => c.cle).join(' ')}>Pour que les textes restent lisibles, une couleur est rendue un peu plus claire ou plus foncée.</span></Notice> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Police du texte"><ListeSelect className="inp" value={f.police || ''} onChange={(e) => setF({ ...f, police: e.target.value })} aria-label="Police du texte"><option value="">Celle du thème</option>{THEME_POLICES.map(([id, nom]) => <option key={id} value={id}>{nom}</option>)}</ListeSelect></Field>
        <Group label="Taille du texte"><div className="flex flex-wrap gap-2" role="group" aria-label="Taille du texte">{THEME_TAILLES.map(([id, nom]) => { const on = (f.taille || base.taille) === id; return <Btn key={id} kind={on ? 'primary' : undefined} aria-pressed={on} onClick={() => setF({ ...f, taille: id })} data-theme-taille={id}>{nom}</Btn>; })}</div></Group></div>
      {equipe ? <div><span data-theme-logo=""><Check checked={logo && !!logoUrl} disabled={!logoUrl} onChange={setLogo} label="Montrer le logo de l’exploitation dans le bandeau" /></span>{logoUrl ? null : <span className="help block">Ajoutez d’abord votre logo dans Paramètres › Identité de la société.</span>}</div> : null}
      <div className="flex flex-wrap gap-2"><Btn kind="primary" onClick={enregistrer} data-theme-enregistrer="">Enregistrer</Btn><Btn onClick={onFin}>Annuler</Btn>
        <Btn kind="ghost" onClick={() => setF({ id: f.id, couleurs: {} })} data-theme-origine="">↺ Thème d’origine</Btn></div>
    </div>
  );
}
function ModePicker() {
  const { theme, setTheme } = useApp();
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">{[['auto', 'Automatique (comme l’appareil)'], ['light', '☀ Clair'], ['dark', '☾ Sombre']].map(([k, l]) => <Btn key={k} kind={theme === k ? 'primary' : undefined} aria-pressed={theme === k} onClick={() => setTheme(k)}>{l}</Btn>)}</div>
      <div className="help">Réglage de cet appareil. Tous les thèmes existent en clair et en sombre : le sombre repose les yeux en cave peu éclairée, le clair reste plus lisible au bureau ou en plein jour.</div>
    </div>
  );
}
function ApparenceSheet({ onClose }) {
  return (
    <Sheet wide title="Thème" sub="Couleurs, écriture et mode clair ou sombre." onClose={onClose} footer={<Btn kind="primary" onClick={onClose}>Fermer</Btn>}>
      <div className="space-y-5"><ChartePicker /><Group label="Mode d’affichage"><ModePicker /></Group></div>
    </Sheet>
  );
}
