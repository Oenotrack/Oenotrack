/* ============ VISITE SELON LA PERSONNE, DURÉE JUSTE, PREMIER ACCUEIL (0.209.0-alpha.1, audit L6b-10, L6b-11, L6a-17, L6b-04) ============
   - visiteDureeEtapes(chapitres) : minutes de lecture (VISITE_MOTS_MIN mots par minute) et de gestes (VISITE_GESTE_S par étape) ;
   - VISITE_ESSENTIELS_PROFIL : « L'essentiel » de chaque profil prêt — [chapitre, titre de l'étape], ou une étape propre au profil ;
   - accueil : la première fois qu'une personne se connecte avec un compte créé pour elle, son rôle en une phrase et « L'essentiel » proposé
     une fois. Reconnue d'après le journal des accès (une seule connexion) et l'appareil (ACCUEIL_PERSONNES_CLE) : rien dans la base. */
const VISITE_MOTS_MIN = 200;
const VISITE_GESTE_S = 4;
const visiteMots = (e) => `${(e && e.titre) || ''} ${(e && e.texte) || ''}`.trim().split(/\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;
function visiteDureeEtapes(chapitres) {
  const E = (chapitres || []).flatMap((c) => (c && c.etapes) || []); return Math.max(1, Math.ceil(sum(E, (e) => (visiteMots(e) / VISITE_MOTS_MIN) * 60 + VISITE_GESTE_S) / 60));
}
const VISITE_ESSENTIELS_PROFIL = {
  pf_quai: [
    ['pressoir', 'Registre des pesées'], ['pressoir', 'Peser à la suite'],
    { id: 'pressoir', etape: { sub: 'pesees', cible: '[data-bon-pesee-btn] || [data-tickets-choisir] || [data-nouvelle-pesee]', titre: 'Imprimer le ticket', texte: 'Chaque pesée a son ticket : « Ticket de pesée » sur sa ligne, ou plusieurs à la fois avec « Plusieurs tickets… ». Quand une pesée est corrigée après l’impression, son ticket est signalé à refaire.' } },
    { id: 'pressoir', etape: { sub: 'pesees', cible: '[data-num-pesee] || [data-nouvelle-pesee]', titre: 'Corriger une pesée', texte: 'Une erreur le jour même : « Modifier » sur la ligne de votre pesée, corrigez et donnez le motif ; l’ancienne valeur reste au registre. Pour une pesée d’un autre jour ou d’une autre personne, voyez le chef de cave.' } },
    ['pressoir', 'Pressurages et carnet'], ['prise', 'Recherche'], ['prise', 'Ma journée'], ['prise', 'Comment faire ?'], ['prise', 'État de l’appareil'],
  ],
  pf_operateur: [['prise', 'Recherche'], ['cuverie', 'Plan de cave'], ['ops', 'Saisir une opération'], ['ops', 'Remplir la cuve'], ['ops', 'Plusieurs contenants'], ['hygiene', 'Journal d’hygiène'], ['prise', 'Ma journée'], ['prise', 'Comment faire ?'], ['prise', 'État de l’appareil']],
  pf_labo: [['prise', 'Recherche'], ['cuverie', 'Plan de cave'], ['analyses', 'Bulletins du laboratoire'], ['analyses', 'Saisie'], ['analyses', 'Échantillons codés'], ['degustation', 'Nouvelle dégustation'], ['prise', 'Comment faire ?'], ['prise', 'État de l’appareil']],
  pf_administratif: [['prise', 'Recherche'], ['intrants', 'Stocks et arrivages'], ['pressoir', 'Contrats & apports'], ['trace', 'Chercher'], ['registres', 'Registres'], ['registres', 'Déclarations'], ['params', 'Partenaires'], ['prise', 'Comment faire ?'], ['prise', 'État de l’appareil']],
  pf_qualite: [['prise', 'Recherche'], ['hygiene', 'Journal d’hygiène'], ['hygiene', 'Échéances et calendrier'], ['equipements', 'Maintenance et vérifications'], ['analyses', 'Bulletins du laboratoire'], ['intrants', 'Documents des fournisseurs'], ['trace', 'Contrôles'], ['prise', 'Ma journée'], ['prise', 'Comment faire ?']],
  pf_consult: [['prise', 'Recherche'], ['cuverie', 'Plan de cave'], ['trace', 'Chercher'], ['trace', 'Rapport de traçabilité'], ['registres', 'Registres'], ['prise', 'Comment faire ?'], ['prise', 'État de l’appareil']],
};
const VISITE_ESSENTIEL_MAX = 10;
const visiteEssentielSeule = (c, e) => ({ id: c.id, titre: c.titre, module: c.module, etapes: [{ ...e }] });
function visiteEssentielPour(db, voir, vis, o) {
  const C = visiteChapitres(db, voir, vis, o.ecrit); const chap = (id) => C.find((c) => c.id === id);
  const LP = VISITE_ESSENTIELS_PROFIL[o.profil];
  const prises = (L) => L.map((x) => { const c = chap(Array.isArray(x) ? x[0] : x.id); if (!c) return null; const e = Array.isArray(x) ? c.etapes.find((y) => y.titre === x[1]) : o.ecrit(c.module) ? x.etape : null; return e ? visiteEssentielSeule(c, e) : null; }).filter(Boolean);
  if (LP) { const P = prises(LP); if (P.length >= 4) return P; }
  const base = visiteEssentiel(db, voir, vis); const garde = base.filter((x) => { const c = chap(x.id); return !!c && c.etapes.some((e) => e.titre === x.etapes[0].titre); });
  if (garde.length === base.length) return base;
  // profil propre à l'exploitation : la première étape de chaque module où la personne saisit et qui n'y est pas encore
  const plus = C.filter((c) => c.module && c.module !== 'params' && o.ecrit(c.module) && !garde.some((x) => x.id === c.id)).map((c) => visiteEssentielSeule(c, c.etapes[0]));
  const fin = garde.filter((x) => x.id === 'prise').slice(-1); const debut = garde.filter((x) => !fin.includes(x)); return [...debut, ...plus].slice(0, VISITE_ESSENTIEL_MAX - fin.length).concat(fin);
}

/* ---------- premier accueil d'une personne ---------- */
const ACCUEIL_PERSONNES_CLE = 'oenotrack-accueil-personnes';
const accueilNb = (db, uid) => ((db && db.audit) || []).filter((x) => x && x.uid === uid && x.action === 'connexion').length;
/**
 * accueilAProposer(db, uid, vus) : vrai quand c'est la première connexion de la personne et qu'elle n'a pas déjà vu l'accueil sur cet appareil.
 * Jamais sans identifiants, pour un compte d'auditeur, ni pour la personne qui a activé les identifiants (elle vient de tout régler).
 */
function accueilAProposer(db, uid, vus) {
  if (!uid || !securiteActive(db) || (vus && vus[uid])) return false; const u = utilisateurDe(db, uid); if (!u || u.actif === false || u.audit) return false;
  if (accueilNb(db, uid) > 1 || ((db.audit) || []).some((x) => x && x.uid === uid && /^(Identifiants (activés|réactivés)|Base réinitialisée)/.test(String(x.resume || '')))) return false;
  return true;
}
// ce que la personne peut faire : { profil, description, saisit [modules], consulte [modules] } — modules affichés seulement
function accueilRole(db, uid, modules) {
  const u = utilisateurDe(db, uid) || {}; const p = profilDe(db, u.profilId) || {}; const L = modules || modulesVisibles(db); const n = (m) => niveauModule(db, uid, m);
  return { prenom: String(u.nom || u.identifiant || '').trim(), profil: String(p.nom || ''), description: profilDescAffiche(p), saisit: L.filter((m) => m !== 'params' && n(m) === 'ecriture'), consulte: L.filter((m) => m !== 'params' && n(m) === 'lecture') };
}


/* ---------- configuration à finir (audit L6b-01) ----------
   Réponses du questionnaire gardées sur cet appareil tant qu'elles ne sont pas appliquées : jamais le compte ni le mot de passe, jamais dans
   la base. Rangées dans le coffre de l'appareil quand il existe (68ua). { mode, rep, i, le, vide? } */
const CONFIG_BROUILLON_CLE = 'oenotrack-config-brouillon';
const CONFIG_BROUILLON_SECRET = 'configBrouillon';
function configBrouillonNorm(x) {
  if (!x || typeof x !== 'object' || !x.rep || typeof x.rep !== 'object' || Array.isArray(x.rep) || !PERSO_MODES.some((m) => m.id === x.mode)) return null;
  const rep = JSON.parse(JSON.stringify(x.rep)); delete rep.compte; const i = Math.max(0, Math.floor(num(x.i)) || 0);
  // 0.220.0-alpha.1 : questions ajoutées par l'aide de l'IA (plus), propositions hors questionnaire (extras), sujets commencés de « Aller plus loin »
  const plus = (Array.isArray(x.plus) ? x.plus : []).filter((id) => PERSO_QUESTIONS.some((q) => q.id === id)); const extras = x.extras && typeof x.extras === 'object' && !Array.isArray(x.extras) ? JSON.parse(JSON.stringify(x.extras)) : null;
  const sujets = {}; if (x.sujets && typeof x.sujets === 'object') Object.keys(x.sujets).forEach((k) => { if (configSujet(k) && x.sujets[k] && typeof x.sujets[k] === 'object') sujets[k] = JSON.parse(JSON.stringify(x.sujets[k])); }); const L = Object.keys(sujets);
  return { mode: x.mode, rep, i, le: /^\d{4}-\d{2}-\d{2}/.test(String(x.le || '')) ? String(x.le) : '', ...(plus.length ? { plus } : {}), ...(extras ? { extras } : {}), ...(L.length ? { sujets, sujet: sujets[x.sujet] ? x.sujet : L[0] } : {}) };
}
// réponses d'une base sur le point d'être remise à vide (null : la configuration guidée n'y a jamais servi)
function configBrouillonDeBase(db, maintenant) {
  const p = (db && db.settings && db.settings.personnalisation) || null; if (!p || !p.mode || (db.meta && db.meta.exemple)) return null;
  const rep = { ...persoDefauts(db, { premiere: false }), donnees: 'vide' }; return configBrouillonNorm({ mode: p.mode, rep, i: 999, le: maintenant || new Date().toISOString() });
}
