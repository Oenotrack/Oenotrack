/* ============ ÉLEVAGE MINIMAL À LA MISE, ANCESTRALE, VOLUME À 20 °C, PASTEURISATION EN FLACONS (0.223) ============
   Moteurs : 16wea-elevage-minimal.js, 16wk-cave-pressions-volumes.js. Alertes et aides à la saisie seulement. */

// mise en flacons : durée d'élevage du cahier des charges de l'appellation (texte cité)
function ElevageMiseNotice({ Rd, f }) {
  const { db } = useApp(); const ids = (f.sources || []).map((s) => (Rd.portions[s.portionId] || {}).lotId).filter(Boolean); const L = useMemo(() => elvControle(db, Rd, ids, f.date), [db, Rd, ids.join(' '), f.date]); if (!L.length) return null;
  return L.map((x) => (<div key={`${x.appId}|${x.lotId}`} data-elevage-mise={x.statut}><Notice tone={x.statut === 'avant' ? 'warn' : 'info'} title="Durée d’élevage du cahier des charges">
    <div>{x.msg}</div><div className="text-sm">« <span translate="no">{x.texte}</span> »{x.source ? <>{' '}<LienCdc url={x.source} /></> : null}</div>
    {x.statut === 'rappel' ? <div className="text-sm">Un autre vin de ce cahier n’a pas de durée d’élevage : à vérifier selon le vin mis en flacons.</div> : null}
    {x.autres.map((a, i) => <div key={i} className="text-sm"><span translate="no">{a.pour || x.appellation}</span>{' : '}<span>{`jusqu’au ${fmtDate(a.fin)}`}</span></div>)}
    {x.vente && x.vente > f.date ? <div className="text-sm">{`Mise en marché à partir du ${fmtDate(x.vente)}.`}</div> : null}
    {x.reste ? <div className="text-sm text-ink2">Certains cahiers comptent aussi le temps passé en flacons : à vérifier auprès de votre organisme de contrôle. Rappel seulement.</div> : null}
  </Notice></div>));
}

// tirage par méthode ancestrale : sucres restants → pression attendue
function AncestralePression({ Rd, f, upd, lecture }) {
  const { db } = useApp(); const P = useMemo(() => ancSucresSources(db, Rd, f.sources, f.date), [db, Rd, f.sources, f.date]); const c = ancCalcul(f, P);
  return (<div className="space-y-2" data-ancestrale=""><G><Field label="Sucres restants à la mise (g/L)" champ="ancSucres" help={P ? <span>{`Dernière analyse (${fmtDate(P.date)}) : ${fmt(P.v, 1)} g/L.`}</span> : 'Analyse du moût en fermentation, juste avant la mise en flacons.'}><NI value={f.ancSucres || ''} onChange={(v) => upd({ ancSucres: v })} disabled={lecture} placeholder={P ? fmt(P.v, 1) : ''} aria-label="Sucres restants à la mise (g/L)" /></Field>
    <Field label="Sucres gardés dans le vin fini (g/L)" champ="ancGardes" help="Vide : tout le sucre fermente en flacons."><NI value={f.ancGardes || ''} onChange={(v) => upd({ ancGardes: v })} disabled={lecture} aria-label="Sucres gardés dans le vin fini (g/L)" /></Field></G>
    {c ? <div data-ancestrale-pression={c.bar}><Notice tone={c.alertes.length ? 'warn' : 'info'} title="Pression attendue"><div>{`Environ ${fmt(c.bar, 1)} bar à 20 °C, à raison de ${TIRAGE_GL_PAR_BAR} g/L de sucre par bar (même règle que le point de tirage, à vérifier).`}</div>{c.alertes.map((a, i) => <div key={i} data-ancestrale-alerte={a.type}>{a.msg}</div>)}</Notice></div> : null}</div>);
}

