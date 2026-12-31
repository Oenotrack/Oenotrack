/* ============ GUIDES « COMMENT FAIRE ? » (0.56.0-alpha.1 ; 0.220.0-alpha.1 : bibliothèque relue, dix thèmes) ============
   Bibliothèque de guides pas à pas, dans le code (jamais dans la base), lisibles sans IA. Un fichier par thème : 16zaaa-guides-prise.js à
   16zaaj-guides-reglages.js (un `GUIDES.push(…)` chacun) ; ce fichier-ci garde les thèmes, les renvois et les fonctions communes.
   Un guide appartient à un thème (GUIDES_THEMES) et à un ou plusieurs modules (`modules` : tous affichés et autorisés, sinon il n'est pas
   proposé) ; une étape a un titre court, un texte (GUIDE_TEXTE_MAX caractères au plus), et éventuellement l'écran à ouvrir (`module`, `sub`,
   `sub2` ou `clic` comme la visite guidée) et l'élément à montrer (`cible`, même syntaxe que VISITE_CHAPITRES : « A || B », « @onglets »,
   `ouvrir`). « Me montrer » rejoue les étapes qui ont une cible dans la visite guidée (guideParcours). `si(db)` (guide ou étape) : proposé
   seulement si la fonction est en service. Les guides nourrissent aussi l'assistant IA (iaAideDoc) et leurs images (16zazzc, tools/images-guides.mjs).
   Un guide = une entrée de GUIDES traduite dans les 6 langues ; une cible nouvelle = vérifiée par t113 ; un guide retiré laisse son
   identifiant dans GUIDES_RENVOIS (liens, QR et fiches déjà imprimées). */
