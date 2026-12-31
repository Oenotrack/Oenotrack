/* ============ CONFIGURER ŒNOTRACK : UN SEUL PARCOURS (0.220.0-alpha.1) ============
   Choix validés (31/12/2026) : « Commencer » ou « J'ai déjà mes données » ; les premiers réglages en cinq minutes environ, puis « Aller plus loin »,
   sujet par sujet, quand on veut ; l'IA est une aide facultative, plus une porte à part.
   - premiers réglages = questions « basique » de PERSO_QUESTIONS (16z), plus celles qu'une aide de l'IA a proposées (ctx.plus) ; les identifiants
     « basique » / « avance » restent dans la base (lus par toutes les versions) et ne sont plus montrés ;
   - sujets (CONFIG_SUJETS) : chacun a ses réponses de départ lues dans la base (configSujetDefauts), son application (configSujetAppliquer, tout ou
     rien, rien n'est retiré) et son état (configSujetEtat). L'aperçu est la même application jouée sur une copie (configSujetApercu) : ce qui est
     montré est ce qui sera fait ;
   - settings.configSujets = { [sujet]: { le, par, rep? } } : sujets déjà enregistrés d'ici, et les réponses qui ne se lisent nulle part ailleurs ;
   - brouillon de l'appareil (16zazk) : premiers réglages ({ mode, rep, i, plus, extras }) et sujets commencés ({ sujet, sujets }).
   Les réglages de cet appareil (langue, clair ou sombre), le dossier relié et le mot de passe de l'équipe ne passent pas par ici : 68tf les ouvre. */
const CONFIG_SUJETS = [
  { id: 'lieux', icone: '🛢', titre: 'Lieux et premières cuves', resume: 'Vos sites, puis vos cuves et vos fûts créés par séries.', secondes: 70 },
  { id: 'copie', icone: '💾', titre: 'Garder une copie', resume: 'Un dossier relié, un rappel de sauvegarde, un mot de passe.', secondes: 70 },
  { id: 'recus', icone: '🍇', titre: 'Raisins et moûts reçus', resume: 'Achetés ou confiés, pressés chez vous ou ailleurs, et par qui.', secondes: 70 },
  { id: 'apparence', icone: '🎨', titre: 'Couleurs et langue', resume: 'Thème, clair ou sombre, langue de cet appareil.', secondes: 35 },
  { id: 'equipe', icone: '👥', titre: 'Personnes du chai', resume: 'Les prénoms à noter sur les opérations.', secondes: 35, questions: ['operateurs', 'verrou'] },
  { id: 'administratif', icone: '🏢', titre: 'Adresse et numéros officiels', resume: 'EVV, accise, récoltant : repris par vos documents.', secondes: 50, questions: ['administratif'] },
  { id: 'ecrans', icone: '🧩', titre: 'Écrans en plus', resume: 'Cave, dégorgement, matériel, plan de vinification, alertes.', secondes: 35, questions: ['cave', 'degorgement', 'equipements', 'plan', 'referentiel'] },
  { id: 'campagne', icone: '📅', titre: 'Campagne et ouverture', resume: 'Début de vos vendanges et page affichée en premier.', secondes: 20, questions: ['campagne', 'onglet'] },
];
const configSujet = (id) => CONFIG_SUJETS.find((x) => x.id === id) || null;
const configMinutes = (secondes) => Math.max(1, Math.round(num(secondes) * 1.8 / 60)); // lecture comprise, comme persoDuree
// minutes qui restent à partir de la question i
const persoDureeReste = (mode, reponses, ctx, i) => configMinutes(sum(persoQuestions(mode, reponses, ctx).slice(Math.max(0, i)), (q) => q.secondes || 10));
// vraies données de l'exploitation dans la base (ni jeu d'exemple, ni base neuve)
const configBaseRemplie = (db) => !!db && !(db.meta && db.meta.exemple) && baseNbDonnees(db) > 0;
// une ligne par nom, sans doublon (casse et accents ignorés)
function configNoms(texte, max) {
  const vus = new Set(); return String(texte || '').split(/\r?\n|;/).map((x) => x.trim().replace(/\s+/g, ' ')).filter((x) => { const k = norm(x); if (!k || vus.has(k)) return false; vus.add(k); return true; }).slice(0, max || 60);
}
// langue de l'appareil inconnue d'Œnotrack (ou jamais dite) : elle est demandée d'abord
const configLangueInconnue = (liste) => !(Array.isArray(liste) ? liste : [liste]).some((x) => langueConnue(String(x || '').trim().toLowerCase().split(/[-_]/)[0]));

