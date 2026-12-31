/* ============ ACHETEURS DE MOÛTS, DE VINS CLAIRS ET DE FLACONS (0.216.0-alpha.1) ============
   Demande de l'exploitation (27/12/2026) : « dans les sociétés ajouter les partenaires en CAFI, les acheteurs de vins clairs, de moût, de bouteilles ».
   Rôles cochés séparément sur la fiche du partenaire ; ils servent au choix du destinataire (proposé d'abord, jamais un refus), à la traçabilité
   par acheteur (lots, volumes, flacons, cartons reçus, avec leurs dates ; aucun prix) et au rappel d'un lot (25g) :
     apporteurs[].achats = ['vins'?, 'mouts'?, 'flacons'?] (absent = n'est pas noté acheteur) ;
     apporteurs[].nomsEcrits = [autres noms écrits à la main dans les expéditions et qui désignent ce partenaire].
   Les destinataires restent un texte dans les saisies (sortie, mise en carton, expédition) : rien n'y est changé, ni ajouté. Un nom identique à
   celui d'une fiche (casse, accents et espaces ignorés) est reconnu ; un nom différent se relie à la main, sur la fiche (nomsEcrits) : une
   campagne figée ou un mois validé n'est donc jamais touché. Une version antérieure garde ces champs sans les lire. */
const ACHATS_ROLES = [['vins', 'Acheteur de vins clairs (en vrac)', 'acheteur de vins clairs'], ['mouts', 'Acheteur de moûts', 'acheteur de moûts'], ['flacons', 'Acheteur de flacons', 'acheteur de flacons']];
const partenaireAchats = (a) => (a && Array.isArray(a.achats) ? ACHATS_ROLES.map((x) => x[0]).filter((k) => a.achats.includes(k)) : []);
const partenaireAcheteur = (a) => partenaireAchats(a).length > 0;
const partenaireAchatsRoles = (a) => { const S = partenaireAchats(a); return ACHATS_ROLES.filter((x) => S.includes(x[0])).map((x) => x[2]); };
const ACHETEURS_NOMS_MAX = 30;
// modules dont la lecture ouvre ce qu'un acheteur a reçu (fiche du partenaire, fiche d'un lot) : ceux qui montrent déjà ces livraisons
const ACHETEURS_DROITS = ['trace', 'registres'];

