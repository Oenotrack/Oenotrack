/* ============ PLAN DES POSTES CONTRE LES NUISIBLES DANS UN DOSSIER DE CONTRÔLE (0.224, chantier b) ============
   Moteur : hspDossier (34ma). Dessin lu, sans bouton : lieux, murs, postes avec la couleur et le signe de leur dernier constat à la fin de la
   période. À l'écran du contrôle, dans le dossier imprimé et dans les pages envoyées à un auditeur. */
function HspDossierPlan({ x }) {
  const { db } = useApp(); const plan = x.p; const doc = planDocFond(plan); const url = usePlanImageData(doc); const [tard, setTard] = useState(false); useEffect(() => { const t = setTimeout(() => setTard(true), 4000); return () => clearTimeout(t); }, []);
  const W = 1000; const H = W / planRatio(plan); const v = plan.fondVue || 'plein'; const im = url && v !== 'masque'; const P = (q) => `${q[0] * W},${q[1] * H}`; const C = planCouches(db, plan); const L = [...C.lieux, ...C.zones].filter((f) => lieuDeCle(db, f.cle)); const M = x.marques; const r = 17; const fs = 13;
  const noms = planNoms(L.map((f) => { const c = planPtsCadre(planFormePts(f)); const k = planFormeCentre(f); const G = planFormePts(f); return { id: f.id, nom: lieuDeCle(db, f.cle).nom, x: c.x * W, y: c.y * H, w: c.w * W, h: c.h * H, c: [k[0] * W, k[1] * H], ...(Array.isArray(f.pts) ? { dedans: (a, b) => planDedans(G, [a / W, b / H]) } : {}) }; }).sort((a, b) => a.w * a.h - b.w * b.h), M.map((m) => ({ x: m.c[0] * W - r, y: m.c[1] * H - r, w: r * 2, h: r * 2 })), fs);
  const bas = im ? 1 : Math.min(1, 0.03 + Math.max(0.2, ...planListe(plan, 'formes').map((f) => f.y + f.h), ...planListe(plan, 'murs').flatMap((m) => [m.y1, m.y2]))); // sans image, le vide sous le dernier dessin n'est pas imprimé
  return (<div className="rpt-item" data-hsp-dossier={plan.id} data-hsp-marques={M.length} data-hsp-fond={doc && !url && !tard ? 'attente' : 'pret'}>
    <h4><span>Plan des postes</span>{' — '}<span translate="no">{(db.sites || []).length > 1 ? `${lieuxSiteNom(db, plan.siteId)} · ${plan.nom}` : plan.nom}</span></h4>
    <svg viewBox={`0 0 ${W} ${H * bas}`} width={W} height={H * bas} className="plan-lieux" style={{ width: '100%', height: 'auto' }} role="img" aria-label={`Plan « ${plan.nom || ''} »`}>
      <rect width={W} height={H} fill="var(--surface)" />{im ? <image href={url} width={W} height={H} preserveAspectRatio="none" opacity={v === 'leger' ? 0.22 : 1} /> : null}
      {L.map((f) => <g key={f.id} className="plan-forme" style={{ '--c': planFormeCouleur(db, f) }}><polygon points={planFormePts(f).map(P).join(' ')} style={{ fillOpacity: 0.12, strokeWidth: 1.2 }} /></g>)}
      <PlanTraceSvg p={plan} W={W} H={H} k={1} fond={im && v === 'plein' ? '#fff' : 'var(--surface)'} encre={im && v === 'plein' ? '#1E242B' : 'var(--ink)'} />
      {L.map((f) => { const n = noms[f.id]; return n ? <text key={`n${f.id}`} x={n.x} y={n.y} className="plan-forme-nom" fontSize={fs}>{n.lignes.map((t, i) => <tspan key={i} x={n.x} dy={i ? '1.22em' : 0} translate="no">{`${t} `}</tspan>)}</text> : null; })}
      {M.map((m) => { const [coul, signe] = HSP_ETATS[m.etat] || HSP_ETATS['']; const t = hspRepere(m.x); const [a, b] = [m.c[0] * W, m.c[1] * H]; return (<g key={m.f.id} style={{ '--c': coul }} data-hsp-etat={m.etat}><circle cx={a} cy={b} r={r} className="hsp-rond" /><text x={a} y={b} fontSize={t.length > 4 ? 9 : t.length > 3 ? 11 : 13} className="hsp-num" translate="no">{t.length > 6 ? `${t.slice(0, 5)}…` : t}</text>
        {signe ? <><circle cx={a + r * 0.85} cy={b - r * 0.85} r={r * 0.55} className="hsp-signe" /><text x={a + r * 0.85} y={b - r * 0.85} fontSize={12} className="hsp-signe-t" translate="no">{signe}</text></> : null}</g>); })}
    </svg>
    <p className="muted" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px' }}>{hspLegende(M).map((e) => <span key={e.id} className="inline-flex items-center gap-1.5"><span className="hsp-puce" style={{ background: e.couleur }} aria-hidden="true">{e.signe}</span><span>{e.label}</span><span className="num">{`(${e.n})`}</span></span>)}<span>{`Dernier constat au ${fmtDate(x.fin)}.`}</span></p>
  </div>);
}
function HspDossierPlans({ o }) { const { db } = useApp(); const L = useMemo(() => hspDossier(db, o), [db, o.fin, o.jour]); return L.map((x) => <HspDossierPlan key={x.p.id} x={x} />); } // eslint-disable-line react-hooks/exhaustive-deps
// images de fond attendues avant de fabriquer un PDF (au plus quatre secondes : imprimé sans l'image ensuite)
async function hspFondsPrets(el) { for (let i = 0; i < 40 && el && el.querySelector('[data-hsp-fond="attente"]'); i += 1) await new Promise((r) => setTimeout(r, 100)); }
