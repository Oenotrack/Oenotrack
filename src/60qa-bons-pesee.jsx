/* ============ BONS DE PESÉE (0.226) : plusieurs parcelles sur un bon, n° proposé, ticket sur étiquette ou rouleau, réglage ============
   Moteur : 19f-bons-pesee.js. Le formulaire est PeseeForm (60b-pressoir), les aperçus de tickets BonPesee et TicketsSheet (60q). */

/* ---------- n° de bon déjà porté par une autre livraison : dit sous le champ, jamais refusé ---------- */
function BonDejaAvis({ db, date, refBon, apporteurId, pesee, id, vente }) {
  const x = useMemo(() => bonDejaPris(db, { id, date, ref: refBon, apporteurId, pesee, ...(vente ? { type: 'apport', ...vente } : {}) }), [db, id, date, refBon, apporteurId, JSON.stringify(vente || 0)]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!x) return null;
  return <p className="mt-1 text-sm text-warn" role="status" data-bon-deja={x.id}>{estVenteRaisins(x) ? `Ce n° est déjà celui d’une vente de raisins du ${fmtDate(x.date)} : à vérifier.` : `Ce n° est déjà celui de la pesée n° ${regNum(x) || '?'} du ${fmtDate(x.date)} : à vérifier.`}</p>;
}
// la date change de campagne : le n° proposé et jamais touché est proposé de nouveau
function useBonPropose(actif, db, f, setF) {
  const camp = useRef(bonCampagne(f.date)); const c = bonCampagne(f.date);
  useEffect(() => { if (!actif || !c || camp.current === c) return; camp.current = c; if (!f.refAuto || f.ref !== f.refAuto) return; const n = bonPropose(db, f.date); setF((x) => ({ ...x, ref: n, refAuto: n })); }, [c]); // eslint-disable-line react-hooks/exhaustive-deps
}

