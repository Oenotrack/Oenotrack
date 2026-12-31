/* ============ « PRÉVU AU PLAN » : FORMULAIRES PROPRES, PRODUIT À CHOISIR, CHAQUE CONTENANT (0.222) ============
   Moteur : 16se-plan-formulaires.js. Rien n'est jamais rempli ni choisi d'office : la ligne se lit, « Reprendre » se touche. */

/* ---------- le plan nomme un produit que la cave n'a pas sous ce nom : la personne choisit ---------- */
function PlanRepProduits({ p, R, lignes, onReprendre }) {
  const A = p.aChoisir || []; const N = p.retenus || []; if (!A.length && !N.length) return null; return <>{A.map((a) => <PlanRepProduit key={a.cle} a={a} planId={p.planId} R={R} lignes={lignes} onReprendre={onReprendre} />)}{N.map((n) => <PlanNomRetenuLigne key={n.cle} n={n} />)}</>;
}
function PlanRepProduit({ a, planId, R, lignes, onReprendre }) {
  const { db } = useApp(); const [ouvert, setOuvert] = useState(false); const [choisi, setChoisi] = useState(''); const dans = (id) => !!id && (lignes || []).some((l) => l && l.produitId === id);
  const mis = planVinifProd(db, dans(choisi) ? choisi : (a.proches.find((x) => dans(x.produitId)) || {}).produitId) || null; // choisi ici, ou déjà mis dans la saisie (repris du premier contenant)
  const autres = useMemo(() => (ouvert ? (db.produits || []).filter((x) => x && x.id && x.actif !== false && x.categorie !== 'sec' && !a.proches.some((y) => y.produitId === x.id)).map((x) => ({ value: x.id, label: x.nom, donnee: true })).sort((x, y) => frCompareBase(x.label, y.label)) : []), [ouvert, db, a]);
  const prendre = (id) => { const l = planRepLigneChoisie(db, R, a, id); if (!l) return; setChoisi(id); setOuvert(false); onReprendre(planRepReprendre(lignes, [l])); };
  const qte = (id) => { const l = planRepLigneChoisie(db, R, a, id); const x = planVinifProd(db, id); return l && l.qty !== '' ? planRepQte({ qty: num(l.qty), unite: x.unite }) : ''; };
  return (<div className="mb-3 text-sm" data-plan-choisir={a.cle} data-plan-choisir-etat={mis ? 'pris' : 'a-choisir'}>
    {mis ? <span className="flex flex-wrap items-center gap-2"><span className="text-ok">✓ Produit choisi :</span><b translate="no">{mis.nom}</b><Btn size="sm" kind="ghost" onClick={() => setOuvert(!ouvert)} aria-expanded={ouvert}>En choisir un autre</Btn><PlanNomRetenirBtn planId={planId} texte={a.texte} produitId={mis.id} /></span>
      : <span className="flex flex-wrap items-center gap-2"><span><span>Aucun produit de la cave ne porte exactement le nom écrit au plan :</span>{' '}<b translate="no">{a.texte}</b></span><Btn size="sm" onClick={() => setOuvert(!ouvert)} aria-expanded={ouvert} data-plan-choisir-ouvrir="">Choisir le produit…</Btn></span>}
    {ouvert ? <div className="card mt-2 space-y-2 p-3" role="group" aria-label="Produit à utiliser" data-plan-choisir-liste={a.proches.length}>
      {a.proches.length ? <p className="help">Du plus proche au moins proche ; rien n’est choisi à votre place.</p> : <p className="help">Aucun nom approchant : cherchez dans tous les produits.</p>}
      <div className="grid gap-1">{a.proches.map((x) => (<div key={x.produitId} className="flex flex-wrap items-center gap-2" data-plan-proche={x.produitId}><span className="min-w-0 flex-1" style={{ flexBasis: 180 }}><b translate="no">{x.nom}</b>{qte(x.produitId) ? <span className="num text-ink2">{` — ${qte(x.produitId)}`}</span> : <>{' — '}<span className="text-ink2">quantité à saisir</span></>}{x.raison === 'famille' ? <>{' · '}<span className="text-ink2">même famille</span></> : null}</span><Btn size="sm" onClick={() => prendre(x.produitId)} aria-label={`Reprendre ${x.nom}`} data-plan-prendre={x.produitId}>Reprendre</Btn></div>))}</div>
      <Field label="Autre produit"><span data-plan-autre-produit=""><SI value="" onChange={(id) => { if (id) prendre(id); }} placeholder="Chercher un produit…" options={autres} aria-label="Autre produit" /></span></Field>
    </div> : null}
  </div>);
}

