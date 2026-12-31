/* ============ CHAMPS « PHOTO », « CONTENANT », « INTRANT » ET REFUS DES LISTES MODIFIÉES SUR PLACE : INTERFACE (0.223.0-alpha.1) ============
   Règles des champs : 16qe-champs-references.js.
   refusSurPlace(r) : appelé par ficheErreur (40) quand aucune fiche ni zone de page n'affiche le refus — une liste des réglages, un tableau
   modifié directement dans la page. Le message, déjà dit en bas de l'écran, s'écrit aussi sous le champ : celui que le refus nomme, sinon le
   dernier champ changé, sinon le champ voisin du bouton touché. Il s'efface à la saisie suivante. Rien n'est refusé de plus. */

/* ---------- contenant, intrant ---------- */
function CpRefChoix({ d, value, onChange }) {
  const { db, R } = useApp(); const V = Array.isArray(value) ? value : []; const T = d.type; const nom = d.label || (T === 'intrant' ? 'Intrant' : 'Contenant');
  const O = useMemo(() => (T === 'intrant' ? cpIntrantsProposes(db, R) : cpContenantsProposes(db)), [db, R, T]); const pris = new Set(V.map((x) => x.id).filter(Boolean));
  const retirer = (i) => onChange(V.filter((_, k) => k !== i)); const ajouter = (id) => { const o = O.find((x) => x.id === id); if (o && !pris.has(id)) onChange([...V, { id: o.id, nom: o.nom }].slice(0, CP_REFS_MAX)); };
  return (<div data-cp-ref={T} data-cp-ref-n={V.length}>
    {V.length ? <div className="mb-1 flex flex-wrap gap-1">{V.map((x, i) => <span key={x.id || i} className="chip" data-cp-ref-choisi={x.id || ''}><span translate="no">{x.nom || x.id}</span> <button type="button" className="linkish" onClick={() => retirer(i)} aria-label={`Retirer ${x.nom || x.id}`}>✕</button></span>)}</div> : null}
    {O.length ? <Combo value="" onChange={(v) => { if (v) ajouter(v); }} options={O.filter((x) => !pris.has(x.id)).map((x) => ({ value: x.id, label: x.nom }))} placeholder={T === 'intrant' ? '＋ Ajouter un intrant…' : '＋ Ajouter un contenant…'} aria-label={nom} />
      : <p className="help">{T === 'intrant' ? 'Aucun intrant enregistré.' : 'Aucun contenant enregistré.'}</p>}
  </div>);
}