/* ---------- plusieurs parcelles sur le même bon (nouvelle pesée) ---------- */
function BonParcelles({ f, setF, appsL }) {
  const { db } = useApp(); const L = f.bonLignes || []; const R = bonRepartir(f); const pct = f.bonMode === 'pct'; const cep = useMemo(() => opts(db, 'cepages'), [db]); const n = useRef(0);
  const poser = (i, p) => setF((x) => ({ ...x, bonLignes: (x.bonLignes || []).map((l, j) => (j === i ? { ...l, ...p } : l)) }));
  const ajouter = () => setF((x) => { n.current += 1; return { ...x, bonLignes: [...(x.bonLignes || []), bonLigneNeuve(x, `${Date.now()}-${n.current}`)] }; });
  const mode = (m) => setF((x) => { const net = bonNet(x); if (m === (x.bonMode === 'pct' ? 'pct' : 'kg')) return x; // les quantités déjà saisies sont converties
    return { ...x, bonMode: m, bonLignes: (x.bonLignes || []).map((l) => ({ ...l, val: !hasNum(l.val) || !(net > 0) ? '' : String(m === 'pct' ? r2((num(l.val) / net) * 100) : Math.round((num(l.val) * net) / 100)) })) }; });
  if (!L.length) return <div><Btn size="sm" onClick={ajouter} title="Un seul chargement, pesé une fois, avec les raisins de plusieurs parcelles" data-bon-ajouter="">＋ Autre parcelle sur ce bon</Btn></div>;
  return (
    <div className="card space-y-3 p-3" data-bon-parcelles={L.length} data-champ="bonLignes">
      <div className="flex flex-wrap items-center gap-2"><b>{`${L.length + 1} parcelles sur ce bon`}</b>
        <span className="ml-auto inline-flex gap-1" role="group" aria-label="Répartition du poids">{[['kg', 'En kilos'], ['pct', 'En %']].map(([k, t]) => <Btn key={k} size="sm" kind={(pct ? 'pct' : 'kg') === k ? 'primary' : undefined} aria-pressed={(pct ? 'pct' : 'kg') === k} onClick={() => mode(k)} data-bon-mode={k}>{t}</Btn>)}</span></div>
      <p className="text-sm" data-bon-premier={R.premier}><span>Première parcelle (ci-dessus) :</span> <b className="num">{kgTxt(Math.max(0, R.premier))}</b>{R.net > 0 ? <span className="text-ink2">{` / ${kgTxt(R.net)}`}</span> : <span className="text-ink2"> — indiquez d’abord le poids.</span>}</p>
      {L.map((l, i) => { const pc = (db.parcelles || []).find((x) => x && x.id === l.parcelleId); const al = bonLigneAlertes(db, f, i);
        return (<div key={l.cle} className="space-y-2 border-t border-line pt-3" data-bon-ligne={i}>
          <div className="flex items-center gap-2"><b className="text-sm"><span>Parcelle</span>{' '}<span>{i + 2}</span></b><span className="num text-sm text-ink2">{pct && R.kg[i] > 0 ? kgTxt(R.kg[i]) : ''}</span><Btn size="sm" kind="ghost" className="ml-auto" onClick={() => setF((x) => ({ ...x, bonLignes: x.bonLignes.filter((_, j) => j !== i) }))} aria-label={`Retirer la parcelle ${i + 2}`} data-bon-retirer={i}>✕</Btn></div>
          <G n={3}><Field label="Parcelle" champ={`bonLignes.${i}.parcelleId`}><ParcelleSelect value={l.parcelleId} apporteurId={f.apporteurId} preset={{ cruId: l.cruId, cepageId: l.cepageId, apporteurId: f.apporteurId, appellationId: l.appellationId || '' }} onChange={(v) => { const p = (db.parcelles || []).find((x) => x && x.id === v); poser(i, { parcelleId: v, ...(p ? { cruId: p.cruId || l.cruId, ...(p.appellationId ? { appellationId: p.appellationId } : {}), ...peseeParcellePatch(p) } : {}) }); }} /></Field>
            <Field label="Cru (village)" champ={`bonLignes.${i}.cruId`}><CruSelect value={l.cruId} onChange={(v) => poser(i, { cruId: v })} /></Field>
            <Field label={pct ? 'Part du bon (%)' : 'Poids (kg)'} champ={`bonLignes.${i}.val`}><NI value={l.val} unite={pct ? '%' : 'kg'} onChange={(v) => poser(i, { val: v })} aria-label={`${pct ? 'Part' : 'Poids'} de la parcelle ${i + 2}`} data-bon-val={i} /></Field></G>
          <G n={3}><Field label="Cépage" champ={`bonLignes.${i}.cepageId`}><CepagePeseeSelect f={l} upd={(p) => poser(i, p)} options={cep} parcelle={pc} aria-label={`Cépage de la parcelle ${i + 2}`} /></Field>
            <Field label="Revendication" champ={`bonLignes.${i}.qualifId`}><SI value={l.qualifId} onChange={(v) => poser(i, { qualifId: v })} options={qualifOptions(db, l.qualifId)} aria-label={`Revendication de la parcelle ${i + 2}`} /></Field>
            {appsL.length > 1 ? <Field label="Appellation" champ={`bonLignes.${i}.appellationId`}><SI plain value={l.appellationId || ''} onChange={(v) => poser(i, { appellationId: v })} options={[{ value: '', label: 'Non précisée' }, ...appsL.map((a) => ({ value: a.id, label: a.label, donnee: true }))]} aria-label={`Appellation de la parcelle ${i + 2}`} /></Field>
              : <Field label="Mention, lieu-dit (facultatif)" champ={`bonLignes.${i}.mention`}><TI value={l.mention} onChange={(v) => poser(i, { mention: v })} aria-label={`Mention de la parcelle ${i + 2}`} /></Field>}</G>
          {appsL.length > 1 ? <Field label="Mention, lieu-dit (facultatif)" champ={`bonLignes.${i}.mention`}><TI value={l.mention} onChange={(v) => poser(i, { mention: v })} aria-label={`Mention de la parcelle ${i + 2}`} /></Field> : null}
          <VendeurBioNotice L={[{ pid: f.apporteurId, qualifId: l.qualifId }]} date={f.date} />
          {al.map((m) => <Notice key={m} tone="warn">{m}</Notice>)}
        </div>); })}
      <div className="flex flex-wrap items-center gap-2"><Btn size="sm" disabled={L.length >= BON_LIGNES_MAX - 1} onClick={ajouter} data-bon-ajouter="">＋ Autre parcelle sur ce bon</Btn></div>
      <p className="help">Une pesée est inscrite au registre pour chaque parcelle, sous le même n° de bon ; un seul ticket s’imprime. L’état sanitaire, le TAP et les autres relevés sont repris pour toutes.</p>
    </div>
  );
}
// pesée enregistrée qui fait partie d'un bon de plusieurs parcelles
function BonAvis({ o }) {
  const { db } = useApp(); const b = bonDe(o); if (!b) return null; const L = bonPesees(db, o); const e = bonEcart(db, o);
  return (<div data-bon-avis={L.length}><Notice tone={e ? 'warn' : 'info'} title={`Bon de ${b.nb} parcelles : pesées n° ${bonNums(L)}`}>
    <span>{hasNum(b.brutKg) && hasNum(b.tareKg) ? `Chargement pesé : ${kgTxt(b.brutKg)} brut − ${kgTxt(b.tareKg)} de tare = ${kgTxt(b.kg)}.` : `Chargement pesé : ${kgTxt(b.kg)}.`}</span>{' '}<span>La date, l’heure, l’apporteur, le n° de bon, la balance et le site changent sur toutes ses pesées.</span>
    {e ? <> <b data-bon-ecart={e}>{`Ses pesées ne font plus ce poids : ${kgTxt(Math.abs(e))} d’écart.`}</b></> : null}</Notice></div>);
}
// registre : n° du bon sous le n° de la pesée
const BonRang = ({ o }) => { const b = bonDe(o); return b ? <span className="block text-xs text-ink2 whitespace-nowrap" title={`Bon de ${b.nb} parcelles`} data-bon-rang={o.id}>{o.ref ? <><span>bon</span>{' '}<span translate="no">{o.ref}</span>{' · '}</> : null}<span className="num">{`${b.rang}/${b.nb}`}</span></span> : null; };
// n° de bon donnés à plusieurs livraisons (deux appareils hors ligne, faute de frappe)
function BonsDoublonsAvis({ annee, onOuvrir }) {
  const { db } = useApp(); const sit = useSites(); const L = useMemo(() => bonsDoublons(db, annee), [db, annee]); if (!L.length) return null;
  return (<div className="mb-3" data-bons-doublons={L.length}><Notice tone="warn" title="N° de bon en double"><ul className="space-y-1">{L.slice(0, 12).map((x) => <li key={bonCle(x.ref)} className="flex flex-wrap items-center gap-2"><b translate="no">{x.ref}</b>
    {x.ops.slice(0, 6).map((o) => (estVenteRaisins(o) || !sit.vu('pesee', o) ? <span key={o.id}>{estVenteRaisins(o) ? `vente de raisins du ${fmtDate(o.date)}` : `pesée n° ${regNum(o) || '?'} du ${fmtDate(o.date)}`}</span> : <button key={o.id} type="button" className="linkish" onClick={() => onOuvrir(o.id)} data-bon-doublon={o.id}>{`pesée n° ${regNum(o) || '?'} du ${fmtDate(o.date)}`}</button>))}</li>)}</ul>
    <p className="mt-1">Changez le n° de l’une des livraisons, ou laissez-les ainsi si c’est voulu.</p></Notice></div>);
}

