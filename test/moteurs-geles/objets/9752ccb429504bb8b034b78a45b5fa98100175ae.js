/* ============ FILETS DE SECOND RANG ET JOURNAL DES ACCÈS LISIBLE (0.205.0-alpha.1, audit L1-09, L3a-09 et L3a-11) ============
   Appelés par gardeDroits (34-acces.js), seulement avec des identifiants.
   - gardeSecondRang : ce qui ne se retire ni ne se réécrit par une saisie, quel que soit le profil — entrées du journal des accès, fiches
     imprimées, corrections gardées et écritures numérotées (ajout seul) ; tickets de pesée imprimés : droit « Supprimer » ; changements
     en attente, accès retirés signalés et marques de suppression : administrateur. Seules exceptions : les décisions d'un administrateur
     sur ce que la synchronisation a mis en attente (journal des accès, suite d'écritures) et une correction raccourcie (ecrBorner).
   - auditReglagesTexte, auditProfilTexte, auditFichesTexte, auditControlesTexte : phrases du journal des accès en mots de tous les jours,
     avec la valeur (« Activité et affichage : Coopérative, niveau Essentiel », « Profil « Quai » : Registres en saisie »…) au lieu du
     nom du réglage dans le code. Les phrases d'une même entrée sont séparées par « ; » (AUDIT_SEP) : chacune est traduite à part. */
const AUDIT_SEP = ' ; ';
const gardeParId = (L) => new Map((Array.isArray(L) ? L : []).filter((x) => x && x.id).map((x) => [x.id, x]));
// entrées d'une liste en ajout seul retirées ou modifiées : { retirees, modifiees }
function gardeAjoutSeul(a, b) {
  if (a === b || !Array.isArray(a) || !a.length) return { retirees: [], modifiees: [] }; const B = gardeParId(b); const retirees = []; const modifiees = [];
  gardeParId(a).forEach((x, id) => { const y = B.get(id); if (!y) retirees.push(x); else if (JSON.stringify(x) !== JSON.stringify(y) && canon(x) !== canon(y)) modifiees.push([x, y]); }); return { retirees, modifiees };
}
function gardeSecondRang(avant, apres, o) {
  const admin = !!(o && o.admin); const sp = (o && o.sp) || (() => admin); const attente = (cle) => (admin ? syncQuarantaineDe(avant).find((q) => q.cle === cle) : null);
  { const d = gardeAjoutSeul(avant.audit, apres.audit); const q = d.modifiees.length ? attente('audit') : null; const recus = q ? new Set((q.modif || []).map(canon)) : null; if (d.modifiees.some((p) => !(recus && recus.has(canon(p[1]))))) return 'une entrée du journal des accès ne se réécrit pas'; } // retrait : auditArchivesGarde (34d)
  { const d = gardeAjoutSeul(avant.fiches, apres.fiches); if (d.retirees.length || d.modifiees.length) return 'une fiche imprimée ne se retire ni ne se modifie'; }
  { const d = gardeAjoutSeul(avant.journalPressoir, apres.journalPressoir); if (d.retirees.length || d.modifiees.length) return 'une ligne du journal du pressoir ne se retire ni ne se modifie'; } // 1.0.0-beta.2
  for (const k of ['ecritures', 'ecrituresChaine', 'ecrituresAvant']) {
    const d = gardeAjoutSeul(avant[k], apres[k]); if (!d.retirees.length && !d.modifiees.length) continue; if (k === 'ecritures' && !d.retirees.length && d.modifiees.every(([x, y]) => y.court && ecrRaccourcie(x) === ecrRaccourcie(y))) continue;
    if (!(k === 'ecrituresChaine' && attente('ecrituresChaine'))) return k === 'ecritures' ? 'une correction gardée ne se retire ni ne se modifie' : k === 'ecrituresAvant' ? 'la piste d’avant un remplacement de la base ne se retire ni ne se modifie' : 'une écriture numérotée ne se retire ni ne se modifie';
  }
  { const d = gardeAjoutSeul(avant.ticketsImprimes, apres.ticketsImprimes); if ((d.retirees.length || d.modifiees.length) && !sp('supprimer')) return 'la trace d’un ticket de pesée imprimé ne se retire pas'; }
  if (!admin) { const m = sjMarquesRefus(avant, apres) || sjElMarquesRefus(avant, apres) /* 0.212.0-alpha.1 */; if (m) return m; } // 0.206.0-alpha.1 : le droit de reprendre ses saisies du jour en dépend (34i)
  if (!admin) {
    const A = avant.meta || {}; const B = apres.meta || {}; if (['syncQuarantaine', ...ACCES_META_LOCALES].some((k) => A[k] !== undefined && canon(A[k]) !== canon(B[k] === undefined ? null : B[k]))) return 'seul un administrateur décide des changements de sécurité reçus';
    if (['souche', 'restaureLe', 'versionMin'].some((k) => canon(A[k] === undefined ? null : A[k]) !== canon(B[k] === undefined ? null : B[k]))) return 'ces repères de la base ne se changent pas par une saisie'; // 1.0.0-beta.2
    const S = A.supprimes || {}; const T = B.supprimes || {}; if (Object.keys(S).some((k) => !T[k])) return 'les marques de suppression ne se retirent pas';
  }
  return '';
}

