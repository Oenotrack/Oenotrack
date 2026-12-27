/* ============ DROITS LIMITÉS À UN SITE : interface (0.201.0-alpha.1) ============
   Moteur : 34f-sites-droits.js. « Masqué » : les cuves, pesées, opérations, tâches d'hygiène et emplacements des autres sites ne sont pas
   montrés (listes, plan, choix de cuves, « Ma journée », recherche) ; « lecture seule » : tout est visible, la saisie est grisée avec sa
   raison. Traçabilité, registres et rapports : jamais tronqués (un document officiel partiel serait faux). */
// personne connectée, posée par App à chaque rendu : les listes de choix (contOptions, portionOptions) n'ont pas l'identifiant
const SITES_SESSION = { uid: '' };
const sitesSessionLimite = (db) => sitesLimite(db, SITES_SESSION.uid);
// choix de cuves d'une saisie : « masqué » → sans les cuves des autres sites ; « lecture seule » → montrées, marquées « hors de vos sites »
function sitesFiltrerOptions(db, options, contDe) {
  const L = sitesSessionLimite(db); if (!L) return options;
  const site = (o) => { const cid = contDe ? contDe(o) : o.value; const c = cid && db.contenants.find((x) => x && x.id === cid); return c ? c.siteId : ''; };
  return L.masque ? options.filter((o) => sitePermisL(L, site(o))) : options.map((o) => (sitePermisL(L, site(o)) ? o : { ...o, label: `${o.label} — hors de vos sites`, horsSites: true }));
}
/* ---------- 0.211.0-alpha.1 : bouton qui écrit sur un élément d'un autre site = grisé, avec sa raison ----------
   - site="raison" sur un Btn, un MenuItem ou un LigneActions : grisé quand la raison n'est pas vide (site={sit.raison('contenant', c)}) ;
   - <SiteZone raison={…}> autour d'un bloc : tous ses gestes d'écriture sont grisés (libellés de la règle du projet, droit propre, « danger ») ;
     lire, ouvrir, imprimer restent possibles ; site="" ou libre sur un bouton l'en sort. */
