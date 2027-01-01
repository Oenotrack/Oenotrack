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
