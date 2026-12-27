/* ============ DONNÉES DE RÉFÉRENCE : SOURCE, DATE DU RELEVÉ, RYTHME, VALEURS DE L'ANNÉE (0.210.0-alpha.1, audit L1-11 et L5-30) ============
   Paramètres › Données & application › « 📚 Données de référence » (68uc-donnees-reference.jsx). Tout ce qu'Œnotrack apporte avec lui et qui
   vieillit : d'où cela vient, quand cela a été relevé, à quel rythme cela change, et si c'est à relire. Rien dans la base.
   - `releve` : date ISO, ou fonction quand la date est écrite dans un fichier généré ; `rythme` : DREF_RYTHMES ;
   - valeurs de l'année (Champagne) : relevées par Œnotrack, saisies par l'exploitation, ou à saisir — jamais devinées.
   Mettre à jour une table = changer sa date ici (bloc 276 : aucune table relevée sans date). */
const DREF_RYTHMES = {
  an: { mois: 12, label: 'Change chaque année' },
  texte: { mois: 24, label: 'Change avec les textes' },
  rare: { mois: 0, label: 'Change rarement' },
};
const DREF_GROUPES = [['appellations', 'Appellations et cahiers des charges'], ['intrants', 'Intrants et labels'], ['champagne', 'Champagne'], ['douane', 'Documents officiels'], ['securite', 'Sécurité']];
const drefIso = (s) => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s || '')); return m ? `${m[3]}-${m[2]}-${m[1]}` : (isoOK(s) ? s : ''); };
const DREF_TABLES = [
  { id: 'appellations', groupe: 'appellations', label: 'Liste des appellations (France, Europe, États-Unis, Australie)', source: 'INAO, eAmbrosia, MASAF, MAPA, OFAG, TTB, Wine Australia', releve: () => APP_REF_RELEVE, rythme: 'an', ou: ['params', 'profil', 'appellations'] },
  { id: 'cahiers', groupe: 'appellations', label: 'Cahiers des charges français (cépages, rendements, teneurs, durées)', source: 'Cahiers homologués, Bulletin officiel du ministère de l’Agriculture ; eAmbrosia', releve: () => CDC_RELEVE, rythme: 'an', ou: ['params', 'profil', 'appellations'] },
  { id: 'denominations', groupe: 'appellations', label: 'Dénominations et mentions des appellations', source: 'Cahiers des charges homologués (Bulletin officiel)', releve: '2026-11-28', rythme: 'an', ou: ['params', 'profil', 'appellations'] },
  { id: 'aires', groupe: 'appellations', label: 'Communes de l’aire de chaque appellation', source: 'Cahiers des charges homologués ; codes des communes : cadastre Etalab', releve: '2026-11-29', rythme: 'an', ou: ['params', 'profil', 'appellations'] },
  { id: 'enrichissement', groupe: 'appellations', label: 'Enrichissement maximal de chaque région', source: 'Règlement (UE) n° 1308/2013, annexe VIII', releve: '2026-11-27', rythme: 'texte', ou: ['params', 'calculs'] },
  { id: 'remise', groupe: 'appellations', label: 'Remise en cercle : déclaration préalable', source: 'Cahiers des charges homologués', releve: () => REMISE_REGLES_RELEVE, rythme: 'an', ou: ['cave', 'remise'] },
  { id: 'transvasage', groupe: 'appellations', label: 'Transvasage : formats, déclaration et registre', source: 'Cahiers des charges homologués', releve: () => TRANSVASAGE_REGLES_RELEVE, rythme: 'an', ou: ['degorgement', 'transvasage'] },
  { id: 'labels', groupe: 'intrants', label: 'Substances autorisées, doses et SO₂ total par label', source: 'Règlements (UE) 2019/934 et 2021/1165, Code OIV 2026, cahiers des labels', releve: '2026-11-27', rythme: 'an', ou: ['intrants', 'labels'] },
  { id: 'ecocert', groupe: 'intrants', label: 'Liste Ecocert des intrants utilisables en bio', source: 'intrants.ecocert.com', releve: '2026-11-27', rythme: 'an', ou: ['intrants', 'catalogues'] },
  { id: 'catalogues', groupe: 'intrants', label: 'Catalogues des fournisseurs', source: 'Laffort 2026, IOC 2026, Oenofrance 2025-2026, SOEC 2024-2025, Martin Vialatte 2026', releve: '2026-11-27', rythme: 'an', ou: ['intrants', 'catalogues'] },
  { id: 'pressurage', groupe: 'champagne', label: 'Pressurage : kilos par marc, volumes de cuvée et de taille, bourbes', source: 'Cahier des charges de l’AOC Champagne, arrêté du 31/07/2025', releve: '2026-11-28', rythme: 'texte', champagne: true, ou: ['pressoir', 'reglages'] },
  { id: 'chaptalisation', groupe: 'champagne', label: 'Tables d’enrichissement (sucre et liqueurs à ajouter)', source: 'Tables de chaptalisation du Comité Champagne', releve: '2026-11-28', rythme: 'rare', champagne: true, ou: ['params', 'calculs'] },
  { id: 'dti', groupe: 'douane', label: 'Titres de mouvement : fichier pour Gamma 2', source: 'Douane, documentation DTI+ DAE et DSA / MVV V4.3.0 du 13/07/2026', releve: '2026-12-17', rythme: 'an', docs: ['titresMouvement'], ou: ['registres', 'declarations'] },
  { id: 'codes', groupe: 'douane', label: 'Titres de mouvement : codes des appellations et des cépages', source: 'Douane, tables de référence MVV v0.2', releve: () => TM_DONNEES_RELEVE, rythme: 'an', docs: ['titresMouvement'], ou: ['registres', 'declarations'] },
  { id: 'drm', groupe: 'douane', label: 'DRM : fichier pour CIEL et libellés fiscaux', source: 'Douane, schéma de la DRM (DTI+)', releve: '2026-11-27', rythme: 'an', docs: ['drm'], ou: ['registres', 'declarations'] },
  { id: 'recolte', groupe: 'douane', label: 'Déclaration de récolte : lignes et fichier pour VENDANGES', source: 'Douane, tableau de correspondance Récolte vs Vendanges et fichier DTI+', releve: '2026-12-24', rythme: 'an', docs: ['declarationRecolte'], ou: ['registres', 'declarations'] },
  { id: 'production', groupe: 'douane', label: 'Déclaration de production d’un acheteur', source: 'Douane, notice VENDANGES des négociants vinificateurs et des caves coopératives', releve: '2026-12-18', rythme: 'an', docs: ['declarationProduction'], ou: ['registres', 'declarations'] },
  { id: 'pertes', groupe: 'douane', label: 'Inventaire annuel : taux de pertes', source: 'Code général des impôts, annexe IV, articles 50-0 K, L et M', releve: '2026-12-24', rythme: 'texte', docs: ['dai', 'stockJuillet', 'clotureAnnuelle'], ou: ['registres', 'declarations'] },
  { id: 'delais', groupe: 'douane', label: 'Délais d’inscription des écritures', source: 'Règlement délégué (UE) 2018/273', releve: '2026-12-24', rythme: 'texte', docs: ['ecrituresDelais', 'ecrituresValidation'], ou: ['registres', 'ecritures'] },
  { id: 'tirage', groupe: 'douane', label: 'Déclarations de tirage', source: 'Formulaires de l’AIDAC et saisie Innov OI', releve: '2026-11-28', rythme: 'an', docs: ['declarationsTirage'], champagne: true, ou: ['tirage', 'declarations'] },
  { id: 'pictogrammes', groupe: 'securite', label: 'Pictogrammes de danger et d’équipements à porter', source: 'Règlement (CE) n° 1272/2008, annexe V ; ISO 7010', releve: () => PICTOS_SOURCES.releve, rythme: 'rare', ou: ['hygiene', 'produits'] },
];
const drefMois = (a, b) => (!isoOK(a) || !isoOK(b) || b < a ? 0 : Math.max(0, moisEntre(a, b)));
// une table avec sa date, son âge en mois et son état (ok | arelire)
function drefTable(t, aujourdhui) {
  const releve = drefIso(typeof t.releve === 'function' ? t.releve() : t.releve); const r = DREF_RYTHMES[t.rythme] || DREF_RYTHMES.rare; const age = drefMois(releve, aujourdhui);
  return { ...t, releve, age, rythmeLabel: r.label, etat: !releve || (r.mois && age >= r.mois) ? 'arelire' : 'ok' };
}
// année des vendanges dont les valeurs sont attendues : dès juin (les notices paraissent l'été)
const drefAnnee = (date) => { const y = num(String(date || '').slice(0, 4)); return num(String(date || '').slice(5, 7)) >= 6 ? y : y - 1; };
/* valeurs fixées chaque année en Champagne : relevée par Œnotrack, saisie par l'exploitation, ou à saisir (jamais devinée ni reprise de l'année
   d'avant) ; [] hors Champagne */
