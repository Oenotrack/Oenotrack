/* ============ PLAN DE VINIFICATION — CASES « NON AUTORISÉ » ET « NON SOUHAITÉ » (0.208.0-alpha.1) ============
   Demande de l'exploitation : dire dans le plan qu'une étape ne se fait pas pour une colonne, au lieu d'une case vide.
   - deux raisons (PLANV_EXCLUS) : « Non autorisé » (règle, cahier des charges ou label), « Non souhaité » (choix de la maison) ; motif
     court facultatif ;
   - données : l.valeurs[clé] = « Non autorisé » ou « Non souhaité » (texte de la case, lu par toutes les versions) et
     l.exclus = { [clé]: { type, motif?, source?, par, le } }. Le texte de la case fait foi : une version antérieure qui y écrit une dose
     ou la vide rend l'exclusion sans effet ; un « Non autorisé » écrit par elle (ou lu dans un tableur) est reconnu sans l.exclus ;
   - une case exclue n'a pas de dose, n'est ni proposée à la création d'un lot (planVinifEtapes) ni préremplie (planVinifPrefill) ; à la
     saisie de son opération, ou d'un intrant de sa famille, sur un lot de sa colonne : rappel (planVinifExclusSaisie), jamais un refus ;
   - propositions (planVinifExclusProposes) : case vide d'une revendication dont le référentiel ou une règle de l'exploitation refuse
     l'intrant de la ligne ; toujours à confirmer, jamais posée seule ; un intrant admis sous condition n'est pas proposé, sa condition
     est dite (planVinifExclusAvis). */
