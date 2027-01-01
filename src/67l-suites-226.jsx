/* ============ REGISTRES ET CONTRÔLES : SUITES, ÉCRANS (0.226) ============
   Moteur : 25fa-registres-226.js et 27d-suites-226.js. */

/* ---------- heure proposée pour un assemblage, un tirage ou une mise en flacons ----------
   Seulement pour une nouvelle saisie datée d'aujourd'hui, tant que l'heure est vide : rien n'est écrit sans ce geste, et une opération
   déjà enregistrée n'en reçoit jamais d'office (les registres « Coupages » et « Conditionnement » ont une colonne « Heure »). */
const HEURE_PROPOSEE_TYPES = ['assemblage', 'tirage', 'mise'];
function HeureProposee({ type, f, upd, old, lecture }) {
  if (!HEURE_PROPOSEE_TYPES.includes(type) || old || lecture || f.heure || f.date !== todayISO()) return null;
  return (<div className="mb-2 text-sm" data-heure-proposee=""><span className="text-ink2">Heure proposée pour les registres :</span> <Btn size="sm" onClick={() => upd({ heure: heureNow() })} title="Écrit l’heure de maintenant ; vous pouvez la changer ou la retirer." data-heure-prendre="">{`Noter ${heureNow()}`}</Btn></div>);
}

/* ---------- dossier d'un client : certificats de l'exploitation en pièces jointes ---------- */
// rien n'est coché d'office : la personne choisit ce qu'elle remet
function CceCases({ value, onChange }) {
  const { db, setTab } = useApp(); const V = Array.isArray(value) ? value : []; const today = todayISO(); const L = useMemo(() => cceListe(db, today, V), [db, today, V.join('|')]);
  if (!L.length) return <p className="help" data-cce-vide="">Aucun certificat rangé sur la fiche de votre société : pour en joindre un, déposez-le dans Paramètres, Société.</p>;
  return (<div className="card p-3" data-cce={L.length} role="group" aria-label="Certificats de l’exploitation à joindre"><b>Certificats de l’exploitation à joindre</b>
    <ul className="mt-2 space-y-2">{L.map(({ x, fichiers }) => <li key={x.id} data-cce-ligne={x.id} data-cce-coche={V.includes(x.id) ? 'oui' : 'non'} className="flex flex-wrap items-center gap-2"><Check checked={V.includes(x.id)} onChange={(v) => onChange(v ? uniq([...V, x.id]) : V.filter((k) => k !== x.id))} label={fdTypeNom(x.type)} />{[x.organisme, x.numero].filter(Boolean).length ? <span className="text-sm text-ink2" translate="no">{[x.organisme, x.numero].filter(Boolean).join(' · ')}</span> : null}<FdEtatChip x={x} date={today} />{fichiers.length ? null : <Chip tone="warn">sans fichier</Chip>}</li>)}</ul>
    <p className="help mt-2">Les fichiers cochés sont ajoutés à la fin du PDF du dossier. À l’impression directe, imprimez-les à part.</p></div>);
}
// papier : fichiers à ajouter au PDF, lus par pdfJoindre ; écran : ouverture de chaque fichier
function CceJoints({ ids, papier }) {
  const { db } = useApp(); const [doc, setDoc] = useState(null); const L = cceChoisis(db, ids).flatMap((l) => l.fichiers); if (!L.length) return null;
  if (papier) return <div data-pdf-joindre={L.map((d) => d.id).join(' ')} data-pdf-noms={JSON.stringify(L.map((d) => [d.id, docNom(d)]))} />;
  return <div className="no-print mt-2 flex flex-wrap gap-2" data-cce-fichiers={L.length}>{L.map((d) => <Btn key={d.id} size="sm" onClick={() => setDoc(d)}><span aria-hidden="true">📄 </span><span translate="no">{docNom(d)}</span></Btn>)}{doc ? <DocViewer doc={doc} onClose={() => setDoc(null)} /> : null}</div>;
}
// fichiers joints à la fin d'un PDF : pages d'un PDF recopiées, images sur une page ; ce qui n'a pas pu l'être est écrit sur une dernière page et dit
async function pdfJoindre(doc, L, F, units, meta) {
  const ids = uniq((units || []).flatMap((u) => (u.el && u.el.querySelectorAll ? [...u.el.querySelectorAll('[data-pdf-joindre]')] : [])).flatMap((e) => (e.getAttribute('data-pdf-joindre') || '').split(' ')).filter(Boolean)); if (!ids.length) return [];
  const tr = (s) => (typeof traduireAffiche === 'function' && typeof LANGUE === 'string' ? traduireAffiche(s, LANGUE) : s); const rates = []; const noms = new Map(units.flatMap((u) => [...u.el.querySelectorAll('[data-pdf-joindre]')]).flatMap((e) => { try { return JSON.parse(e.getAttribute('data-pdf-noms') || '[]'); } catch (x) { return []; } }));
  for (const id of ids) {
    try {
      const b = await docGet(id); if (!b) throw new Error('absent'); const o = new Uint8Array(await b.arrayBuffer()); const m = auditMimeReel(o);
      if (m === 'application/pdf') { const src = await L.PDFDocument.load(o); (await doc.copyPages(src, src.getPageIndices())).forEach((p) => doc.addPage(p)); }
      else if (m === 'image/png' || m === 'image/jpeg') { const im = m === 'image/png' ? await doc.embedPng(o) : await doc.embedJpg(o); const k = Math.min(1, 539 / im.width, 785 / im.height); const p = doc.addPage([595.28, 841.89]); p.drawImage(im, { x: (595.28 - im.width * k) / 2, y: (841.89 - im.height * k) / 2, width: im.width * k, height: im.height * k }); }
      else throw new Error('format');
    } catch (e) { rates.push(noms.get(id) || id); }
  }
  if (rates.length) {
    const p = doc.addPage([595.28, 841.89]); p.drawText(pdfSafe(tr('Fichiers à remettre à part : ils n’ont pas pu être ajoutés à ce PDF')), { x: 40, y: 790, size: 12, font: F.b });
    rates.slice(0, 40).forEach((n, i) => p.drawText(pdfSafe(`– ${n}`).slice(0, 95), { x: 40, y: 766 - i * 16, size: 10, font: F.r }));
    if (meta && meta.toast) setTimeout(() => meta.toast(`${rates.length} fichier(s) non ajouté(s) au PDF : à remettre à part.`, 'warn'), 1800);
  }
  return rates;
}