function drefAnnuelles(db, annee) {
  if (!profilAChampagne(db)) return [];
  const s = ((db.settings || {}).pressoir || {}).rebechesPct || {}; const p = PRESSOIR_PROFILS.champagne.rebechesPct; const L = [];
  const pousser = (id, label, unite, propre, connu, ou) => L.push({ id, label, unite, annee, valeur: propre != null ? propre : (connu != null ? connu : null), etat: propre != null ? 'saisi' : (connu != null ? 'releve' : (ou ? 'asaisir' : 'inconnu')), ou }); // inconnu : ne se saisit pas (date limite)
  pousser('rebeches', 'Taux minimum de rebêches', '%', hasNum(s[annee]) ? num(s[annee]) : null, hasNum(p[annee]) ? num(p[annee]) : null, ['pressoir', 'reglages']);
  const d = (db.declarationsRecolte || []).find((x) => x && num(x.campagne) === annee); const c = (d && d.champagne) || {}; const k = edrAnnee(annee) || {}; const ou = ['registres', 'declarations'];
  pousser('rendement', 'Rendement disponible', 'kg/ha', hasNum(c.rendementKg) ? num(c.rendementKg) : null, k.rendementKg || null, ou);
  pousser('reserve', 'Réserve au plus', 'kg/ha', hasNum(c.reserveMaxKg) ? num(c.reserveMaxKg) : null, k.reserveMaxKg || null, ou);
  pousser('limite', 'Dernier jour de la déclaration de récolte', '', null, k.limite || null, null);
  return L;
}
function drefEtat(db, aujourdhui) {
  const auj = aujourdhui || todayISO(); const ch = profilAChampagne(db); const annee = drefAnnee(auj);
  const tables = DREF_TABLES.filter((t) => !t.champagne || ch).map((t) => drefTable(t, auj)); const annuelles = drefAnnuelles(db, annee);
  return { annee, tables, annuelles, aRelire: tables.filter((t) => t.etat === 'arelire').length, aSaisir: annuelles.filter((x) => x.etat === 'asaisir').length };
}
// date de relevé des formats officiels d'un document expérimental (bandeau du document) : la plus ancienne de ses tables, '' sans table
function drefDocReleve(docId) {
  const L = DREF_TABLES.filter((t) => (t.docs || []).includes(docId)).map((t) => drefTable(t, todayISO()).releve).filter(Boolean).sort();
  return L[0] || '';
}
// sources citées dans « Code source & licence » (audit L7-07) : chaque table avec sa source et sa date, sans son état
const sourcesDonnees = () => DREF_TABLES.map((t) => ({ id: t.id, label: t.label, source: t.source, releve: drefTable(t, todayISO()).releve }));