/* ---------- un nom écrit → la fiche du partenaire ---------- */
const nomPlie = (t) => norm(t).replace(/\s+/g, ' ').trim();
// même nom à la ponctuation et à la forme juridique près : sert seulement à proposer, jamais à relier
const NOM_FORMES_RE = /\b(sarl|sas|sasu|sa|scea|scev|gaec|earl|eurl|snc|sica|sca|gfa|ets|etablissements|societe|ste)\b/g;
const nomProche = (t) => nomPlie(t).replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').replace(NOM_FORMES_RE, ' ').replace(/\s+/g, ' ').trim();
// → (texte) => partenaire | null ; le nom d'une fiche l'emporte sur un nom relié
function partenaireIndex(db) {
  const P = new Map(); const E = new Map();
  ((db && db.apporteurs) || []).forEach((a) => { if (!a || !a.id) return; const k = nomPlie(a.nom); if (k && !P.has(k)) P.set(k, a); (Array.isArray(a.nomsEcrits) ? a.nomsEcrits : []).forEach((n) => { const q = nomPlie(n); if (q && !E.has(q)) E.set(q, a); }); });
  return (t) => { const k = nomPlie(t); return k ? P.get(k) || E.get(k) || null : null; };
}
const partenaireDeNom = (db, t) => partenaireIndex(db)(t);
// destinataires écrits à la main dans les sorties et les expéditions : Map(nom plié → { nom, n, derniere })
function destinatairesEcrits(db) {
  const M = new Map(); const add = (t, date) => String(t || '').split(' ; ').forEach((y) => { const nom = y.trim(); const k = nomPlie(nom); if (!k) return; const x = M.get(k) || { nom, n: 0, derniere: '' }; x.n += 1; if (String(date || '') > x.derniere) { x.derniere = String(date || ''); x.nom = nom; } M.set(k, x); });
  (db.ops || []).forEach((o) => { if (!o) return; if (o.type === 'sortie') add(o.destinataire, o.date); liesEnvoisDirects(o).forEach((d) => add((d.envoiDist || {}).destinataire, o.date)); });
  (db.habillages || []).forEach((h) => { if (h && h.type === 'carton') habExpeditions(h).forEach((e) => add(e.destinataire, e.date || h.date)); });
  return M;
}
// noms écrits qui n'ont pas de fiche, du plus récent au plus ancien ; propose = seule fiche au nom proche ('' sinon)
function acheteurNomsSansFiche(db) {
  const idx = partenaireIndex(db); const pr = new Map(); (db.apporteurs || []).forEach((a) => { if (!a || estArchive(a)) return; const k = nomProche(a.nom); if (k) pr.set(k, pr.has(k) ? null : a); });
  return [...destinatairesEcrits(db).values()].filter((x) => !idx(x.nom)).map((x) => { const a = pr.get(nomProche(x.nom)); return { ...x, propose: a ? a.id : '' }; }).sort((x, y) => (x.derniere < y.derniere ? 1 : x.derniere > y.derniere ? -1 : frCompareNum(x.nom, y.nom)));
}
function acheteurRelier(db, nom, pid) {
  const t = String(nom || '').replace(/\s+/g, ' ').trim(); const a = (db.apporteurs || []).find((x) => x && x.id === pid); if (!t) return fail('Nom vide.'); if (!a) return fail('Choisissez le partenaire à relier.', { champ: 'partenaireId' });
  const d = partenaireDeNom(db, t); if (d) return d.id === a.id ? okr({ id: a.id, deja: true }) : fail(`« ${t} » désigne déjà le partenaire « ${archNom(d)} ».`, { champ: 'partenaireId' });
  const L = Array.isArray(a.nomsEcrits) ? a.nomsEcrits : []; if (L.length >= ACHETEURS_NOMS_MAX) return fail(`Au plus ${ACHETEURS_NOMS_MAX} noms écrits par partenaire.`); a.nomsEcrits = [...L, t.slice(0, 200)]; return okr({ id: a.id });
}