const SiteZoneCtx = createContext('');
const SiteZone = ({ raison, children }) => <SiteZoneCtx.Provider value={raison || ''}>{children}</SiteZoneCtx.Provider>;
const SITE_GESTES = /^\s*(?:Modifier|Corriger|Déplacer|Ranger|Masquer(?! sur cet appareil)|Réafficher|📋 Inventaire|🙈 Masquer du plan|👁 Remettre|📍 (?:Ranger|Changer)|✕|🏷 Labels visés|Clôturer|Changer|→|Prêté|Intervention|Enregistrer|Mettre|Vider|Valider|Refuser|🗂 Appliquer|Renommer|⬆|📎 Joindre|Dégorger|Remuage|Relevé…|Arrêt…|Mise isobarométrique|Expédier|Sans dégorgement|✎ (?:Dessiner|Modifier|Corriger)|Dessiner|Placer|📤 Marquer|👁 Vu|Écarter|Presser|Compléter|Écouler)/;
const siteGeste = (texte, { droit, kind } = {}) => !!droit || kind === 'danger' || CONSULT_GESTES.test(texte) || CONSULT_ENREGISTRE.test(texte) || SITE_GESTES.test(texte);
// raison à dire sur un bouton ('' = rien) : la sienne, sinon celle de la zone pour un geste d'écriture
const siteGrise = (zone, site, texte, o) => (site !== undefined ? site || '' : zone && !(o && o.libre) && siteGeste(texte, o) ? zone : '');
// outils d'un écran : vu (à montrer), raison ('' = saisie permise), ailleurs (aussi sur un site hors des siens)
function useSites() {
  const { db, uid } = useApp();
  return useMemo(() => {
    const L = sitesLimite(db, uid); let Rt = null; const Rf = () => { if (!Rt) { try { Rt = getR(db); } catch (e) { Rt = {}; } } return Rt; };
    const besoinR = (k) => k === 'op' || k === 'pesee' || k === 'prevision' || k === 'lot' || k === 'analyse' || k === 'echantillon' || k === 'degEch' || k === 'fini' || k === 'habillage'; // 0.205.0-alpha.1 : analyse d'un lot sans cuve
    return {
      L, limite: !!L, masque: !!(L && L.masque), noms: L ? L.ids.map((id) => quaiSiteNom(db, id)).filter(Boolean) : [],
      siteVu: (id) => siteVisibleL(L, id), sitePermis: (id) => sitePermisL(L, id),
      vu: (kind, x) => !L || !L.masque || siteElementVisible(db, L, kind, x, besoinR(kind) ? Rf() : null),
      raison: (kind, x) => (L ? siteRaison(db, L, kind, x, besoinR(kind) ? Rf() : null) : ''),
      ailleurs: (kind, x) => !!L && siteElementAilleurs(db, L, kind, x, besoinR(kind) ? Rf() : null),
      prepOp: (p) => (p && (db.ops.find((o) => o.id === p.opId) || db.ops.find((o) => o.prepId === p.id && o.type === 'preparation'))) || null, // opération qui a créé une préparation
      // 0.211.0-alpha.1 : lot dont aucun site n'est permis ; page d'un site ; séance et projet d'assemblage
      lotRaison: (id) => (L ? siteLotRaison(db, L, id, Rf()) : ''), siteRaison: (id) => (L ? siteIdRaison(db, L, id) : ''),
      seanceVue: (d) => !L || !L.masque || siteSeanceVisible(db, L, d, Rf()), echVu: (e) => !L || !L.masque || siteEchDegVisible(db, L, e, Rf()),
      echRaison: (e) => (L ? sitesTousHors(db, L, siteEchDeg(db, e, Rf()), 'degEch') : ''),
      projetVu: (f) => !L || !L.masque || siteProjetVisible(db, L, f, Rf()), projetRaison: (f) => (L ? siteProjetRaison(db, L, f, Rf()) : ''),
    };
  }, [db, uid]);
}
// lignes d'un tableau (Tbl site=…) : à montrer, raison de ne pas écrire ; rien à faire pour une personne sans limite
function siteLignes(sit, site) {
  if (!site || !sit.limite) return {}; if (typeof site === 'object' && !Array.isArray(site)) return { vu: sit.masque && site.vu, raison: site.raison };
  let [kind, de] = Array.isArray(site) ? site : [site]; if (kind === 'prep') { kind = 'op'; const d0 = de; de = (r) => sit.prepOp(d0 ? d0(r) : r); } const x = de || ((r) => r); const lot = kind === 'lot'; // un lot réparti reste utilisable sur ses propres sites
  return { vu: sit.masque ? (r) => !x(r) || sit.vu(kind, x(r)) : null, raison: (r) => (!x(r) ? '' : lot ? sit.lotRaison(typeof x(r) === 'object' && x(r) ? x(r).id : x(r)) : sit.raison(kind, x(r))) };
}
// bandeau discret : les sites de la personne
function SitesBandeau() {
  const sit = useSites(); if (!sit.limite) return null;
  return (
    <div className="wrap pb-2 no-print" data-sites-bandeau={sit.masque ? 'masque' : 'lecture'}>
      <p className="text-xs text-ink2"><span>{sit.noms.length > 1 ? 'Vos sites :' : 'Votre site :'}</span> <b translate="no" data-sites-bandeau-noms="">{sit.noms.length ? sit.noms.join(', ') : '—'}</b> <span>{sit.masque ? '— les autres sites sont masqués ; traçabilité, registres et rapports restent complets.' : '— les autres sites sont en lecture seule.'}</span></p>
    </div>
  );
}
// dans une fiche : « hors de vos sites » avec la raison
function SitesHorsNotice({ kind, x }) {
  const sit = useSites(); const m = x ? sit.raison(kind, x) : ''; if (!m) return null;
  return <div className="mb-3" data-sites-hors={kind}><Notice tone="info" title="Hors de vos sites : lecture seule">{m}</Notice></div>;
}
// 0.211.0-alpha.1 — cibles d'une ligne de plan (cuves, équipements, locaux) : sans les noms des sites masqués, dont le nombre est dit ; L : [{ type, id, nom }]
function SitesCibles({ L, vide }) {
  const sit = useSites(); const V = L.filter((x) => sit.vu(x.type, x.id)); const n = L.length - V.length; if (!L.length) return <span>{vide}</span>;
  return <span>{V.length ? <span>{V.map((x) => x.nom).join(', ')}</span> : null}{V.length && n ? ' ' : ''}{n ? <span className="text-ink2" data-sites-cibles={n}>{`(+ ${n} sur d’autres sites)`}</span> : null}</span>;
}
// mention discrète d'un lot réparti sur plusieurs sites
function SitesAussiAilleurs({ kind, x }) {
  const sit = useSites(); if (!sit.limite || !x || !sit.ailleurs(kind || 'lot', x)) return null;
  return <span className="text-xs text-ink2" data-sites-ailleurs="" title="Ce lot a aussi du vin sur un site hors des vôtres.">aussi sur d’autres sites</span>;
}
// rappel sur les écrans qui ne sont jamais tronqués (traçabilité, registres)
function SitesCompletNote() {
  const sit = useSites(); if (!sit.masque) return null;
  return <p className="mb-3 text-xs text-ink2 no-print" data-sites-complet="">Traçabilité, registres et rapports montrent tous les sites, en lecture : un document partiel serait faux.</p>;
}
// liste des comptes : résumé des sites d'un compte
function SitesResumeCompte({ u }) {
  const { db } = useApp(); const n = sitesLimiteNorm(u && u.sites);
  if (!n || estAdmin(db, u.id)) return <span className="text-sm text-ink2" data-sites-resume="tous">Tous</span>;
  const noms = n.ids.map((id) => quaiSiteNom(db, id)).filter(Boolean);
  return <span className="text-sm" data-sites-resume={n.ailleurs}><span translate="no">{noms.length ? noms.join(', ') : '—'}</span> <Chip>{n.ailleurs === 'masque' ? 'ailleurs masqué' : 'ailleurs en lecture'}</Chip></span>;
}
// fiche d'un compte : « Sites de cette personne » et « Ailleurs »
function SitesPersonneChamps({ value, onChange, profilId }) {
  const { db } = useApp(); const S = quaiSites(db); if (S.length < 2) return null;
  const v = value && Array.isArray(value.ids) ? value : null; const p = profilDe(db, profilId); const admin = !!(p && p.speciaux && p.speciaux.utilisateurs);
  const coche = (id) => !!v && v.ids.includes(id); const basc = (id) => onChange({ ids: coche(id) ? v.ids.filter((x) => x !== id) : [...v.ids, id], ailleurs: v.ailleurs || 'lecture' });
  return (
    <div data-champ="sites" data-sites-personne={v ? 'limite' : 'tous'}>
      <Group label="Sites de cette personne" help="Ses saisies sont limitées à ces sites : cuves, opérations, pesées, hygiène, emplacements de cave. Un mouvement entre deux sites demande les deux.">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Sites de cette personne">
          <button type="button" className={cx('btn btn-sm', !v && 'btn-primary')} aria-pressed={!v} onClick={() => onChange(null)} data-sites-choix="tous">Tous les sites</button>
          <button type="button" className={cx('btn btn-sm', v && 'btn-primary')} aria-pressed={!!v} onClick={() => { if (!v) onChange({ ids: [], ailleurs: 'lecture' }); }} data-sites-choix="choisis">Certains sites</button>
        </div>
        {v ? <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2" data-sites-cases="">{S.map((s) => <span key={s.id} data-sites-case={s.id} translate="no"><Check checked={coche(s.id)} onChange={() => basc(s.id)} label={s.nom} /></span>)}</div> : null}
      </Group>
      {v ? <div className="mt-3" data-champ="sites.ailleurs"><Group label="Ailleurs (les autres sites)" help={SITES_AILLEURS_AIDE[v.ailleurs === 'masque' ? 'masque' : 'lecture']}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Les autres sites">{SITES_AILLEURS.map(([id, lb]) => <button key={id} type="button" className={cx('btn btn-sm', (v.ailleurs || 'lecture') === id && 'btn-primary')} aria-pressed={(v.ailleurs || 'lecture') === id} onClick={() => onChange({ ...v, ailleurs: id })} data-sites-ailleurs-choix={id}>{lb}</button>)}</div>
      </Group></div> : null}
      {v && admin ? <p className="help mt-2" data-sites-admin="">Ce profil gère les utilisateurs : un administrateur garde toujours tous les sites, ce réglage ne s’applique pas à lui.</p> : null}
      <div className="mt-2" data-sites-honnetete=""><Aide id="sites-droits" resume="Ce que ce réglage fait, et ne fait pas">{SITES_HONNETETE}</Aide></div>
      {v ? <p className="help mt-2" data-sites-stock-commun="">{SITES_STOCK_COMMUN}</p> : null}
    </div>
  );
}