const GUIDES_THEMES = [
  { id: 'prise', label: 'Prise en main', icone: '🧭', aide: 'Commencer, saisir, chercher, corriger' },
  { id: 'vendange', label: 'Vendange & pressoir', icone: '🍇', aide: 'Vignoble, pesées, marcs, moûts, rouges' },
  { id: 'vinif', label: 'Cuverie & opérations', icone: '🛢', aide: 'Cuves, lots, soutirages, assemblages' },
  { id: 'labo', label: 'Analyses & dégustation', icone: '🔬', aide: 'Bulletins, échantillons, essais, fiches' },
  { id: 'intrants', label: 'Produits & partenaires', icone: '⚖', aide: 'Intrants, stocks, fournisseurs, contrats' },
  { id: 'hygiene', label: 'Hygiène & matériel', icone: '🧽', aide: 'Nettoyage, entretien, zones et plans' },
  { id: 'cave', label: 'Tirage, cave & expédition', icone: '🥂', aide: 'Tirage, flacons, dégorgement, mise' },
  { id: 'registres', label: 'Registres & contrôles', icone: '📑', aide: 'Traçabilité, déclarations, audits' },
  { id: 'equipe', label: 'Équipe & sécurité', icone: '🔐', aide: 'Comptes, droits, mots de passe' },
  { id: 'donnees', label: 'Données & réglages', icone: '⚙', aide: 'Sauvegarde, Drive, affichage, IA' },
];
const GUIDE_TEXTE_MAX = 240; // au-delà, une étape se lit mal sur un téléphone : la couper en deux
// guides réunis en 0.220.0-alpha.1 : l'ancien identifiant ouvre le guide qui l'a repris
const GUIDES_RENVOIS = { 'petit-domaine': 'bien-commencer', 'liste-intrants': 'listes-produits', 'materiel-plans': 'plans-batiments', 'certificats-vendeurs': 'certification-bio' };
// rubrique des Paramètres : l'élément voulu, sinon son nom dans le menu (ordinateur) ou le retour à la liste (téléphone)
const guideParam = (rub, cible) => [cible, `[data-params-item="${rub}"]`, `[data-params-rubrique="${rub}"] .params-retour`].filter(Boolean).join(' || ');
const GUIDES = [];
// guides proposés : tous leurs modules affichés et autorisés (`voir(module)` = accès) ; Paramètres toujours (module fixe)
// 0.200.0-alpha.1 : `vis(module, page)` = page affichée (type de structure et niveau) ; un guide dont tous les écrans sont cachés n'est pas proposé
const guideCache = (g, vis) => { const E = (g.etapes || []).filter((e) => e.module); return !!vis && E.length > 0 && !E.some((e) => vis(e.module, e.sub)); };
// 0.220.0-alpha.1 : `n` = rang d'origine de l'étape (celui de son image), quand des étapes conditionnelles sont retirées
function guidesListe(db, voir, vis) {
  const ok = (m) => m === 'params' || (moduleActif(db, m) && (!voir || voir(m)));
  return GUIDES.filter((g) => (g.modules || []).every(ok) && (!g.si || g.si(db)) && (!g.droit || !voir || voir(g.droit)) && !guideCache(g, vis)).map((g) => ({ ...g, etapes: g.etapes.map((e, i) => ({ ...e, n: i })).filter((e) => !e.si || e.si(db)).map((e) => ({ ...e, ouvrable: !e.module || ok(e.module) })) }));
}
const guideIdDe = (id) => GUIDES_RENVOIS[id] || id;
const guideDe = (id) => { const k = guideIdDe(id); return GUIDES.find((g) => g.id === k) || null; };
const guideTheme = (id) => GUIDES_THEMES.find((t) => t.id === id) || { id, label: id, icone: '' };
// recherche sans accents ni casse, dans le texte d'origine et sa traduction (`t`, fonction de traduction de l'interface)
// 0.198.0-alpha.1 (audit E-M11) : classés — mots dans le titre, puis dans les mots-clés et le résumé, puis dans le texte des étapes ;
// `rangMax` 1 : titre et mots-clés seulement (recherche de l'en-tête)
function guidesChercher(L, q, t, rangMax) { return norm(q || '').trim() ? guidesRecherche(L, q, t, rangMax) : L; } // 0.203.0-alpha.1 : mots simples, synonymes, pluriels et fautes légères (16zazj)
// « Me montrer » : étapes qui ont une cible et un écran ouvrable → chapitres de la visite guidée (un chapitre par étape), à partir de `depuis`
function guideParcours(g, depuis) {
  const d = Math.max(0, depuis || 0);
  return (g.etapes || []).map((e, i) => ({ e, i })).filter(({ e, i }) => i >= d && e.cible && e.ouvrable !== false)
    .map(({ e, i }) => ({ id: `guide:${g.id}`, titre: g.titre, module: e.module || null, etapes: [{ cible: e.cible, titre: e.titre, texte: e.texte, rang: i, ...(e.sub ? { sub: e.sub } : {}), ...(e.clic != null ? { clic: e.clic } : {}), ...(e.ouvrir ? { ouvrir: e.ouvrir } : {}), ...(e.form ? { form: e.form } : {}) }] }));
}
// contrôle de la bibliothèque (tests) : thèmes connus, modules connus, identifiants uniques, au moins deux étapes
function guidesControle(modulesConnus) {
  const E = []; const ids = new Set(); const mods = new Set([...(modulesConnus || []), 'params']);
  GUIDES.forEach((g) => {
    if (ids.has(g.id)) E.push(`${g.id} : identifiant en double`); ids.add(g.id);
    if (!GUIDES_THEMES.some((t) => t.id === g.theme)) E.push(`${g.id} : thème inconnu`);
    (g.modules || []).forEach((m) => { if (!mods.has(m)) E.push(`${g.id} : module inconnu ${m}`); });
    if (!g.titre || !g.resume || (g.etapes || []).length < 2) E.push(`${g.id} : titre, résumé ou étapes manquants`);
    if (!guideParcours({ ...g, etapes: (g.etapes || []).map((e) => ({ ...e, ouvrable: true })) }).length) E.push(`${g.id} : aucune étape à montrer`); // 0.198.0-alpha.1 (audit E-m17)
    g.etapes.forEach((e, i) => { if (!e.titre || !e.texte) E.push(`${g.id}.${i} : étape incomplète`); else if (e.texte.length > GUIDE_TEXTE_MAX) E.push(`${g.id}.${i} : texte trop long (${e.texte.length})`); if (e.module && !mods.has(e.module)) E.push(`${g.id}.${i} : module inconnu ${e.module}`); if (e.sub && !e.module) E.push(`${g.id}.${i} : sous-onglet sans module`); });
  });
  Object.keys(GUIDES_RENVOIS).forEach((k) => { if (ids.has(k)) E.push(`${k} : renvoi et guide à la fois`); if (!ids.has(GUIDES_RENVOIS[k])) E.push(`${k} : renvoi vers un guide inconnu`); });
  return E;
}