/* ---------- phrases du journal ---------- */
const GARDE_REGLAGES_NOMS = { jaugeCoef20: 'Dilatation du vin par degré' /* 0.223 */, analysesStades: 'Paramètres d’analyse de chaque stade' /* 0.217.0-alpha.1 */, analysesStadesPlus: 'Paramètres d’analyse selon le vin' /* 0.222 */, coefsModifs: 'Coefficients de calcul : dernière modification' /* 0.209.0-alpha.1 */, theme: 'Thème', configSujets: 'Configuration : sujets déjà vus' /* 0.220.0-alpha.1 */, qrFiche: 'Étiquettes : informations du QR code', structure: 'Activité et affichage', modulesOff: 'Modules', modulesOrdre: 'Ordre des modules', coefSucre: 'Sucre par point de densité', chaptalCoef: 'Enrichissement : sucre par degré', chaptalMax: 'Enrichissement : hausse maximale', sucresTapCoef: 'Sucre par degré en puissance', region: 'Région', profilViticole: 'Vignoble', pressoir: 'Réglages du pressoir', tirageProfil: 'Réglages du tirage', partenairesComptes: 'Comptes des partenaires', charte: 'Couleurs de l’application', titres: 'Titres de mouvement : expéditeur', drm: 'DRM : réglages', lotsCuveAuto: 'Lots de cuve automatiques', travailFacon: 'Travail à façon', recolte: 'Déclaration de récolte : réglages', suiviSeuils: 'Seuils de suivi et rappels', personnalisation: 'Configuration guidée', partenairesNum: 'Numéros des partenaires', operateurObligatoire: 'Opérateur obligatoire', fermentation: 'Suivi des fermentations : seuils', ensuitePlus: 'Suites proposées après une opération', echellePreset: 'Échelle des crus', echelleNom: 'Nom de l’échelle des crus', contratsAchat: 'Contrats d’achat : options', rappelSauvegardeJours: 'Rappel de sauvegarde (jours)', planHygieneDepuis: 'Plan de nettoyage : début du suivi', planHygieneActif: 'Plan de nettoyage : tâches et alertes', ongletDefaut: 'Page ouverte au démarrage', ongletConnexion: 'Page ouverte à la connexion', ongletDeverrouillage: 'Page ouverte au déverrouillage', liqueurs: 'Liqueurs : valeurs proposées', exercice: 'Dates de l’exercice', ecritures: 'Écritures : délais', domaine: 'Domaine', stadeMelangeDefaut: 'Stade d’un mélange', rendementsEncuvage: 'Rendements d’encuvage', fichesRubriques: 'Rubriques des fiches', couleurDefaut: 'Couleur proposée', volBouteilleL: 'Contenance d’une bouteille (L)', docsRechiffrement: 'Documents du dossier à rechiffrer', docsARemettre: 'Documents du dossier à remettre' /* 0.211.0-alpha.1 */ };
const auditCourt = (v) => (typeof v === 'string' ? (v.length > 40 ? `${v.slice(0, 40)}…` : v) : typeof v === 'number' ? String(v).replace('.', ',') : typeof v === 'boolean' ? (v ? 'oui' : 'non') : '');
const auditModule = (m) => (typeof moduleNom === 'function' ? moduleNom(m) : m);
const auditListe = (L, n) => { const N = L.filter(Boolean); const max = n || 4; return `${N.slice(0, max).join(', ')}${N.length > max ? `… (${N.length})` : ''}`; };
// réglages changés : A, B = settings avant et après ; cles = clés changées → phrases
function auditReglagesTexte(A, B, cles) {
  return cles.flatMap((k) => {
    const a = A[k]; const b = B[k]; const nom = GARDE_REGLAGES_NOMS[k] || k;
    if (k === 'structure') { const x = structureReglage({ settings: { structure: a } }); const y = structureReglage({ settings: { structure: b } }); const out = []; const T = (z) => z.types.map((id) => (STRUCTURE_TYPES.find((t) => t.id === id) || {}).label || id).join(' + '); const N = (z) => (STRUCTURE_NIVEAUX.find((t) => t.id === z.niveau) || {}).label || z.niveau;
      if (T(x) !== T(y)) out.push(`Activité : ${T(y)}`); if (N(x) !== N(y)) out.push(`Niveau d’affichage : ${N(y)}`); const f = Object.keys({ ...x.forces, ...y.forces }).filter((c) => x.forces[c] !== y.forces[c]); if (f.length) out.push(`Écrans affichés ou cachés à la main : ${f.length}`); return out.length ? out : [nom]; }
    if (k === 'modulesOff') { const x = Array.isArray(a) ? a : []; const y = Array.isArray(b) ? b : []; const off = y.filter((m) => !x.includes(m)); const on = x.filter((m) => !y.includes(m)); const out = [off.length ? `Modules masqués : ${off.map(auditModule).join(', ')}` : '', on.length ? `Modules affichés : ${on.map(auditModule).join(', ')}` : ''].filter(Boolean); return out.length ? out : [nom]; }
    if (['ongletDefaut', 'ongletConnexion', 'ongletDeverrouillage'].includes(k)) return [`${nom} : ${{ premier: 'Premier onglet', derniere: 'Dernière page visitée', demarrage: 'Comme au démarrage' }[b || (k === 'ongletDeverrouillage' ? 'derniere' : k === 'ongletConnexion' ? 'demarrage' : 'premier')] || auditModule(b)}`];
    const simple = (v) => v === undefined || v === null || ['string', 'number', 'boolean'].includes(typeof v);
    if (simple(a) && simple(b)) return [`${nom} : ${auditCourt(a) || '—'} → ${auditCourt(b) || '—'}`];
    return [nom];
  });
}
// profil créé ou modifié : droits ajoutés et retirés → phrases
function auditProfilTexte(a, b) {
  const V = { aucun: 'aucun accès', lecture: 'lecture', ecriture: 'saisie' }; const out = [];
  if (accesTout(b) && !accesTout(a)) return ['tous les droits, dont la gestion des utilisateurs']; if (a && a.nom !== b.nom) out.push(`nom d’avant : « ${profilNomAffiche(a)} »`);
  accesModules(a, b).forEach((m) => { const x = a ? accesNiveauProfil(a, m) : 'aucun'; const y = accesNiveauProfil(b, m); if (x !== y && (a || y === 'ecriture')) out.push(`${auditModule(m)} : ${V[y]}`); });
  accesSpeciaux(a, b).forEach((k) => { const x = accesDroitProfil(a, k); const y = accesDroitProfil(b, k); if (x !== y) out.push(`droit « ${(DROITS_SPECIAUX.find((d) => d[0] === k) || [k, k])[1]} » ${y ? 'ajouté' : 'retiré'}`); });
  if (a && JSON.stringify(accesDg(a)) !== JSON.stringify(accesDg(b))) out.push('droits de dégustation modifiés'); return out;
}
// fiches des Paramètres (partenaires, parcelles, opérateurs, barèmes…) : combien, et lesquelles
function auditFichesTexte(k, a, b) {
  if (!Array.isArray(a) || !Array.isArray(b)) return []; const d = diffParId(a, b); const nom = (x) => auditCourt((x && (x.nom || x.label || x.code || x.titre || x.libelle)) || '');
  return [d.cree.length ? `${d.cree.length} ajout(s) : ${auditListe(d.cree.map(nom))}` : '', d.modif.length ? `${d.modif.length} modification(s) : ${auditListe(d.modif.map((x) => nom(x.apres)))}` : '', d.suppr.length ? `${d.suppr.length} suppression(s) : ${auditListe(d.suppr.map(nom))}` : ''].filter(Boolean).map((x) => x.replace(/ : $/, ''));
}
const auditListesNoms = (cles) => cles.map((c) => ({ operations: 'catalogue des opérations', fractions: 'fractions', cepages: 'cépages', qualifs: 'revendications', appellations: 'appellations', equipements: 'équipements', stades: 'stades', typesContenant: 'types de contenants', matieres: 'matières', locaux: 'locaux', conditionnements: 'conditionnements', operateursRoles: 'rôles des opérateurs' }[c] || c));
// contrôles sur place ouverts ou fermés → [{ cibleId, resume }]
function auditControlesTexte(a, b) {
  const A = gardeParId(a); const out = []; const ouv = (x) => (Array.isArray(x && x.surPlace) ? x.surPlace : []);
  gardeParId(b).forEach((x, id) => { const p = ouv(A.get(id)); const n = ouv(x); const pub = typeof ctrlPublic === 'function' ? ctrlPublic(x.public) : null; const nom = (pub && pub.nom) || x.nom || ''; if (n.length > p.length) out.push({ cibleId: id, resume: `Contrôle ouvert sur place : ${nom}` }); else if (n.some((s, i) => s && s.fermeLe && !(p[i] || {}).fermeLe)) out.push({ cibleId: id, resume: `Contrôle fermé : ${nom}` }); });
  return out;
}