/* ---------- photo ---------- */
// le fichier est rangé tout de suite dans ce navigateur ; le document est créé avec l'opération. Une photo choisie puis retirée avant
// d'enregistrer est effacée ; celle d'une opération enregistrée reste parmi ses documents.
function CpPhotoChoix({ d, value, onChange }) {
  const { db, toast } = useApp(); const V = Array.isArray(value) ? value : []; const [busy, setBusy] = useState(false); const [vue, setVue] = useState(null); const der = useRef(V); der.current = V;
  const joint = (id) => (db.docs || []).find((x) => x.id === id) || null;
  const deposer = async (fs) => {
    setBusy(true); const plus = [];
    for (const file of fs) {
      if (!/^image\//i.test(file.type || '')) { toast(`« ${file.name} » n’est pas une image : à joindre avec les documents.`, 'bad'); continue; }
      if (file.size > DOC_MAX) { toast(`« ${file.name} » dépasse ${fmtSize(DOC_MAX)} : non joint.`, 'bad'); continue; }
      if (der.current.length + plus.length >= CP_PHOTOS_MAX) { toast(`Pas plus de ${CP_PHOTOS_MAX} photos dans ce champ.`, 'warn'); break; }
      const id = newDocId(); try { await docPut(id, file); } catch (er) { toast(await docErreurTexte(er, file.name), 'bad'); break; }
      plus.push({ id, nom: gardeNomPropre(file.name), mime: file.type, taille: file.size, date: todayISO(), garde: gardeResume(GARDE_VERDICTS.get(file)), photo: true });
    }
    setBusy(false); if (plus.length) onChange([...der.current, ...plus]);
  };
  const retirer = (x, i) => { if (x.id && !joint(x.id)) docDel(x.id).catch(() => { /* déjà absent */ }); onChange(V.filter((_, k) => k !== i)); };
  return (<div data-cp-photo={V.length}>
    {V.length ? <ul className="mb-2 divide-y divide-[var(--line)] rounded-md border border-line">{V.map((x, i) => <li key={x.id || i} className="flex flex-wrap items-center gap-2 px-3 py-2 text-sm" data-cp-photo-ligne={x.id || ''}>
      {x.id ? <CpPhotoVignette id={x.id} nom={x.nom} onOuvrir={() => setVue(joint(x.id) || { id: x.id, nom: x.nom, mime: x.mime, taille: x.taille, date: x.date, garde: x.garde, cat: 'photo', cible: { type: 'op', id: '' } })} /> : <span aria-hidden="true">📷</span>}
      <span className="min-w-0 truncate" style={{ maxWidth: '100%' }} translate="no">{x.nom}</span>{x.taille ? <span className="text-xs text-ink2">{fmtSize(x.taille)}</span> : null}
      <span className="ml-auto"><Btn size="sm" kind="danger" onClick={() => retirer(x, i)} aria-label={`Retirer ${x.nom}`}>✕</Btn></span></li>)}</ul> : null}
    {V.length < CP_PHOTOS_MAX ? <ZoneDepot onFiles={deposer} busy={busy} accept="image/*" icon="📷" label="Ajouter une photo" inputLabel={d.label || 'Photo'} /> : null}
    {vue ? <DocViewer doc={vue} onClose={() => setVue(null)} locked /> : null}
  </div>);
}
function CpPhotoVignette({ id, nom, onOuvrir }) {
  const [url, setUrl] = useState('');
  useEffect(() => { let mort = false; let u = ''; docGetLocal(id).then((b) => { if (mort || !b) return; u = URL.createObjectURL(b); setUrl(u); }).catch(() => { /* pas sur cet appareil : le nom suffit */ }); return () => { mort = true; if (u) URL.revokeObjectURL(u); }; }, [id]);
  return <button type="button" onClick={onOuvrir} aria-label={`Voir ${nom}`} className="inline-flex h-12 w-12 items-center justify-center overflow-hidden rounded border border-line" data-cp-photo-voir={id}>{url ? <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span aria-hidden="true">📷</span>}</button>;
}

/* ---------- refus d'une liste modifiée sur place ---------- */
const REFUS_PLACE = { dernier: null, clic: null, marque: null, id: 0 }; const REFUS_PLACE_MS = 2000;
const REFUS_PLACE_CTRL = 'input:not([type="hidden"]):not([type="file"]):not([type="checkbox"]):not([type="radio"]):not([type="color"]):not([type="range"]),select,textarea';
function refusPlaceEffacer() {
  const m = REFUS_PLACE.marque; if (!m) return; REFUS_PLACE.marque = null; if (m.noeud.parentNode) m.noeud.parentNode.removeChild(m.noeud);
  m.ctl.removeAttribute('aria-invalid'); if (m.desc) m.ctl.setAttribute('aria-describedby', m.desc); else m.ctl.removeAttribute('aria-describedby');
}
if (typeof document !== 'undefined' && document.addEventListener) {
  const noter = (e) => { const x = e.target; if (x && x.matches && x.matches(CHAMP_CTRL) && !x.matches('button')) REFUS_PLACE.dernier = { el: x, t: Date.now() }; };
  document.addEventListener('change', noter, true); document.addEventListener('focusout', noter, true);
  document.addEventListener('input', (e) => { noter(e); refusPlaceEffacer(); }, true);
  document.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('button'); REFUS_PLACE.clic = b ? { el: b, t: Date.now() } : null; }, true);
}
// champ d'un refus hors d'une fiche : nommé par le refus, sinon changé à l'instant, sinon voisin du bouton touché
function refusPlaceCible(r) {
  const page = document.getElementById('contenu') || document.body; const nomme = r.champ ? ficheChampTrouver(page, r.champ) : null;
  if (nomme && visibleEl(nomme)) { const c = nomme.matches(REFUS_PLACE_CTRL) ? nomme : [...nomme.querySelectorAll(REFUS_PLACE_CTRL)].find((x) => visibleEl(x) && !x.disabled); if (c) return c; }
  const t = Date.now(); const d = REFUS_PLACE.dernier; const recent = d && d.el.isConnected && visibleEl(d.el) && page.contains(d.el); const k = REFUS_PLACE.clic; const clic = k && t - k.t < REFUS_PLACE_MS && page.contains(k.el) ? k : null;
  if (clic) {
    if (!r.champ && !/^＋|ajouter|enregistrer|valider/i.test(clic.el.textContent || '')) return null; // une suppression refusée n'a pas de champ
    let n = clic.el.parentElement; for (let i = 0; n && n !== page && i < 5; i += 1, n = n.parentElement) { const L = [...n.querySelectorAll(REFUS_PLACE_CTRL)].filter((x) => visibleEl(x) && !x.disabled); if (L.length) return recent && L.includes(d.el) ? d.el : L.find((x) => !String(x.value || '').trim()) || L[0]; }
    return null;
  }
  return recent && t - d.t < REFUS_PLACE_MS && d.el.matches(REFUS_PLACE_CTRL) ? d.el : null;
}
// champ posé dans une ligne (cases côte à côte) : le message passe sous la ligne, pas entre deux cases
function refusPlaceApres(c) {
  let n = c; for (let i = 0; i < 3 && n.parentElement && !/^(TD|TH|LABEL|MAIN|FORM|LI)$/.test(n.parentElement.tagName); i += 1) { const g = window.getComputedStyle(n.parentElement); const ligne = /flex/.test(g.display) ? !/^column/.test(g.flexDirection) : /grid/.test(g.display) && g.gridTemplateColumns.split(' ').length > 1; if (!ligne) break; n = n.parentElement; } return n;
}
function refusSurPlace(r) {
  if (typeof document === 'undefined') return; refusPlaceEffacer(); if (r.ok !== false || !r.msg || r.confirmer) return;
  const c = refusPlaceCible(r); if (!c) return; if (c.parentElement && c.parentElement.querySelector('.champ-erreur')) return; // nombre mal écrit : déjà dit sous le champ
  REFUS_PLACE.id += 1; const noeud = document.createElement('span'); noeud.className = 'champ-erreur'; noeud.id = `rsp${REFUS_PLACE.id}`; noeud.setAttribute('data-champ-erreur', ''); noeud.setAttribute('data-refus-place', ''); noeud.textContent = r.msg;
  refusPlaceApres(c).insertAdjacentElement('afterend', noeud); const desc = c.getAttribute('aria-describedby'); c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', [desc, noeud.id].filter(Boolean).join(' '));
  REFUS_PLACE.marque = { ctl: c, noeud, desc };
}
