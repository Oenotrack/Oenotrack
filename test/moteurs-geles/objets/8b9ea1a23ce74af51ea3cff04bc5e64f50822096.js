/* ============ ARCHIVER UN PARTENAIRE OU UN FOURNISSEUR (0.216.0-alpha.1) ============
   Demande de l'exploitation (27/12/2026) : « je souhaite pouvoir archiver des partenaires ». Choix validés : partenaires et fournisseurs (les
   trois listes, marques communes comprises) ; prévenir de ce qui est en cours, puis permettre ; rappels de certificat et de certification bio
   arrêtés tant que la fiche est archivée.
   Donnée : <fiche>.archive = { le, par, motif? } | null (null : remise dans les listes ; écrit, jamais retiré, pour que la synchronisation le
   reprenne). Une fiche archivée n'est plus proposée à la saisie ; elle reste montrée « (archivé) » là où elle est déjà choisie, et partout dans
   l'historique, les registres, les rapports et les recherches. Rien d'autre ne change : contrats, comptes, prêts et rappels de lot continuent.
   Ni `masque` ni `actif` (jamais écrits sur ces fiches) ne valent une archive. Une version antérieure garde le champ et propose encore la fiche. */
const ARCHIVE_LISTES = { partenaires: 'apporteurs', intrants: 'fournisseurs', hygiene: 'fournisseursHygiene', maintenance: 'fournisseursMaintenance', centres: 'centresPressurage' /* 0.218.0-alpha.1 */ };
const ARCHIVE_MOTIF_MAX = 200;
const estArchive = (x) => !!(x && x.archive && typeof x.archive === 'object' && x.archive.le);
const archNom = (x) => `${(x && x.nom) || ''}${estArchive(x) ? ' (archivé)' : ''}`;
// fiches proposées : sans les archivées, sauf celles déjà choisies (garder : identifiant ou liste)
const sansArchives = (L, garder) => { const G = Array.isArray(garder) ? garder : [garder]; return (L || []).filter((x) => x && (!estArchive(x) || G.includes(x.id))); };
// choix d'une liste : fiches en service, et celles déjà choisies, marquées « (archivé) »
const archOptions = (L, garder) => sansArchives(L, garder).map((x) => ({ value: x.id, label: archNom(x) }));
const archiveListe = (db, d) => (Array.isArray((db || {})[ARCHIVE_LISTES[d]]) ? db[ARCHIVE_LISTES[d]] : []).filter((x) => x && x.id);
const archiveFiche = (db, d, id) => archiveListe(db, d).find((x) => x.id === id) || null;
const archivesNb = (db, d) => archiveListe(db, d).filter(estArchive).length;
// liste d'une page : archivées masquées ; montrées, elles viennent à la suite
const archivesRangees = (L, voir) => { const A = (L || []).filter(estArchive); const B = (L || []).filter((x) => !estArchive(x)); return voir ? [...B, ...A] : B; };
// fiche et ses jumelles : une marque commune aux trois listes s'archive et se remet partout à la fois
function archiveFiches(db, d, id) {
  const f = archiveFiche(db, d, id); if (!f) return []; if (d === 'partenaires' || d === 'centres' || !f.marque || !fdMarqueCommune(db, f)) return [{ domaine: d, fiche: f }];
  const J = fdMarqueJumelles(db, f); return J.some((x) => x.fiche === f) ? J : [{ domaine: d, fiche: f }, ...J];
}
const archiveNomCle = (d, t) => (d === 'partenaires' ? norm(t).replace(/\s+/g, ' ').trim() : d === 'centres' ? ctNomCle(t) : fdCleNom(t));
// fiche archivée qui porte ce nom (nom relié ou ancien nom compris), quand aucune fiche en service ne le porte ; null sinon
function archiveDeNom(db, d, nom, sauf) {
  const k = archiveNomCle(d, nom); if (!k || !ARCHIVE_LISTES[d]) return null; const porte = (x) => archiveNomCle(d, x.nom) === k || (d === 'partenaires' ? (Array.isArray(x.nomsEcrits) ? x.nomsEcrits : []).some((n) => archiveNomCle(d, n) === k) : d !== 'centres' && fdPorteNom(x, k));
  const L = archiveListe(db, d).filter((x) => x.id !== sauf && porte(x)); return L.some((x) => !estArchive(x)) ? null : L[0] || null;
}
// noms proposés dans un champ à saisie libre : sans ceux d'une fiche archivée
const archiveNomsLibres = (db, d, noms) => uniq((noms || []).filter(Boolean)).filter((n) => !archiveDeNom(db, d, n));
/* nom déjà porté par une fiche archivée : refus qui propose de la remettre (null : rien à dire).
   suite : la saisie peut reprendre d'elle-même une fois la fiche remise (la fenêtre la propose) ; sinon le formulaire le dit sous le nom */