/* ---------- réponses de départ ---------- */
const CONFIG_SERIE = { cuves: { type: 'cuve', matiere: 'inox', nombre: '', volMax: '', prefixe: 'Cuve ' }, futs: { type: 'fut', matiere: 'chene', nombre: '', volMax: '228', prefixe: 'Fût ' } };
// série proposée : type et matière de la liste de l'exploitation (« cuve » et « inox » retirés de la liste → les premiers)
function configSerie(db, sorte, site) {
  const S = CONFIG_SERIE[sorte] || CONFIG_SERIE.cuves; const L = (k, id) => { const A = ((db.lists || {})[k] || []).filter(Boolean); return (A.find((x) => x.id === id) || A[0] || {}).id || ''; };
  return { ...S, type: L('typesContenant', S.type), matiere: L('matieres', S.matiere), site: Math.max(0, num(site)) };
}
const configSujetTrace = (db, id) => { const T = ((db && db.settings) || {}).configSujets; const x = T && typeof T === 'object' ? T[id] : null; return x && typeof x === 'object' ? x : null; };
const configContenants = (db) => ((db && db.contenants) || []).filter((c) => c && c.statut !== 'archive' && !c.compDe);
function configSujetDefauts(db, id) {
  const S = configSujet(id); const t = configSujetTrace(db, id); const g = (t && t.rep && typeof t.rep === 'object') ? t.rep : {};
  if (!S) return {};
  if (id === 'lieux') return { sites: (db.sites || []).filter(Boolean).map((s) => ({ id: s.id, nom: s.nom })), series: configContenants(db).length ? [] : [configSerie(db, 'cuves', 0)] };
  if (id === 'recus') return { recoit: persoListe(g.recoit), ou: persoListe(g.ou), vendeurs: '', centres: '', clients: '', cafi: [], contrats: caActif(db), suiviClients: pcActif(db) };
  if (id === 'copie') return { rappel: num((db.settings || {}).rappelSauvegardeJours) || 7 };
  if (S.questions) { const D = persoDefauts(db, {}); const o = {}; S.questions.forEach((q) => { o[q] = q === 'campagne' || q === 'operateurs' ? '' : D[q]; }); return o; }
  return {};
}
// questions d'un sujet qui s'appliquent à cette base
const configSujetCtx = (id) => ({ seulement: (configSujet(id) || {}).questions || [] });
const configSujetBase = (db, rep) => ({ ...persoDefauts(db, {}), ...(rep || {}), acces: securiteActive(db) ? 'equipe' : 'seul' });
const configSujetQuestions = (db, id, rep) => persoQuestions('avance', configSujetBase(db, rep), configSujetCtx(id));

/* ---------- application (tout ou rien : la copie d'`act` est jetée sur un refus) ----------
   → okr({ changements: [{ label, apres, donnee? }] }) ; aucun changement = rien d'écrit */