/* ---------- enregistrement de la fiche (apporteurSave, 31-crud) ---------- */
// → { patch, retirer [champs], role } | { msg, champ } ; un champ absent de s est gardé ; ex = fiche d'avant (null : nouvelle)
function partenairePlusNorm(db, s, ex, nom) {
  const patch = {}; const retirer = []; const k = nomPlie(nom);
  const autre = (db.apporteurs || []).find((a) => a && (!ex || a.id !== ex.id) && (Array.isArray(a.nomsEcrits) ? a.nomsEcrits : []).some((n) => nomPlie(n) === k));
  if (autre) return { msg: `« ${nom} » est un nom relié au partenaire « ${archNom(autre)} » : retirez-le d’abord de sa fiche.`, champ: 'nom' };
  if (s.achats !== undefined) { const L = partenaireAchats({ achats: s.achats || [] }); if (L.length) patch.achats = L; else retirer.push('achats'); }
  if (s.cafi !== undefined) { const r = cafiNorm(s.cafi, ex); if (r.msg) return r; if (r.cafi) patch.cafi = r.cafi; else retirer.push('cafi'); }
  // noms écrits : une fiche renommée garde son ancien nom s'il figure dans des expéditions, sinon celles-ci n'auraient plus de fiche
  const avant = ex && Array.isArray(ex.nomsEcrits) ? ex.nomsEcrits : []; const L0 = s.nomsEcrits !== undefined ? (Array.isArray(s.nomsEcrits) ? s.nomsEcrits : []) : avant; const vus = new Set([k]); const N = [];
  const pris = partenaireIndex({ apporteurs: (db.apporteurs || []).filter((a) => a && (!ex || a.id !== ex.id)) });
  for (const n of [...L0, ...(ex && nomPlie(ex.nom) !== k && destinatairesEcrits(db).has(nomPlie(ex.nom)) ? [ex.nom] : [])]) { const t = String(n || '').replace(/\s+/g, ' ').trim().slice(0, 200); const q = nomPlie(t); if (!q || vus.has(q)) continue; const p = pris(t); if (p) return { msg: `« ${t} » désigne déjà le partenaire « ${archNom(p)} ».`, champ: 'nomsEcrits' }; vus.add(q); N.push(t); }
  if (N.length > ACHETEURS_NOMS_MAX) return { msg: `Au plus ${ACHETEURS_NOMS_MAX} noms écrits par partenaire.`, champ: 'nomsEcrits' };
  if (N.length) patch.nomsEcrits = N; else if (ex && ex.nomsEcrits !== undefined) retirer.push('nomsEcrits');
  const apres = { ...(ex || {}), ...patch }; retirer.forEach((c) => { delete apres[c]; });
  return { patch, retirer, role: partenaireAcheteur(apres) || !!cafiDe(apres) };
}
// saisies qui citent le partenaire comme destinataire : par son identifiant, et par son nom s'il est noté acheteur ou relié à des noms écrits
function acheteurUsage(db, id) {
  const a = (db.apporteurs || []).find((x) => x && x.id === id); if (!a) return 0;
  let n = (db.ops || []).filter((o) => o && o.sortie && o.sortie.destinataireId === id).length + (db.titresMouvement || []).filter((t) => t && t.destinataire && t.destinataire.partenaireId === id).length;
  if (partenaireAcheteur(a) || (Array.isArray(a.nomsEcrits) && a.nomsEcrits.length)) { const M = destinatairesEcrits(db); uniq([a.nom, ...(a.nomsEcrits || [])].map(nomPlie)).forEach((k) => { n += (M.get(k) || { n: 0 }).n; }); }
  return n || destRefUsage(db, id); // 0.222 : fiche gardée avec une sortie ou une expédition
}

/* ---------- choix du destinataire : les acheteurs qui conviennent d'abord ---------- */
const ACHETEUR_SANS = /distill|vinaigr|perte|destruction|echantillon|consommation|prestation/;
// ce qui part d'une cuve : 'mouts' | 'vins' | '' (lies, rebêches, envoi en distillerie, perte… : pas un achat)
function acheteurQuoiCuve(db, R, portionId, sousType) {
  if (ACHETEUR_SANS.test(norm(sousType || ''))) return ''; const p = portionId && R && R.pinfo && R.pinfo[portionId]; if (!p) return ''; const n = tmNatureLot(db, R, (R.lots || {})[p.lotId] || lotById(db, p.lotId));
  return n === 'mout' ? 'mouts' : n === 'lies' || n === 'rebeche' ? '' : 'vins';
}
// ce que porte un titre de mouvement : MVV → moûts ; flacons, cartons, palettes → flacons ; vrac → vins clairs
function acheteurQuoiTitre(t) {
  if (!t) return ''; const A = (t.articles || []).filter(Boolean); if (t.type === 'mvv') return A.length && A.every((a) => /^M00[67]$/.test(a.produit || '')) ? '' : 'mouts';
  return A.some((a) => (Array.isArray(a.colis) ? a.colis : []).some((c) => c && c.type && c.type !== 'VL')) ? 'flacons' : 'vins';
}
// rang d'un partenaire dans une liste de choix : les acheteurs de « quoi » d'abord, les autres acheteurs ensuite
const acheteurRang = (a, quoi) => (partenaireAchats(a).includes(quoi) ? 2 : partenaireAcheteur(a) ? 1 : 0);
const ACHETEUR_ROLE_RE = /^achat:(vins|mouts|flacons)$/;
const acheteurTri = (role, x, y) => { const m = ACHETEUR_ROLE_RE.exec(String(role || '')); return m ? acheteurRang(y, m[1]) - acheteurRang(x, m[1]) : 0; };
const acheteurPreset = (role) => { const m = ACHETEUR_ROLE_RE.exec(String(role || '')); return m ? { apporteur: false, achats: [m[1]] } : null; };
// liste d'un champ à saisie libre : acheteurs de « quoi », puis la liste d'avant (suite), puis les autres partenaires ; jamais un nom retiré
function acheteurDestinataires(db, quoi, suite) {
  const vus = new Set(); const out = []; const idx = partenaireIndex(db); const add = (value, sub) => { const k = nomPlie(value); if (!k || vus.has(k)) return; vus.add(k); if (estArchive(idx(value))) return; /* fiche archivée : plus proposée, même déjà écrite */ out.push({ value, label: value, ...(sub ? { sub } : {}) }); };
  const P = (db.apporteurs || []).filter((a) => a && String(a.nom || '').trim() && !a.masque && !estArchive(a)).sort((a, b) => frCompareBase(a.nom, b.nom)); const role = (ACHATS_ROLES.find((x) => x[0] === quoi) || [])[2] || '';
  if (role) P.filter((a) => partenaireAchats(a).includes(quoi)).forEach((a) => add(String(a.nom).trim(), role));
  (suite || []).forEach((o) => (typeof o === 'string' ? add(o) : o && add(o.value, o.sub))); P.forEach((a) => add(String(a.nom).trim())); return out;
}