function archiveNomPris(db, d, nom, sauf, suite) {
  const x = archiveDeNom(db, d, nom, sauf); if (!x) return null;
  return fail(suite ? `« ${x.nom} » est archivé : remettez sa fiche pour l’utiliser de nouveau.` : `« ${x.nom} » est archivé : remettez sa fiche au lieu d’en créer une autre.`, { champ: 'nom', archive: { quoi: 'remettre', domaine: d, id: x.id, ...(suite ? { suite: true } : {}) } });
}
// refus de suppression d'une fiche qui a servi : l'archivage est proposé
const archiveRefus = (db, d, id, r) => (r && !r.ok && archiveFiche(db, d, id) && !estArchive(archiveFiche(db, d, id)) ? { ...r, archive: { quoi: 'archiver', domaine: d, id } } : r);

/* ---------- ce qui est en cours : dit avant d'archiver, jamais un refus → [{ k, n, texte, detail }] (detail : noms et n°, une donnée) ---------- */
const archiveDetail = (L) => { const T = uniq(L.map((x) => String(x || '').trim()).filter(Boolean)); return `${T.slice(0, 4).join(', ')}${T.length > 4 ? `… (+ ${T.length - 4})` : ''}`; };
const archivePrevisions = (db, id) => (db.previsions || []).filter((p) => p && p.statut === 'prevue' && JSON.stringify(p.f || {}).includes(`"${id}"`));
function archiveEnCoursPartenaire(db, R, id, t) {
  const out = []; const add = (k, n, texte, detail) => { if (n) out.push({ k, n, texte, detail: detail || '' }); }; const an = caCampagneDe(t); const a = archiveFiche(db, 'partenaires', id);
  if (drEstPropre(db, id)) add('propre', 1, 'Noté comme votre propre exploitation (déclaration de récolte)');
  const C = caContrats(db).filter((c) => (c.partenaireId === id || c.courtierId === id) && !['resilie', 'termine'].includes(c.statut) && (c.tacite || c.campagneFin == null || c.campagneFin === '' || num(c.campagneFin) >= an));
  add('contrats', C.length, `${C.length} contrat(s) d’achat en cours`, archiveDetail(C.map((c) => c.numero)));
  const E = caContrats(db).filter((c) => c.partenaireId === id).flatMap((c) => Object.values(c.paiements || {}).flat()).filter((e) => e && !e.payeLe); add('echeances', E.length, `${E.length} échéance(s) de paiement non réglée(s)`);
  const S = Object.values(pcComptes(db, { partenaireId: id })[id] || {}).filter((s) => Math.abs(s.volL) > PC_TOLERANCE_L); add('compte', S.length, 'Compte de propriété non soldé', S.length ? fmtL(sum(S, (s) => s.volL)) : '');
  const L = pcAttributionsDe(db, id).filter((x) => pcEtat(db, R, x.cible)); add('lots', L.length, `${L.length} lot(s) qui lui appartiennent en cave`, archiveDetail(L.map((x) => (x.cible.kind === 'fini' ? finiDe(db, x.cible.id) || {} : lotById(db, x.cible.id) || {}).code)));
  const P = Object.values(R.raisins || {}).filter((x) => x && x.apporteurId === id && num(x.kg) - num(x.used) > 0.5); add('raisins', P.length, `${P.length} pesée(s) pas encore pressée(s)`, P.length ? `${fmt(sum(P, (x) => num(x.kg) - num(x.used)))} kg` : '');
  const M = mpTous(db).filter((x) => x.partenaireId === id && !x.renduLe); add('prets', M.length, `${M.length} prêt(s) de matériel en cours`, archiveDetail(M.map((x) => mpNom(db, x))));
  const F = tfDossiers(db).filter((x) => x.partenaireId === id && !x.solde); add('facon', F.length, `${F.length} dossier(s) de travail à façon ouvert(s)`, archiveDetail(F.map((x) => x.numero)));
  const V = archivePrevisions(db, id); add('previsions', V.length, `${V.length} opération(s) à réaliser`);
  const T = tmTitres(db).filter((x) => x.statut !== 'depose' && ((x.destinataire || {}).partenaireId === id || x.vendeurId === id)); add('titres', T.length, `${T.length} titre(s) de mouvement en préparation`, archiveDetail(T.map((x) => x.numero)));
  const Q = (db.parcelles || []).filter((x) => x && x.apporteurId === id && !x.masque); add('parcelles', Q.length, `${Q.length} parcelle(s) à son nom`, archiveDetail(Q.map((x) => x.nom)));
  const as = caAssocieDe(a); if (as && caAssocieEtat(as, t) !== 'retire') add('associe', 1, 'Associé coopérateur en activité', String(as.numero || ''));
  if (cafiEnCampagne(a, an)) add('cafi', 1, 'En CAF individuelle cette campagne');
  return out;
}
function archiveEnCoursFournisseur(db, R, d, id, t) {
  const out = []; const add = (k, n, texte, detail) => { if (n) out.push({ k, n, texte, detail: detail || '' }); }; const f = archiveFiche(db, d, id);
  const P = (db[FD_PRODUITS_COLL[d]] || []).filter((p) => p && !p.archive && p.actif !== false); const siens = P.filter((p) => (d === 'intrants' ? p.fournisseurId === id : (fdFournisseurDuProduit(db, d, p) || {}).id === id));
  const stock = d === 'intrants' ? uniq((db.arrivages || []).filter((a) => a && arrivalRest(R, a) > 0.0001 && (a.fournisseurId === id || (!a.fournisseurId && siens.some((p) => p.id === a.produitId)))).map((a) => a.produitId)).map((pid) => prodOf(db, pid))
    : siens.filter((p) => (d === 'hygiene' ? hygSuivi(p) && hygStock(db, p.id) > 0.0001 : p.suiviStock && maintStock(db, p.id) > 0.0001));
  add('stock', stock.length, `${stock.length} de ses produits encore en stock`, archiveDetail(stock.map((p) => p && p.nom)));
  add('produits', siens.length, `${siens.length} produit(s) dont il est le fournisseur habituel`, archiveDetail(siens.map((p) => p.nom)));
  if (f && f.marque) { const Q = fdProduitsDuFabricant(db, d, id).filter((p) => !p.archive && p.actif !== false); add('marque', Q.length, `${Q.length} produit(s) de cette marque`, archiveDetail(Q.map((p) => p.nom))); }
  if (d === 'intrants') {
    const C = [...chantiersTirage(db), ...chantiersMise(db)].filter((c) => c.realisation === 'prestataire' && c.prestataireId === id && (c.dateFin || c.dateDebut || '') >= t); add('chantiers', C.length, `${C.length} chantier(s) de tirage ou de mise à venir ou en cours`, archiveDetail(C.map((c) => c.numero)));
    const V = archivePrevisions(db, id); add('previsions', V.length, `${V.length} opération(s) à réaliser`);
  }
  return out;
}
function archiveEnCours(db, d, id, date) {
  const t = date || todayISO(); if (d === 'centres') return archiveFiche(db, d, id) ? ctEnCours(db, id) : []; const R = getR(db); if (d === 'partenaires') return archiveFiche(db, d, id) ? archiveEnCoursPartenaire(db, R, id, t) : [];
  // marque commune : ce qui est en cours dans chacune des listes
  const F = archiveFiches(db, d, id); return F.flatMap((x) => archiveEnCoursFournisseur(db, R, x.domaine, x.fiche.id, t).map((y) => (F.length > 1 ? { ...y, domaine: x.domaine } : y)));
}