/* ---------- réglage : n° de bon proposé (Pressoir › Réglages) ---------- */
function BonsReglageSec() {
  const { db, defaultDate } = useApp(); const act = useActFiche(); const droits = usePressoirDroits(); const g = bonReglage(db); const [f, setF] = useState(null); const v = f || { mode: g.mode, prefixe: g.prefixe, chiffres: String(g.chiffres) }; const prochain = bonPropose(db, defaultDate);
  const ok = () => { const r = act((d) => bonReglageSet(d, v), 'N° des bons de pesée réglés.'); if (r && r.ok) setF(null); };
  return (<Sec title="N° des bons de pesée"><div className="space-y-3" data-bons-reglage={g.mode}>
    <G n={3}><Field label="Proposer le n° suivant"><SI value={v.mode} onChange={(x) => setF({ ...v, mode: x })} disabled={!droits.params} options={BON_MODES.map(([value, label]) => ({ value, label }))} aria-label="Proposer le n° suivant" data-bons-mode="" /></Field>
      <Field label="Avant le numéro" champ="bonPrefixe"><TI value={v.prefixe} onChange={(x) => setF({ ...v, prefixe: x })} disabled={!droits.params} maxLength={12} aria-label="Avant le numéro" data-bons-prefixe="" /></Field>
      <Field label="Nombre de chiffres" champ="bonChiffres"><NI entier value={v.chiffres} onChange={(x) => setF({ ...v, chiffres: x })} disabled={!droits.params} aria-label="Nombre de chiffres" data-bons-chiffres="" /></Field></G>
    {f ? <div className="flex gap-2"><Btn kind="primary" onClick={ok} data-bons-ok="">Enregistrer</Btn><Btn onClick={() => setF(null)}>Annuler</Btn></div> : null}
    <p className="text-sm" data-bons-prochain={prochain}>{prochain ? <><span>Prochain n° proposé :</span>{' '}<b translate="no">{prochain}</b></> : <span>Aucun n° n’est proposé en ce moment.</span>}</p>
    <p className="help">La suite repart à 1 à chaque campagne. Le n° proposé se change à la saisie ; un n° tapé à la main est toujours gardé, et un n° déjà pris est signalé, jamais refusé.</p>
  </div></Sec>);
}

