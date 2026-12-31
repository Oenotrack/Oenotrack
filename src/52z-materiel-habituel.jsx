/* ============ MATÉRIEL HABITUEL D'UNE OPÉRATION : INTERFACE (0.223.0-alpha.1) ============
   Règles : 16qf-materiel-habituel.js. Une ligne « Matériel habituel » : un bouton par équipement, « Tout cocher » ; elle disparaît quand tout est
   coché. 0.224 : selon le site de la cuve choisie (mhSite). Dans le champ « Équipements utilisés » ; et au-dessus de « Plus de champs » quand ce champ y est rangé (hors : true), seulement tant
   que rien n'est choisi. */
const eqRange = (c, type) => !!c && !c.tout && !!champStd(type, 'equipementIds') && cfVisible(c, 'equipementIds') && champEffectif(c.cfg, c.type, 'equipementIds').vis === 'replie';
function EqHabituel({ catId, date, value, onChange, hors }) {
  const { db, R } = useApp(); const c = useContext(FormCfgCtx); const V = value || []; const sites = mhSites(db, R, c && c.f); const cleS = sites.join(' '); const site = sites.length === 1 ? sites[0] : ''; const M = useMemo(() => materielHabituel(db, catId, date, { sites, R }), [db, R, catId, date, cleS]); const L = M.equips.filter((e) => !V.includes(e.id));
  if (!L.length || (hors ? V.length : !V.length && eqRange(c, c && c.type))) return null; // jamais deux fois la même ligne
  return (<div className="mb-2 flex flex-wrap items-center gap-1.5 text-sm" data-eq-habituel={L.length} data-eq-habituel-site={cleS} data-eq-habituel-hors={hors ? 'oui' : 'non'}>
    {site ? <><span className="text-ink2">Matériel habituel sur ce site :</span></> : sites.length ? <span className="text-ink2">Matériel habituel sur ces sites :</span> : <span className="text-ink2">Matériel habituel :</span>}
    {L.map((e) => <button key={e.id} type="button" className="opr-tog" onClick={() => onChange([...V, e.id])} title={`${e.n} fois sur les ${M.n} dernières`} data-eq-habituel-prendre={e.id}><span aria-hidden="true">＋ </span><span translate="no">{e.nom}</span></button>)}
    {L.length > 1 ? <button type="button" className="linkish" onClick={() => onChange([...V, ...L.map((e) => e.id)])} data-eq-habituel-tout="">Tout cocher</button> : null}
  </div>);
}
// champ « Équipements utilisés » rangé dans « Plus de champs » : la proposition reste visible au-dessus
function EqHabituelHors({ catId, type, f, upd }) {
  const c = useContext(FormCfgCtx); if (!eqRange(c, type)) return null;
  return <EqHabituel catId={catId} date={f.date} value={f.equipementIds} onChange={(v) => upd({ equipementIds: v })} hors />;
}
