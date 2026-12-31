/* ============ IMPORT DES CENTRES DE PRESSURAGE PAR TABLEUR (0.223.0-alpha.1) ============
   Quatrième sorte de l'import en nombre (16jyb : titres reconnus, revue à cocher, tout ou rien) : db.centresPressurage (31j). Une ligne par centre ;
   fiche retrouvée par son SIRET, sinon par son nom ; ce qui manque est ajouté, une valeur différente ne se coche qu'à la main. */
IMP_SORTES.push('centres');
IMP_CHAMPS.centres = [
  { id: 'nom', label: 'Nom', oblig: true, ex: 'Pressoir des Trois Clos (fictif)', mots: 'nom|nom centre|centre|centre pressurage|nom centre pressurage|pressoir|nom pressoir|raison sociale|denomination|societe|name|press house' },
  { id: 'adresse', label: 'Adresse', ex: '12 rue des Vignes', mots: 'adresse|rue|adresse postale|adresse 1|voie|address|street' },
  { id: 'cp', label: 'Code postal', ex: '51160', mots: 'code postal|cp|postal code|zip|postcode' },
  { id: 'commune', label: 'Commune', ex: 'Ay', mots: 'commune|ville|localite|city|town|village' },
  { id: 'siret', label: 'SIRET', ex: '', mots: 'siret|n siret' },
  { id: 'agrement', label: 'N° d’agrément', ex: 'CP-0001', mots: 'n agrement|agrement|numero agrement|n centre|n centre pressurage|code centre|n pressoir' },
  { id: 'contact', label: 'Contact', ex: '03 00 00 00 00', mots: 'contact|telephone|tel|portable|mobile|courriel|mail|email|e mail|responsable|phone' },
  { id: 'notes', label: 'Notes', ex: '', mots: 'note|notes|remarque|remarques|commentaire|commentaires|observation|observations|comments' },
];
function impCentres(C, D, lire) {
  const { db } = C; const T = ctCentres(db); const parNom = new Map(T.map((c) => [ctNomCle(c.nom), c])); const parSiret = new Map(T.filter((c) => siretChiffres(c.siret)).map((c) => [siretChiffres(c.siret), c]));
  const prise = new Map(); const vusNom = new Map(); const vusSiret = new Map();
  return D.map((d) => {
    const g = (k) => lire(d, k); const nom = ctTxt(g('nom'), 120); const r = { i: d.i, n: d.n, nom, champs: [], alertes: [], infos: [] }; const cl = ctNomCle(nom); if (!cl) return { ...r, etat: 'refusee', raison: 'Nom vide.' };
    let si = siretChiffres(g('siret')); const er = si ? siretErreur(si) : ''; if (er) { r.alertes.push(er, 'Ce n° n’est pas repris.'); si = ''; }
    const ex = (si && parSiret.get(si)) || parNom.get(cl) || null; const deja = (ex && prise.get(ex.id)) || (si && vusSiret.get(si)) || vusNom.get(cl); if (deja) return { ...r, etat: 'identique', raison: `Même fiche que la ligne ${deja}.` };
    if (ex) prise.set(ex.id, d.n); if (si) vusSiret.set(si, d.n); vusNom.set(cl, d.n); const e = ex || {}; const P = r.champs;
    if (!ex || ctNomCle(ex.nom) !== cl) { if (ex && parNom.has(cl)) r.alertes.push(`« ${nom} » est déjà le nom d’un autre centre.`); else impPoser(P, 'nom', e.nom, nom, { nom }); }
    if (estArchive(ex)) { P.push({ k: 'archive', avant: 'archivé', apres: 'remis dans les listes', type: 'change', patch: { remettre: true } }); r.infos.push('Fiche archivée : cochez « Fiche archivée » pour la remettre dans les listes.'); }
    const a = impAdresse(g('adresse')); const rue = ctTxt([a.numero, a.rue].filter(Boolean).join(' '), 160); const egal = (x, y) => impCle(x) === impCle(y);
    impPoser(P, 'adresse', e.adresse, rue, { adresse: rue }, egal(e.adresse, rue)); let cp = g('cp').replace(/\s/g, '') || a.cp || ''; if (/^\d{4}$/.test(cp)) cp = `0${cp}`;
    if (cp && !/^\d{5}$/.test(cp)) r.alertes.push(`Code postal illisible : « ${g('cp')} ».`); else impPoser(P, 'cp', e.cp, cp, { cp }, e.cp === cp);
    const com = ctTxt(g('commune') || a.ville, 80); impPoser(P, 'commune', e.commune, com, { commune: com }, egal(e.commune, com));
    if (si) impPoser(P, 'siret', e.siret ? siretTexte(e.siret) : '', siretTexte(si), { siret: si }, siretChiffres(e.siret) === si);
    const ag = ctTxt(g('agrement'), 60); impPoser(P, 'agrement', e.agrement, ag, { agrement: ag }, egal(e.agrement, ag)); impSuite(P, 'contact', e.contact, g('contact'), ' · '); impSuite(P, 'notes', e.notes, g('notes'), '\n');
    r.sous = com; return impFin(r, ex, ex && si && siretChiffres(ex.siret) === si ? 'num' : 'nom');
  });
}
function impEcrireCentre(db, l, patch, uid) {
  const { remettre, ...q } = patch; const ex = l.exId ? ctCentre(db, l.exId) : null; if (remettre && estArchive(ex)) { const m = archiveRemettre(db, CT_DOMAINE, ex.id, {}); if (!m.ok) return m; }
  const b = {}; ['nom', 'commune', 'cp', 'adresse', 'siret', 'agrement', 'contact', 'notes'].forEach((k) => { b[k] = (ex && ex[k]) || ''; }); return ctSave(db, { ...b, ...q }, ex ? ex.id : undefined, uid);
}