/* ---------- bilan par revendication : ventes saisies dans la DRM, rattachées à un lot à la demande ---------- */
function VdlNotice({ c }) {
  const { db } = useApp(); const [ouvert, setOuvert] = useState(false); const V = useMemo(() => vdlVentes(db, c.debut, c.fin), [db, c.debut, c.fin]); const r = sum(V, (v) => v.rattache); const m = sum(V, (v) => v.reste);
  return (<div data-vdl={V.length} data-vdl-rattache={r} data-vdl-reste={m}><Notice tone="info" title="Ventes saisies dans la DRM">
    {!r ? <div>Les ventes de flacons saisies seulement dans la DRM ne sont rattachées à aucun lot : elles ne figurent pas dans ce bilan.</div> : m ? null : <div>Toutes les ventes de flacons saisies dans la DRM sont rattachées à un lot.</div>}
    {r ? <div>{`${fmt(r)} flacon(s) rattaché(s) à un lot et compté(s) dans ce bilan ; ${fmt(m)} hors du bilan.`}</div> : null}
    {V.length ? <div className="mt-2"><Btn size="sm" onClick={() => setOuvert(true)} data-vdl-ouvrir="">Rattacher ces ventes à des lots…</Btn></div> : null}</Notice>
    {ouvert ? <VdlSheet c={c} onClose={() => setOuvert(false)} /> : null}</div>);
}
function VdlSheet({ c, onClose }) {
  const { db } = useApp(); const V = useMemo(() => vdlVentes(db, c.debut, c.fin), [db, c.debut, c.fin]);
  return (<Sheet wide title="Ventes de la DRM rattachées à des lots" sub={<span translate="no">{c.nom}</span>} onClose={onClose} footer={<Btn onClick={onClose}>Fermer</Btn>}><div className="space-y-4" data-vdl-sheet={V.length}>
    <p className="help">Choisissez le lot vendu pour que la vente compte dans sa revendication. La DRM et les stocks ne changent pas. Nombres en flacons de 75 cL, comme dans la DRM.</p>
    {V.map((v) => <VdlVente key={v.cle} v={v} />)}</div></Sheet>);
}
function VdlVente({ v }) {
  const { db, uid } = useApp(); const act = useActFiche(); const suppr = useSupprimer(); const lect = useLectureSeule('registres'); const lots = useMemo(() => vdlLots(db, v), [db, v]); const [f, setF] = useState(''); const [nb, setNb] = useState('');
  const l = lots.find((x) => x.id === f); const ajouter = () => { const r = act((d) => vdlSave(d, { periode: v.periode, produitId: v.produitId, finiId: f, nb }, uid), 'Vente rattachée au lot.'); if (r && r.ok) { setF(''); setNb(''); } };
  return (<div className="card p-3" data-vdl-vente={v.cle}><div className="flex flex-wrap items-center gap-2"><b translate="no">{`${vdlDoc(v.p)} · ${v.produit}`}</b><Chip>{`${fmt(v.nb)} flacon(s) vendu(s)`}</Chip>{v.reste ? <Chip tone="warn">{`${fmt(v.reste)} à rattacher`}</Chip> : <Chip tone="ok">tout est rattaché</Chip>}</div>
    {v.lignes.length ? <ul className="mt-2 space-y-1 text-sm">{v.lignes.map((y) => <li key={y.l.id} className="flex flex-wrap items-center gap-2" data-vdl-ligne={y.l.id}>{y.f ? <span translate="no">{y.f.code}</span> : <span className="text-bad">lot introuvable</span>}<span className="num">{`${fmt(y.nb)} flacons`}</span>{y.nb < num(y.l.nb) ? <Chip tone="warn">{`${fmt(y.l.nb)} saisis, plus que la vente de la DRM`}</Chip> : null}{lect ? null : <Btn size="sm" kind="ghost" onClick={() => suppr('Retirer ce rattachement ?', (d) => vdlRetirer(d, y.l.id), 'Rattachement retiré.')} data-vdl-retirer={y.l.id}>Retirer</Btn>}</li>)}</ul> : null}
    {lect || !v.reste ? null : lots.length ? <div className="mt-3 flex flex-wrap items-end gap-3"><Field label="Lot vendu" champ="finiId"><SI plain value={f} onChange={setF} options={[{ value: '', label: 'Choisir…' }, ...lots.map((x) => ({ value: x.id, label: [x.code, x.designation, x.qualif].filter(Boolean).join(' · ') }))]} aria-label="Lot vendu" data-vdl-lot={v.cle} /></Field>
      <Field label="Flacons" champ="nb"><NI value={nb} onChange={setNb} aria-label="Flacons" data-vdl-nb={v.cle} /></Field><Btn kind="primary" onClick={ajouter} disabled={!f || !hasNum(nb)} data-vdl-ajouter={v.cle}>Rattacher</Btn>
      {l && hasNum(nb) && num(nb) > l.reste ? <p className="w-full text-sm text-warn" data-vdl-depasse="">{`Plus que ce qu’il reste de ce lot à cette date (${fmt(l.reste)} flacons) : vérifiez le lot.`}</p> : null}</div>
      : <p className="help mt-2">Aucun lot fini de ce produit à cette date.</p>}</div>);
}