// destinataires déjà écrits dans les mises en carton et leurs expéditions
const habDestinataires = (db) => uniq(habillages(db).flatMap((h) => habExpeditions(h).map((e) => e.destinataire)).filter((x) => x && !x.includes(' ; '))).sort(frCompareNum);

/* ---------- ce qu'un acheteur a reçu ---------- */
// destinataire d'une sortie : le texte écrit, sinon celui du titre de mouvement relié
function acheteurDe(db, x, idx) {
  let ecrit = String(x.tiers || '').trim(); let p = destRefFiche(db, x.destRef, ecrit) || idx(ecrit); // 0.222 : fiche gardée avec la saisie
  if (!ecrit) { const t = x.habId ? tmDeHab(db, x.habId) : x.opId ? tmDeOp(db, x.opId) : null; const d = (t && t.destinataire) || {}; p = d.partenaireId ? (db.apporteurs || []).find((a) => a && a.id === d.partenaireId) || null : null; ecrit = String((p && p.nom) || d.nom || '').trim(); p = p || idx(ecrit); }
  return { ...x, tiers: ecrit, pid: p ? p.id : '', partenaire: p ? p.nom : '' };
}
// livraisons de la période (o : { du, au, pid, nom, garder }) : sorties de cave et expéditions, jamais une perte, une casse ni une destruction
function acheteurLivraisons(db, R, o) {
  const f = o || {}; const idx = partenaireIndex(db); const k = f.nom ? nomPlie(f.nom) : '';
  return regSorties(db, R, (d) => (!f.du || d >= f.du) && (!f.au || d <= f.au)).filter((x) => regLivre(x) && (!f.garder || f.garder(x))).map((x) => acheteurDe(db, x, idx)).filter((x) => (f.pid ? x.pid === f.pid : k ? !x.pid && nomPlie(x.tiers) === k : true));
}
// une ligne par acheteur : { cle, pid, nom, ecrits, L, volL, nb, cartons, premiere, derniere } ; sans destinataire en dernier (cle '')
function acheteursListe(db, R, o) {
  const M = new Map(); acheteurLivraisons(db, R, o).forEach((x) => { if (!x.tiers && /consommation_interne|echantillon/.test(x.sousType || '')) return; const cle = x.pid ? `p:${x.pid}` : x.tiers ? `n:${nomPlie(x.tiers)}` : ''; if (!M.has(cle)) M.set(cle, { cle, pid: x.pid, nom: x.partenaire || x.tiers, L: [] }); M.get(cle).L.push(x); });
  return [...M.values()].map((g) => ({ ...g, ...acheteurTotaux(g.L), ecrits: uniq(g.L.map((x) => x.tiers).filter((t) => t && nomPlie(t) !== nomPlie(g.nom))) })).sort((a, b) => (!a.cle ? 1 : !b.cle ? -1 : frCompareNum(a.nom, b.nom)));
}
const acheteurTotaux = (L) => ({ n: L.length, volL: sum(L, (x) => num(x.volL)), nb: sum(L, (x) => num(x.nb)), cartons: sum(L, (x) => num(x.cartons)), premiere: L.length ? L.reduce((m, x) => (x.date < m ? x.date : m), L[0].date) : '', derniere: L.reduce((m, x) => (x.date > m ? x.date : m), '') });
const acheteurLots = (L) => uniq(L.map((x) => x.lotId).filter(Boolean));
// ce qu'un destinataire a déjà reçu : rôles proposés à la création de sa fiche
const acheteurAchatsDe = (db, R, L) => partenaireAchats({ achats: uniq((L || []).map((x) => { if (x.nb != null) return 'flacons'; if (ACHETEUR_SANS.test(norm(`${x.sousType || ''} ${x.motif || ''}`))) return ''; const n = tmNatureLot(db, R, (R.lots || {})[x.lotId] || lotById(db, x.lotId)); return n === 'mout' ? 'mouts' : n === 'lies' || n === 'rebeche' ? '' : 'vins'; })) });
const ACHETEUR_ENTETES = ['Date', 'Nature', 'Lot', 'Lot fini', 'Mise en carton', 'Désignation', 'Volume (hL)', 'Flacons', 'Cartons', 'Document', 'Nom écrit'];
// lignes du tableau, de l'impression et du tableur ; aucun prix
function acheteurLignes(db, R, L) {
  return L.map((x) => { const h = x.habId ? habDe(db, x.habId) : null; const f = x.finiId ? finiDe(db, x.finiId) : null; const l = x.lotId ? (R.lots || {})[x.lotId] || lotById(db, x.lotId) || {} : {};
    return [x.date, x.type === 'expedition' ? x.op : x.nature, x.lot || '', f ? f.code || '' : '', h ? h.code || '' : '', (h && h.designation) || (f && f.designation) || l.designation || '', x.volL == null ? '' : r2(num(x.volL) / 100), x.nb == null ? '' : num(x.nb), x.cartons == null ? '' : num(x.cartons), x.doc || x.ref || '', x.pid && nomPlie(x.tiers) !== nomPlie(x.partenaire) ? x.tiers : '']; });
}
const ACHETEURS_ENTETES = ['Acheteur ou destinataire', 'Coordonnées', 'Livraisons', 'Lots', 'Volume (hL)', 'Flacons', 'Cartons', 'Première livraison', 'Dernière livraison'];
const ACHETEUR_SANS_NOM = 'Destinataire non renseigné';
const acheteursLignes = (db, A) => A.map((g) => [g.nom || ACHETEUR_SANS_NOM, rappelContact(db, g.nom), g.n, acheteurLots(g.L).length, g.volL ? r2(g.volL / 100) : '', g.nb || '', g.cartons || '', g.premiere, g.derniere]);
const ACHETEURS_MENTION = 'D’après les sorties de cave et les expéditions enregistrées : ni pertes, ni casse, ni destruction. Aucun prix.';
// tableur : une feuille de synthèse, une feuille de toutes les livraisons
function acheteursFeuilles(db, R, A, titre) {
  const J = (l, K) => l.map((v, i) => (K.includes(i) ? fmtDate(v) : v));
  return [{ nom: 'Acheteurs', lignes: [[titre], [ACHETEURS_MENTION], [], ACHETEURS_ENTETES, ...acheteursLignes(db, A).map((l) => J(l, [7, 8]))] }, { nom: 'Livraisons', lignes: [[titre], [ACHETEURS_MENTION], [], ['Acheteur ou destinataire', ...ACHETEUR_ENTETES], ...A.flatMap((g) => acheteurLignes(db, R, g.L).map((l) => [g.nom || ACHETEUR_SANS_NOM, ...J(l, [0])]))] }];
}
