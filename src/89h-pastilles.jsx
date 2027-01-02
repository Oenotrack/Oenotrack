/* ============ PASTILLES DE L'EN-TÊTE CALCULÉES APRÈS L'AFFICHAGE (0.206.0-alpha.1, audit L8-03, L8-04) ============
   « Valider » attendait les tâches d'hygiène, les échéances de maintenance et « Ma journée » avant de montrer l'écran. Désormais l'écran
   s'affiche, puis ces trois calculs se font pendant le temps mort qui suit ; en attendant, les pastilles gardent leur dernière valeur.
   Rien n'est relancé quand le résultat est le même (l'écran n'est pas redessiné pour rien). « Ma journée » ouverte : calculée aussitôt.
   Aussi ici : useEnsuite, pour les écrans longs (journal des opérations, Paramètres › Listes).
   Personne ou base entièrement changée (o.reset) : la valeur d'avant n'est jamais montrée. */
const PASTILLES_ATTENTE_MS = 400;
// calc : fonction du moteur ; deps : ce dont elle dépend ; o : { immediat, reset (clé), egal(a, b), vide }
function useApresAffichage(calc, deps, o) {
  const jeton = useMemo(() => ({}), deps); // eslint-disable-line react-hooks/exhaustive-deps
  const etat = useRef({ jeton: null, v: o.vide, reset: o.reset }); const [, redessiner] = useState(0);
  if (etat.current.reset !== o.reset) etat.current = { jeton: null, v: o.vide, reset: o.reset };
  if (o.immediat && etat.current.jeton !== jeton) etat.current = { jeton, v: calc(), reset: o.reset };
  useEffect(() => {
    if (etat.current.jeton === jeton) return undefined;
    const ric = window.requestIdleCallback; let h = null; let fini = false;
    const faire = () => { if (fini) return; fini = true; const v = calc(); const change = !o.egal(etat.current.v, v); etat.current = { jeton, v, reset: o.reset }; if (change) redessiner((n) => n + 1); };
    // egal ne compare souvent qu'un résumé : la valeur neuve est toujours gardée, l'écran n'est redessiné que si le résumé change
    // une image d'abord : l'écran est dessiné avant le calcul
    const r = window.requestAnimationFrame ? null : setTimeout(faire, 30);
    const a = r === null ? requestAnimationFrame(() => { h = ric ? ric(faire, { timeout: PASTILLES_ATTENTE_MS }) : setTimeout(faire, 30); }) : null;
    // onglet en arrière-plan : aucune image n'est dessinée, le calcul se fait quand même
    const secours = setTimeout(() => { if (h === null) faire(); }, PASTILLES_ATTENTE_MS * 3);
    return () => { fini = true; clearTimeout(secours); if (r !== null) clearTimeout(r); if (a !== null) cancelAnimationFrame(a); if (h !== null) { if (ric && window.cancelIdleCallback) window.cancelIdleCallback(h); else clearTimeout(h); } };
  }, [jeton, o.reset]); // eslint-disable-line react-hooks/exhaustive-deps
  return etat.current.v;
}
// écran long : le haut est dessiné d'abord (faux), la suite pendant le temps mort qui suit (vrai) — ce qui est sous l'écran ne retient plus l'affichage
function useEnsuite() {
  const [pret, setPret] = useState(false);
  useEffect(() => {
    const ric = window.requestIdleCallback; let h = null; const faire = () => setPret(true); const a = requestAnimationFrame(() => { h = ric ? ric(faire, { timeout: 200 }) : setTimeout(faire, 20); }); const secours = setTimeout(faire, 600);
    return () => { cancelAnimationFrame(a); clearTimeout(secours); if (h !== null) { if (ric && window.cancelIdleCallback) window.cancelIdleCallback(h); else clearTimeout(h); } };
  }, []);
  return pret;
}
const PASTILLES_VIDES = { hygiene: { n: 0, nc: 0 }, equipements: null, journee: null };
const pastillesResume = (p) => JSON.stringify([p.hygiene, p.equipements, p.journee && [p.journee.jour, p.journee.n, p.journee.tone]]);
// tâches d'hygiène, échéances de maintenance, « Ma journée »
function pastillesCalculer(db, uid, journee) {
  const t = todayISO(); const essai = (f, vide) => { try { return f(); } catch (e) { console.error(e); return vide; } }; const dansEquip = essai(() => maintDansEquipements(db, uid), false);
  return {
    // 1.0.0-beta.4 : cave neuve, les plans livrés attendent la première opération, comme « Ma journée »
    // 0.178.0-alpha.1 : sans les « vu » ; 0.201.0-alpha.1 : sans les sites masqués de la personne
    hygiene: essai(() => { if (!moduleActif(db, 'hygiene')) return { n: 0, nc: 0 }; const T = tachesNonVues(db, journeeSansModeles(db, planTachesMemo(db, t))).filter((x) => !(x.origine === 'maintenance' && dansEquip) && siteElementVisible(db, uid, 'tache', x)); return { n: T.length, nc: T.filter((x) => x.etat === 'nonconforme').length }; }, { n: 0, nc: 0 }),
    equipements: essai(() => { if (!dansEquip) return null; const T = tachesNonVues(db, journeeSansModeles(db, equipTaches(db, t, { memo: true }))).filter((x) => siteElementVisible(db, uid, 'tache', x)); /* 0.211.0-alpha.1 */ return T.length ? { n: T.length, tone: T.some((x) => x.etat === 'retard' || x.interventionId) ? 'bad' : 'warn' } : null; }, null),
    journee: essai(journee, null),
  };
}
// journee : fonction qui calcule « Ma journée » (donnée par App : modules affichés, sites de la personne)
function usePastilles({ db, R, uid, visibles, ouverte, journee }) {
  return useApresAffichage(() => pastillesCalculer(db, uid, journee), [db, R, uid, visibles.join(' ')], { immediat: ouverte, reset: uid || '', vide: PASTILLES_VIDES, egal: (a, b) => a !== PASTILLES_VIDES && pastillesResume(a) === pastillesResume(b) });
}