function configLieuxAppliquer(db, rep) {
  const C = []; const sites = Array.isArray(rep.sites) ? rep.sites : []; const ids = [];
  for (let i = 0; i < sites.length; i += 1) {
    const s = sites[i] || {}; const nom = String(s.nom || '').trim(); const ex = s.id ? db.sites.find((x) => x.id === s.id) : null; const err = (r) => fail(r.msg, { champ: `sites.${i}` });
    if (ex) { ids.push(ex.id); if (nom === ex.nom) continue; if (!nom) return fail('Le nom du site est obligatoire.', { champ: `sites.${i}` }); const av = ex.nom; const r = siteSave(db, { nom, adresse: ex.adresse }, ex.id); if (!r.ok) return err(r); C.push({ label: `Site « ${av} » renommé`, apres: nom, donnee: true }); continue; }
    if (!nom) { ids.push(''); continue; }
    const r = siteSave(db, { nom, adresse: '' }, null); if (!r.ok) return err(r); ids.push(db.sites[db.sites.length - 1].id); C.push({ label: 'Site ajouté', apres: nom, donnee: true });
  }
  const L = Array.isArray(rep.series) ? rep.series : []; let n = 0;
  for (let i = 0; i < L.length; i += 1) {
    const s = L[i] || {}; const c = (k) => ({ champ: `series.${i}.${k}` }); const vide = !String(s.nombre == null ? '' : s.nombre).trim(); if (vide) continue; // série non remplie : rien à créer
    if (!hasNum(s.nombre) || num(s.nombre) < 1 || num(s.nombre) !== Math.round(num(s.nombre))) return fail('Combien ? Écrivez un nombre entier.', c('nombre')); if (num(s.nombre) > CONT_LOT_MAX) return fail(`Au plus ${CONT_LOT_MAX} contenants à la fois.`, c('nombre'));
    if (!(num(s.volMax) > 0)) return fail('Indiquez la capacité de chaque contenant.', c('volMax'));
    const siteId = ids[num(s.site)] || (db.sites[0] || {}).id; const P = configSerieNoms(db, s); if (P.erreur) return fail(P.erreur, c('nombre'));
    const r = contsCreerLot(db, { type: s.type, matiere: s.matiere, volMax: s.volMax, siteId, statut: 'actif', notes: '' }, P.noms); if (!r.ok) return fail(r.msg, c('prefixe')); n += r.n;
    C.push({ label: `${r.n} contenant(s) de ${fmtL(num(s.volMax))}`, apres: `${P.noms[0]}${r.n > 1 ? ` … ${P.noms[P.noms.length - 1]}` : ''}`, donnee: true });
  }
  return okr({ changements: C, contenants: n });
}
// noms d'une série : préfixe + n° à la suite de ceux qui existent
const configSerieNoms = (db, s) => contNomsSerie(db, { prefixe: String(s.prefixe || '').trim() ? s.prefixe : '', debut: 1, chiffres: Math.max(2, String(Math.round(num(s.nombre)) || 0).length), suffixe: '', nombre: s.nombre });
const CONFIG_RECOIT = [{ id: 'raisins', label: 'Des raisins achetés' }, { id: 'mouts', label: 'Des moûts achetés' }, { id: 'clients', label: 'Des raisins ou des moûts confiés : je travaille pour d’autres' }];
const CONFIG_OU = [{ id: 'ici', label: 'Chez moi' }, { id: 'ailleurs', label: 'Ailleurs, chez un presseur' }];
function configRecusAppliquer(db, rep, uid) {
  const C = []; const pousser = (label, apres, donnee) => C.push({ label, apres, ...(donnee ? { donnee: true } : {}) }); const recoit = persoListe(rep.recoit); const ou = persoListe(rep.ou); const part = (nom) => (db.apporteurs || []).find((a) => a && norm(a.nom) === norm(nom)) || null;
  const achats = recoit.includes('raisins') || recoit.includes('mouts'); const cafiNoms = new Set(persoListe(rep.cafi).map((x) => norm(x))); const champagne = profilAChampagne(db);
  const V = achats ? configNoms(rep.vendeurs) : []; const nouveaux = [];
  for (const nom of V) {
    if (part(nom)) continue; const r = apporteurSave(db, { nom, apporteur: true }, null); if (!r.ok) return fail(r.msg, { champ: 'vendeurs' }); nouveaux.push(nom);
  }
  if (nouveaux.length) pousser('Vendeurs et apporteurs ajoutés', nouveaux.join(', '), true);
  if (champagne && achats) { const M = []; for (const a of (db.apporteurs || [])) { if (!a || !cafiNoms.has(norm(a.nom)) || cafiDe(a)) continue; const r = partenairePlusNorm(db, { cafi: { actif: true } }, a, a.nom); if (r.msg) return fail(r.msg, { champ: 'cafi' }); Object.assign(a, r.patch); M.push(a.nom); } if (M.length) pousser('En CAF individuelle', M.join(', '), true); }
  const K = recoit.includes('clients') ? configNoms(rep.clients) : []; const cl = [];
  for (const nom of K) { const a = part(nom); if (a && pcClient(a)) continue; const r = apporteurSave(db, a ? { ...a, compte: { ...(a.compte || {}), client: true } } : { nom, apporteur: true, compte: { client: true } }, a ? a.id : null); if (!r.ok) return fail(r.msg, { champ: 'clients' }); cl.push(nom); }
  if (cl.length) pousser('Clients qui vous confient leur récolte', cl.join(', '), true);
  const Z = ou.includes('ailleurs') ? configNoms(rep.centres) : []; const ce = [];
  for (const nom of Z) { if (ctDeNom(db, nom)) continue; const r = ctSave(db, { nom }, null, uid); if (!r.ok) return fail(r.msg, { champ: 'centres' }); ce.push(nom); }
  if (ce.length) pousser('Centres de pressurage ajoutés', ce.join(', '), true);
  // rien n'est jamais désactivé d'ici : une case décochée laisse le réglage tel quel
  if (rep.contrats === true && achats && !caActif(db)) { const r = caReglageSet(db, { actif: true }, uid); if (!r.ok) return r; pousser('Contrats d’achat', 'activés'); }
  if (rep.suiviClients === true && recoit.includes('clients') && !pcActif(db)) { const r = pcActiver(db, true, uid); if (!r.ok) return r; pousser('Vins de vos clients', 'activés'); }
  if (ou.includes('ici') && !moduleActif(db, 'pressoir')) { const r = moduleActiver(db, 'pressoir', true); if (r && r.ok === false) return r; pousser('Écran Pressoir', 'affiché'); }
  if (achats && ou.includes('ici') && !structureVisible(db, '', 'sub:pressoir:releves')) { const r = structureForcer(db, 'sub:pressoir:releves', 'affiche', uid); if (!r.ok) return r; pousser('Relevés par apporteur', 'affichés'); }
  return okr({ changements: C, rep: { recoit, ou } });
}
// questions reprises du questionnaire : seules celles dont la réponse change sont appliquées
const configPareil = (a, b) => JSON.stringify(a == null || a === '' ? null : a) === JSON.stringify(b == null || b === '' ? null : b);
function configQuestionsAppliquer(db, id, rep, uid) {
  const D = configSujetDefauts(db, id); const Q = configSujetQuestions(db, id, rep); const C = []; const r0 = configSujetBase(db, rep); const change = [];
  for (const q of Q) {
    const v = r0[q.id]; const m = persoValider(q, v, r0); if (m) return fail(m, { champ: q.id === 'administratif' ? `administratif.${(persoAdminChamps(r0).find((c) => m.startsWith(c.label.split(' (')[0])) || {}).id || ''}` : q.id });
    if (q.id === 'administratif') { const a = v || {}; const b = D.administratif || {}; persoAdminChamps(r0).forEach((c) => { const x = String(a[c.id] == null ? '' : a[c.id]).trim(); if (x && x !== String(b[c.id] || '').trim()) C.push({ label: c.label, apres: x, donnee: true }); }); if (C.length) change.push(q.id); continue; }
    if (configPareil(v, D[q.id])) continue; change.push(q.id);
  }
  if (!change.length) return okr({ changements: [] });
  const P = persoPlan(db, 'avance', { ...r0, ...(id === 'administratif' ? {} : { administratif: {} }) }, { seulement: change }); // un champ officiel vidé garde sa valeur : rien n'est effacé d'ici
  if (id === 'campagne' && P.campagne && (db.campagnes || []).some((c) => c.debut <= P.campagne.debut && c.fin >= P.campagne.debut)) return fail('Une campagne couvre déjà cette date : rien à créer.', { champ: 'campagne' });
  const vu = () => Object.keys(P.modules).map((m) => moduleActif(db, m) && structureVisible(db, '', `module:${m}`)); const avant = vu();
  const r = persoAppliquer(db, P, uid); if (!r.ok) return r; const apres = vu(); const M = Object.keys(P.modules).map((m, i) => (avant[i] === apres[i] ? null : { label: `Onglet ${PERSO_MODULES_NOMS[m] || m}`, apres: apres[i] ? 'affiché' : 'masqué' })).filter(Boolean);
  return okr({ changements: id === 'administratif' ? C : [...M, ...P.changements.filter((c) => c.groupe !== 'onglets').map((c) => ({ label: c.label, apres: c.apres, ...(id === 'equipe' && c.groupe === 'equipe' ? { donnee: true } : {}) }))] });
}
function configCopieAppliquer(db, rep) {
  const j = num(rep.rappel); if (!CONFIG_RAPPELS.includes(j)) return fail('Choisissez un délai de la liste.', { champ: 'rappel' });
  if (j === (num((db.settings || {}).rappelSauvegardeJours) || 7)) return okr({ changements: [] });
  db.settings.rappelSauvegardeJours = j; return okr({ changements: [{ label: 'Rappel de sauvegarde', apres: `tous les ${j} jour(s)` }] });
}
const CONFIG_RAPPELS = [1, 3, 7, 14, 30];
function configSujetAppliquer(db, id, rep, uid, maintenant) {
  const S = configSujet(id); if (!S) return fail('Sujet inconnu.'); const x = rep && typeof rep === 'object' ? rep : {};
  const r = id === 'lieux' ? configLieuxAppliquer(db, x) : id === 'recus' ? configRecusAppliquer(db, x, uid) : id === 'copie' ? configCopieAppliquer(db, x) : S.questions ? configQuestionsAppliquer(db, id, x, uid) : okr({ changements: [] });
  if (!r.ok) return r; const av = configSujetTrace(db, id); if (!r.changements.length && (!r.rep || configPareil(r.rep, (av || {}).rep) || (!av && !persoListe(r.rep.recoit).length && !persoListe(r.rep.ou).length))) return r;
  configSujetNoter(db, id, r.rep, uid, maintenant); return r;
}
function configSujetNoter(db, id, rep, uid, maintenant) {
  if (!configSujet(id)) return fail('Sujet inconnu.'); const T = (db.settings.configSujets && typeof db.settings.configSujets === 'object') ? db.settings.configSujets : {};
  db.settings = { ...db.settings, configSujets: { ...T, [id]: { ...(T[id] || {}), le: maintenant || new Date().toISOString(), par: uid || '', ...(rep ? { rep } : {}) } } }; return okr();
}
// aperçu : la même application, sur une copie (les grandes listes que les sujets ne touchent pas ne sont pas recopiées)
const CONFIG_PARTAGES = ['ops', 'lots', 'lotsFinis', 'analyses', 'hygiene', 'audit', 'auditArchives', 'docs', 'arrivages', 'ecritures', 'fiches', 'previsions'];
function configSujetApercu(db, id, rep, uid) {
  const d = {}; Object.keys(db).forEach((k) => { d[k] = CONFIG_PARTAGES.includes(k) ? db[k] : JSON.parse(JSON.stringify(db[k] === undefined ? null : db[k])); });
  try { return configSujetAppliquer(d, id, rep, uid); } catch (e) { return fail(`Aperçu impossible : ${e.message}`); } finally { try { syncConfig(db); } catch (e) { /* listes remises */ } }
}