const PLANV_EXCLUS = [
  { id: 'non_autorise', label: 'Non autorisé', icone: '∅', aide: 'Règle, cahier des charges ou label' },
  { id: 'non_souhaite', label: 'Non souhaité', icone: '◌', aide: 'Choix de la maison' },
];
const planVinifExcluDef = (type) => PLANV_EXCLUS.find((x) => x.id === type) || null;
const PLANV_EXCLU_MOTIF_MAX = 120;
/* mots sûrs seulement : « X », « — », « 0 », « sans » ou « à éviter » restent un texte ordinaire (ils veulent dire autre chose ailleurs) */
const PLANV_EXCLU_MOTS = [['non_autorise', /^(?:(?:non|pas)[\s-]*autoris[ée]e?s?|interdite?s?|proscrite?s?)$/i], ['non_souhaite', /^(?:non|pas)[\s-]*souhait[ée]e?s?$/i]];
/* « interdit sauf dérogation », « non autorisé : seulement après la FA » : c'est une condition, pas une exclusion */
const PLANV_EXCLU_CONDITION = /(^|[^a-zà-ÿ])(sauf|si|selon|hors|except[ée]|avant|apr[èe]s|seulement|uniquement|au[- ]del[àa]|jusqu|d[ée]rogation)/i;
function planVinifExcluDecoupe(texte) {
  const s = String(texte == null ? '' : texte).normalize('NFC').replace(/\s+/g, ' ').trim(); const i = s.search(/\s*(?::|\(|—|–|\s-\s)/);
  const tete = (i < 0 ? s : s.slice(0, i)).replace(/[\s.!]+$/, ''); const reste = i < 0 ? '' : s.slice(i).replace(/^\s*(?::|\(|—|–|-)\s*/, '').replace(/\)\s*$/, '').trim();
  return { tete, reste };
}
/* texte d'une case → { type, motif } ou null */
function planVinifExcluLire(texte) {
  if (!texte || !/autoris|souhait|interdit|proscrit/i.test(texte)) return null; const { tete, reste } = planVinifExcluDecoupe(texte);
  const m = PLANV_EXCLU_MOTS.find(([, re]) => re.test(tete)); if (!m || (reste && PLANV_EXCLU_CONDITION.test(reste))) return null;
  return { type: m[0], motif: reste.slice(0, PLANV_EXCLU_MOTIF_MAX) };
}
/* texte tapé : aussi les mots de la langue de l'écran (« Not allowed ») ; la base garde toujours le français */
function planVinifExcluTape(texte) {
  const x = planVinifExcluLire(texte); if (x || !texte || LANGUE === 'fr') return x; const { tete, reste } = planVinifExcluDecoupe(texte);
  const d = PLANV_EXCLUS.find((y) => norm(traduire(y.label, LANGUE)) === norm(tete)); return d && !(reste && PLANV_EXCLU_CONDITION.test(reste)) ? { type: d.id, motif: reste.slice(0, PLANV_EXCLU_MOTIF_MAX) } : null;
}
/* exclusion d'une case : { type, motif, source, label, icone } ou null */
function planVinifExclu(l, cle) {
  if (!l || (l.type && l.type !== 'etape')) return null; const x = planVinifExcluLire((l.valeurs || {})[cle]); if (!x) return null;
  const e = l.exclus && l.exclus[cle]; const g = e && e.type === x.type ? e : null; const d = planVinifExcluDef(x.type);
  return { type: x.type, motif: x.motif || (g && typeof g.motif === 'string' ? g.motif : ''), source: (g && g.source) || '', label: d.label, icone: d.icone };
}
const planVinifExcluTexte = (x) => (x ? `${x.label}${x.motif ? ` : ${x.motif}` : ''}` : '');
/* écrit l'exclusion d'une case (la dose de la case est retirée) */
function planVinifExcluPoser(l, cle, x) {
  l.valeurs = { ...(l.valeurs || {}), [cle]: planVinifExcluDef(x.type).label }; const motif = planVinifTexte(x.motif, PLANV_EXCLU_MOTIF_MAX); const source = planVinifTexte(x.source, 300);
  const e = { ...(((l.exclus || {})[cle]) || {}), type: x.type, ...(x.par !== undefined ? { par: x.par } : {}), ...(x.le ? { le: x.le } : {}) }; if (motif) e.motif = motif; else delete e.motif; if (source) e.source = source; else delete e.source;
  l.exclus = { ...(l.exclus || {}), [cle]: e }; planVinifCleRetirer(l, 'doses', cle);
}
function planVinifCleRetirer(l, champ, cle) { if (!l[champ] || l[champ][cle] === undefined) return; l[champ] = { ...l[champ] }; delete l[champ][cle]; if (!Object.keys(l[champ]).length) delete l[champ]; }
/* ligne enregistrée depuis un formulaire, un tableur ou un protocole : textes reconnus mis en forme, exclusions sans objet retirées */
function planVinifExclusNet(l) {
  if (!l || l.type !== 'etape') { if (l && l.exclus) { const o = { ...l }; delete o.exclus; return o; } return l; }
  const o = { ...l }; const V = o.valeurs || {};
  Object.keys(V).forEach((k) => { const x = planVinifExcluTape(V[k]); if (!x) return; const e = (l.exclus || {})[k]; const g = e && e.type === x.type ? e : null; planVinifExcluPoser(o, k, { type: x.type, motif: x.motif || (g && g.motif) || '', source: (g && g.source) || '' }); });
  Object.keys(o.exclus || {}).forEach((k) => { if (!planVinifExcluLire((o.valeurs || {})[k])) planVinifCleRetirer(o, 'exclus', k); });
  return o;
}
/* cases d'une ligne visées d'un geste : toutes celles d'une revendication (tous cépages, toutes fractions), ou toute la ligne */
function planVinifClesDe(p, l, revId) {
  return planVinifCellules(p, l).filter((c) => !revId || (l.etendue !== 'groupe' && c.col.r.id === revId)).map((c) => c.key);
}
/* pose (x = { type, motif?, source? }) ou retire (x = null) l'exclusion de plusieurs cases d'une ligne : tout ou rien */
function planVinifExcluSet(db, id, ligneId, cles, x, uid) {
  const p = plansVinifMaterialiser(db).find((y) => y && y.id === id); if (!p) return fail('Plan de vinification introuvable.');
  const l = (p.lignes || []).find((y) => y.id === ligneId); if (!l || l.type !== 'etape') return fail('Ligne du plan introuvable.');
  const L = uniq((Array.isArray(cles) ? cles : [cles]).map(String).filter(Boolean)); if (!L.length) return fail('Choisissez au moins une case.', { champ: 'cases' });
  const connues = planVinifCellules(p, l).map((c) => c.key); if (L.some((k) => !connues.includes(k))) return fail('Case du plan inconnue.');
  if (x && !planVinifExcluDef(x.type)) return fail('Choisissez « Non autorisé » ou « Non souhaité ».', { champ: 'type' });
  const le = new Date().toISOString(); let n = 0;
  L.forEach((k) => {
    if (x) { planVinifExcluPoser(l, k, { type: x.type, motif: x.motif, source: x.source, par: uid || '', le }); n += 1; return; }
    if (!planVinifExclu(l, k)) return; planVinifCleRetirer(l, 'exclus', k); l.valeurs = { ...l.valeurs }; delete l.valeurs[k]; n += 1;
  });
  if (n) { delete p.exemple; p.maj = { par: uid || '', le }; } return okr({ n });
}
/* étapes exclues de la colonne d'un lot, dans l'ordre du tableau */
function planVinifExclusColonne(p, col) {
  if (!p || !col) return []; return (p.lignes || []).filter((l) => l && l.type === 'etape').map((l) => ({ ligne: l, exclu: planVinifExclu(l, planVinifCle(l.etendue, col)) })).filter((x) => x.exclu);
}

/* ---------- rappel à la saisie d'une opération ---------- */
/* famille d'intrants d'une opération du plan : seulement quand l'opération est l'ajout de cet intrant */
const PLANV_EXCLU_FAMILLES = { sulfitage: 'sulfitage', enzymage: 'enzyme', levurage: 'levure', nutrition: 'nutriment', ensemencement_fml: 'bactérie', enrichissement: 'sucre / MCR', copeaux: 'bois', collage: 'colle', stab_proteique: 'bentonite', acidification: 'acidifiant', desacidification: 'désacidifiant' };
const planVinifExcluFamDe = (pr) => (pr ? pr.famille || catFamilleDevine(pr.nom) || '' : '');
function planVinifExcluCible(db, l) {
  const produits = uniq(Object.values((l && l.doses) || {}).flatMap((L) => (Array.isArray(L) ? L.map((x) => x && x.produitId) : [])).filter(Boolean)); const op = planVinifOpDe(db, l);
  return { op, produits, familles: uniq([PLANV_EXCLU_FAMILLES[op], catFamilleDevine(l.produit || ''), ...produits.map((id) => planVinifExcluFamDe(planVinifProd(db, id)))].filter(Boolean)) };
}
/* opération catId (et ses intrants) sur la cuve portionId : lignes du plan du lot qui l'excluent. « ailleurs » : une autre ligne de la
   colonne prévoit la même opération ou le même intrant (second sulfitage exclu, premier prévu) */
function planVinifExclusSaisie(db, catId, portionId, date, lignes) {
  if (!catId || !portionId) return []; const R = getR(db, date || todayISO()); const po = R.portions && R.portions[portionId]; if (!po || !po.lotId) return [];
  const typeLot = typeof lotTypeVin === 'function' ? lotTypeVin(db, R, po.lotId) : null; const saisis = uniq((Array.isArray(lignes) ? lignes : []).map((x) => x && x.produitId).filter(Boolean)).map((id) => planVinifProd(db, id)).filter(Boolean);
  const plans = planVinifPourLotChoix(db, R, po.lotId).proposes.filter((p) => planVinifPourType(p, typeLot));
  for (const p of plans) {
    const c = planVinifColonnePourLot(db, R, p, po.lotId); if (!c.col) continue; const V = (l) => planVinifValeur(l, c.col);
    const L = (p.lignes || []).filter((l) => l && l.type === 'etape' && V(l)).map((l) => { const k = planVinifExcluCible(db, l); return { l, exclu: planVinifExclu(l, planVinifCle(l.etendue, c.col)), parOp: k.op === catId, produits: saisis.filter((pr) => k.produits.includes(pr.id) || k.familles.includes(planVinifExcluFamDe(pr))) }; }).filter((x) => x.parOp || x.produits.length);
    if (!L.length) continue; const prevues = L.filter((x) => !x.exclu);
    return L.filter((x) => x.exclu).map((x) => ({ lotId: po.lotId, lotCode: (R.lots[po.lotId] || {}).code || '', planId: p.id, planNom: p.nom, ligneId: x.l.id, etape: x.l.etape, produit: x.l.produit || '', colonne: `${c.col.g.label} · ${c.col.r.label} · ${c.col.f.label}`, ...x.exclu, intrants: x.parOp ? [] : x.produits.map((pr) => pr.nom),
      ailleurs: prevues.some((y) => (x.parOp ? y.parOp : x.produits.every((pr) => y.produits.includes(pr)))) }));
  }
  return [];
}

/* ---------- propositions d'après les règles déjà dans l'application ---------- */
/* avis d'une revendication sur un intrant : { statut: non | condition, source, aVerifier, motif… } ou null (rien à dire) */
function planVinifExcluRegle(db, pr, qualifId, devine) {
  const q = qLabel(qualifId) || qualifId; const base = pr.id ? ruleFor(db, pr.id, qualifId) : null; const nom = pr.nom || '';
  const ref = typeof refRegleProduit === 'function' ? refRegleProduit(db, pr, qualifId) : null; const a = ref ? ref.avis.find((x) => x.statut === 'non' && !(devine && x.sansCompose)) : null;
  if (a) {
    const r = (a.regles || []).find((x) => x.label === a.statutPar && x.statut === 'non') || {}; const lab = refLabel(a.statutPar) || {}; const texte = [r.source, r.ref].filter(Boolean).join(', ');
    return { statut: 'non', origine: 'referentiel', label: a.statutPar, labelNom: refLabelNom(a.statutPar), compose: a.compose ? (refCompose(a.compose) || {}).label || '' : '', regle: r.condition || (a.sansCompose ? 'Aucun intrant hors de ceux que le label accepte' : ''), source: texte, motif: `${lab.label || refLabelNom(a.statutPar)}${r.ref ? `, § ${r.ref}` : ''}`, aVerifier: !!a.aVerifier, intrant: nom };
  }
  const sub = pr.id ? plafondsDe(db).find((x) => x.objet === 'substance' && x.qualifId === qualifId && x.autorise === false && plafondConcerneProduit(db, x, pr)) : null;
  if ((base && base.autorise === false) || sub) return { statut: 'non', origine: 'exploitation', labelNom: q, compose: '', regle: '', source: planVinifTexte((sub && (sub.source || sub.label)) || (base && base.source) || '', 200), motif: q, aVerifier: !!((base && base.aVerifier) || (sub && sub.aVerifier)), intrant: nom };
  const cond = ref ? ref.avis.filter((x) => x.statut === 'condition').flatMap((x) => (x.regles || []).filter((r) => r.statut === 'condition' && r.condition && r.label === x.statutPar).map((r) => ({ labelNom: refLabelNom(r.label), regle: r.condition, source: [r.source, r.ref].filter(Boolean).join(', ') }))) : [];
  return cond.length ? { statut: 'condition', conditions: cond, intrant: nom } : null;
}
/* avis sur la ligne pour une revendication : tous les intrants de la ligne refusés → non ; sinon la condition de l'un d'eux ; sinon rien */
function planVinifExclusAvis(db, l, qualifId) {
  if (!l || l.type !== 'etape' || !qualifList(db).some((q) => q.id === qualifId)) return null; const c = planVinifExcluCible(db, l); let prods = c.produits.map((id) => planVinifProd(db, id)).filter(Boolean); let devine = false;
  if (!prods.length) { const t = String(l.produit || '').trim(); if (/^(sans|pas d)/i.test(t)) return null; const famille = catFamilleDevine(t) || PLANV_EXCLU_FAMILLES[c.op] || ''; if (!t && !famille) return null; prods = [{ nom: t || l.etape, famille, categorie: 'oeno', unite: 'g' }]; devine = true; }
  const A = prods.map((pr) => planVinifExcluRegle(db, pr, qualifId, devine)); if (A.every((x) => x && x.statut === 'non')) return { ...A[0], aVerifier: A.some((x) => x.aVerifier) };
  return A.find((x) => x && x.statut === 'condition') || null;
}
/* [{ ligneId, etape, produit, revId, revLabel, cles (cases vides), avis }] : une proposition par ligne et par revendication */
function planVinifExclusProposes(db, p) {
  const out = []; if (!p) return out; const Rv = planVinifListe(p.revendications);
  (Array.isArray(p.lignes) ? p.lignes : []).filter((l) => l && l.type === 'etape' && l.etendue !== 'groupe').forEach((l) => {
    const C = planVinifCellules(p, l).filter((c) => !c.valeur && !planVinifDosesDe(l, c.key).length); if (!C.length) return;
    Rv.forEach((r) => { const cles = C.filter((c) => c.col.r.id === r.id).map((c) => c.key); if (!cles.length) return; const avis = planVinifExclusAvis(db, l, r.id); if (avis && avis.statut === 'non') out.push({ ligneId: l.id, etape: l.etape, produit: l.produit || '', revId: r.id, revLabel: r.label, cles, avis }); });
  });
  return out;
}

/* note de l'exemple d'origine d'avant 0.201 (elle renvoyait à une personne) : une base qui la porte encore telle quelle l'affiche corrigée ;
   rien n'est réécrit dans la base */
const PLANV_NOTE_ANCIENNE = /^Exemple non officiel : doses courantes à adapter avec votre \S+ et à vérifier sur la fiche technique des produits\.$/;
const planVinifNote = (p) => { const n = (p && p.note) || ''; return PLANV_NOTE_ANCIENNE.test(n) ? 'Exemple non officiel : doses courantes à vérifier sur la fiche technique des produits.' : n; };
/* formulaire d'une opération (cuve et autres contenants de la saisie) : une entrée par ligne du plan, avec les lots concernés */
function planVinifExclusForme(db, catId, f, date) {
  const out = []; if (!f) return out; const ids = uniq([f.portionId, ...(Array.isArray(f.multi) ? f.multi.map((x) => x && x.portionId) : [])].filter(Boolean));
  ids.forEach((id) => planVinifExclusSaisie(db, catId, id, f.date || date, f.lignes).forEach((x) => {
    const y = out.find((z) => z.planId === x.planId && z.ligneId === x.ligneId && z.colonne === x.colonne); if (!y) out.push({ ...x, lots: [x.lotCode] }); else if (!y.lots.includes(x.lotCode)) y.lots.push(x.lotCode);
  }));
  return out;
}