/* ---------- archiver, remettre ---------- */
const archiveIntrouvable = (d) => fail(d === 'centres' ? 'Centre de pressurage introuvable.' : d === 'partenaires' ? 'Partenaire introuvable.' : 'Fournisseur introuvable.');
function archiver(db, d, id, o) {
  const F = archiveFiches(db, d, id); if (!F.length) return archiveIntrouvable(d); if (estArchive(archiveFiche(db, d, id))) return fail('Cette fiche est déjà archivée.');
  const x = o || {}; const le = x.maintenant || new Date().toISOString(); const motif = String(x.motif || '').replace(/\s+/g, ' ').trim().slice(0, ARCHIVE_MOTIF_MAX); let n = 0;
  F.forEach(({ domaine, fiche }) => { if (estArchive(fiche)) return; fiche.archive = { le, par: x.uid || '', ...(motif ? { motif } : {}) }; if (domaine !== 'partenaires') fiche.maj = le; n += 1; }); return okr({ id, n });
}
function archiveRemettre(db, d, id, o) {
  const F = archiveFiches(db, d, id); if (!F.length) return archiveIntrouvable(d); if (!estArchive(archiveFiche(db, d, id))) return fail('Cette fiche n’est pas archivée.');
  const le = (o && o.maintenant) || new Date().toISOString(); let n = 0; F.forEach(({ domaine, fiche }) => { if (!estArchive(fiche)) return; fiche.archive = null; if (domaine !== 'partenaires') fiche.maj = le; n += 1; }); return okr({ id, n });
}