/* ---------- ce qui est déjà réglé ----------
   → { fait, textes: [phrase entière | { d: donnée jamais traduite }] } ; `o` = ce que sait l'appareil : { lie (dossier relié), derniere, theme, mode } */
function configSujetEtat(db, id, o) {
  const x = o || {}; const t = !!configSujetTrace(db, id); const s = db.settings || {}; const T = [];
  if (id === 'lieux') { const n = configContenants(db).length; const k = (db.sites || []).length; if (k > 1) T.push(`${k} sites`); T.push(n ? `${n} contenant(s)` : 'aucun contenant'); return { fait: n > 0, textes: T }; }
  if (id === 'recus') {
    const A = (db.apporteurs || []).filter((a) => a && !estArchive(a)); const cc = A.filter((a) => cafiDe(a)).length; const ce = ctCentres(db).filter((c) => !estArchive(c)).length;
    if (A.length) T.push(`${A.length} partenaire(s)`); if (cc) T.push(`${cc} en CAF individuelle`); if (ce) T.push(`${ce} centre(s) de pressurage`); if (caActif(db)) T.push('contrats suivis'); if (pcActif(db)) T.push('vins de clients suivis');
    return { fait: t || T.length > 0, textes: T.length ? T : ['seulement votre récolte'] };
  }
  if (id === 'copie') { if (x.lie) T.push('dossier relié'); if (x.derniere) T.push(`dernière copie le ${fmtDate(String(x.derniere).slice(0, 10))}`); if (chiffrementReglage(db)) T.push('mot de passe de l’équipe actif'); const fait = !!(x.lie || x.derniere); return { fait, textes: T.length ? T : ['aucune copie pour l’instant'] }; }
  if (id === 'apparence') { if (x.theme) T.push({ d: x.theme }); if (x.mode) T.push({ auto: 'clair ou sombre comme l’appareil', light: 'clair', dark: 'sombre' }[x.mode] || 'clair ou sombre comme l’appareil'); if (x.langue) T.push({ d: x.langue }); return { fait: t || !!s.theme || !!x.appareil, textes: T }; }
  if (id === 'equipe') { const n = operateursTries(db).length; T.push(n ? `${n} personne(s)` : 'personne pour l’instant'); if (securiteActive(db)) T.push('chacun a son identifiant'); return { fait: n > 0, textes: T }; }
  if (id === 'administratif') { const D = persoDefauts(db, {}).administratif || {}; const C = persoAdminChamps(persoDefauts(db, {})); const n = C.filter((c) => String(D[c.id] || '').trim()).length; return { fait: n > 0, textes: [n ? `${n} sur ${C.length} renseigné(s)` : 'rien pour l’instant'] }; }
  if (id === 'ecrans') { const L = [['cave', 'Cave'], ['degorgement', 'Dégorgement'], ['equipements', 'Équipements'], ['plan', 'Plan de vinification']].filter(([m]) => moduleActif(db, m) && structureVisible(db, '', `module:${m}`)).map((y) => y[1]); L.forEach((l) => T.push(l)); if (refActif(db)) T.push('alertes de conformité'); return { fait: t, textes: T.length ? T : ['rien de plus'] }; }
  if (id === 'campagne') { const c = (db.campagnes || []).find((y) => y && y.nom === s.campagneActive) || (db.campagnes || [])[0]; if (c) T.push({ d: c.nom }); return { fait: t || (db.campagnes || []).length > 1, textes: T }; }
  return { fait: t, textes: T };
}
// premiers réglages déjà faits : date de la dernière fois ('' sinon)
const configPremiersLe = (db) => { const p = ((db && db.settings) || {}).personnalisation; return p && p.mode && p.le ? String(p.le).slice(0, 10) : ''; };
// sujet conseillé ensuite : les cuves, puis une copie ; les autres dépendent de chacun
const CONFIG_MOTS = 'configuration guidée questionnaire démarrer commencer premiers réglages aller plus loin assistant';
const CONFIG_CONSEILLES = ['lieux', 'copie'];
const configSujetConseille = (db, o) => CONFIG_CONSEILLES.find((id) => !configSujetEtat(db, id, o).fait) || '';

