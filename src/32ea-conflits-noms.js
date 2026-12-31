/* ============ JOURNAL DES CONFLITS : NOM D'UN RÉGLAGE ET DE SON CHAMP, EN CLAIR (0.225, chantier c) ============
   Reste de l'audit général (0.203) : un conflit sur un réglage réuni champ par champ se lisait « DRM : cvi ». Le journal dit maintenant
   « DRM : N° EVV (CVI) », avec le libellé de l'écran où le réglage se saisit. Un champ absent de la table garde son nom, après celui du
   réglage. Rien dans la base : seul l'affichage change (suite de 32e). */
const SRN_TIRAGE = { levainPct: 'Levain incorporé (%)', titreLiqueurGL: 'Liqueur de tirage (g/L)', volSucreLkg: 'Augmentation de volume du saccharose — calculs (L/kg)', volSucreDeclLkg: 'Augmentation de volume du saccharose — déclarations (L/kg)', levainEauPct: 'Part d’eau du levain (%)', levainLiqueurPct: 'Part de liqueur du levain (%)', remplissagePct: 'Volume préparé en plus (%)', sucreMaxKgHL: 'Repère sucre (kg/hL)', etapes: 'Préparation du levain', propagation: 'Propagation', adjuvants: 'Adjuvants de remuage (dose par hL de mixtion)' };
const SRN_PRESSOIR = { ratioKg: 'Plafond : raisins (kg)', ratioL: 'Plafond : moûts (L)', marcKg: 'Marc d’usage', cuveeL: 'Cuvée d’usage', tailleL: 'Taille d’usage', rebechesDefaut: 'Rebêches par défaut (%)', bourbesMin: 'Bourbes au moins', bourbesMax: 'Bourbes au plus', cadenceMax: 'Marcs au plus par 24 h', capaciteMin: 'Capacité des pressoirs au moins', capaciteMax: 'Capacité des pressoirs au plus', tavpMin: 'TAV en puissance au moins', saisieDiffereeMin: 'Saisie différée signalée après' };
// chemin du réglage → [son nom, { champ: libellé }]
const SRN_REGLAGES = {
  drm: ['DRM', { cvi: 'N° EVV (CVI)', accise: 'N° d’accise', civc: 'N° CIVC', periodicite: 'Périodicité' }],
  declarationTirage: ['Déclarations de tirage', { codeRecoltant: 'Code récoltant', statut: 'Statut', lieuTirage: 'Lieu du tirage', lieuStockage: 'Lieu de stockage', signataire: 'Signataire', faitA: 'Fait à' }],
  tirageProfil: ['Profil de tirage', SRN_TIRAGE],
  pressoir: ['Pressoir', { profil: 'Profil de pressurage', valeurs: 'Valeurs du profil', rebechesPct: 'Rebêches par année (%)', registre: 'Carnet de pressoir', chargementPlein: 'Chargement plein', dates: 'Dates de fin de pressurage', valeursProfils: 'Valeurs des autres profils' }],
  'pressoir.valeurs': ['Pressoir', SRN_PRESSOIR], 'pressoir.rebechesPct': ['Rebêches par année (%)', {}],
  contratsAchat: ['Contrats d’achat', { actif: 'Actif', cooperative: 'Coopérative', tolerance: 'Tolérance (%)', retrait: 'Modalités de retrait', prix: 'Modalités de paiement et de détermination du prix' }],
  partenairesComptes: ['Comptes des partenaires', { actif: 'Actif' }], recolte: ['Déclaration de récolte', { propres: 'Votre exploitation parmi les partenaires' }],
  qr: ['Étiquettes QR', { mode: 'Contenu de l’étiquette', base: 'Adresse d’Œnotrack en ligne' }], lotsCuveAuto: ['Lots de cuve automatiques', { actif: 'Actif', seuil: 'Seuil (% du volume)' }],
  fermentation: ['Fermentation', { actif: 'Actif', lente: 'Fermentation lente (baisse de densité par jour)', arret: 'Fermentation arrêtée (baisse de densité par jour)', fin: 'Densité de fin de fermentation', recent: 'Relevé récent (jours)' }],
  partenairesNum: ['Numéros des partenaires', { prefixe: 'Préfixe', chiffres: 'Nombre de chiffres' }], caisses: ['Suivi des caisses', { actif: 'Actif' }],
  titres: ['Titres de mouvement', { nom: 'Nom', rue: 'Rue', numero: 'N° dans la rue', cp: 'Code postal', ville: 'Commune', accise: 'N° d’accise', entrepot: 'N° de l’entrepôt fiscal', bureau: 'Bureau de douane de rattachement', tva: 'N° de TVA', zoneMvv: 'Zone viticole des MVV', zoneDae: 'Zone viticole des DAE', garantie: 'Garant du mouvement', transporteurs: 'Transporteurs', certifie: 'N° d’opérateur certifié' }],
  exercice: ['Exercice', { type: 'Type', cloture: 'Date de clôture', taux: 'Taux de pertes' }], nsf: ['Produits NSF', { mois: 'Délai entre deux vérifications (mois)' }],
  liqueurs: ['Liqueurs : valeurs proposées', {}], 'liqueurs.dosages': ['Dosage proposé', {}], suiviSeuils: ['Seuils du suivi', {}],
  profilViticole: ['Vignoble', { region: 'Région', regions: 'Régions', types: 'Types de vins', typesAuto: 'Types déduits des appellations', champagneRose: 'Champagne rosé', enrichMax: 'Enrichissement maximal', chaptalMax: 'Enrichissement maximal' }],
  carto: ['Carte et cadastre', { fondIgn: 'Fond de carte de l’IGN', fond: 'Fond de la carte', communes: 'Communes' }], structure: ['Structure', { types: 'Type de structure', niveau: 'Niveau d’affichage' }],
  degustation: ['Dégustation', { etapesOff: 'Étapes masquées', criteresOff: 'Critères masqués', famillesOff: 'Familles d’arômes masquées', defautsOff: 'Altérations masquées', bareme: 'Notation', alpha: 'Seuil de signification', aveugle: 'À l’aveugle' }],
  labos: ['Fichiers des laboratoires', { formats: 'Formats de colonnes', correspondances: 'Libellés des laboratoires' }], travailFacon: ['Travail à façon', {}], referentiel: ['Référentiel réglementaire', { actif: 'Actif' }],
  rendementsEncuvage: ['Rendements à l’encuvage', {}], experimental: ['Documents expérimentaux', {}], hygieneSuivis: ['Suivi des nuisibles', { mode: 'Suivi', entreprise: 'Entreprise', contrat: 'N° de contrat', fin: 'Fin du contrat', prochaine: 'Première visite prévue', mois: 'Un passage tous les (mois)' }], hygieneLieux: ['Lieux de l’hygiène', {}], hygieneFermetures: ['Périodes de fermeture', {}],
  analysesStades: ['Paramètres d’analyse du stade', {}], analysesStadesPlus: ['Paramètres d’analyse selon le vin', {}], couleursProduits: ['Couleurs des produits', {}],
};
// réglages simples, et identité de l'exploitation
const SRN_SIMPLES = { domaine: 'Nom de l’exploitation', campagneActive: 'Campagne en cours', couleurDefaut: 'Couleur par défaut', echelleNom: 'Nom de l’échelle des crus', echellePreset: 'Échelle des crus', planHygieneDepuis: 'Début du plan de nettoyage', objectifTirageGL: 'Point de tirage (g/L)', modulesOff: 'Onglets masqués', modulesOrdre: 'Ordre des onglets', ongletDefaut: 'Page ouverte au démarrage', ongletConnexion: 'Page ouverte à la connexion', ongletDeverrouillage: 'Page ouverte au déverrouillage' };
const SRN_ENTREPRISE = { nom: 'Nom de l’entreprise', adresse: 'Adresse / mentions', statuts: 'Statut', identifiants: 'Identifiants officiels imprimés', logo: 'Logo', logoW: 'Logo', logoH: 'Logo' };
const srnLibelle = (L, id, nom) => { const x = (L || []).find((y) => y && y.id === id); return x ? String(x[nom || 'label'] || x.nom || '') : ''; };
// champ dont le nom est une donnée (cépage, stade, mention, document, année) → { texte, donnee }
function srnDonnee(db, chemin, id) {
  const li = (db && db.lists) || {}; const d = (texte) => (texte ? { texte, donnee: true } : null);
  if (chemin === 'rendementsEncuvage') return d(srnLibelle(li.cepages, id));
  if (chemin === 'analysesStades' || chemin === 'analysesStadesPlus') return d(srnLibelle(li.stades, id));
  if (chemin === 'liqueurs.dosages') { const x = srnLibelle(EFF_DOSAGES, id); return x ? { texte: x } : null; }
  if (chemin === 'experimental') { const x = srnLibelle(DOCS_EXPERIMENTAUX, id); return x ? { texte: x.split(' (')[0] } : null; }
  if (chemin === 'suiviSeuils') return SUIVI_SEUILS_LIBELLES[id] ? { texte: SUIVI_SEUILS_LIBELLES[id] } : null;
  if (chemin === 'liqueurs') return LIQ_REGLAGE_LIBELLES[id] ? { texte: LIQ_REGLAGE_LIBELLES[id] } : null;
  if (chemin === 'pressoir.rebechesPct') return d(String(id));
  return null;
}
/** réglage visé par une entrée du journal → { reglage, champ, donnee } (donnee : champ = donnée, jamais traduite) ; null : pas un réglage */
function syncReglageNom(db, cle, id) {
  const p = String(cle || '').split('.'); const k = String(id === undefined || id === null ? '' : id);
  if (p[0] === 'entreprise') return { reglage: 'Société', champ: SRN_ENTREPRISE[k] || (k === 'entreprise' ? '' : k) };
  if (p[0] !== 'settings') return null;
  if (p.length === 1) { const c = coefDef(k); if (c) return { reglage: 'Calculs œnologiques', champ: c.nom }; if (SRN_SIMPLES[k]) return { reglage: 'Réglages', champ: SRN_SIMPLES[k] }; return { reglage: 'Réglages', champ: (SRN_REGLAGES[k] || [])[0] || SYNC_SOUS_LIBELLES[k] || (k === 'settings' ? '' : k) }; }
  const chemin = p.slice(1).join('.'); const D = SRN_REGLAGES[chemin]; const R = D || SRN_REGLAGES[p[1]]; const reglage = (R && R[0]) || SYNC_SOUS_LIBELLES[p[1]] || p[1];
  const x = srnDonnee(db, chemin, k); if (x) return { reglage, champ: x.texte, ...(x.donnee ? { donnee: true } : {}) };
  return { reglage, champ: (D && D[1][k]) || SYNC_CHAMPS_LIBELLES[k] || k };
}
const syncReglageTexte = (db, cle, id) => { const x = syncReglageNom(db, cle, id); return !x ? '' : x.champ ? `${x.reglage} : ${x.champ}` : x.reglage; };
// champ modifié dans un réglage gardé d'un seul bloc (« valeurs.marcKg », « cvi »)
function syncReglageChamp(db, c, k) {
  const p = String(c && c.cle).split('.'); if (p[0] !== 'settings' && p[0] !== 'entreprise') return '';
  if (p[0] === 'entreprise') return SRN_ENTREPRISE[k] || '';
  const base = p.length > 1 ? `${p.slice(1).join('.')}.${c.id}` : String(c.id); const q = String(k).split('.'); const der = q.pop(); const chemin = [base, ...q].join('.');
  const x = srnDonnee(db, chemin, der); if (x) return x.texte; const D = SRN_REGLAGES[chemin]; return (D && D[1][der]) || '';
}
// liste d'identifiants d'un réglage → noms (paramètres d'analyse)
const srnListe = (db, cle, v) => (/^settings\.analysesStades/.test(String(cle)) && Array.isArray(v) ? v.map((x) => (typeof x === 'string' ? srnLibelle((db || {}).analysesParams, x, 'nom') || x : x)) : v);
