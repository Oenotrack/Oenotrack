/* ============ « COMMENT FAIRE ? » : PARCOURS PAR MÉTIER (0.220.0-alpha.1) ============
   Pour chaque activité (STRUCTURE_TYPES), les guides à suivre dans l'ordre, en quatre ou cinq temps. Ce qui est déjà fait se lit dans la
   base (une pesée, une sauvegarde, une analyse…) : rien n'est enregistré pour cela, et un guide sans trace dans la base est « à lire ».
   Un guide dont l'écran est caché, non autorisé ou sans objet n'apparaît pas (la liste vient de guidesListe). */
const GUIDES_METIERS = {
  vigneron: [
    ['Pour commencer', ['bien-commencer', 'structure', 'vignoble', 'sauvegarde', 'installer']],
    ['À la vendange', ['pesee-marc', 'rouge', 'doux', 'enrichissement']],
    ['Au chai', ['operation', 'corriger-operation', 'ma-journee', 'suivi-cuverie', 'analyses', 'reception', 'nettoyage-noter']],
    ['Les flacons', ['chantier', 'bouteilles-cave', 'cave-degorgement', 'mise']],
    ['Les papiers', ['registres-a-presenter', 'drm', 'declaration-recolte']],
  ],
  negoce: [
    ['Pour commencer', ['bien-commencer', 'structure', 'equipe-personne', 'reprendre-fichiers', 'sauvegarde']],
    ['Les achats', ['contrats-achat', 'citerne-apporteurs', 'presse-ailleurs', 'echantillons']],
    ['En cuverie', ['operation', 'mouvements-lies', 'ma-journee', 'codification', 'inventaire', 'nettoyage-noter']],
    ['Tirage et expédition', ['chantier', 'cave-degorgement', 'mise', 'acheteurs', 'titres-mouvement']],
    ['Registres et contrôles', ['registres-a-presenter', 'drm', 'declaration-production', 'rappel-lot', 'audit-partage']],
  ],
  cooperative: [
    ['Pour commencer', ['bien-commencer', 'structure', 'equipe-personne', 'sites-droits', 'reprendre-fichiers', 'sauvegarde']],
    ['Les apports', ['contrats-achat', 'pesee-marc', 'pesees-suite', 'balance-reliee', 'citerne-apporteurs']],
    ['En cuverie', ['operation', 'ma-journee', 'codification', 'echantillons', 'inventaire', 'nettoyage-noter']],
    ['Tirage et expédition', ['chantier', 'cave-degorgement', 'mise', 'acheteurs', 'titres-mouvement']],
    ['Registres et contrôles', ['registres-a-presenter', 'drm', 'declaration-production', 'rappel-lot', 'audit-partage']],
  ],
  prestataire: [
    ['Pour commencer', ['bien-commencer', 'structure', 'equipe-personne', 'sauvegarde', 'installer']],
    ['Le travail pour vos clients', ['comptes-partenaires', 'travail-facon', 'pesee-marc', 'chantier', 'mise', 'cave-degorgement']],
    ['Au chai', ['operation', 'ma-journee', 'nettoyage-noter', 'plan-maintenance', 'etiquettes-qr']],
    ['Registres et contrôles', ['registres-a-presenter', 'titres-mouvement', 'drm', 'rappel-lot', 'audit-partage']],
  ],
};
const _gfA = (db, k) => (Array.isArray(db && db[k]) ? db[k].filter((x) => x && typeof x === 'object') : []);
const _gfOp = (db, ...ids) => { const S = structureOps(db).ids; return ids.some((i) => S.has(i)); };
const _gfType = (db, f) => _gfA(db, 'ops').some(f);
// guide → déjà fait ? (absent : aucune trace possible dans la base, le guide est « à lire »)
const GUIDES_FAITS = {
  'bien-commencer': (db) => !!String((db.entreprise || {}).nom || '').trim() && _gfA(db, 'contenants').length > 0,
  structure: (db) => structureReglage(db).defini,
  vignoble: (db) => _gfA(db, 'parcelles').length > 0,
  sauvegarde: (db) => !!((db.meta || {}).derniereExport || (db.meta || {}).derniereEnLigne || (db.meta || {}).derniereSync),
  'equipe-personne': (db) => securiteActive(db) && _gfA(db, 'utilisateurs').length > 1,
  'sites-droits': (db) => _gfA(db, 'utilisateurs').some((u) => !!sitesLimiteNorm(u.sites)),
  'reprendre-fichiers': (db) => _gfA(db, 'apporteurs').length + _gfA(db, 'parcelles').length > 0 && _gfA(db, 'contenants').length > 0,
  'pesee-marc': (db) => _gfOp(db, 'apport') && _gfOp(db, 'pressurage'),
  'pesees-suite': (db) => _gfA(db, 'ticketsImprimes').length > 0,
  rouge: (db) => _gfOp(db, 'encuvage'),
  doux: (db) => _gfType(db, (o) => (o.type === 'apport' && ((o.pesee || {}).trie || o.trie)) || o.sousType === 'mutage'),
  enrichissement: (db) => _gfOp(db, 'enrichissement'),
  operation: (db) => _gfType(db, (o) => ['intrant', 'suivi', 'transfert', 'soutirage', 'debourbage', 'assemblage'].includes(o.type)),
  'mouvements-lies': (db) => _gfType(db, (o) => !!o.groupe),
  'suivi-cuverie': (db) => _gfType(db, (o) => o.type === 'suivi' && !o.sousType),
  'citerne-apporteurs': (db) => _gfOp(db, 'entree_mout'),
  'presse-ailleurs': (db) => _gfA(db, 'centresPressurage').length > 0,
  analyses: (db) => _gfA(db, 'analyses').length > 0,
  echantillons: (db) => _gfA(db, 'echantillons').length > 0,
  reception: (db) => _gfA(db, 'arrivages').length > 0,
  'nettoyage-noter': (db) => _gfA(db, 'hygiene').length > 0,
  'plan-maintenance': (db) => _gfA(db, 'maintenance').length > 0,
  codification: (db) => _gfA(db, 'codifRegles').some((r) => (r.versions || []).length > 0),
  inventaire: (db) => _gfType(db, (o) => !!o.inventaire),
  chantier: (db) => _gfType(db, (o) => o.type === 'tirage' && o.sousType !== 'mise_bouteille'),
  'bouteilles-cave': (db) => _gfA(db, 'emplacements').length > 0 || _gfOp(db, 'remuage', 'deplacement_bouteilles', 'mise_lattes', 'mise_pointes'),
  'cave-degorgement': (db) => _gfType(db, (o) => o.type === 'degorgement'),
  mise: (db) => _gfOp(db, 'mise_bouteille'),
  acheteurs: (db) => _gfType(db, (o) => o.type === 'sortie'),
  'titres-mouvement': (db) => _gfA(db, 'titresMouvement').length > 0,
  drm: (db) => _gfA(db, 'drmDeclarations').length > 0,
  'declaration-recolte': (db) => _gfA(db, 'declarationsRecolte').length > 0,
  'declaration-production': (db) => _gfA(db, 'declarationsProduction').length > 0,
  'contrats-achat': (db) => _gfA(db, 'contratsAchat').length > 0,
  'comptes-partenaires': (db) => _gfA(db, 'comptesMouvements').length > 0,
  'travail-facon': (db) => _gfA(db, 'dossiersFacon').length > 0,
  'audit-partage': (db) => _gfA(db, 'audits').some((a) => (a.envois || []).length > 0),
};
// plus : ce que l'appareil sait et pas la base ({ installer: true | false })
function guideEtat(db, id, plus) {
  if (plus && typeof plus[id] === 'boolean') return plus[id] ? 'fait' : 'afaire';
  const f = GUIDES_FAITS[id]; if (!f) return 'alire'; try { return f(db) ? 'fait' : 'afaire'; } catch (e) { return 'alire'; }
}
// L : guides proposés à cette personne (guidesListe) → { type, parties [{ titre, guides [{ g, etat }] }], n, faits, suivant }
function guidesMetier(db, type, L, plus) {
  const def = GUIDES_METIERS[type] || GUIDES_METIERS.vigneron; const M = new Map((L || []).map((g) => [g.id, g]));
  const parties = def.map(([titre, ids]) => ({ titre, guides: ids.filter((id) => M.has(id)).map((id) => ({ g: M.get(id), etat: guideEtat(db, id, plus) })) })).filter((p) => p.guides.length);
  const T = parties.flatMap((p) => p.guides); const S = T.filter((x) => x.etat !== 'alire'); const suivant = S.find((x) => x.etat === 'afaire');
  return { type: GUIDES_METIERS[type] ? type : 'vigneron', parties, n: S.length, faits: S.filter((x) => x.etat === 'fait').length, suivant: suivant ? suivant.g.id : '' };
}
