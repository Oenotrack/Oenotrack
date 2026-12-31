/* ============ DROITS LIMITÉS À UN SITE : visite, recherche des réglages (0.201.0-alpha.1) ============
   Moteur : 34f-sites-droits.js. Proposés seulement quand l'exploitation a plusieurs sites. */
{
  const plusieursSites = (db) => ((db && db.sites) || []).filter((s) => s && s.id).length > 1;

  const c = VISITE_CHAPITRES.find((x) => x.id === 'params');
  if (c) c.etapes.push({ si: (db) => plusieursSites(db) && securiteActive(db), cible: '[data-utilisateurs]', sub: 'utilisateurs', titre: 'Sites de chaque personne', texte: 'Dans un compte, « Sites de cette personne » limite ses saisies à ses sites ; les autres sites sont en lecture seule ou masqués, au choix. Sans réglage, rien ne change.' });
  RECHERCHE_REGLAGES.push({ r: 'utilisateurs', l: 'Sites de chaque personne', m: 'site chai cuverie limiter restreindre droits lecture seule masquer masqué autres sites', c: '[data-utilisateurs] || [data-activation]' });
}