/* ---------- ticket : papier de l'imprimante (choix de cet appareil) ---------- */
const TK_MM = 96 / 25.4; // pixels par mm
function TicketFormatChoix({ papier }) {
  return (<div className="mb-3 flex flex-wrap items-center gap-2 no-print" data-ticket-format={papier.F.id}><span className="text-sm">Papier du ticket :</span><SI value={papier.F.id} onChange={papier.choisir} options={TICKET_FORMATS.map((x) => ({ value: x.id, label: x.label }))} style={{ width: 'auto' }} aria-label="Papier du ticket" /><span className="text-xs text-ink2">choix de cet appareil</span>
    {papier.etiq ? <span className="text-xs text-ink2">Dans la boîte d’impression, choisissez l’imprimante à étiquettes, échelle 100 %, sans marge ajoutée.</span> : null}</div>);
}
/* ticket sur étiquette ou rouleau : une page par ticket à la taille du papier ; rouleau : longueur du contenu ; étiquette : texte réduit pour
   tenir (60 % au plus), sinon la suite sur une seconde étiquette */
function useTicketsPapier(ref, nom, ids, optsA4) {
  const [prefs, poser] = useQuaiPrefs(); const F = ticketFormat(prefs.format); const etiq = F.id !== 'a4';
  const tickets = () => (ref.current ? [...ref.current.querySelectorAll('.tk')] : []); const larg = F.l - 2 * num(F.marge); const haut = F.h - 2 * num(F.marge);
  const libre = (el) => { el.style.zoom = ''; el.style.width = ''; }; const mm = (el) => el.getBoundingClientRect().height / TK_MM / apercuEchelle(el); // 1.0.0-beta.4 : hauteur du papier, même aperçu réduit
  const ajuster = () => { if (!etiq || !F.h) return; tickets().forEach((el) => { libre(el); for (let z = 1; z >= 0.6 && mm(el) > haut; z = Math.round((z - 0.04) * 100) / 100) { el.style.zoom = String(z); el.style.width = `${larg / z}mm`; } }); };
  useEffect(() => { if (!etiq) return undefined; let vif = true; ajuster(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (vif) ajuster(); }); return () => { vif = false; }; });
  const longueur = (el) => F.h || Math.max(90, Math.ceil(mm(el)) + 2 * F.marge + 3);
  const page = (n, h) => `@page ${n}{size:${F.l}mm ${h}mm;margin:${F.marge}mm}`;
  const o = !etiq ? optsA4 || {} : {
    get feuilleCss() { const L = tickets(); L.forEach((el, i) => { el.style.setProperty('page', `tkp${i}`); }); return `${page('implibre', L.length ? longueur(L[0]) : 150)}${L.map((el, i) => page(`tkp${i}`, longueur(el))).join('')}`; },
    get pageCss() { const L = tickets(); return page('', Math.max(90, ...L.map(longueur))); },
    units: () => tickets().map((el) => ({ el, pagePt: [(F.l * 72) / 25.4, (longueur(el) * 72) / 25.4], marge: (F.marge * 72) / 25.4, fit: F.h && mm(el) > haut / 0.6 ? 'width' : F.h ? 'page' : 'width' })),
  };
  const out = useTicketsSortie(useReportOutput(ref, nom, o), ids);
  // PDF : mesuré sans la réduction de l'écran (le PDF met lui-même à l'échelle)
  const pdf = async () => { tickets().forEach(libre); try { await out.pdf(); } finally { ajuster(); } };
  return { F, etiq, choisir: (v) => poser({ format: v }), out: etiq ? { ...out, pdf } : out };
}
// un ticket en petite largeur : mêmes mentions que la feuille A4, noir sur blanc, poids net en grand
function TicketEtiquette({ o, pesees, format }) {
  const { db } = useApp(); const T = ticketDonnees(db, o, pesees); const { L: B, p, ap, C, balance } = T; const c = centrePressurage(db, peseeSiteDe(db, o)); const mots = apporteurMots(db, ap);
  const ligne = (k, v) => (v ? <div className="tk-l" key={k}><span>{k}</span><b>{v}</b></div> : null);
  return (
    <div className={`tk tk-${format}`} data-ticket-etiquette={regNum(o) || ''}>
      <div className="tk-c"><b className="tk-nom" translate="no">{c.nom || '—'}</b>{c.site ? <div translate="no">{c.site}</div> : null}{c.adresse ? <div translate="no">{c.adresse}</div> : null}{c.ident ? <div translate="no">{c.ident}</div> : null}</div>
      <div className="tk-t"><div>Ticket de pesée</div><b className="tk-g">{`n° ${bonNums(B)}`}</b>{o.ref ? <div><span>Bon</span>{' '}<b translate="no">{o.ref}</b></div> : null}<div>{`${fmtDate(o.date)}${p.heure ? ` · ${p.heure}` : ''}`}</div></div>
      <div className="tk-s"><div>{o.apporteurId ? mots.un : 'Origine des raisins'}</div>{ap ? <b className="tk-nom" translate="no">{ap.nom}</b> : <b className="tk-nom">Raisins de l’exploitation</b>}{ap && (ap.commune || ap.ident) ? <div translate="no">{[ap.commune, ap.ident].filter(Boolean).join(' · ')}</div> : null}{B.length > 1 ? null : <CafiTicketMention o={o} />}</div>
      {B.map((x) => <div className="tk-s" key={x.id} data-tk-parcelle=""><div className="tk-l"><b>{apportCepageTexte(db, x)}{B.length > 1 ? <CafiChargeMention a={x} /> : null}</b>{B.length > 1 ? <b className="num">{kgTxt(x.kg)}</b> : null}</div>
        <div>{x.cruId ? <><span translate="no">{cruName(db, x.cruId)}</span>{' · '}<span>{cruEchUn(db, x.cruId)}</span></> : <span>Cru non précisé</span>}</div>{x.parcelleId ? <div><span>Parcelle</span>{' '}<span translate="no">{parcelleName(db, x.parcelleId)}</span></div> : null}<div>{qLabel(x.qualifId)}{(x.pesee || {}).mention ? <span translate="no">{` · ${x.pesee.mention}`}</span> : null}</div></div>)}
      <div className="tk-s">{T.brut ? <>{ligne('Poids brut', kgTxt(T.brut))}{ligne('Tare', kgTxt(T.tare))}</> : null}<div className="tk-net"><span>Poids net</span><b>{kgTxt(T.kg)}</b></div>{ligne('Caisses', T.caisses ? fmt(T.caisses) : '')}</div>
      <div className="tk-s">{ligne('État sanitaire', etatLabel(p.etat))}{PESEE_RELEVES_SANITAIRES.map(([k, l]) => ligne(l, hasNum(p[k]) ? `${fmt(p[k], 1)} %` : ''))}{ligne('TAP', hasNum(p.tap) ? `${fmt(p.tap, 1)} % vol.` : '')}{peseeRefusee(o) ? ligne('Pesée refusée', peseeRefusTexte(o)) : null}
        {ligne('Cumul de la campagne', kgTxt(C.kg))}{balance ? ligne('Balance', `${balance.nom}${balance.valideJusquau ? ` (vignette au ${fmtDate(balance.valideJusquau)})` : ''}`) : null}</div>
      <div className="tk-c tk-petit">{T.valide ? 'Inscrit au registre des pesées.' : 'Pesée non encore validée au registre.'}</div>
      <div className="tk-sign">{mots.sign}</div>
    </div>
  );
}
// données communes aux deux présentations du ticket : pesées du bon, totaux, cumul jusqu'à ce bon compris
function ticketDonnees(db, o, pesees) {
  const L = bonPesees(db, o); const der = L[L.length - 1] || o; const b = bonDe(o); const p = o.pesee || {}; const net = b && !bonEcart(db, o);
  const brut = L.length > 1 ? (net && hasNum(b.brutKg) ? num(b.brutKg) : 0) : hasNum(p.brutKg) ? num(p.brutKg) : 0; const tare = L.length > 1 ? num((b || {}).tareKg) : num(p.tareKg);
  return { L, p, kg: sum(L, (x) => num(x.kg)), caisses: sum(L, (x) => num((x.pesee || {}).caisses)), brut, tare, ap: (db.apporteurs || []).find((a) => a.id === o.apporteurId) || null, C: peseeCumul(db, der, pesees), balance: p.balanceId ? balancesDe(db).find((x) => x.id === p.balanceId) : null, valide: L.every((x) => (x.pesee || {}).valide) };
}