// jaugeage : volume ramené à 20 °C (case décochée au départ) ; volL : volume mesuré ; reception (0.224) : volume reçu, mesuré dans la cuve
function JaugeTempChamps({ f, upd, stockL, volL, lecture, reception }) {
  const { db } = useApp(); const coef = hasNum(f.jtCoef) ? num(f.jtCoef) : jaugeCoef(db); const ok = f.jt20 && hasNum(volL) && num(volL) > 0 && hasNum(f.jtTempC); const v = ok ? jaugeA20(volL, f.jtTempC, coef) : null;
  return (<div className="space-y-2" data-jauge-20={f.jt20 ? 'oui' : 'non'}><Check checked={!!f.jt20} disabled={lecture} onChange={(x) => upd({ jt20: x })} label="Ramener le volume à 20 °C" />
    {reception && f.jt20 ? <p className="help">À cocher seulement si le volume a été mesuré dans la cuve, au jaugeage. La même température vaut pour toute la réception.</p> : null}
    {f.jt20 ? <G><Field label="Température du vin (°C)" champ="jtTempC" help={<span>{`Dilatation du vin : ${coefTexte(coef, '%')} par degré — ordre de grandeur, à vérifier (réglable dans Paramètres › Calculs œnologiques).`}</span>}><NI value={f.jtTempC || ''} onChange={(x) => upd({ jtTempC: x })} disabled={lecture} aria-label="Température du vin (°C)" /></Field>
      <div className="self-center text-sm" data-jauge-corrige="">{v !== null ? <><div>{`Mesuré : ${fmtL(volL)} → ramené à 20 °C : ${fmtL(v)}`}</div>{stockL !== null && stockL !== undefined ? <div className="text-ink2">{`Écart avec le stock : ${fmtL(v - stockL)}`}</div> : null}</> : <span className="text-ink2">Le volume corrigé remplace le volume mesuré ; les deux sont gardés.</span>}</div></G> : null}</div>);
}
// Paramètres › Calculs œnologiques
const JaugeCoefCard = () => <Sec title="Volumes jaugés" className="mb-4" data-jauge-coef-carte=""><div className="grid3"><CoefReglage label="Dilatation du vin par degré (%)" k="jaugeCoef20" help="Sert seulement quand « Ramener le volume à 20 °C » est coché dans un jaugeage. 0,025 % : ordre de grandeur pour un vin à 12 % vol, à vérifier." /></div></Sec>;

const pasteurOption = (o) => ({ value: o.value, label: o.fini ? `${o.code} · ${fmt(o.nb)} flacons finis` : `${o.code} · ${fmt(o.nb)} flacons en cave` });
// étape de cave « Pasteurisation en flacons » : lots finis (mis ou dégorgés) ou lots en cave
function PasteurCorps({ db, Rd, f, upd, type, lecture, autres }) {
  const O = useMemo(() => pasteurCibles(db, Rd, f.date, f.lotId), [db, Rd, f.date, f.lotId]); const c = pasteurCible(f.lotId); const x = c.finiId ? finiDe(db, c.finiId) : null; const F = x ? (x.formats || []).filter((y) => y && y.format) : [];
  return (<><G><CF k="date" label="Date"><DI value={f.date} onChange={(v) => upd({ date: v })} /></CF><CF k="lotId" label="Flacons"><SI value={f.lotId || ''} onChange={(v) => upd({ lotId: v, nb: '', format: '', deStade: '', dePlace: '', deRangChoix: '', newStade: '' })} placeholder="Lot de flacons…" options={O.map(pasteurOption)} aria-label="Lot de flacons" /></CF></G>
    {x ? <G><Field label="Nombre de flacons" champ="nb" help={`Laisser vide : tous les flacons concernés (${fmt(Math.round(finiStockTotal(db, x, f.date)))}).`}><NI entier value={f.nb || ''} onChange={(v) => upd({ nb: v })} disabled={lecture} aria-label="Nombre de flacons" /></Field>{F.length > 1 ? <Field label="Format des flacons" champ="format"><SI plain value={f.format || ''} onChange={(v) => upd({ format: v })} options={[{ value: '', label: 'Tous les formats' }, ...F.map((y) => ({ value: y.format, label: (tirageFormat(y.format) || {}).label || y.format }))]} aria-label="Format des flacons" /></Field> : null}</G>
      : <BtChamps db={db} Rd={Rd} type={type} f={f} upd={upd} avec={{ nb: true, format: true, deStade: true, dePlace: true, deRang: true }} lecture={lecture} />}
    {autres}</>);
}
function FiniPasteurTexte({ fini }) {
  const { db } = useApp(); const L = pasteurDuFini(db, fini); if (!L.length) return null;
  return <div className="mb-5 grid gap-1 text-sm" data-fini-pasteur={L.length}>{L.map((o) => <div key={o.id} className="flex flex-wrap items-center gap-2"><Chip tone="info">Pasteurisation</Chip><span>{fmtDate(o.date)}</span><span>{hasNum(o.nb) ? `${fmt(o.nb)} flacons` : 'Tous les flacons'}</span>{(o.champs || []).filter((c) => c && champValeurTexte(c)).map((c) => <span key={c.id} className="text-ink2"><span>{c.label}</span>{` : ${champValeurTexte(c)}`}</span>)}</div>)}</div>;
}
