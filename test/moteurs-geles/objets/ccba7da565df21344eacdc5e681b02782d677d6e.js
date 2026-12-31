/* ============ IMPORT EN NOMBRE : VISITE, RECHERCHE (0.200.0-alpha.1) ============
   Étapes de la visite et mots de la recherche de l'en-tête. Moteur : 16jyb-import-nombre.js. */

[['cuverie', { cible: '[data-imp-ouvrir="contenants"] || [data-cuverie-outils] || [data-cuverie-vide]', titre: 'Importer vos cuves', texte: 'Une liste de cuves ou de fûts dans un tableur ? « 📥 Importer un tableur… » les reprend en une fois, avec une revue à cocher avant d’enregistrer.', sub: 'liste' }],
  ['params', { cible: '[data-imp-ouvrir="partenaires"] || [data-params-item="apporteurs"]', ouvrir: '[data-params-retour]', titre: 'Importer vos partenaires et leurs parcelles', texte: 'Adhérents, vendeurs et clients repris d’un tableur en une fois ; même bouton dans Vignoble › Parcelles. Rien n’est enregistré avant la revue.', sub: 'apporteurs' }]]
  .forEach(([id, e]) => { const c = VISITE_CHAPITRES.find((x) => x.id === id); if (c) c.etapes.push(e); });
RECHERCHE_REGLAGES.push({ r: 'apporteurs', l: 'Importer des partenaires', m: 'import tableur excel csv adhérents associés vendeurs clients', c: '[data-imp-ouvrir="partenaires"]' }, { r: 'profil', l: 'Importer des parcelles', m: 'import tableur excel csv vignes cadastre', c: '[data-imp-ouvrir="parcelles"] || [data-vignoble]' });
{ const p = RECHERCHE_PAGES.find((x) => x.t === 'cuverie' && x.s === 'liste'); if (p) p.m = `${p.m} importer tableur excel csv`; }