/* ---------- brouillon de l'appareil : premiers réglages et sujets commencés ---------- */
const configBrouillonPremiers = (b) => !!(b && b.rep && Object.keys(b.rep).length);
function configBrouillonSujet(b, id, rep, maintenant) {
  const S = { ...((b && b.sujets) || {}) }; if (rep) S[id] = rep; else delete S[id]; const reste = Object.keys(S);
  if (!reste.length && !configBrouillonPremiers(b)) return null;
  const x = { ...(b || { mode: 'basique', rep: {}, i: 0 }), le: maintenant || new Date().toISOString(), sujets: S }; if (rep) x.sujet = id; else if (x.sujet === id) x.sujet = reste[0] || ''; return x;
}
// premiers réglages appliqués ou oubliés : les sujets commencés restent
const configBrouillonSansPremiers = (b) => (b && b.sujets && Object.keys(b.sujets).length ? { mode: 'basique', rep: {}, i: 0, le: b.le, sujets: b.sujets, sujet: b.sujet || Object.keys(b.sujets)[0] } : null);

/* ---------- guides, visite et recherche ---------- */
{
  const guide = (id) => GUIDES.find((g) => g.id === id); const cible = '[data-config-guidee] || [data-params-rubrique="base"] .params-retour';
  const plus = () => ({ titre: 'Aller plus loin, sujet par sujet', texte: 'Paramètres › Affichage & application › « Configurer Œnotrack » : cuves et fûts par séries, copie de sauvegarde, raisins et moûts reçus, personnes du chai, numéros officiels, couleurs. Chaque sujet dit ce qui est déjà réglé, et montre ce qui va changer avant d’enregistrer.', module: 'params', sub: 'base', cible: '[data-config-sujets] || ' + cible });
  const b = guide('bien-commencer'); if (b && b.etapes[0] && b.etapes[0].titre === 'Répondre à quelques questions') { b.etapes[0].texte = 'Paramètres › Affichage & application › « Configurer Œnotrack » : activité, vignoble, types de vins, équipe. Cinq minutes environ. Œnotrack ne montre ensuite que ce qui vous sert ; tout reste modifiable.'; b.etapes.splice(1, 0, plus()); }
  const p = guide('petit-domaine'); if (p) p.etapes.push(plus());
  GUIDES.forEach((g) => g.etapes.forEach((e) => { if (e.titre === 'Configurer avec l’IA') e.texte = 'Paramètres › Affichage & application › « Configurer Œnotrack » › « Me faire aider par une IA » : décrivez votre exploitation en quelques phrases, ou répondez à ses questions. Elle propose des réponses ; vous les relisez une par une avant de valider.'; }));
  VISITE_CHAPITRES.forEach((c) => c.etapes.forEach((e) => { if (e.cible === '[data-config-guidee]') { e.titre = 'Configurer Œnotrack'; e.texte = 'Revoyez vos premiers réglages, ou allez plus loin sujet par sujet : cuves, copie, vendeurs, personnes, couleurs.'; } }));
  const r = RECHERCHE_REGLAGES.find((x) => x.c === '[data-config-guidee]'); if (r) Object.assign(r, { l: 'Configurer Œnotrack', m: CONFIG_MOTS });
}