/* ---------- formulaires propres ---------- */
// upd(patch) : met les champs repris dans le formulaire ; R : état à la date de la saisie ; rien pour une opération déjà enregistrée
function PlanRepForme({ catId, f, R, upd, old }) {
  const { db } = useApp(); const voir = !old && planRepVoir(db); const cle = JSON.stringify([f.portionId, f.prepId, f.sourcePortionId, f.sourceVolL, f.liqueurL, f.eauL, f.autreL, f.sources, f.charges, f.couleur, f.rendements, catId === 'entree_mout' ? (f.entrees || []).map((e) => [e.cepageId, e.fractionId, e.qualifId, e.couleur, e.cruId, e.apporteurs, (e.dests || []).map((d) => d.volL)]) : 0]);
  const P = useMemo(() => (voir ? planFormePropre(db, catId, f, R) : []), [voir, db, catId, R, cle]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!P.length) return null; const o = planFormeReprise(db, catId, f, P); const repris = planFormeRepris(f, o, P); const plusieurs = P.length > 1; const lignes = PLANF_AVEC_LIGNES.includes(catId);
  const un = (p) => <PlanRepTexte key={p.cle || p.lotId} p={p} catId={catId} etat={plusieurs || !o ? 'texte' : repris ? 'repris' : 'a-reprendre'} onReprendre={() => upd(o)} aide="Met dans ce formulaire ce que le plan prévoit, à modifier si besoin" avant={plusieurs ? <span className="text-ink2"><span>{p.ensuite ? 'Prévu au plan ensuite pour' : 'Prévu au plan pour'}</span>{' '}<b translate="no">{p.lotCode}</b>{' :'}</span> : p.ensuite ? <span className="text-ink2" data-plan-ensuite="">Prévu au plan ensuite :</span> : null} />;
  return (<div data-plan-forme={catId} data-plan-forme-lots={P.length}>{P.map(un)}
    {plusieurs && o ? <div className="mb-3 text-sm" data-plan-forme-tous={repris ? 'repris' : 'a-reprendre'}>{repris ? <span className="text-ok">✓ repris</span> : <Btn size="sm" onClick={() => upd(o)} data-plan-reprendre="">Reprendre le total des lots</Btn>}</div> : null}
    {lignes ? P.map((p) => <PlanRepProduits key={p.lotId} p={p} R={R} lignes={f.lignes} onReprendre={(L) => upd({ lignes: L })} />) : null}
  </div>);
}

/* ---------- saisie sur plusieurs contenants : une ligne par autre contenant ---------- */
// lignes : builtM du formulaire ; poser(cle, lignes) : intrants d'un contenant, comme par « ✎ Détail »
function PlanRepAutres({ catId, lignes, RdDe, poser }) {
  const { db } = useApp(); const voir = planRepVoir(db); const L = useMemo(() => (voir ? planFormeAutres(db, catId, lignes.filter((y) => !y.old).map((y) => ({ cle: y.a.cle, portionId: y.g.portionId, f: y.g })), RdDe) : []), [voir, db, catId, lignes]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!L.length) return null; const G = new Map(lignes.map((y) => [y.a.cle, y.g])); const reste = L.filter((x) => x.avec && x.p.lignes.length && !x.repris); const prendre = (X) => poser(new Map(X.map((x) => [x.cle, planRepReprendre(G.get(x.cle).lignes, x.p.lignes)])));
  return (<details className="cp-replies" open={L.length <= 6 || undefined} data-plan-autres={L.length}>
    <summary><span>Prévu au plan, contenant par contenant</span> <span className="num text-ink2">{`(${L.length})`}</span></summary>
    <div className="mt-2">{reste.length > 1 ? <div className="mb-2"><Btn size="sm" onClick={() => prendre(reste)} title="Met dans chaque contenant le produit et la quantité que le plan prévoit pour lui" data-plan-autres-tous="">{`Reprendre pour ces contenants (${reste.length})`}</Btn></div> : null}
      {L.map((x) => <div key={x.cle} data-plan-autre={x.contId}><PlanRepTexte p={x.p} catId={catId} etat={!x.avec || !x.p.lignes.length ? 'texte' : x.repris ? 'repris' : 'a-reprendre'} onReprendre={() => prendre([x])} avant={<span translate="no"><b>{contName(db, x.contId)}</b><span className="text-ink2">{` · ${x.p.lotCode}`}</span></span>} />
        {x.avec ? <PlanRepProduits p={x.p} R={RdDe(G.get(x.cle).date)} lignes={G.get(x.cle).lignes} onReprendre={(N) => poser(new Map([[x.cle, N]]))} /> : null}</div>)}
    </div>
  </details>);
}