/* ---------- journal des corrections (ecrNoter, 34e) : chaque archivage et chaque remise y laissent une ligne ---------- */
function archiveEcritures(avant, d, o) {
  const J = []; Object.keys(ARCHIVE_LISTES).forEach((k) => {
    const c = ARCHIVE_LISTES[k]; if (avant[c] === d[c] || !Array.isArray(avant[c]) || !Array.isArray(d[c]) || (!avant[c].some(estArchive) && !d[c].some(estArchive))) return; const A = new Map(avant[c].filter((x) => x && x.id).map((x) => [x.id, x]));
    d[c].forEach((x) => { const a = x && A.get(x.id); if (!a || estArchive(a) === estArchive(x)) return; const oui = estArchive(x); const m = oui ? String(x.archive.motif || '') : '';
      const e = { kind: 'fiche', cid: x.id, action: oui ? 'modif' : 'retour', date: '', nom: k === 'centres' ? (oui ? 'Centre de pressurage archivé' : 'Centre de pressurage remis') : oui ? (k === 'partenaires' ? 'Partenaire archivé' : 'Fournisseur archivé') : (k === 'partenaires' ? 'Partenaire remis' : 'Fournisseur remis'), detail: String(x.nom || '').slice(0, ECR_TEXTE_MAX), le: o.maintenant, ...(o.par ? { par: o.par } : o.op ? { op: o.op } : {}), ...(m ? { motif: m } : {}), ch: [['archive', oui ? 'non' : 'oui', oui ? 'oui' : 'non']] };
      J.push({ id: `ecv-${hash36(canon(e))}`, ...e }); }); });
  if (J.length) d.ecritures = [...(Array.isArray(d.ecritures) ? d.ecritures : []), ...J]; return J.length;
}