/* ---------- « Afficher ou cacher » : un registre caché contient des lignes ---------- */
const SCR_P = { mode: 'tout', du: '', au: '' };
// compté pendant les temps morts, toutes campagnes, et seulement pour qui peut ouvrir les Registres → { cle du registre: nombre de lignes }
function useRegistresCachesPleins(A) {
  const { db, R, uid, camp } = useApp(); const ok = moduleAutorise(db, uid, 'registres'); const k = scrCaches(A).map((x) => x.id).join('|');
  const regs = useMemo(() => (ok && k ? k.split('|').map((id) => ({ id })) : []), [k, ok]); const nb = useRegistresNombres(db, R, camp, SCR_P, todayISO(), regs, regs.length > 0);
  return scrPleins(scrCaches(A), regs.length ? nb : {});
}
function StCachesPleins({ L, onVoir }) {
  if (!L.length) return null;
  return (<div className="mb-3" data-structure-pleins={L.length}><Notice tone="info" title={`Registres cachés qui contiennent des lignes (${L.length})`}><div>Rien n’est perdu : ces registres ne sont plus proposés dans la page Registres, mais ils se remplissent toujours.</div>
    <ul className="mt-1 flex flex-wrap gap-2">{L.map((x) => <li key={x.id}><Btn size="sm" onClick={() => onVoir(x)} data-structure-plein={x.id}><span>{x.label}</span><span className="num">{` · ${fmt(x.n)}`}</span></Btn></li>)}</ul></Notice></div>);
}
const StPleinChip = ({ n }) => (n ? <span data-structure-lignes={n}><Chip tone="info">{`contient ${fmt(n)} ligne(s)`}</Chip></span> : null);

/* ---------- Ctrl+P avec une impression ouverte qui n'est pas un rapport (fiche d'enregistrement, plan de cave, histoire d'un lot) ----------
   zone() → { racine, els, o } | null, lue au moment d'imprimer : même feuille que « 🖨 Imprimer » ; o.fait : ce que le bouton note aussi. */
function useCtrlP(zone) { const z = useRef(null); z.current = zone; useEffect(() => rapportOuvrir(() => z.current()), []); }
